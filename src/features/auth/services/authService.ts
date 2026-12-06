import type { User } from "@supabase/supabase-js";
import { supabase } from "../../../config/supabase";
import { ADMIN_MODULES } from "../../../config/adminModules";
import type { UserRole } from "../../../types";
import type { AuthState } from "../../../store/useAuthStore";
import { toast } from "sonner";
import { logger } from "../../../utils/logger";
import {
  mergePermissions,
  normalizePermissions,
} from "../../access-control/accessControl";
import type {
  CustomAccessRole,
  PermissionMap,
} from "../../access-control/types";

import {
  useThemeStore,
  type AdminPreferences,
} from "../../../store/useThemeStore";

export interface UserProfile {
  role?: string | null;
  roles?: string[] | null;
  custom_role_ids?: string[] | null;
  first_name?: string | null;
  last_name?: string | null;
  photo_url?: string | null;
  ministry_id?: string | null;
  allowed_ministries?: string[] | null;
  member_id?: string | null;
  email?: string | null;
  banned?: boolean;
  permissions_override?: Record<
    string,
    { view: boolean; edit: boolean }
  > | null;
  resolved_permissions?: Record<
    string,
    { view: boolean; edit: boolean }
  > | null;
  admin_preferences?: AdminPreferences | null;
}

export const defaultFallbackPermissions: Record<
  string,
  { view: boolean; edit: boolean }
> = ADMIN_MODULES.reduce(
  (acc, m) => {
    acc[m.id] = { view: m.id === "dashboard", edit: false };
    return acc;
  },
  {} as Record<string, { view: boolean; edit: boolean }>,
);

/**
 * In-flight promise map to deduplicate parallel profile queries for the same user.
 */
const inFlightProfileFetches = new Map<string, Promise<UserProfile>>();

/**
 * Fetches the profile for a given user.
 * Deduplicates concurrent calls and ensures safe, resilient resolution.
 */
export async function fetchOrCreateProfile(user: User): Promise<UserProfile> {
  const existing = inFlightProfileFetches.get(user.id);
  if (existing) {
    return existing;
  }

  const fetchPromise = internalFetchOrCreateProfile(user).finally(() => {
    inFlightProfileFetches.delete(user.id);
  });

  inFlightProfileFetches.set(user.id, fetchPromise);
  return fetchPromise;
}

/**
 * Internal profile fetching logic.
 * Safe and resilient against database schema variations.
 */
async function internalFetchOrCreateProfile(user: User): Promise<UserProfile> {
  const userId = user.id;
  const { error: syncError } = await supabase.rpc("ensure_my_profile");
  if (syncError) throw syncError;

  // Fetch existing profile in a single query
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "role, roles, custom_role_ids, first_name, last_name, ministry_id, permissions_override, photo_url, member_id, email, banned, allowed_ministries, admin_preferences",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data)
    throw new Error(
      "Tu perfil no se confirmó en el servidor. Reintenta el acceso.",
    );
  const profileData = data;

  const rawProfileObj = (profileData || {}) as Record<string, unknown>;
  const resolvedProfile: UserProfile = {
    role: (rawProfileObj.role as string) || "guest",
    roles: (rawProfileObj.roles as string[]) || ["guest"],
    custom_role_ids: (rawProfileObj.custom_role_ids as string[]) || [],
    first_name: (rawProfileObj.first_name as string) || null,
    last_name: (rawProfileObj.last_name as string) || null,
    ministry_id: (rawProfileObj.ministry_id as string) || null,
    allowed_ministries: (rawProfileObj.allowed_ministries as string[]) || null,
    permissions_override:
      (rawProfileObj.permissions_override as Record<
        string,
        { view: boolean; edit: boolean }
      >) || null,
    photo_url: (rawProfileObj.photo_url as string) || null,
    member_id: (rawProfileObj.member_id as string) || null,
    email: (rawProfileObj.email as string) || null,
    banned: !!rawProfileObj.banned,
    admin_preferences:
      (rawProfileObj.admin_preferences as AdminPreferences) || {},
  };

  // Resolve active permissions
  let permissions: PermissionMap | null | undefined =
    resolvedProfile.permissions_override;
  if (permissions) {
    permissions = {
      ...defaultFallbackPermissions,
      ...normalizePermissions(permissions),
    };
  } else {
    const rolesToLoad = [
      ...new Set([resolvedProfile.role, ...(resolvedProfile.roles ?? [])]),
    ];

    if (rolesToLoad.includes("admin")) {
      permissions = ADMIN_MODULES.reduce(
        (acc, m) => {
          acc[m.id] = { view: true, edit: true };
          return acc;
        },
        {} as Record<string, { view: boolean; edit: boolean }>,
      );
    } else {
      permissions = { ...defaultFallbackPermissions };
      try {
        const { data: rolePermData, error: roleError } = await supabase
          .from("role_permissions")
          .select("role, permissions")
          .in("role", rolesToLoad);

        if (roleError) {
          logger.warn(
            "Error loading system role permissions, using defaults:",
            roleError,
          );
        } else if (rolePermData) {
          for (const row of rolePermData) {
            const rolePerms = row.permissions || {};
            for (const modId of Object.keys(rolePerms)) {
              if (!permissions[modId]) {
                permissions[modId] = { view: false, edit: false };
              }
              permissions[modId].view =
                permissions[modId].view || !!rolePerms[modId]?.view;
              permissions[modId].edit =
                permissions[modId].edit || !!rolePerms[modId]?.edit;
            }
          }
        }
      } catch (err) {
        logger.warn(
          "Role permissions lookup failed, falling back to default permissions:",
          err,
        );
      }

      const customRoleIds = resolvedProfile.custom_role_ids ?? [];
      if (customRoleIds.length > 0) {
        try {
          const { data: customRoleData, error: customRoleError } =
            await supabase
              .from("access_roles")
              .select("permissions")
              .in("id", customRoleIds)
              .eq("is_active", true);

          if (customRoleError) {
            logger.warn(
              "Error loading custom role permissions, skipping:",
              customRoleError,
            );
          } else if (customRoleData) {
            permissions = mergePermissions(
              permissions,
              ...(customRoleData ?? []).map(
                (role) => role.permissions as CustomAccessRole["permissions"],
              ),
            );
          }
        } catch (err) {
          logger.warn(
            "Custom access role lookup failed, keeping current permissions:",
            err,
          );
        }
      }
    }
  }

  return {
    ...resolvedProfile,
    resolved_permissions: permissions,
  };
}

/**
 * Sets the store state from a profile object.
 */
export function applyProfile(
  set: (state: Partial<AuthState>) => void,
  profile: UserProfile | null | undefined,
  user: User,
) {
  if (profile) {
    set({
      user,
      role: profile.role as UserRole,
      userRole: profile.role as UserRole,
      roles: (profile.roles || [profile.role]) as UserRole[],
      firstName: profile.first_name,
      lastName: profile.last_name,
      photoUrl: profile.photo_url || user.user_metadata?.avatar_url || null,
      ministryId: profile.ministry_id,
      allowedMinistries: profile.allowed_ministries || null,
      memberId: profile.member_id || null,
      permissions: profile.resolved_permissions,
      isLoading: false,
    });

    // Apply admin preferences if available
    const adminPrefs = profile.admin_preferences;
    if (adminPrefs) {
      useThemeStore.getState().setAdminPreferences(adminPrefs);
    }
  } else {
    set({
      user,
      role: "guest",
      userRole: "guest",
      roles: ["guest"],
      firstName: user.user_metadata?.first_name || null,
      lastName: user.user_metadata?.last_name || null,
      photoUrl: user.user_metadata?.avatar_url || null,
      ministryId: null,
      allowedMinistries: null,
      memberId: null,
      permissions: defaultFallbackPermissions,
      isLoading: false,
    });
  }
}

// Every asynchronous auth result belongs to one generation. Logout and identity
// changes invalidate outstanding work before it can restore an obsolete account.
let authGeneration = 0;
let observedIdentity: string | null | undefined;
export function invalidateAuthRequests() {
  authGeneration += 1;
  observedIdentity = undefined;
}

export const checkSessionLogic = async (
  update: (state: Partial<AuthState>) => void,
) => {
  const generation = authGeneration;
  const current = () => generation === authGeneration;
  const set = (state: Partial<AuthState>) => {
    if (current()) update(state);
  };
  set({ isLoading: true });
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      const profile = await fetchOrCreateProfile(session.user);
      if (!current()) return;
      if (profile.banned) {
        await supabase.auth.signOut();
        set({
          user: null,
          role: null,
          userRole: null,
          roles: null,
          firstName: null,
          lastName: null,
          ministryId: null,
          memberId: null,
          permissions: null,
          isLoading: false,
        });
        toast.error("Tu cuenta ha sido suspendida por razones de seguridad.");
        return;
      }
      applyProfile(set, profile, session.user);
    } else {
      set({
        user: null,
        role: null,
        userRole: null,
        roles: null,
        firstName: null,
        lastName: null,
        ministryId: null,
        memberId: null,
        permissions: null,
        isLoading: false,
      });
    }
  } catch (error) {
    if (!current()) return;
    logger.error("Error checking session:", error);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        set({
          user: session.user,
          role: "guest",
          userRole: "guest",
          roles: ["guest"],
          firstName: session.user.user_metadata?.first_name || null,
          lastName: session.user.user_metadata?.last_name || null,
          permissions: defaultFallbackPermissions,
          isLoading: false,
        });
        toast.warning(
          "Conexión inestable: se cargó una sesión básica de respaldo.",
        );
        return;
      }
    } catch {
      // Ignore fallback check error
    }
    toast.error(
      "No se pudo validar tu perfil y permisos. Vuelve a iniciar sesión.",
    );
    set({
      user: null,
      role: null,
      userRole: null,
      roles: null,
      firstName: null,
      lastName: null,
      ministryId: null,
      memberId: null,
      permissions: null,
      isLoading: false,
    });
  }
};

export const initializeAuthLogic = (
  update: (state: Partial<AuthState>) => void,
  get: () => AuthState,
) => {
  if (get()._authInitialized) return;
  const generation = ++authGeneration;
  const current = () => generation === authGeneration;
  const set = (state: Partial<AuthState>) => {
    if (current()) update(state);
  };
  set({ _authInitialized: true, isLoading: true });

  const init = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await fetchOrCreateProfile(session.user);
        if (!current()) return;
        if (profile.banned) {
          await supabase.auth.signOut();
          set({ isLoading: false });
          toast.error("Tu cuenta ha sido suspendida por razones de seguridad.");
          return;
        }
        applyProfile(set, profile, session.user);
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      if (!current()) return;
      logger.error("Error getting initial session:", err);
      set({
        user: null,
        role: null,
        userRole: null,
        roles: null,
        firstName: null,
        lastName: null,
        photoUrl: null,
        ministryId: null,
        allowedMinistries: null,
        memberId: null,
        permissions: null,
        isLoading: false,
      });
      toast.error("No se pudo cargar tu perfil y permisos.");
    }

    if (!current()) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const identity = session?.user?.id ?? null;
      if (identity !== observedIdentity) {
        observedIdentity = identity;
        authGeneration += 1;
      }
      const eventGeneration = authGeneration;
      const current = () => eventGeneration === authGeneration;
      const set = (state: Partial<AuthState>) => {
        if (current()) update(state);
      };
      // Supabase callbacks must return before querying Auth-dependent APIs.
      window.setTimeout(() => {
        void (async () => {
          if (!current()) return;
          logger.info("[Auth Event]", { event, email: session?.user?.email });

          const currentUser = get().user;

          if (session?.user) {
            if (currentUser && currentUser.id === session.user.id) {
              if (
                JSON.stringify(currentUser.user_metadata) !==
                JSON.stringify(session.user.user_metadata)
              ) {
                set({ user: session.user });
              }
              set({ isLoading: false });
              return;
            }

            try {
              const profile = await fetchOrCreateProfile(session.user);
              if (!current()) return;
              if (profile.banned) {
                await supabase.auth.signOut();
                set({ isLoading: false });
                toast.error(
                  "Tu cuenta ha sido suspendida por razones de seguridad.",
                );
                return;
              }
              applyProfile(set, profile, session.user);
            } catch (err) {
              if (!current()) return;
              logger.error("Error in onAuthStateChange profile fetch:", err);
              if (!get().user) {
                set({
                  user: session.user,
                  role: "guest",
                  userRole: "guest",
                  roles: ["guest"],
                  firstName: session.user.user_metadata?.first_name || null,
                  lastName: session.user.user_metadata?.last_name || null,
                  photoUrl: session.user.user_metadata?.avatar_url || null,
                  permissions: defaultFallbackPermissions,
                  isLoading: false,
                });
              } else {
                set({ isLoading: false });
              }
              toast.error("No se pudo sincronizar el perfil con el servidor.");
            }
          } else {
            set({
              user: null,
              role: null,
              userRole: null,
              roles: null,
              firstName: null,
              lastName: null,
              photoUrl: null,
              ministryId: null,
              allowedMinistries: null,
              memberId: null,
              permissions: null,
              isLoading: false,
            });
          }
        })();
      }, 0);
    });

    update({ _authSubscription: subscription });
  };

  init();
};
