-- HSK Study Platform — Student auth (email/password via Supabase Auth)
-- Replaces the anonymous_users system with real accounts backed by auth.users.

-- Repoint FKs from anonymous_users to auth.users
ALTER TABLE user_vocabulary_progress
  DROP CONSTRAINT user_vocabulary_progress_user_id_fkey,
  ADD CONSTRAINT user_vocabulary_progress_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;

ALTER TABLE user_stats
  DROP CONSTRAINT user_stats_user_id_fkey,
  ADD CONSTRAINT user_stats_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;

DROP TABLE anonymous_users;

-- Auto-create a user_stats row whenever a new auth user signs up
CREATE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_stats (user_id) VALUES (new.id);
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Tighten RLS: real auth now exists, so enforce per-user ownership
DROP POLICY "users_own_progress" ON user_vocabulary_progress;
CREATE POLICY "users_own_progress" ON user_vocabulary_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY "users_own_stats" ON user_stats;
CREATE POLICY "users_own_stats" ON user_stats
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
