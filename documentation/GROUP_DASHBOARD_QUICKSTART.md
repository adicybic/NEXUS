# Group Dashboard - Quick Start

## Step 1: Database Setup (5 minutes)

1. Open Supabase SQL Editor
2. Copy and run the SQL from `sql/step12_create_groups.sql`
3. Verify tables are created:
   - `groups`
   - `group_members`

## Step 2: Verify Frontend Files (Already Done)

The following files have been created:

### Pages
- `src/pages/admin/GroupDashboard.tsx` - Main group dashboard
- `src/pages/admin/GroupManagement.tsx` - Create/manage groups

### Components
- `src/components/group/GroupUsers.tsx` - Member management
- `src/components/group/GroupAllClaims.tsx` - Claims view
- `src/components/group/GroupAnalytics.tsx` - Analytics dashboard
- `src/components/group/GroupSettings.tsx` - Group settings

### Routes (Already Updated)
- `/admin/groups` - Group management
- `/admin/group?id=<groupId>` - Group dashboard

## Step 3: Test the Feature

### Create a Group
1. Login as company user
2. Navigate to `/admin/groups`
3. Click "+ New Group"
4. Enter name and description
5. Click "Create Group"

### Add Members
1. Click "Manage" on the group
2. Go to "Users" tab
3. Enter a user's email
4. Click "Add"
5. Change role if needed

### View Claims
1. Go to "All Claims" tab
2. See all claims from group members
3. Filter by status
4. Check risk levels and amounts

### Check Analytics
1. Go to "Analytics" tab
2. Review key metrics
3. See claims distribution
4. Check top users

### Manage Settings
1. Go to "Settings" tab
2. Update group info
3. View group details
4. Delete if needed

## Step 4: Database Queries Reference

### Get all groups for a user
```sql
SELECT * FROM groups WHERE created_by = auth.uid();
```

### Get group members
```sql
SELECT gm.*, p.name, p.email 
FROM group_members gm
JOIN profiles p ON gm.user_id = p.id
WHERE gm.group_id = '<group-id>';
```

### Get all claims for a group
```sql
SELECT c.*, ca.location, ca.claim_type, ca2.risk_level
FROM claims c
JOIN group_members gm ON c.user_id = gm.user_id
LEFT JOIN claim_accident ca ON c.id = ca.claim_id
LEFT JOIN claim_analysis ca2 ON c.id = ca2.claim_id
WHERE gm.group_id = '<group-id>';
```

## Step 5: Troubleshooting

### Issue: "Group Not Found"
- Check group ID in URL
- Verify you're logged in as the group creator
- Check RLS policies are enabled

### Issue: Members not appearing
- Verify email exists in profiles table
- Check group_members table has the record
- Refresh the page

### Issue: Claims not showing
- Ensure members are added to group
- Check claims have correct user_id
- Verify claim_accident and claim_analysis records exist

### Issue: Analytics showing zero
- Confirm claims exist for group members
- Check estimated_amount format (should be like "$1000")
- Verify created_at dates are valid

## Step 6: Next Steps

1. **Customize UI**: Modify colors, fonts, layouts in components
2. **Add Notifications**: Implement email notifications for member additions
3. **Export Reports**: Add CSV/PDF export functionality
4. **Advanced Filtering**: Add date range and custom filters
5. **Bulk Operations**: Allow bulk member import/export
6. **Activity Logs**: Track group actions and changes

## File Structure

```
src/
├── pages/admin/
│   ├── GroupDashboard.tsx      # Main dashboard
│   └── GroupManagement.tsx     # Create/list groups
├── components/group/
│   ├── GroupUsers.tsx          # Member management
│   ├── GroupAllClaims.tsx      # Claims view
│   ├── GroupAnalytics.tsx      # Analytics
│   └── GroupSettings.tsx       # Settings
└── App.tsx                     # Routes updated

sql/
└── step12_create_groups.sql    # Database migration
```

## API Endpoints Used

All operations use Supabase client:

```typescript
// Groups
supabase.from('groups').select/insert/update/delete()

// Group Members
supabase.from('group_members').select/insert/update/delete()

// Claims (read-only for groups)
supabase.from('claims').select()
supabase.from('claim_accident').select()
supabase.from('claim_analysis').select()

// Profiles (for member lookup)
supabase.from('profiles').select()
```

## Environment Variables

No new environment variables needed. Uses existing:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Performance Notes

- Member list loads in parallel with group data
- Claims fetched with related data in single query
- Analytics calculated client-side for speed
- Indexes on group_id and user_id for fast lookups

## Security Notes

- RLS policies enforce creator-only access
- Members can only see their own data
- All operations require authentication
- Sensitive data filtered at database level

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review GROUP_DASHBOARD_SETUP.md for detailed docs
3. Check browser console for error messages
4. Verify database tables and RLS policies
