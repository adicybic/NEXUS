# Add Event Troubleshooting Guide

## Issue: "Failed to add event. Please try again."

### Step 1: Check Browser Console
1. Open Developer Tools (F12)
2. Go to Console tab
3. Try adding an event again
4. Look for error messages - they will show the exact issue

### Step 2: Verify Table Exists
Run this in Supabase SQL Editor:
```sql
SELECT * FROM claim_timeline LIMIT 1;
```

If you get "relation does not exist", the table wasn't created.

### Step 3: Create the Table
If table doesn't exist, run one of these:

**Option A: With RLS (Recommended)**
```sql
-- Copy and run the contents of: step13_claim_timeline_fixed.sql
```

**Option B: Without RLS (For Testing)**
```sql
-- Copy and run the contents of: step13_claim_timeline_no_rls.sql
```

### Step 4: Check RLS Policies
If using RLS, verify policies exist:
```sql
SELECT * FROM pg_policies WHERE tablename = 'claim_timeline';
```

Should show 4 policies:
- Users can view timeline for their claims
- Company users can insert timeline events
- Company users can update timeline events
- Company users can delete timeline events

### Step 5: Test Insert Manually
In Supabase SQL Editor, test inserting a record:
```sql
INSERT INTO claim_timeline (claim_id, status, notes, updated_by, event_type)
VALUES (
  'YOUR_CLAIM_ID_HERE',
  'submitted',
  'Test note',
  'Admin',
  'note'
);
```

Replace `YOUR_CLAIM_ID_HERE` with an actual claim ID from your database.

### Step 6: Check User Authentication
Make sure you're logged in as a company admin user with role = 'company'

### Step 7: Verify Profile Exists
The system tries to fetch your profile. Make sure your user has a profile record:
```sql
SELECT * FROM profiles WHERE id = 'YOUR_USER_ID';
```

### Common Issues & Solutions

**Issue: "permission denied for schema public"**
- Solution: Check RLS policies are correct
- Run: `step13_claim_timeline_fixed.sql`

**Issue: "relation claim_timeline does not exist"**
- Solution: Table not created
- Run: `step13_claim_timeline_fixed.sql` or `step13_claim_timeline_no_rls.sql`

**Issue: "violates foreign key constraint"**
- Solution: Claim ID doesn't exist
- Make sure you selected a valid claim from the list

**Issue: "Not authenticated"**
- Solution: You're not logged in
- Log out and log back in as company admin

**Issue: "violates check constraint"**
- Solution: Invalid event_type
- Use only: status_change, note, document, surveyor, payment, appeal

### Quick Fix Steps

1. **Check Console Errors** (F12 → Console)
2. **Verify Table Exists** (Supabase SQL Editor)
3. **Run Fixed SQL** (step13_claim_timeline_fixed.sql)
4. **Refresh Page** (Ctrl+Shift+R)
5. **Try Again**

### If Still Not Working

1. Open browser console (F12)
2. Try adding event
3. Copy the full error message
4. Check the error against the solutions above

### Database Setup Checklist

- [ ] claim_timeline table exists
- [ ] RLS is enabled (or disabled for testing)
- [ ] Policies are created (if RLS enabled)
- [ ] Indexes are created
- [ ] User is authenticated
- [ ] User has company role
- [ ] User has profile record
- [ ] Claim exists in database
- [ ] Claim ID is valid UUID format
