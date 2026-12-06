-- Curated content expansion for the public Bible games.
-- This migration is repository-only until applied through the approved Supabase workflow.

INSERT INTO public.game_hangman_words (word, hint, category, difficulty, bible_reference)
SELECT seed.word, seed.hint, seed.category, seed.difficulty, seed.bible_reference
FROM (VALUES
  ('CAPERNAUM', 'Ciudad de Galilea donde Jesús estableció su centro de actividad.', 'Lugar', 'easy', 'Mateo 4:13'),
  ('HEBRON', 'Ciudad donde fue sepultada Sara.', 'Lugar', 'medium', 'Génesis 23:2,19'),
  ('SAMARIA', 'Región por la que Jesús pasó al viajar hacia Galilea.', 'Lugar', 'easy', 'Juan 4:4-5'),
  ('CESAREA', 'Ciudad donde vivía Cornelio, el centurión.', 'Lugar', 'medium', 'Hechos 10:1-2'),
  ('DILUVIO', 'Juicio en tiempos de Noé que cubrió la tierra con aguas.', 'Evento', 'medium', 'Génesis 7:17-23'),
  ('EXODO', 'Salida de Israel de la esclavitud en Egipto.', 'Evento', 'medium', 'Éxodo 12:31-42'),
  ('CREACION', 'Obra de Dios descrita desde el primer capítulo de Génesis.', 'Evento', 'hard', 'Génesis 1:1'),
  ('ASCENSION', 'Jesús fue llevado al cielo delante de sus discípulos.', 'Evento', 'hard', 'Hechos 1:9-11'),
  ('GRACIA', 'Favor de Dios que no se obtiene por mérito propio.', 'Concepto', 'medium', 'Efesios 2:8-9'),
  ('FE', 'Confianza en lo que se espera y convicción de lo que no se ve.', 'Concepto', 'easy', 'Hebreos 11:1'),
  ('SABIDURIA', 'Comienza con el temor reverente del Señor.', 'Concepto', 'hard', 'Proverbios 9:10'),
  ('MISERICORDIA', 'Atributo del Señor descrito en Salmo 103:8 junto a su compasión y paciencia.', 'Concepto', 'hard', 'Salmo 103:8'),
  ('PADRENUESTRO', 'Oración modelo que Jesús enseñó a sus discípulos.', 'Enseñanza', 'medium', 'Mateo 6:9-13'),
  ('PARABOLA', 'Relato breve que comunica una enseñanza.', 'Enseñanza', 'easy', 'Marcos 4:2'),
  ('FRUTO', 'Lo que produce el Espíritu en la vida del creyente.', 'Enseñanza', 'hard', 'Gálatas 5:22-23'),
  ('MANDAMIENTO', 'Jesús resumió la ley en el amor a Dios y al prójimo.', 'Enseñanza', 'medium', 'Mateo 22:37-40'),
  ('ARPA', 'Instrumento que David tocaba para Saúl.', 'Objeto', 'easy', '1 Samuel 16:23'),
  ('HONDA', 'Arma sencilla que David usó contra Goliat.', 'Objeto', 'medium', '1 Samuel 17:40,49-50'),
  ('LAMPARA', 'Jesús enseñó que no se enciende para ponerla debajo de un almud.', 'Objeto', 'easy', 'Mateo 5:15'),
  ('TROMPETA', 'Instrumento que Israel debía tocar durante la marcha alrededor de Jericó.', 'Objeto', 'hard', 'Josué 6:4-5')
) AS seed(word, hint, category, difficulty, bible_reference)
WHERE NOT EXISTS (
  SELECT 1 FROM public.game_hangman_words existing WHERE upper(existing.word) = seed.word
);

-- The catalog contains one old city label and the unified label used by new entries.
UPDATE public.game_hangman_words SET category = 'Lugar' WHERE category = 'Ciudad';

-- Restore four legacy Memorama drafts only after both pictures and the learning prompt are complete.
UPDATE public.game_memory_cards
SET image_url = '/images/games/memory/additions/oil-flask.webp',
    match_image_url = '/images/games/memory/additions/david-anointing.webp',
    card_label = 'Objeto', match_label = 'Relato',
    match_text = 'Samuel ungió a David como rey',
    explanation = 'Samuel tomó el cuerno de aceite y ungió a David; desde aquel día el Espíritu del Señor vino sobre él.',
    bible_reference = '1 Samuel 16:12-13', difficulty = 'easy', is_active = true,
    learning_question = '¿Qué hizo Samuel cuando Dios señaló a David?',
    learning_options = '["Lo ungió con aceite", "Le entregó una corona", "Lo envió a Egipto"]'::jsonb,
    learning_answer = 'Lo ungió con aceite'
WHERE pair_name = 'Aceite de la unción';

UPDATE public.game_memory_cards
SET image_url = '/images/games/memory/additions/lyre.webp',
    match_image_url = '/images/games/memory/additions/david-playing-harp.webp',
    card_label = 'Objeto', match_label = 'Relato',
    match_text = 'David tocaba el arpa para Saúl',
    explanation = 'Cuando Saúl se sentía atormentado, David tocaba el arpa y Saúl encontraba alivio.',
    bible_reference = '1 Samuel 16:23', difficulty = 'medium', is_active = true,
    learning_question = '¿Qué instrumento tocaba David ante Saúl?',
    learning_options = '["Un arpa", "Una trompeta", "Un tambor"]'::jsonb,
    learning_answer = 'Un arpa'
WHERE pair_name = 'Arpa de David';

UPDATE public.game_memory_cards
SET image_url = '/images/games/memory/additions/sling-stone.webp',
    match_image_url = '/images/games/memory/additions/david-goliath.webp',
    card_label = 'Objeto', match_label = 'Acontecimiento',
    match_text = 'David enfrentó a Goliat con una honda y una piedra',
    explanation = 'David escogió cinco piedras lisas y se acercó al filisteo confiando en el Señor; lo venció con una sola piedra.',
    bible_reference = '1 Samuel 17:40,49-50', difficulty = 'medium', is_active = true,
    learning_question = '¿Qué usó David para vencer a Goliat?',
    learning_options = '["Una honda y una piedra", "Una espada y un escudo", "Un arco y una flecha"]'::jsonb,
    learning_answer = 'Una honda y una piedra'
WHERE pair_name = 'Honda y piedra';

UPDATE public.game_memory_cards
SET image_url = '/images/games/memory/additions/scroll-satchel.webp',
    match_image_url = '/images/games/memory/additions/damascus-road.webp',
    card_label = 'Viaje', match_label = 'Relato',
    match_text = 'Saulo encontró a Jesús camino a Damasco',
    explanation = 'Mientras Saulo viajaba a Damasco, una luz del cielo lo rodeó y oyó la voz de Jesús.',
    bible_reference = 'Hechos 9:1-9', difficulty = 'hard', is_active = true,
    learning_question = '¿A qué ciudad viajaba Saulo cuando tuvo su encuentro con Jesús?',
    learning_options = '["Damasco", "Jericó", "Antioquía"]'::jsonb,
    learning_answer = 'Damasco'
WHERE pair_name = 'Camino a Damasco';

-- Add relevant, reusable illustrations to Biblionario questions that currently have none.
UPDATE public.game_biblionario_questions SET image_url = '/images/games/memory/additions/david-goliath.webp'
WHERE id IN ('ec1f6ebc-7a8a-459e-bb25-19a2363c58cf', '649799b8-87df-4bf1-92f3-7681318f2a07');
UPDATE public.game_biblionario_questions SET image_url = '/images/games/memory/additions/sling-stone.webp'
WHERE id IN ('eaa63cc7-35f9-4578-8aec-bf5a428f7360', 'eb3dc359-01ce-421c-bd96-a5123cc3e7dd');
UPDATE public.game_biblionario_questions SET image_url = '/images/games/memory/additions/david-playing-harp.webp'
WHERE id IN ('24e671c5-a3f3-4f8f-8a31-19931fabf5cb', 'db0a1a57-23d5-4eb5-afc1-8037899baca9', 'c1d5374f-625e-49c7-a95b-369219f3a548');

-- Merge duplicate broad categories while preserving useful groups such as women, prophets and disciples.
UPDATE public.game_guess_characters
SET category = CASE category
  WHEN 'Nuevo Testamento' THEN 'Personajes del Nuevo Testamento'
  WHEN 'Conquista' THEN 'Líderes de Israel'
  WHEN 'Discípulos' THEN 'Discípulos de Jesús'
  WHEN 'Pentateuco' THEN 'Personajes del Antiguo Testamento'
  ELSE category
END
WHERE category IN ('Nuevo Testamento', 'Conquista', 'Discípulos', 'Pentateuco');

NOTIFY pgrst, 'reload schema';
