INSERT INTO rao_en.wikidata_properties (property_id, label, description, status)
VALUES
  ('P31', 'instance of', 'That class of which this subject is a particular example and member.', 'known'),
  ('P279', 'subclass of', 'All instances of this class are instances of that class.', 'known'),
  ('P1889', 'different from', 'The subject and object are known to be different entities.', 'known'),
  ('P856', 'official website', 'URL of the official website for the subject.', 'known'),
  ('P18', 'image', 'Image depicting the subject.', 'known'),
  ('P274', 'chemical formula', 'Chemical formula of the subject.', 'known'),
  ('P577', 'publication date', 'Date or point in time when a work was first published or released.', 'known')
ON CONFLICT (property_id) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description,
  status = EXCLUDED.status;
