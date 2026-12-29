# Jitsi Meeting Integration - Implementation Summary

## What Was Implemented

### 1. **Meeting Scheduling for Company Users**
Company representatives can now schedule meetings with platform users:
- Click "Schedule Meeting" button on `/admin/meetings` page
- Select a user from the list
- Enter meeting details (title, description)
- Choose date and time
- Meeting is saved to the database and sent to the selected user

### 2. **Core Components**

#### `ScheduleMeetingDialog.tsx`
- User-friendly form for scheduling meetings
- Auto-loads list of available users
- Date/time picker with validation
- Form validation and error handling
- Success toast notifications

#### `MeetingsTable.tsx` 
- Displays all meetings for the current user
- Shows meeting status (Scheduled, Ongoing, Completed, Cancelled)
- Join button for scheduled/ongoing meetings
- Real-time status updates
- Conditional UI for company vs. user roles

#### `JitsiMeetComponent.tsx`
- Jitsi Meet video conference interface
- Full-screen and embed modes
- Auto-handles conference lifecycle

### 3. **Database Schema**
Created `meetings` table with:
- Meeting identification (room ID, title)
- Participant info (initiator, participant)
- Status tracking (scheduled → ongoing → completed)
- Timestamps and duration
- Security with Row Level Security (RLS) policies

### 4. **Utility Functions** (`src/lib/meetings.ts`)
- `createMeeting()` - Schedule new meeting
- `getUserMeetings()` - Get user's meetings
- `getClaimMeetings()` - Get meetings for specific claim
- `updateMeetingStatus()` - Change meeting status
- `completeMeeting()` - End meeting and save duration
- `getMeetingStats()` - Get meeting analytics

### 5. **Routing**
- User meetings: `/app/meetings`
- Company meetings: `/admin/meetings`
- Both pages integrated into dashboard navigation

---

## How to Use

### For Company Representatives:

1. **Go to Meetings Tab**
   ```
   Navigate to Admin Side → Click "Meetings" in left sidebar
   ```

2. **Schedule a Meeting**
   ```
   Click "Schedule Meeting" button
   Select user from dropdown
   Enter meeting details
   Choose date and time
   Click "Schedule Meeting"
   ```

3. **Join a Meeting**
   ```
   Find meeting in the table
   Click "Join" button when meeting time arrives
   Jitsi Meet opens in full screen
   ```

### For Users:

1. **View Scheduled Meetings**
   ```
   Navigate to User Dashboard → Click "Meetings" in left sidebar
   ```

2. **Join a Meeting**
   ```
   Find meeting scheduled with company rep
   Click "Join" button
   Jitsi Meet opens for the video call
   ```

---

## Database Setup

Run this SQL in your Supabase project to create the meetings table:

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

-- RLS Policies
CREATE POLICY "Users can view their meetings" ON public.meetings
  FOR SELECT
  USING (initiator_id::TEXT = auth.uid()::TEXT OR participant_id::TEXT = auth.uid()::TEXT);

CREATE POLICY "Company can create meetings" ON public.meetings
  FOR INSERT
  WITH CHECK (initiator_id::TEXT = auth.uid()::TEXT);

CREATE POLICY "Users can update their meetings" ON public.meetings
  FOR UPDATE
  USING (initiator_id::TEXT = auth.uid()::TEXT OR participant_id::TEXT = auth.uid()::TEXT);
```

---

## Files Created/Modified

### New Files:
- `src/components/ScheduleMeetingDialog.tsx` - Meeting scheduling form
- `src/components/JitsiMeetComponent.tsx` - Video conference component
- `src/components/MeetingsTable.tsx` - Meetings list and management
- `src/pages/app/Meetings.tsx` - User meetings page
- `src/pages/admin/Meetings.tsx` - Company meetings page
- `src/lib/jitsi.ts` - Jitsi utilities and API integration
- `src/lib/meetings.ts` - Meeting database operations
- `migrations/meetings_table.sql` - Database schema
- `docs/JITSI_INTEGRATION_SETUP.md` - Full documentation

### Modified Files:
- `src/types/index.ts` - Added Meeting types
- `src/App.tsx` - Added meeting routes
- `src/layouts/DashboardLayout.tsx` - Added meetings nav link
- `src/layouts/AdminLayout.tsx` - Added meetings nav link
- `package.json` - (Jitsi loads from CDN, no npm package needed)

---

## Key Features

✅ **Schedule Meetings** - Company can select users and schedule meetings
✅ **Join Meetings** - Both parties can join via Jitsi Meet
✅ **Status Tracking** - Track meeting progress (scheduled → ongoing → completed)
✅ **Duration Tracking** - Automatic duration calculation
✅ **User Selection** - Company can easily pick which user to meet with
✅ **Date/Time Picker** - User-friendly scheduling interface
✅ **Real-time Updates** - Meetings table auto-refreshes every 30 seconds
✅ **Security** - Row Level Security ensures users only see their meetings

---

## API Integration

### Jitsi Meet
- **URL**: https://meet.jit.si
- **Type**: Free, no authentication required
- **Features**: Video, audio, screen sharing, recording capability
- **Limits**: No hard limit on participants or meeting duration

### Supabase
- **Storage**: Meeting records and metadata
- **Auth**: Built-in user management
- **RLS**: Automatic access control

---

##Troubleshooting

### No users appear in the dropdown
- Ensure users exist in the `profiles` table with `role = 'user'`
- Check that users have `full_name` and `phone` fields populated

### Meeting doesn't show in list
- Verify meeting was created in Supabase dashboard
- Check RLS policies are permitting access
- Refresh the page (or wait 30 seconds for auto-refresh)

### Can't join meeting
- Ensure meeting status is 'scheduled' or 'ongoing'
- Check browser allows microphone/camera access
- Verify WebRTC is supported in your browser

### Jitsi not loading
- Check browser console for errors
- Ensure HTTPS connection (required for WebRTC)
- Check firewall isn't blocking meet.jit.si

---

## Next Steps

1. Run the SQL migration in Supabase
2. Verify meetings table is created
3. Test scheduling a meeting from admin panel
4. Invite a user and test joining the meeting
5. Check meeting appears in both user and company dashboards

---

## Support

For issues or questions:
- Check browser console for error messages
- Review Jitsi documentation: https://jitsi.github.io/handbook/
- Check Supabase documentation: https://supabase.com/docs
