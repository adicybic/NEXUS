# Meeting Scheduling - Setup & Troubleshooting Guide

## Issue: "Failed to schedule meeting"

This guide will help you debug and fix the meeting scheduling issue.

---

## Step 1: Check the Browser Console

1. Open your browser (Chrome, Firefox, Safari)
2. Press `F12` or right-click → "Inspect"
3. Go to the **Console** tab
4. Try scheduling a meeting again
5. Look for error messages - they will show exactly what went wrong

Common errors you might see:
- `relation "meetings" does not exist` → Database table not created
- `permission denied` → RLS policies blocking access
- `null value in column` → Missing required data

---

## Step 2: Verify Database Table Exists

### Check if meetings table exists:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your NEXUS project
3. Go to **Table Editor** (left sidebar)
4. Look for a `meetings` table

**If the table exists**, skip to Step 3.

**If the table doesn NOT exist**, follow the SQL setup below.

---

## Step 3: Create the Meetings Table

### Option A: Using SQL Editor (Recommended)

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Copy and paste the entire SQL below:

```sql
-- ============================================
-- CREATE MEETINGS TABLE
-- ============================================

-- Drop existing table if needed (ONLY if you want to reset)
-- DROP TABLE IF EXISTS public.meetings CASCADE;

-- Create meetings table
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Meeting identification
  meeting_room_id VARCHAR NOT NULL UNIQUE,
  title VARCHAR NOT NULL,
  description TEXT,
  subject VARCHAR,
  
  -- Initiator (company representative)
  initiator_id UUID NOT NULL,
  initiator_role VARCHAR(20) NOT NULL CHECK (initiator_role IN ('user', 'company')),
  initiator_name VARCHAR NOT NULL,
  initiator_email VARCHAR,
  
  -- Participant (user)
  participant_id UUID NOT NULL,
  participant_role VARCHAR(20) NOT NULL CHECK (participant_role IN ('user', 'company')),
  participant_name VARCHAR NOT NULL,
  participant_email VARCHAR,
  
  -- Status and timing
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration INTEGER,
  
  -- Related records
  claim_id UUID,
  recording_url TEXT,
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_meetings_initiator_id 
  ON public.meetings(initiator_id);

CREATE INDEX IF NOT EXISTS idx_meetings_participant_id 
  ON public.meetings(participant_id);

CREATE INDEX IF NOT EXISTS idx_meetings_status 
  ON public.meetings(status);

CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_at 
  ON public.meetings(scheduled_at DESC);

CREATE INDEX IF NOT EXISTS idx_meetings_claim_id 
  ON public.meetings(claim_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- ============================================
-- CREATE RLS POLICIES
-- ============================================

-- Policy 1: Users can view meetings they're part of
DROP POLICY IF EXISTS "users_can_view_their_meetings" ON public.meetings;
CREATE POLICY "users_can_view_their_meetings" ON public.meetings
  FOR SELECT
  USING (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  );

-- Policy 2: Authenticated users can create meetings
DROP POLICY IF EXISTS "authenticated_can_create_meetings" ON public.meetings;
CREATE POLICY "authenticated_can_create_meetings" ON public.meetings
  FOR INSERT
  WITH CHECK (
    initiator_id::TEXT = auth.uid()::TEXT
  );

-- Policy 3: Users can update their own meetings
DROP POLICY IF EXISTS "users_can_update_their_meetings" ON public.meetings;
CREATE POLICY "users_can_update_their_meetings" ON public.meetings
  FOR UPDATE
  USING (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  )
  WITH CHECK (
    initiator_id::TEXT = auth.uid()::TEXT OR 
    participant_id::TEXT = auth.uid()::TEXT
  );

-- ============================================
-- CREATE TRIGGER FOR updated_at
-- ============================================

DROP TRIGGER IF EXISTS meetings_updated_at_trigger ON public.meetings;
DROP FUNCTION IF EXISTS update_meetings_updated_at();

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

-- ============================================
-- VERIFY TABLE CREATED
-- ============================================

-- Check table exists
SELECT EXISTS(
  SELECT 1 FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'meetings'
) as table_exists;

-- Check RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'meetings';
```

4. Click **Run** (or press `Ctrl+Enter`)
5. You should see `Query succeeded` at the bottom
6. If you see any errors, note them down for Step 5 below

---

## Step 4: Verify User Profiles Exist

For the scheduling form to work, users must exist in the `profiles` table with their data.

### Check profile data:

1. In Supabase, go to **SQL Editor**
2. Run this query:

```sql
SELECT id, full_name, email, phone, role 
FROM public.profiles 
WHERE role = 'user' 
LIMIT 10;
```

3. You should see at least one user row

**If you see users**, great! Move to Step 5.

**If you see NO users**, you need to add test data. Run:

```sql
-- Get your auth user ID first (replace 'your-email@example.com' with your actual email)
SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

-- Then insert a test user profile (replace the UUID with your actual ID)
INSERT INTO public.profiles (
  id, 
  full_name, 
  email, 
  phone, 
  role, 
  is_kyc_done, 
  created_at
) VALUES (
  'actual-user-uuid-here',
  'John Doe',
  'john@example.com',
  '+91 98765 43210',
  'user',
  true,
  NOW()
)
ON CONFLICT (id) DO NOTHING;
```

---

## Step 5: Verify RLS Policies

Press `F12` → Console and run this test:

```javascript
// Test: Can we see users in the dropdown?
const { data, error } = await supabase
  .from("profiles")
  .select("id, full_name, email, phone")
  .eq("role", "user")
  .limit(5);

console.log("Users found:", data);
console.log("Error:", error);
```

You should see an array of users. If you see an error, note it down.

---

## Step 6: Test Meeting Creation Directly

In browser console, test creating a meeting:

```javascript
// Replace with actual IDs from your database
const createdMeeting = await supabase
  .from("meetings")
  .insert({
    meeting_room_id: "test-room-" + Date.now(),
    title: "Test Meeting",
    description: "Testing",
    initiator_id: "COMPANY_USER_ID_HERE",
    initiator_role: "company",
    initiator_name: "Test Company",
    initiator_email: "company@test.com",
    participant_id: "USER_ID_HERE",
    participant_role: "user",
    participant_name: "Test User",
    participant_email: "user@test.com",
    status: "scheduled",
    scheduled_at: new Date().toISOString(),
  })
  .select();

console.log("Created:", createdMeeting);
```

If successful, you'll see the meeting data. If not, note the error.

---

## Common Issues & Solutions

### Issue 1: "relation 'meetings' does not exist"
**Solution**: The database table wasn't created. 
- Go back to Step 3 and run the CREATE TABLE SQL

### Issue 2: "permission denied for schema public"
**Solution**: RLS policy blocking access.
- Check that your auth user ID matches the initiator_id
- Run the RLS test in Step 6

### Issue 3: Users dropdown is empty
**Solution**: No users exist in the profiles table.
- Go to Step 4 and add test users
- Make sure they have role = 'user'

### Issue 4: "null value in column 'title' violates not-null constraint"
**Solution**: Form validation not working or title is empty
- Check your browser sends the title
- Open DevTools Network tab and check request body

### Issue 5: Meeting appears in database but not in the UI
**Solution**: Conversion from snake_case to camelCase might be failing
- Check browser console for TypeScript errors
- Refresh the page (Ctrl+Shift+R for hard refresh)

---

## Step 7: Test the UI

1. Log in as a company user
2. Go to Admin → **Meetings** (left sidebar)
3. Click **"Schedule Meeting"** button
4. You should see users in the dropdown
5. Fill in all fields
6. Click **"Schedule Meeting"**

**If it works**:
- You'll see a success toast message
- Meeting will appear in the table below
- The form will reset

**If it fails**:
- Check browser console (F12 → Console tab)
- Note the exact error message
- Use the debugging steps above

---

## Verification Checklist

Before declaring it working, verify:

- [ ] Meetings table exists in Supabase
- [ ] RLS policies are created
- [ ] At least 1 user exists in profiles table
- [ ] Company user is logged in
- [ ] Browser console shows no errors
- [ ] Can create meeting from UI successfully
- [ ] Meeting appears in meetings table
- [ ] Meeting ID is a valid UUID
- [ ] Meeting status is 'scheduled'

---

## Getting Help

If you still have issues:

1. **Collect information**:
   - Browser console error messages
   - Supabase error messages
   - Network request/response (DevTools → Network tab)

2. **Check the created migration file**:
   ```
   File: d:\NEXUS\FINAL\incybic\migrations\meetings_table.sql
   ```

3. **Verify implementation files**:
   - `src/components/ScheduleMeetingDialog.tsx`
   - `src/lib/meetings.ts`
   - `src/lib/jitsi.ts`

4. **Test database connection**:
   - Ensure `.env` file has correct Supabase credentials
   - Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

---

## Quick Reference

### Database Query to Check Everything:

```sql
-- Check table structure
\d public.meetings

-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'meetings';

-- Check if data exists
SELECT COUNT(*) FROM public.meetings;
SELECT COUNT(*) FROM public.profiles WHERE role = 'user';

-- Check recent meetings
SELECT id, title, initiator_name, participant_name, status FROM public.meetings 
ORDER BY created_at DESC LIMIT 5;
```

### Environment Variables Check:

In `incybic/.env`, verify you have:
```
VITE_SUPABASE_URL=<your-url>
VITE_SUPABASE_ANON_KEY=<your-key>
```

---

## Success Signs

✅ Meetings table created with proper schema
✅ RLS policies allow viewing and inserting
✅ Users dropdown populated with available users
✅ Meeting form submits without errors
✅ Meeting record appears in Supabase database
✅ Meeting status is `scheduled`
✅ Meeting appears in both user and company dashboards
