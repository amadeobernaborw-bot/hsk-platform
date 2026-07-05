-- HSK Study Platform — Admin write access for content tables
-- Admin auth is a cookie checked by middleware.ts, not a Supabase Auth session, so
-- there is no auth.uid() to scope these policies to. Writes from the admin panel
-- go through the anon client, which until now only had public_read_* (SELECT).
-- This mirrors the existing USING(true)/WITH CHECK(true) pattern used for
-- user_vocabulary_progress / user_stats — protection is enforced at the app layer.

CREATE POLICY "public_write_vocabulary" ON vocabulary
  FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_vocabulary" ON vocabulary
  FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_vocabulary" ON vocabulary
  FOR DELETE USING (true);

CREATE POLICY "public_write_grammar" ON grammar_lessons
  FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_grammar" ON grammar_lessons
  FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_grammar" ON grammar_lessons
  FOR DELETE USING (true);

CREATE POLICY "public_write_sentences" ON sentences
  FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_sentences" ON sentences
  FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_sentences" ON sentences
  FOR DELETE USING (true);

CREATE POLICY "public_write_translations" ON translation_exercises
  FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update_translations" ON translation_exercises
  FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "public_delete_translations" ON translation_exercises
  FOR DELETE USING (true);
