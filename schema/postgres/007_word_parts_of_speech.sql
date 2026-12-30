ALTER TABLE rao_en.words
  ADD COLUMN IF NOT EXISTS part_of_speech TEXT;

UPDATE rao_en.words
   SET part_of_speech = 'verb'
 WHERE normalized_spelling IN (
   'create', 'creates', 'created', 'creating', 'make', 'bring', 'cause', 'become',
   'manufacture', 'be', 'have', 'do', 'go', 'get', 'take', 'give', 'use', 'say',
   'live', 'own', 'act', 'build', 'come', 'find', 'send', 'need', 'speak', 'write'
 );

UPDATE rao_en.words
   SET part_of_speech = 'noun'
 WHERE normalized_spelling IN ('something', 'elements', 'existence', 'product');

UPDATE rao_en.words
   SET part_of_speech = 'adjective'
 WHERE normalized_spelling IN ('new', 'other', 'man-made');

UPDATE rao_en.words
   SET part_of_speech = 'preposition'
 WHERE normalized_spelling IN ('from', 'into', 'to');

UPDATE rao_en.words
   SET part_of_speech = 'article'
 WHERE normalized_spelling = 'a';
