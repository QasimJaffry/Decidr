-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Decisions table
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_statement TEXT NOT NULL,
  domain TEXT NOT NULL CHECK (domain IN ('engineering', 'startup', 'hiring', 'general')),
  constraints TEXT,
  risk_tolerance INTEGER NOT NULL CHECK (risk_tolerance >= 0 AND risk_tolerance <= 100),
  options JSONB NOT NULL DEFAULT '[]',
  criteria JSONB NOT NULL DEFAULT '[]',
  result JSONB NOT NULL,
  share_token TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_decisions_user_id ON decisions(user_id);
CREATE INDEX idx_decisions_created_at ON decisions(created_at DESC);
CREATE INDEX idx_decisions_share_token ON decisions(share_token) WHERE share_token IS NOT NULL;

-- Usage tracking (for free tier limit: 5 decisions/month)
CREATE TABLE usage (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period TEXT NOT NULL, -- 'YYYY-MM'
  decisions_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period)
);

-- Subscriptions (Stripe customer/plan)
CREATE TABLE subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own decisions" ON decisions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can read own usage" ON usage
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service can upsert usage" ON usage
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can read own subscription" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Public read for shared decisions (by share_token, no auth)
CREATE POLICY "Public read shared decisions" ON decisions
  FOR SELECT USING (share_token IS NOT NULL);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER decisions_updated_at
  BEFORE UPDATE ON decisions
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();
