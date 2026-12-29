# My Claims & Tracking Feature Integration Guide

## Overview
The My Claims and Tracking features are now fully connected, allowing seamless communication between users and company admins regarding claim status updates.

## Architecture

### User Side (My Claims)
- **Route**: `/app/claims` - View all claims
- **Route**: `/app/claims/:id/tracking` - View individual claim tracking with timeline

### Admin Side (Tracking)
- **Route**: `/admin/tracking` - Manage all claims and timelines
- **Route**: `/admin/tracking?claimId={id}` - Direct link to specific claim

## Data Flow

### 1. Claim Creation
```
User Files Claim → Claim stored in DB → AI Analysis generates amount (₹2L - ₹14L)
→ Claim status: "submitted" → Timeline initialized
```

### 2. Admin Updates Timeline
```
Admin adds event in /admin/tracking
→ Event saved to claim_timeline table
→ If status_change: updates claims.status
→ User sees update in real-time on /app/claims/:id/tracking
```

### 3. User Views Updates
```
User clicks claim in My Claims
→ Navigates to /app/claims/:id/tracking
→ Loads claim details + full timeline
→ Sees all admin updates with timestamps
```

## Database Schema

### claim_timeline Table
```sql
- id (UUID, PK)
- claim_id (UUID, FK to claims)
- status (VARCHAR) - Current claim status
- timestamp (TIMESTAMP) - When update was made
- notes (TEXT) - Admin notes
- updated_by (VARCHAR) - Admin name
- event_type (VARCHAR) - Type of event
- created_at (TIMESTAMP)
```

### Event Types
1. **status_change** - Claim status updated
2. **note** - Admin added a note
3. **document** - Document uploaded/verified
4. **surveyor** - Surveyor update
5. **payment** - Payment processed
6. **appeal** - Appeal filed

## Features

### For Users
✅ View all their claims in one place
✅ See real-time status updates from admin
✅ View complete timeline of all events
✅ Understand what each status means
✅ See visual progress bar of claim journey
✅ Get help section with support info

### For Admins
✅ Manage all claims from one dashboard
✅ Add timeline events with different types
✅ Update claim status with notes
✅ Track who made each update
✅ View all claims with search/filter
✅ Direct navigation from dashboard to tracking

## Amount Generation
- **Range**: ₹5,00,000 - ₹15,00,000 (5L - 15L)
- **Generation**: Random amount generated during AI analysis
- **Storage**: Stored in claim_analysis.estimated_amount
- **Display**: Formatted as "₹XL" (e.g., ₹8.5L)

## Integration Points

### 1. CompanyDashboard → Tracking
```
Claims Tab → Click claim row or timeline icon
→ Navigates to /admin/tracking?claimId={id}
→ Claim auto-selected in tracking page
```

### 2. ClaimHistory → UserClaimTracking
```
My Claims → Click claim or view details
→ Navigates to /app/claims/{id}/tracking
→ Loads full timeline for that claim
```

### 3. DamageAnalysis → Timeline
```
User completes claim → AI analysis runs
→ Claim status: "ai_review"
→ First timeline event created automatically
```

## Real-Time Sync

### When Admin Updates Timeline
1. Event saved to claim_timeline table
2. If status_change: claims.status updated
3. User sees update on next page load/refresh
4. Timeline displays in chronological order

### When User Views Claim
1. Loads claim details from claims table
2. Fetches all timeline events
3. Displays with admin attribution
4. Shows timestamps and notes

## Navigation Flow

```
ADMIN SIDE:
/admin → CompanyDashboard
  ↓ (Click Claims Tab)
  → Claims Table
    ↓ (Click timeline icon)
    → /admin/tracking?claimId={id}
      ↓ (Auto-selects claim)
      → Tracking Page
        ↓ (Add event)
        → Timeline updated

USER SIDE:
/app/claims → ClaimHistory
  ↓ (Click claim)
  → /app/claims/{id}/tracking
    ↓ (View timeline)
    → UserClaimTracking Page
      ↓ (See all admin updates)
      → Real-time status updates
```

## Key Features

### Status Progress Bar
Shows claim journey through stages:
- Submitted → AI Review → Surveyor → Approved → Settled

### Timeline Events
Each event shows:
- Event type with icon
- Timestamp
- Admin notes
- Who made the update
- Status changes (if applicable)

### Event Types with Icons
- 📝 Status Update (blue)
- 📌 Note (gray)
- 📄 Document (green)
- 👤 Surveyor (indigo)
- 💳 Payment (emerald)
- 🚩 Appeal (red)

## Security

### Row Level Security (RLS)
- Users can only view their own claims
- Users can view timeline for their claims
- Admins can view all claims and timelines
- Only admins can create/update timeline events

### Policies
1. Users see timeline for their claims
2. Admins see all timelines
3. Only admins can insert events
4. Only admins can update events

## Testing Checklist

- [ ] User files claim → Amount between 2-14L
- [ ] Admin navigates to tracking from dashboard
- [ ] Admin adds status change event
- [ ] User sees update in real-time
- [ ] Timeline shows correct order
- [ ] Status progress bar updates
- [ ] All event types display correctly
- [ ] Timestamps are accurate
- [ ] Admin attribution shows correctly
- [ ] Search/filter works in tracking
- [ ] URL parameter auto-selects claim

## Troubleshooting

### Timeline not showing
- Check claim_timeline table exists
- Verify RLS policies are enabled
- Check claim_id matches

### Amount not showing
- Verify claim_analysis table has data
- Check estimated_amount field
- Ensure AI analysis completed

### Status not updating
- Verify claims.status field updated
- Check event_type is "status_change"
- Refresh page to see changes

## Future Enhancements

- Real-time WebSocket updates
- Email notifications for users
- SMS alerts for status changes
- Document attachment in timeline
- Surveyor assignment tracking
- Payment tracking integration
- Appeal workflow automation
