-- Restrict the directory and email reads to members staff or the member themself.
-- The previous blanket authenticated policies exposed the whole census to every account.

DROP POLICY IF EXISTS "Permitir lectura a usuarios autenticados" ON public.members;
DROP POLICY IF EXISTS "Permitir lectura a usuarios autenticados" ON public.member_emails;

CREATE POLICY "members_read_by_permission_or_owner"
  ON public.members
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.current_user_has_admin_permission('members', 'view'))
    OR EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = (SELECT auth.uid())
        AND profile.member_id = members.id
    )
  );

CREATE POLICY "member_emails_read_by_permission_or_owner"
  ON public.member_emails
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.current_user_has_admin_permission('members', 'view'))
    OR EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = (SELECT auth.uid())
        AND profile.member_id = member_emails.member_id
    )
  );
