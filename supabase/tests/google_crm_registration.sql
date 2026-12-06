BEGIN;
DO $test$
DECLARE uid uuid:=gen_random_uuid(); mid uuid; again uuid; before_count integer; rejected boolean; payload jsonb:='{"first_name":"Prueba","last_name":"Registro","phone":"0991234567","consent":true}'::jsonb;
BEGIN
 INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data,raw_app_meta_data) VALUES(uid,'crm-qa-'||uid||'@example.invalid',now(),'{"full_name":"Prueba Registro"}','{"provider":"google"}');
 PERFORM set_config('request.jwt.claim.sub',uid::text,true);
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=uid AND email IS NOT NULL AND first_name IS NOT NULL) THEN RAISE EXCEPTION 'Profile incomplete'; END IF;
 SELECT count(*) INTO before_count FROM public.members;
 mid:=public.complete_my_crm_registration(payload);
 again:=public.complete_my_crm_registration(payload);
 IF mid<>again OR (SELECT count(*) FROM public.members)<>before_count+1 THEN RAISE EXCEPTION 'Repeat duplicated member'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=uid AND member_id=mid AND role='guest') THEN RAISE EXCEPTION 'Link/role incorrect'; END IF;
 rejected:=false;BEGIN PERFORM public.complete_my_crm_registration(payload||'{"role":"admin"}');EXCEPTION WHEN OTHERS THEN rejected:=true;END;
 IF NOT rejected THEN RAISE EXCEPTION 'Forbidden role accepted'; END IF;
 rejected:=false;BEGIN UPDATE public.profiles SET role='admin',roles=ARRAY['admin']::public.user_role[] WHERE id=uid;EXCEPTION WHEN OTHERS THEN rejected:=true;END;
 IF NOT rejected THEN RAISE EXCEPTION 'Privilege escalation accepted'; END IF;
 -- Prior member found by verified email must retain unseen optional data.
 PERFORM set_config('request.jwt.claim.sub','',true);PERFORM set_config('request.jwt.claims','{}',true);
 uid:=gen_random_uuid();
 INSERT INTO auth.users(id,email,email_confirmed_at,raw_user_meta_data) VALUES(uid,'crm-qa-'||uid||'@example.invalid',now(),'{"full_name":"Prueba Previa"}');
 INSERT INTO public.members(first_name,last_name,address,birth_date,is_studying,is_leader) VALUES('Prueba','Previa','Conservar domicilio','2000-01-01',true,false) RETURNING id INTO mid;
 INSERT INTO public.member_emails(member_id,email) VALUES(mid,'crm-qa-'||uid||'@example.invalid');
 PERFORM set_config('request.jwt.claim.sub',uid::text,true);PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated')::text,true);
 again:=public.complete_my_crm_registration(payload);
 again:=public.complete_my_crm_registration(payload);
 IF again<>mid OR NOT EXISTS(SELECT 1 FROM public.members WHERE id=mid AND address='Conservar domicilio' AND birth_date='2000-01-01' AND is_studying=true) THEN RAISE EXCEPTION 'Prior data lost'; END IF;
 PERFORM set_config('request.jwt.claim.sub','',true);PERFORM set_config('request.jwt.claims','{}',true);
 rejected:=false;BEGIN PERFORM public.complete_my_crm_registration(payload);EXCEPTION WHEN OTHERS THEN rejected:=true;END;
 IF NOT rejected THEN RAISE EXCEPTION 'Anonymous accepted'; END IF;
END $test$;
ROLLBACK;
