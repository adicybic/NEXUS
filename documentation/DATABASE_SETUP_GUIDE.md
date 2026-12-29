# Complete Database Setup Guide

## Overview
This guide will set up the complete database schema for the insurance claim system with all 6 steps properly connected to Supabase.

## Prerequisites
- Supabase account and project created
- Access to Supabase SQL Editor

## Step-by-Step Setup

### 1. Open Supabase Dashboard
1. Go to https://supabase.com
2. Select your project
3. Click "SQL Editor" in the left sidebar

### 2. Run the Complete Schema Script
1. Open the file: `database_schema_complete.sql`
2. Copy ALL the contents
3. Paste into Supabase SQL Editor
4. Click "Run" button
5. Wait for completion (should take 5-10 seconds)

### 3. Verify Tables Created
You should see these tables in Database > Tables:
- ✅ users
- ✅ policies
- ✅ claims
- ✅ claim_interviews
- ✅ claim_documents
- ✅ garages

### 4. Create Storage Bucket
1. Go to Storage in Supabase Dashboard
2. Click "New bucket"
3. Name: `claim-documents`
4. Set to Public: Yes
5. Click "Create bucket"

### 5. Set Storage Policies
In the storage bucket settings, add these policies:

**Policy 1: Users can upload**
```sql
(bucket_id = 'claim-documents') AND (auth.uid()::text = (storage.foldername(name))[1])
```

**Policy 2: Users can read**
```sql
(bucket_id = 'claim-documents') AND (auth.uid()::text = (storage.foldername(name))[1])
```

### 6. Test the Setup
1. Go to your application
2. Try creating a new claim
3. All 6 steps should now work:
   - ✅ Step 1: Policy Selection
   - ✅ Step 2: Claim Details (saves to `claims` table)
   - ✅ Step 3: AI Interview (saves to `claim_interviews` table)
   - ✅ Step 4: Document Upload (saves to `claim_documents` + storage)
   - ✅ Step 5: Garage Selection (updates `claims` table)
   - ✅ Step 6: Damage Analysis (reads all data + AI analysis)

## Data Flow Summary

### Step 1: Policy Selection
- **Action:** User selects insurance policy
- **Storage:** Context only (policy already exists in DB)
- **Table:** `policies` (read)

### Step 2: Claim Details
- **Action:** User enters incident details
- **Storage:** Creates new claim record
- **Table:** `claims` (insert)
- **Fields:** type, date, time, location, description, injury, third_party, towing

### Step 3: AI Interview
- **Action:** AI asks questions, user responds
- **Storage:** Each message saved
- **Table:** `claim_interviews` (insert)
- **Fields:** claim_id, user_id, role, content

### Step 4: Document Upload
- **Action:** User uploads documents with AI verification
- **Storage:** Files + metadata
- **Table:** `claim_documents` (insert)
- **Storage Bucket:** `claim-documents`
- **Fields:** doc_type, file_url, GPS coords, AI verification results

### Step 5: Garage Selection
- **Action:** User selects repair garage
- **Storage:** Updates claim with garage info
- **Table:** `claims` (update)
- **Fields:** selected_garage_id, needs_towing, garage_distance_km

### Step 6: Damage Analysis
- **Action:** AI analyzes all collected data
- **Storage:** Updates claim status
- **Table:** `claims` (update)
- **Fields:** status → 'ai_review'
- **Reads from:** claims, claim_interviews, claim_documents, garages

## Database Schema

### claims table
```
id (UUID, PK)
user_id (UUID, FK → users)
policy_id (UUID, FK → policies)
claim_number (TEXT, unique)
status (TEXT)
type (TEXT)
incident_date (DATE)
incident_time (TIME)
location (TEXT)
latitude (DECIMAL)
longitude (DECIMAL)
description (TEXT)
has_injury (BOOLEAN)
has_third_party (BOOLEAN)
needs_towing (BOOLEAN)
selected_garage_id (UUID)
garage_distance_km (DECIMAL)
created_at (TIMESTAMPTZ)
updated_at (TIMESTAMPTZ)
```

### claim_interviews table
```
id (UUID, PK)
claim_id (UUID, FK → claims)
user_id (UUID, FK → users)
role (TEXT: 'user' | 'assistant')
content (TEXT)
created_at (TIMESTAMPTZ)
```

### claim_documents table
```
id (UUID, PK)
claim_id (UUID, FK → claims)
user_id (UUID, FK → users)
doc_type (TEXT)
file_url (TEXT)
latitude (DECIMAL)
longitude (DECIMAL)
captured_at (TIMESTAMPTZ)
is_ai_generated (BOOLEAN)
ai_confidence (TEXT)
ai_reason (TEXT)
created_at (TIMESTAMPTZ)
```

### garages table
```
id (UUID, PK)
name (TEXT)
address (TEXT)
city (TEXT)
latitude (DECIMAL)
longitude (DECIMAL)
phone (TEXT)
rating (DECIMAL)
is_cashless (BOOLEAN)
created_at (TIMESTAMPTZ)
```

## Security (RLS Policies)

All tables have Row-Level Security enabled:

- **Users can only see their own data**
- **Users can only insert/update their own records**
- **Garages are publicly readable (for all authenticated users)**
- **Storage files are private per user**

## Troubleshooting

### Issue: "new row violates row-level security policy"
**Solution:** Make sure you ran the complete schema script with RLS policies

### Issue: "relation does not exist"
**Solution:** Tables weren't created. Run the schema script again

### Issue: Can't upload documents
**Solution:** Create the storage bucket and set policies

### Issue: No garages showing
**Solution:** Run the INSERT statement for sample garages

### Issue: User not authenticated
**Solution:** Make sure user is logged in via Supabase Auth

## Verification Checklist

After setup, verify:
- [ ] All 6 tables exist in Database
- [ ] RLS policies are enabled on all tables
- [ ] Storage bucket `claim-documents` exists
- [ ] Sample garages are inserted
- [ ] Can create a new claim
- [ ] Can complete AI interview
- [ ] Can upload documents
- [ ] Can select garage
- [ ] Can view damage analysis

## Next Steps

Once database is set up:
1. Test the complete claim flow
2. Monitor Supabase logs for errors
3. Check data is being saved at each step
4. Verify AI analysis works with all data

## Support

If you encounter issues:
1. Check Supabase logs (Dashboard > Logs)
2. Check browser console for errors
3. Verify user authentication
4. Ensure all environment variables are set
