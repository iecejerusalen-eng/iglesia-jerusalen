-- Reduce browser roles to the operations protected by the existing RLS policies.
-- Public form writes remain available only where an explicit anon/PUBLIC policy exists.
DO $migration$
DECLARE
  relation_row record;
  policy_row record;
  granted_privileges text;
BEGIN
  FOR relation_row IN
    SELECT table_schema, table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
  LOOP
    EXECUTE format(
      'REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE %I.%I FROM anon',
      relation_row.table_schema,
      relation_row.table_name
    );
    EXECUTE format(
      'REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE %I.%I FROM authenticated',
      relation_row.table_schema,
      relation_row.table_name
    );
  END LOOP;

  -- Restore anonymous writes only for existing RLS policies that explicitly include
  -- anon or PUBLIC. The policy remains the row-level authorization boundary.
  FOR policy_row IN
    SELECT tablename, cmd
    FROM pg_policies
    WHERE schemaname = 'public'
      AND roles && ARRAY['anon', 'public']::name[]
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    granted_privileges := CASE
      WHEN policy_row.cmd = 'ALL' THEN 'INSERT, UPDATE, DELETE'
      ELSE policy_row.cmd
    END;

    IF EXISTS (
      SELECT 1
      FROM pg_class relation
      JOIN pg_namespace schema ON schema.oid = relation.relnamespace
      WHERE schema.nspname = 'public'
        AND relation.relname = policy_row.tablename
        AND relation.relkind IN ('r', 'p')
        AND relation.relrowsecurity
    ) THEN
      EXECUTE format(
        'GRANT %s ON TABLE public.%I TO anon',
        granted_privileges,
        policy_row.tablename
      );
    END IF;
  END LOOP;
END
$migration$;

-- Sensitive identity and CRM tables have no anonymous write use case, including
-- the legacy profile DELETE policy whose expression is restricted to active admins.
REVOKE INSERT, UPDATE, DELETE
  ON TABLE public.profiles,
           public.members,
           public.member_emails,
           public.member_phones,
           public.access_roles,
           public.role_permissions,
           public.events
  FROM anon;

-- Prevent future public tables from inheriting full browser access. Migrations that
-- expose a new table must grant only the operations required by its RLS policies.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;

-- Browser clients may use nextval for identity-backed forms, but must not call setval.
DO $migration$
DECLARE
  sequence_row record;
BEGIN
  FOR sequence_row IN
    SELECT sequence_schema, sequence_name
    FROM information_schema.sequences
    WHERE sequence_schema = 'public'
  LOOP
    EXECUTE format(
      'REVOKE UPDATE ON SEQUENCE %I.%I FROM anon, authenticated',
      sequence_row.sequence_schema,
      sequence_row.sequence_name
    );
  END LOOP;
END
$migration$;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE UPDATE ON SEQUENCES FROM anon, authenticated;

-- Private credentials remain accessible only to owner-controlled SECURITY DEFINER
-- functions; enabling RLS adds defense in depth if grants change later.
ALTER TABLE private.ministry_page_secrets ENABLE ROW LEVEL SECURITY;
