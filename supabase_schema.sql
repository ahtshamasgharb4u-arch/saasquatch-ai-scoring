-- Run this in your Supabase SQL editor before starting the API
-- Project: saasquatch-ai-scoring

CREATE TABLE IF NOT EXISTS scored_leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain      TEXT NOT NULL,
  business    JSONB NOT NULL,
  score       INT NOT NULL CHECK (score >= 0 AND score <= 100),
  tier        TEXT NOT NULL CHECK (tier IN ('hot', 'warm', 'cold')),
  rationale   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast filtering
CREATE INDEX IF NOT EXISTS idx_scored_leads_domain    ON scored_leads(domain);
CREATE INDEX IF NOT EXISTS idx_scored_leads_score     ON scored_leads(score DESC);
CREATE INDEX IF NOT EXISTS idx_scored_leads_tier      ON scored_leads(tier);
CREATE INDEX IF NOT EXISTS idx_scored_leads_created   ON scored_leads(created_at DESC);

-- Optional: enable Row Level Security (if using Supabase Auth)
-- ALTER TABLE scored_leads ENABLE ROW LEVEL SECURITY;
