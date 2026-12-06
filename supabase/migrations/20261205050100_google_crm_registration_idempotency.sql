-- Retry protection applied after initial CRM registration migration.
ALTER TABLE private.crm_registration_ownership ADD COLUMN IF NOT EXISTS payload_hash text;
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
 SELECT member_id INTO target FROM private.crm_registration_ownership WHERE user_id=u.id AND payload_hash=md5(payload::text);
 IF target IS NOT NULL AND target=p.member_id THEN RETURN target; END IF;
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
 INSERT INTO private.crm_registration_ownership(user_id,member_id,payload_hash) VALUES(u.id,target,md5(payload::text)) ON CONFLICT(user_id) DO UPDATE SET completed_at=now(),payload_hash=excluded.payload_hash WHERE crm_registration_ownership.member_id=excluded.member_id;
 UPDATE public.profiles SET member_id=target,email=u.email WHERE id=u.id;
 RETURN target;
END $$;
REVOKE ALL ON FUNCTION public.complete_my_crm_registration(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.complete_my_crm_registration(jsonb) TO authenticated;
