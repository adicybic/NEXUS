# Fix: Row-Level Security Policy Error

## Problem
Error: "new row violates row-level security policy for table 'claims'"

## Cause
The Supabase `claims` table has Row-Level Security (RLS) enabled but doesn't have policies that allow users to insert/update their own claims.

## Solution

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com
2. Open your project
3. Click on "SQL Editor" in the left sidebar

### Step 2: Run the SQL Script
1. Copy the contents of `supabase_complete_rls_setup.sql`
2. Paste it into the SQL Editor
3. Click "Run" button

### Step 3: Verify Policies
After running the script, you should see:
- ✅ Claims table policies created
- ✅ Claim_interviews table policies created
- ✅ Claim_documents table policies created
- ✅ Policies table policies created
- ✅ Garages table policies created

### Step 4: Test the Application
1. Go back to your application
2. Try to create a new claim
3. Fill in the accident details
4. Click "Continue to Interview"
5. The claim should now save successfully!

## What the Script Does

### For Claims Table:
- ✅ Users can view their own claims
- ✅ Users can insert their own claims
- ✅ Users can update their own claims

### For Claim Interviews:
- ✅ Users can view their own interview responses
- ✅ Users can insert their own interview responses

### For Claim Documents:
- ✅ Users can view their own documents
- ✅ Users can upload their own documents
- ✅ Users can update their own documents

### For Policies:
- ✅ Users can view their own insurance policies
- ✅ Users can insert their own policies
- ✅ Users can update their own policies

### For Garages:
- ✅ All authenticated users can view garages (public read)

## Quick Fix (Minimal)
If you only want to fix the immediate issue, run this in SQL Editor:

```sql
-- Quick fix for claims table only
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own claims"
ON claims
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

## Troubleshooting

### Issue: Still getting RLS error
**Solution:** Make sure you're logged in and `auth.uid()` matches the `user_id` in the claim

### Issue: Can't see garages
**Solution:** Run the garages policy from the complete script

### Issue: Can't upload documents
**Solution:** Check storage bucket policies in Supabase Storage settings

## Important Notes

1. **Security**: These policies ensure users can only access their own data
2. **Authentication**: User must be logged in (authenticated) to create claims
3. **User ID**: The `user_id` field in claims must match the authenticated user's ID
4. **Storage**: Document uploads also need storage bucket policies

## After Setup

Once RLS policies are configured, the complete 6-step claim process will work:
1. ✅ Policy Selection
2. ✅ Claim Details (saves to database)
3. ✅ AI Interview (saves responses)
4. ✅ Document Upload (saves files and verification)
5. ✅ Garage Selection (updates claim)
6. ✅ Damage Analysis (fetches and analyzes all data)

## Need Help?

If you're still having issues:
1. Check browser console for errors
2. Verify user is authenticated
3. Check Supabase logs in Dashboard > Logs
4. Ensure all tables exist in your database
