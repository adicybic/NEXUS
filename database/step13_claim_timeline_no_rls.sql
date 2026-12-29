-- TEMPORARY: Create claim_timeline table WITHOUT RLS for testing
-- Run this if the RLS version is causing issues

DROP TABLE IF EXISTS claim_timeline CASCADE;

CREATE TABLE claim_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  updated_by VARCHAR(255),
  event_type VARCHAR(50) NOT NULL DEFAULT 'note',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT valid_event_type CHECK (event_type IN ('status_change', 'note', 'document', 'surveyor', 'payment', 'appeal'))
);

-- Create indexes
CREATE INDEX idx_claim_timeline_claim_id ON claim_timeline(claim_id);
CREATE INDEX idx_claim_timeline_timestamp ON claim_timeline(timestamp DESC);

-- IMPORTANT: After testing, enable RLS with proper policies
-- ALTER TABLE claim_timeline ENABLE ROW LEVEL SECURITY;
