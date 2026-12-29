-- Drop existing table and policies if they exist
DROP TABLE IF EXISTS claim_timeline CASCADE;

-- Create claim_timeline table for tracking claim updates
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

-- Create indexes for faster queries
CREATE INDEX idx_claim_timeline_claim_id ON claim_timeline(claim_id);
CREATE INDEX idx_claim_timeline_timestamp ON claim_timeline(timestamp DESC);

-- Enable RLS
ALTER TABLE claim_timeline ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Allow authenticated users to view timeline for their claims
CREATE POLICY "Users can view timeline for their claims" ON claim_timeline
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM claims c
      WHERE c.id = claim_timeline.claim_id
      AND c.user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'company'
    )
  );

-- RLS Policy: Allow company users to insert timeline events
CREATE POLICY "Company users can insert timeline events" ON claim_timeline
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'company'
    )
  );

-- RLS Policy: Allow company users to update timeline events
CREATE POLICY "Company users can update timeline events" ON claim_timeline
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'company'
    )
  );

-- RLS Policy: Allow company users to delete timeline events
CREATE POLICY "Company users can delete timeline events" ON claim_timeline
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role = 'company'
    )
  );
