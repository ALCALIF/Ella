-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/rbzdkgdhounblngjzkcd/sql)

CREATE TABLE IF NOT EXISTS forgiveness_responses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  answer TEXT NOT NULL,
  condition_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS spin_gifts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gift TEXT NOT NULL,
  custom_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS page_visits (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  path TEXT NOT NULL,
  user_agent TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Allow public inserts & reads via the API key (or use service_role key in Vercel)
ALTER TABLE forgiveness_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE spin_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for anon" ON forgiveness_responses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON spin_gifts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON page_visits FOR ALL USING (true) WITH CHECK (true);

