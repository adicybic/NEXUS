# Complete Data Flow - 6 Step Claim Process

## Overview
All claim data is stored in Supabase across multiple tables and analyzed at the end using Groq AI.

---

## Step 1: Policy Selection
**Page:** Policy selection page
**Data Stored in Context:**
- `policyId`
- `activePolicy` (policy details)

**Supabase Storage:** 
- Data retrieved from `policies` table
- No new data created (policy already exists)

---

## Step 2: Claim Details
**Page:** Claim intake form
**Data Collected:**
- `type` (accident/theft/flood/fire)
- `incidentDate`
- `incidentTime`
- `location`
- `description`
- `hasInjury`
- `hasThirdParty`

**Supabase Storage:**
- Table: `claims`
- Creates new claim record with status: `draft`
- Returns `claim_id` and `claim_number`

---

## Step 3: AI Interview
**Page:** Voice/text interview with AI
**Data Collected:**
- Multiple Q&A exchanges
- User responses to incident questions
- Additional context about the accident

**Supabase Storage:**
- Table: `claim_interviews`
- Each message stored with:
  - `claim_id`
  - `user_id`
  - `role` (user/ai)
  - `content` (message text)
  - `created_at`

---

## Step 4: Document Upload
**Page:** Evidence submission with AI verification
**Data Collected:**
- Accident photos (with GPS location)
- FIR/Police Report
- RC (Registration Certificate)
- Driving Licence

**AI Verification (Groq Vision API):**
- Checks if documents are real or AI-generated
- Validates vehicle damage in accident photos
- Extracts information from documents
- Provides confidence scores

**Supabase Storage:**
- Table: `claim_documents`
- Storage: `claim-documents` bucket
- Each document stored with:
  - `claim_id`
  - `user_id`
  - `doc_type`
  - `file_url` (public URL)
  - `latitude` (GPS)
  - `longitude` (GPS)
  - `captured_at` (timestamp)
  - `is_ai_generated` (verification result)
  - `ai_confidence`
  - `ai_reason` (Groq AI explanation)

---

## Step 5: Garage Selection
**Page:** Garage selection with Google Maps integration
**Data Collected:**
- `selectedGarageId` (optional)
- `needsTowing` (boolean)
- `garage_distance_km` (calculated)

**Features:**
- Garages sorted by distance from user location
- Google Maps directions integration
- Call garage directly
- Can skip and select later

**Supabase Storage:**
- Table: `claims` (update)
- Fields updated:
  - `selected_garage_id`
  - `needs_towing`
  - `garage_distance_km`
  - `updated_at`

---

## Step 6: Damage Analysis (AI Review)
**Page:** Final analysis and summary
**Data Processing:**
- Fetches ALL data from previous 5 steps:
  1. Claim details from `claims` table
  2. Interview responses from `claim_interviews` table
  3. Documents and verification from `claim_documents` table
  4. Garage selection from `claims` table
  5. User and policy info

**Groq AI Analysis:**
- Model: `llama-3.3-70b-versatile`
- Analyzes complete claim data
- Generates comprehensive summary:
  - Overview (2-3 sentence summary)
  - Damage areas identified
  - Risk level (low/medium/high)
  - Estimated claim amount
  - Fraud flags (if any)
  - Next steps for user

**Supabase Storage:**
- Table: `claims` (update)
- Updates:
  - `status` → `ai_review`
  - `updated_at`

**Output Displayed:**
- AI-generated claim summary
- Risk assessment
- Document verification status
- Fraud warnings (if any)
- Timeline of next steps
- Track claim button

---

## Database Schema Summary

### Tables Used:
1. **claims** - Main claim record
2. **claim_interviews** - AI interview Q&A
3. **claim_documents** - Uploaded documents with AI verification
4. **garages** - Available repair garages
5. **policies** - User insurance policies
6. **users** - User information

### Storage Buckets:
1. **claim-documents** - Stores uploaded files (photos, PDFs)

---

## AI Integration Points

### 1. Groq Vision API (Document Verification)
- **Model:** `meta-llama/llama-4-scout-17b-16e-instruct`
- **Purpose:** Verify document authenticity
- **Checks:**
  - Real vs AI-generated
  - Vehicle damage detection
  - Document format validation
  - Information extraction

### 2. Groq Text API (Claim Analysis)
- **Model:** `llama-3.3-70b-versatile`
- **Purpose:** Comprehensive claim analysis
- **Analyzes:**
  - All collected data
  - Fraud risk assessment
  - Damage estimation
  - Next steps generation

---

## Data Flow Diagram

```
User → Step 1 (Policy) → Context
     ↓
Step 2 (Details) → Supabase (claims table)
     ↓
Step 3 (Interview) → Supabase (claim_interviews table)
     ↓
Step 4 (Documents) → Groq Vision API → Supabase (claim_documents + storage)
     ↓
Step 5 (Garage) → Supabase (claims table update)
     ↓
Step 6 (Analysis) → Fetch ALL data → Groq Text API → Display Summary
```

---

## Status Flow

1. **draft** - Initial claim creation (Step 2)
2. **submitted** - After interview completion (Step 3)
3. **ai_review** - After damage analysis (Step 6)
4. **surveyor_scheduled** - Next step (manual)
5. **surveyor_done** - After inspection
6. **repair_approval** - Approved for repair
7. **approved** - Claim approved
8. **settled** - Payment completed

---

## Key Features

✅ **Complete Data Persistence** - All steps save to Supabase
✅ **AI Verification** - Documents verified with Groq Vision
✅ **GPS Tracking** - Location data for accident photos
✅ **Fraud Detection** - AI flags suspicious documents
✅ **Comprehensive Analysis** - Final AI review of all data
✅ **Optional Steps** - Garage selection can be skipped
✅ **Real-time Updates** - Data saved at each step
✅ **Google Maps Integration** - Find and navigate to garages

---

## Next Steps After Analysis

1. Surveyor will contact within 24 hours
2. Vehicle inspection at selected garage
3. Repair estimate approval
4. Repair work begins
5. Final inspection
6. Claim settlement

---

**All data is securely stored in Supabase and analyzed by Groq AI at the end of the process.**
