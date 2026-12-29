-- Meetings Table Migration
-- Run this in your Supabase Query Editor to set up the meetings table

-- Create meetings table
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Core meeting details
  meeting_room_id VARCHAR NOT NULL UNIQUE,
  title VARCHAR NOT NULL,
  description TEXT,
  subject VARCHAR,
  
  -- Participants
  initiator_id UUID NOT NULL,
  initiator_role VARCHAR(20) NOT NULL CHECK (initiator_role IN ('user', 'company')),
  initiator_name VARCHAR NOT NULL,
  initiator_email VARCHAR,
  
  participant_id UUID NOT NULL,
  participant_role VARCHAR(20) NOT NULL CHECK (participant_role IN ('user', 'company')),
  participant_name VARCHAR NOT NULL,
  participant_email VARCHAR,
  
  -- Meeting status and timing
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration INTEGER, -- in minutes
  
  -- Related entities
  claim_id UUID,
  recording_url TEXT,
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_meetings_initiator_id ON public.meetings(initiator_id);
CREATE INDEX IF NOT EXISTS idx_meetings_participant_id ON public.meetings(participant_id);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON public.meetings(status);
CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_at ON public.meetings(scheduled_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_claim_id ON public.meetings(claim_id);
CREATE INDEX IF NOT EXISTS idx_meetings_initiator_participant ON public.meetings(initiator_id, participant_id);

-- Enable RLS (Row Level Security)
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can see meetings they're involved in
CREATE POLICY "Users can view their own meetings" ON public.meetings
  FOR SELECT
  USING (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  );

-- RLS Policy: Users can insert meetings they initiate
CREATE POLICY "Users can create meetings" ON public.meetings
  FOR INSERT
  WITH CHECK (
    initiator_id::TEXT = auth.uid()::TEXT
  );

-- RLS Policy: Users can update meetings they're involved in
CREATE POLICY "Users can update their meetings" ON public.meetings
  FOR UPDATE
  USING (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  )
  WITH CHECK (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  );

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_meetings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE PLPGSQL;

CREATE TRIGGER meetings_updated_at_trigger
BEFORE UPDATE ON public.meetings
FOR EACH ROW
EXECUTE FUNCTION update_meetings_updated_at();
