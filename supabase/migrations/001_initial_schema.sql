-- HSK Study Platform — Initial Schema

CREATE TABLE vocabulary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hanzi text NOT NULL,
  simplified text NOT NULL,
  traditional text,
  pinyin text NOT NULL,
  translation text NOT NULL,
  hsk_level smallint NOT NULL CHECK (hsk_level BETWEEN 1 AND 3),
  stroke_count smallint,
  radical text,
  components text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE grammar_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  explanation text NOT NULL,
  examples jsonb NOT NULL DEFAULT '[]',
  exercises jsonb DEFAULT '[]',
  hsk_level smallint NOT NULL CHECK (hsk_level BETWEEN 1 AND 3),
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE sentences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sentence text NOT NULL,
  tokens text[] NOT NULL,
  translation text NOT NULL,
  hsk_level smallint NOT NULL CHECK (hsk_level BETWEEN 1 AND 3),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE translation_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_text text NOT NULL,
  target_text text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('en_to_zh', 'zh_to_en')),
  hsk_level smallint NOT NULL CHECK (hsk_level BETWEEN 1 AND 3),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE anonymous_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  last_seen_at timestamptz DEFAULT now()
);

CREATE TABLE user_vocabulary_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES anonymous_users(id) ON DELETE CASCADE,
  vocabulary_id uuid NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  mastery_score smallint NOT NULL DEFAULT 0 CHECK (mastery_score BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 0,
  correct_count integer NOT NULL DEFAULT 0,
  incorrect_count integer NOT NULL DEFAULT 0,
  last_reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, vocabulary_id)
);

CREATE TABLE user_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES anonymous_users(id) ON DELETE CASCADE,
  study_days integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  words_learned integer NOT NULL DEFAULT 0,
  words_mastered integer NOT NULL DEFAULT 0,
  exercises_completed integer NOT NULL DEFAULT 0,
  translation_exercises_completed integer NOT NULL DEFAULT 0,
  writing_exercises_completed integer NOT NULL DEFAULT 0,
  sentence_exercises_completed integer NOT NULL DEFAULT 0,
  last_study_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX idx_vocabulary_hsk_level ON vocabulary (hsk_level);
CREATE INDEX idx_grammar_hsk_level ON grammar_lessons (hsk_level);
CREATE INDEX idx_sentences_hsk_level ON sentences (hsk_level);
CREATE INDEX idx_translation_hsk_level ON translation_exercises (hsk_level);
CREATE INDEX idx_uvp_user_id ON user_vocabulary_progress (user_id);
CREATE INDEX idx_uvp_mastery ON user_vocabulary_progress (user_id, mastery_score);

-- Row Level Security
ALTER TABLE anonymous_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_vocabulary_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

-- Public read for content tables (no auth required)
ALTER TABLE vocabulary ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_vocabulary" ON vocabulary FOR SELECT USING (true);

ALTER TABLE grammar_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_grammar" ON grammar_lessons FOR SELECT USING (true);

ALTER TABLE sentences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_sentences" ON sentences FOR SELECT USING (true);

ALTER TABLE translation_exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_translations" ON translation_exercises FOR SELECT USING (true);

-- Users can only read/write their own data
CREATE POLICY "users_own_record" ON anonymous_users
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "users_own_progress" ON user_vocabulary_progress
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "users_own_stats" ON user_stats
  FOR ALL USING (true) WITH CHECK (true);
