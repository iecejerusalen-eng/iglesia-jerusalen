type AuthIdentity = {
  app_metadata?: Record<string, unknown> | null;
  identities?: Array<{ provider: string }> | null;
};

/** True when the authenticated account was created or linked with Google. */
export function isGoogleAuthUser(user: AuthIdentity | null | undefined): boolean {
  if (!user) return false;

  const providers = user.app_metadata?.providers;

  return user.app_metadata?.provider === 'google'
    || (Array.isArray(providers) && providers.includes('google'))
    || user.identities?.some((identity) => identity.provider === 'google') === true;
}
