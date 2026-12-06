-- Account creation and CRM self-registration: identity comes exclusively from auth.uid().
CREATE TABLE private.crm_registration_ownership (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 member_id uuid NOT NULL UNIQUE REFERENCES public.members(id) ON DELETE CASCADE,
 completed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.crm_registration_ownership ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.crm_registration_ownership FROM PUBLIC, anon, authenticated;

-- Narrow exception for verified self-service fields; all privilege protections remain.
DO $migration$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.protect_profile_access_fields()'::regprocedure) INTO definition;
 definition := replace(definition,
 'IF access_changed AND NOT public.current_user_is_active_admin() THEN',
 $replace$IF access_changed AND NOT public.current_user_is_active_admin()
 AND NOT (
   TG_OP = 'UPDATE' AND NEW.id = auth.uid()
   AND (to_jsonb(NEW) - ARRAY['member_id','email','updated_at']) = (to_jsonb(OLD) - ARRAY['member_id','email','updated_at'])
   AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND NEW.email = u.email)
   AND (NEW.member_id IS NOT DISTINCT FROM OLD.member_id OR EXISTS (
     SELECT 1 FROM private.crm_registration_ownership o WHERE o.user_id = auth.uid() AND o.member_id = NEW.member_id
   ))
 ) THEN$replace$);
 IF definition NOT LIKE '%crm_registration_ownership%' THEN RAISE EXCEPTION 'Unexpected profile protection definition'; END IF;
 EXECUTE definition;
END $migration$;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.profiles(id,first_name,last_name,email,photo_url,role,roles)
 VALUES(NEW.id,coalesce(nullif(NEW.raw_user_meta_data->>'first_name',''),nullif(NEW.raw_user_meta_data->>'given_name',''),split_part(NEW.raw_user_meta_data->>'full_name',' ',1)),
 coalesce(nullif(NEW.raw_user_meta_data->>'last_name',''),nullif(NEW.raw_user_meta_data->>'family_name',''),nullif(regexp_replace(NEW.raw_user_meta_data->>'full_name','^[^ ]+ *',''),'')),NEW.email,NEW.raw_user_meta_data->>'avatar_url','guest',ARRAY['guest']::public.user_role[])
 ON CONFLICT(id) DO NOTHING;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.ensure_my_profile() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE u auth.users;
BEGIN
 SELECT * INTO u FROM auth.users WHERE id=auth.uid();
 IF u.id IS NULL THEN RAISE EXCEPTION 'Inicia sesión nuevamente.' USING ERRCODE='42501'; END IF;
 INSERT INTO public.profiles(id,email,first_name,last_name,photo_url,role,roles)
 VALUES(u.id,u.email,coalesce(u.raw_user_meta_data->>'first_name',u.raw_user_meta_data->>'given_name',split_part(u.raw_user_meta_data->>'full_name',' ',1)),coalesce(u.raw_user_meta_data->>'last_name',u.raw_user_meta_data->>'family_name',nullif(regexp_replace(u.raw_user_meta_data->>'full_name','^[^ ]+ *',''),'')),u.raw_user_meta_data->>'avatar_url','guest',ARRAY['guest']::public.user_role[]) ON CONFLICT(id) DO NOTHING;
 IF u.email_confirmed_at IS NOT NULL THEN
 UPDATE public.profiles SET email=u.email WHERE id=u.id AND email IS DISTINCT FROM u.email;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.ensure_my_profile() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_profile() TO authenticated;

CREATE OR REPLACE FUNCTION public.complete_my_crm_registration(payload jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE u auth.users; p public.profiles; target uuid; matches integer; k text; v text;
BEGIN
 SELECT * INTO u FROM auth.users WHERE id=auth.uid();
 IF u.id IS NULL OR u.email_confirmed_at IS NULL THEN RAISE EXCEPTION 'Necesitas una cuenta con correo verificado.' USING ERRCODE='42501'; END IF;
 PERFORM public.ensure_my_profile();
 SELECT * INTO p FROM public.profiles WHERE id=u.id FOR UPDATE;
 IF p.banned IS TRUE THEN RAISE EXCEPTION 'Cuenta suspendida.' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(payload) <> 'object' OR payload IS NULL THEN RAISE EXCEPTION 'Ficha inválida.'; END IF;
 FOR k,v IN SELECT key,value FROM jsonb_each_text(payload) LOOP
  IF k <> ALL(ARRAY['first_name','last_name','phone','phone_country_code','birth_date','dni','gender','marital_status','birth_place','address','education_level','is_studying','conversion_date','baptism_date','dedicated_verse','emergency_contact_name','emergency_contact_phone','medical_notes','consent']) OR length(v)>1000 THEN RAISE EXCEPTION 'La ficha contiene campos no permitidos.'; END IF;
 END LOOP;
 IF coalesce(payload->>'consent','false')<>'true' OR length(trim(coalesce(payload->>'first_name','')))=0 OR length(trim(coalesce(payload->>'last_name','')))=0 OR coalesce(payload->>'phone','') !~ '^[+0-9 ()-]{6,25}$' THEN RAISE EXCEPTION 'Completa nombre, apellidos, teléfono y confirmación.'; END IF;
 FOREACH k IN ARRAY ARRAY['birth_date','conversion_date','baptism_date'] LOOP
  IF nullif(payload->>k,'') IS NOT NULL AND ((payload->>k)::date > current_date OR (payload->>k)::date < '1900-01-01'::date) THEN RAISE EXCEPTION 'Revisa las fechas de la ficha.'; END IF;
 END LOOP;
 IF coalesce(payload->>'gender','') NOT IN ('','Masculino','Femenino','Otro') THEN RAISE EXCEPTION 'Revisa el género seleccionado.'; END IF;
 -- Serialize email claims as well as duplicate submissions for the same account.
 PERFORM pg_advisory_xact_lock(hashtextextended(lower(trim(u.email)),0));
 target:=p.member_id;
 IF target IS NULL THEN
  SELECT count(*),(array_agg(member_id))[1] INTO matches,target FROM public.member_emails WHERE lower(trim(email))=lower(trim(u.email));
  IF matches>1 THEN RAISE EXCEPTION 'Hay fichas coincidentes. Solicita revisión al administrador.'; END IF;
  IF target IS NOT NULL AND EXISTS(SELECT 1 FROM public.profiles WHERE member_id=target AND id<>u.id) THEN RAISE EXCEPTION 'La ficha requiere revisión del administrador.'; END IF;
 END IF;
 IF target IS NULL THEN
  INSERT INTO public.members(first_name,last_name,is_leader) VALUES(trim(payload->>'first_name'),trim(payload->>'last_name'),false) RETURNING id INTO target;
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.members WHERE id=target AND deleted_at IS NULL) THEN RAISE EXCEPTION 'La ficha requiere revisión del administrador.'; END IF;
 UPDATE public.members SET first_name=trim(payload->>'first_name'),last_name=trim(payload->>'last_name'),phone=trim(payload->>'phone'),phone_country_code=coalesce(nullif(payload->>'phone_country_code',''),'+593'),
 birth_date=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'birth_date','')::date,birth_date) ELSE nullif(payload->>'birth_date','')::date END,dni=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'dni',''),dni) ELSE nullif(payload->>'dni','') END,gender=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'gender',''),gender) ELSE nullif(payload->>'gender','') END,marital_status=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'marital_status',''),marital_status) ELSE nullif(payload->>'marital_status','') END,birth_place=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'birth_place',''),birth_place) ELSE nullif(payload->>'birth_place','') END,address=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'address',''),address) ELSE nullif(payload->>'address','') END,education_level=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'education_level',''),education_level) ELSE nullif(payload->>'education_level','') END,is_studying=CASE WHEN p.member_id IS NULL THEN coalesce(is_studying,false) OR coalesce((payload->>'is_studying')::boolean,false) ELSE coalesce((payload->>'is_studying')::boolean,false) END,conversion_date=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'conversion_date','')::date,conversion_date) ELSE nullif(payload->>'conversion_date','')::date END,baptism_date=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'baptism_date','')::date,baptism_date) ELSE nullif(payload->>'baptism_date','')::date END,dedicated_verse=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'dedicated_verse',''),dedicated_verse) ELSE nullif(payload->>'dedicated_verse','') END,emergency_contact_name=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'emergency_contact_name',''),emergency_contact_name) ELSE nullif(payload->>'emergency_contact_name','') END,emergency_contact_phone=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'emergency_contact_phone',''),emergency_contact_phone) ELSE nullif(payload->>'emergency_contact_phone','') END,medical_notes=CASE WHEN p.member_id IS NULL THEN coalesce(nullif(payload->>'medical_notes',''),medical_notes) ELSE nullif(payload->>'medical_notes','') END WHERE id=target;
 IF EXISTS(SELECT 1 FROM public.member_emails WHERE lower(trim(email))=lower(trim(u.email)) AND member_id<>target) THEN RAISE EXCEPTION 'El correo requiere revisión del administrador.'; END IF;
 INSERT INTO public.member_emails(member_id,email) SELECT target,u.email WHERE NOT EXISTS(SELECT 1 FROM public.member_emails WHERE lower(trim(email))=lower(trim(u.email)));
 INSERT INTO private.crm_registration_ownership(user_id,member_id) VALUES(u.id,target) ON CONFLICT(user_id) DO UPDATE SET completed_at=now() WHERE crm_registration_ownership.member_id=excluded.member_id;
 UPDATE public.profiles SET member_id=target,email=u.email WHERE id=u.id;
 RETURN target;
END $$;
REVOKE ALL ON FUNCTION public.complete_my_crm_registration(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.complete_my_crm_registration(jsonb) TO authenticated;

-- Repair only absent account display fields; never roles or existing CRM links.
ALTER TABLE public.profiles DISABLE TRIGGER protect_profile_access_fields;
UPDATE public.profiles p SET email=coalesce(nullif(p.email,''),u.email),first_name=coalesce(nullif(p.first_name,''),u.raw_user_meta_data->>'given_name',split_part(u.raw_user_meta_data->>'full_name',' ',1)),last_name=coalesce(nullif(p.last_name,''),u.raw_user_meta_data->>'family_name',nullif(regexp_replace(u.raw_user_meta_data->>'full_name','^[^ ]+ *',''),'')) FROM auth.users u WHERE p.id=u.id AND (nullif(p.email,'') IS NULL OR nullif(p.first_name,'') IS NULL OR nullif(p.last_name,'') IS NULL);
ALTER TABLE public.profiles ENABLE TRIGGER protect_profile_access_fields;
