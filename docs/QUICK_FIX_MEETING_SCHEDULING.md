# Quick Fix: Meeting Scheduling Not Working

## The Most Likely Issue

The **`meetings` table doesn't exist** in your Supabase database yet.

---

## Quick Fix (5 minutes)

### Step 1: Open Supabase SQL Editor

1. Go to https://supabase.com/dashboard
2. Select your **NEXUS** project
3. Click **SQL Editor** (left sidebar)
4. Click **"New Query"**

### Step 2: Copy & Run This SQL

```sql
-- Create meetings table
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_room_id VARCHAR NOT NULL UNIQUE,
  title VARCHAR NOT NULL,
  description TEXT,
  subject VARCHAR,
  initiator_id UUID NOT NULL,
  initiator_role VARCHAR(20) NOT NULL,
  initiator_name VARCHAR NOT NULL,
  initiator_email VARCHAR,
  participant_id UUID NOT NULL,
  participant_role VARCHAR(20) NOT NULL,
  participant_name VARCHAR NOT NULL,
  participant_email VARCHAR,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration INTEGER,
  claim_id UUID,
  recording_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_meetings_initiator_id ON public.meetings(initiator_id);
CREATE INDEX IF NOT EXISTS idx_meetings_participant_id ON public.meetings(participant_id);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON public.meetings(status);
CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_at ON public.meetings(scheduled_at DESC);

-- Enable RLS
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "users_can_view_their_meetings" ON public.meetings
  FOR SELECT
  USING (initiator_id::TEXT = auth.uid()::TEXT OR participant_id::TEXT = auth.uid()::TEXT);

CREATE POLICY "authenticated_can_create_meetings" ON public.meetings
  FOR INSERT
  WITH CHECK (initiator_id::TEXT = auth.uid()::TEXT);

CREATE POLICY "users_can_update_their_meetings" ON public.meetings
  FOR UPDATE
  USING (initiator_id::TEXT = auth.uid()::TEXT OR participant_id::TEXT = auth.uid()::TEXT);

-- Create update trigger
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
```

### Step 3: Run It

1. Click **Run** or press `Ctrl+Enter`
2. Wait for "Query succeeded" message

### Step 4: Test It

1. Go back to your app
2. Refresh the page (Ctrl+R)
3. Go to Admin → Meetings
4. Try scheduling a meeting again

---

## If That Doesn't Work

### Check for Users

The system needs **users** in your database to schedule meetings with.

Run this query:
```sql
SELECT id, full_name, email, phone, role 
FROM public.profiles 
WHERE role = 'user';
```

If you see 0 rows, you need to add test users:

```sql
-- Add a test user to profiles table
-- First, find your auth user ID:
SELECT id, email FROM auth.users LIMIT 5;

-- Then add a profiles record with that ID
INSERT INTO public.profiles (id, full_name, email, phone, role, is_kyc_done) 
VALUES (
  'YOUR_AUTH_USER_ID_HERE',
  'Test User',
  'user@example.com',
  '+91 98765 43210',
  'user',
  true
)
ON CONFLICT (id) DO NOTHING;
```

---

## Debug in Browser

Open your browser **Console** (F12) and look for error messages when you try to schedule a meeting. The exact error will tell you what's wrong.

Common errors:
- `relation "meetings" does not exist` → Run the SQL above
- `permission denied` → RLS policy issue (run full SQL above)
- `null value in column` → Missing required data

---

## Files Modified

✅ `ScheduleMeetingDialog.tsx` - Better error messages
✅ `MeetingsTable.tsx` - Fixed compilation error
✅ `meetings.ts` - Better error handling

## Try This Now:

1. Run the SQL migration
2. Refresh your browser
3. Try scheduling a meeting
4. If it fails, check browser console for exact error
5. Report the error message for specific help

---

**Most Common Fix**: Just run the CREATE TABLE SQL in Supabase SQL Editor. That's 90% of the issue!
