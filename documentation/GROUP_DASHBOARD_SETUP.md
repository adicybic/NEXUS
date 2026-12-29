# Group Dashboard Setup Guide

## Overview
The Group Dashboard provides comprehensive management of claim groups with four main features:
- **Users**: Manage group members and their roles
- **All Claims**: View and filter all claims from group members
- **Analytics**: Get insights on group performance and claim statistics
- **Settings**: Configure group details and manage group lifecycle

## Database Setup

### 1. Run the SQL Migration
Execute the SQL file in your Supabase SQL Editor:

```bash
# File: sql/step12_create_groups.sql
```

This creates:
- `groups` table - stores group information
- `group_members` table - manages group membership
- RLS policies for security
- Indexes for performance

### 2. Database Schema

#### Groups Table
```sql
CREATE TABLE groups (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

#### Group Members Table
```sql
CREATE TABLE group_members (
  id UUID PRIMARY KEY,
  group_id UUID REFERENCES groups(id),
  user_id UUID REFERENCES auth.users(id),
  role TEXT ('admin' | 'member'),
  joined_at TIMESTAMPTZ,
  UNIQUE(group_id, user_id)
);
```

## Frontend Components

### 1. GroupDashboard (`/admin/group?id=<groupId>`)
Main dashboard with tabs for Users, All Claims, Analytics, and Settings.

**Features:**
- Tab navigation
- Real-time data loading
- Query parameter support for group ID

### 2. GroupUsers Component
Manage group members with add/remove/role change functionality.

**Features:**
- Add members by email
- Change member roles (admin/member)
- Remove members
- Display member list with avatars

**Database Queries:**
- `group_members` - fetch members with user details
- `profiles` - find users by email
- Insert/update/delete operations

### 3. GroupAllClaims Component
View all claims from group members with filtering and statistics.

**Features:**
- Filter by claim status
- Display claim statistics (total, active, approved, settled)
- Show claim details in table format
- Risk level indicators

**Database Queries:**
- `group_members` - get member user IDs
- `claims` - fetch claims for members
- `claim_accident` - get claim type and location
- `claim_analysis` - get risk level and estimated amount

### 4. GroupAnalytics Component
Comprehensive analytics dashboard for group performance.

**Features:**
- Key metrics (total claims, amounts, approval rate, processing days)
- Claims by status breakdown
- Claims by risk level distribution
- Top users by claim count

**Calculations:**
- Approval rate: (approved claims / total claims) × 100
- Average processing days: calculated from created_at dates
- Total and average claim amounts

### 5. GroupSettings Component
Manage group configuration and lifecycle.

**Features:**
- Edit group name and description
- View group information (ID, created date, last updated)
- Delete group (with confirmation)
- Danger zone for destructive actions

## Routes

### Admin Routes
```
/admin                    - Company Dashboard
/admin/groups            - Group Management (list/create)
/admin/group?id=<id>     - Group Dashboard (Users/Claims/Analytics/Settings)
```

## Usage Flow

### 1. Create a Group
1. Navigate to `/admin/groups`
2. Click "+ New Group"
3. Enter group name and description
4. Click "Create Group"

### 2. Add Members
1. Open group dashboard
2. Go to "Users" tab
3. Enter member email
4. Click "Add"
5. Assign role (admin/member)

### 3. View Claims
1. Go to "All Claims" tab
2. Filter by status if needed
3. View claim details in table
4. Click on claim for more details

### 4. Analyze Performance
1. Go to "Analytics" tab
2. Review key metrics
3. Check claims by status/risk
4. Identify top users

### 5. Manage Settings
1. Go to "Settings" tab
2. Update group name/description
3. View group information
4. Delete group if needed

## Security

### Row Level Security (RLS)
- Group creators can manage their groups
- Group members can view group data
- Only authenticated users can access groups
- Members can only see their own group memberships

### Policies
```sql
-- Groups: Creator has full access
groups_creator_all: auth.uid() = created_by

-- Groups: Members can view
groups_members_select: user is group member

-- Group Members: Creator can manage
group_members_all: creator of parent group

-- Group Members: Users can view their memberships
group_members_select: user_id = auth.uid() OR creator
```

## Data Flow

### Adding a Member
1. User enters email in GroupUsers
2. Query profiles table to find user
3. Check if already a member
4. Insert into group_members
5. Reload member list

### Fetching Claims
1. Get all group member user_ids
2. Query claims for those users
3. Join with accident and analysis tables
4. Calculate statistics
5. Display in table/charts

### Analytics Calculation
1. Fetch all group member claims
2. Calculate metrics:
   - Total claims count
   - Approval rate percentage
   - Average processing days
   - Claim distribution by status/risk
3. Aggregate user claim counts
4. Format for display

## Error Handling

All components include:
- Try-catch blocks for database operations
- Toast notifications for user feedback
- Loading states during data fetching
- Fallback UI for empty states
- Error logging to console

## Performance Optimization

### Indexes
```sql
CREATE INDEX idx_groups_created_by ON groups(created_by);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
```

### Query Optimization
- Parallel data fetching with Promise.all()
- Select only needed columns
- Order by created_at for consistency
- Limit top users to 5

## Testing Checklist

- [ ] Create group successfully
- [ ] Add member by email
- [ ] Change member role
- [ ] Remove member
- [ ] View all claims with filters
- [ ] Check analytics calculations
- [ ] Update group settings
- [ ] Delete group with confirmation
- [ ] Verify RLS policies work
- [ ] Test with multiple users

## Troubleshooting

### Members not appearing
- Check group_members table has correct group_id
- Verify user exists in profiles table
- Check RLS policies are enabled

### Claims not showing
- Verify members are added to group
- Check claims have user_id matching group members
- Ensure claim_accident and claim_analysis records exist

### Analytics showing zero
- Confirm claims exist for group members
- Check estimated_amount format in claim_analysis
- Verify created_at dates are valid

## Future Enhancements

- Export analytics to CSV/PDF
- Scheduled reports via email
- Custom date range filtering
- Advanced search and filtering
- Bulk member import
- Member invitation via email
- Activity logs and audit trail
- Custom roles and permissions
