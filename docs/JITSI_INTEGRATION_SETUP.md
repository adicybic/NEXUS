# Jitsi Meeting Integration Setup Guide

## Overview
This guide explains how to set up and use the Jitsi meeting integration in the NEXUS insurance claim platform.

## Prerequisites
- Node.js 16+
- Supabase account
- Modern web browser with WebRTC support

## Installation & Setup

### Step 1: Install Dependencies
The `jitsi-meet` package has already been added to `package.json`. Install all dependencies:

```bash
cd incybic
npm install
# or
bun install
```

### Step 2: Create Meetings Table in Supabase
Run the migration SQL to create the meetings table:

1. Go to [Supabase Dashboard](https://supabase.com)
2. Select your NEXUS project
3. Go to SQL Editor
4. Create a new query
5. Copy the contents of `migrations/meetings_table.sql`
6. Execute the query

The migration will create:
- `meetings` table with all required fields
- Row Level Security (RLS) policies
- Automatic timestamps management
- Performance indexes

### Step 3: Environment Configuration
No additional environment variables are required. Jitsi Meet is hosted at `meet.jit.si` which is publicly available.

## Architecture

### Components

#### 1. **JitsiMeetComponent** (`src/components/JitsiMeetComponent.tsx`)
Main component for displaying Jitsi Meet in your application.

**Props:**
```typescript
interface JitsiMeetComponentProps {
  roomName: string;              // Unique room identifier
  displayName: string;           // User's display name
  email?: string;                // User's email
  subject?: string;              // Meeting subject
  onClose?: () => void;          // Called when user leaves
  onConferenceJoined?: () => void; // Called when conference starts
  onConferenceLeft?: () => void;  // Called when conference ends
  fullScreen?: boolean;          // Display full screen (default: true)
}
```

**Usage:**
```tsx
import JitsiMeetComponent from "@/components/JitsiMeetComponent";

<JitsiMeetComponent
  roomName="claim-12345"
  displayName="John Doe"
  email="john@example.com"
  subject="Claim Settlement Discussion"
  onClose={() => console.log("Meeting ended")}
  fullScreen={true}
/>
```

#### 2. **MeetingsTable** (`src/components/MeetingsTable.tsx`)
Data table component displaying all meetings for a user or company.

**Props:**
```typescript
interface MeetingsTableProps {
  userId: string;           // Current user's ID
  userRole: "user" | "company"; // User's role
  userName: string;         // User's display name
  userEmail?: string;       // User's email
}
```

**Features:**
- List all meetings (scheduled, ongoing, completed, cancelled)
- Join ongoing meetings
- Filter by status
- Show meeting duration and participants
- Real-time status updates

#### 3. **Jitsi Utilities** (`src/lib/jitsi.ts`)
Core utilities for Jitsi integration:

**Key Functions:**
```typescript
// Generate unique meeting room name
generateMeetingRoomName(prefix?: string): string

// Initialize Jitsi in a container
initJitsiMeet(options: JitsiMeetingOptions): Promise<any>

// Generate meeting URL
generateJitsiMeetingUrl(roomName: string, params?: Record<string, string>): string

// Close Jitsi instance
disposeJitsiInstance(api: any): void

// Format duration
formatDuration(seconds: number): string

// Execute Jitsi commands
executeJitsiCommand(api: any, command: string, args?: any[]): void
```

#### 4. **Meetings API** (`src/lib/meetings.ts`)
Database operations for meetings:

**Key Functions:**
```typescript
// Create a new meeting
createMeeting(params: CreateMeetingParams): Promise<Meeting | null>

// Get a specific meeting
getMeeting(meetingId: string): Promise<Meeting | null>

// Get all meetings for a user
getUserMeetings(userId: string): Promise<Meeting[]>

// Get meetings for a claim
getClaimMeetings(claimId: string): Promise<Meeting[]>

// Update meeting status
updateMeetingStatus(meetingId: string, status: MeetingStatus): Promise<boolean>

// Complete a meeting with duration and notes
completeMeeting(meetingId: string, duration: number, notes?: string, recordingUrl?: string): Promise<boolean>

// Cancel a meeting
cancelMeeting(meetingId: string): Promise<boolean>

// Get meeting statistics
getMeetingStats(userId: string): Promise<{...}>
```

### Pages

#### User Meetings (`src/pages/app/Meetings.tsx`)
- Available at `/app/meetings`
- Lists both initiated and participated meetings
- Allows users to join scheduled meetings with company representatives
- Shows meeting history and duration

#### Company Meetings (`src/pages/admin/Meetings.tsx`)
- Available at `/admin/meetings`
- Lists meetings with users
- Allows company reps to schedule and join meetings
- Meeting analytics

## Usage Examples

### Example 1: Create a Meeting for a Claim

```typescript
import { createMeeting } from "@/lib/meetings";

const meeting = await createMeeting({
  initiatorId: "company-user-id",
  initiatorRole: "company",
  initiatorName: "Jane Smith",
  initiatorEmail: "jane@company.com",
  participantId: "user-id",
  participantRole: "user",
  participantName: "John Doe",
  participantEmail: "john@user.com",
  title: "Claim Settlement Discussion",
  description: "Discussion for claim NX-12345",
  claimId: "claim-id",
  subject: "Settlement Terms Review"
});
```

### Example 2: Join a Meeting

```typescript
import { useState } from "react";
import JitsiMeetComponent from "@/components/JitsiMeetComponent";
import { updateMeetingStatus } from "@/lib/meetings";

function MeetingComponent({ meeting }) {
  const [isInCall, setIsInCall] = useState(false);

  const handleJoin = async () => {
    await updateMeetingStatus(meeting.id, "ongoing");
    setIsInCall(true);
  };

  return isInCall ? (
    <JitsiMeetComponent
      roomName={meeting.meetingRoomId}
      displayName="John Doe"
      onClose={() => setIsInCall(false)}
    />
  ) : (
    <button onClick={handleJoin}>Join Meeting</button>
  );
}
```

### Example 3: Get Meeting Statistics

```typescript
import { getMeetingStats } from "@/lib/meetings";

const stats = await getMeetingStats("user-id");
console.log(`Total meetings: ${stats.total}`);
console.log(`Completed: ${stats.completed}`);
console.log(`Average duration: ${stats.averageDuration} minutes`);
```

## Database Schema

### Meetings Table

```sql
CREATE TABLE public.meetings (
  id UUID PRIMARY KEY,
  meeting_room_id VARCHAR UNIQUE,
  title VARCHAR NOT NULL,
  description TEXT,
  subject VARCHAR,
  
  -- Initiator
  initiator_id UUID NOT NULL,
  initiator_role VARCHAR(20),
  initiator_name VARCHAR NOT NULL,
  initiator_email VARCHAR,
  
  -- Participant
  participant_id UUID NOT NULL,
  participant_role VARCHAR(20),
  participant_name VARCHAR NOT NULL,
  participant_email VARCHAR,
  
  -- Status & Timing
  status VARCHAR(20) DEFAULT 'scheduled',
  scheduled_at TIMESTAMP,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  duration INTEGER,
  
  -- References
  claim_id UUID,
  recording_url TEXT,
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Features

### ✅ Implemented
- [x] Jitsi Meet integration with external API
- [x] Meeting creation and routing
- [x] User and company meeting tables
- [x] Meeting status tracking (scheduled, ongoing, completed, cancelled)
- [x] Real-time meeting updates
- [x] Meeting duration tracking
- [x] Claim-related meetings
- [x] Navigation links in dashboards
- [x] RLS security policies

### 🔄 Future Features
- [ ] Meeting scheduling with date/time picker
- [ ] Email notifications for meeting invitations
- [ ] Meeting recording and playback
- [ ] Screen sharing controls
- [ ] Meeting transcripts
- [ ] Calendar integration
- [ ] Meeting reminders
- [ ] One-click meeting links
- [ ] Meeting history with search

## Security

### Row Level Security (RLS)
- Users can only view meetings they're part of (initiator or participant)
- Users can only create meetings where they're the initiator
- Users can only update their own meetings

### Privacy
- Jitsi Meet uses end-to-end encryption by default
- No recording on the server unless explicitly configured
- Meeting room names are randomly generated

## Troubleshooting

### Issue: Jitsi API not loading
**Solution:** Check browser console for CORS errors. Ensure you're on a domain with proper HTTPS configuration.

### Issue: Meeting doesn't appear in table
**Solution:** 
- Check database connection
- Verify RLS policies are correctly set
- Ensure user IDs match between auth table and meetings table

### Issue: Audio/Video not working
**Solution:**
- Check browser permissions (camera/microphone)
- Ensure WebRTC is supported in browser
- Check network connection

### Issue: Cannot join meeting
**Solution:**
- Verify meeting status is 'scheduled' or 'ongoing'
- Check if meeting is expired
- Clear browser cache and try again

## Jitsi Meet Configuration

The integration uses default Jitsi settings. To customize:

Edit `src/lib/jitsi.ts` in the `createJitsiInstance` function:

```typescript
const api = new JitsiMeetExternalAPI("meet.jit.si", {
  configOverwrite: {
    // Add custom config here
    enableWelcomePage: false,
    startAudioOnly: false,
    disableSimulcast: false,
    p2p: { enabled: true },
  },
  interfaceConfigOverwrite: {
    // UI customization
    DEFAULT_BACKGROUND: "#1f2937",
    SHOW_JITSI_WATERMARK: false,
  },
});
```

## Support & Resources

- [Jitsi Meet API Documentation](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-api/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Router Documentation](https://reactrouter.com/)

## Notes

- Meeting room names are automatically generated and unique
- Meetings are stored in Supabase for audit and history
- All timestamps are stored in UTC
- Duration is calculated when meeting is completed
- Completed meetings retain all data for audit purposes
