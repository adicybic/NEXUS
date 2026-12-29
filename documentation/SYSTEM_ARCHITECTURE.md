# INCYBIC - Complete System Architecture

**Project**: Insurance Claims Management Platform  
**Version**: 1.0  
**Last Updated**: April 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Diagram](#architecture-diagram)
4. [Directory Structure](#directory-structure)
5. [Application Layers](#application-layers)
6. [Core Modules](#core-modules)
7. [Data Model & Database Schema](#data-model--database-schema)
8. [Authentication & Authorization](#authentication--authorization)
9. [Workflow Processes](#workflow-processes)
10. [State Management](#state-management)
11. [API Integration](#api-integration)
12. [Component Hierarchy](#component-hierarchy)
13. [Deployment Architecture](#deployment-architecture)
14. [Performance & Scalability](#performance--scalability)

---

## Overview

**INCYBIC** is a full-stack web application designed to streamline insurance claims processing. The platform provides:

- **For Policy Holders**: Simple multi-step claim intake with AI-powered assistance and real-time tracking
- **For Insurance Companies**: Admin dashboards for claim management, user oversight, and analytics
- **AI Integration**: Intelligent claim analysis using vision models and conversational AI
- **Multi-role Support**: User (policy holder) and Company (admin) roles with role-based access control
- **Multi-language**: Support for English, Hindi, Marathi, and Tamil

### Key Objectives

✅ Reduce claim processing time through automation  
✅ Provide superior claimant experience with guided workflows  
✅ Enable AI-powered damage assessment  
✅ Maintain data security with Row-Level Security (RLS)  
✅ Support multi-company group management  

---

## Technology Stack

### Frontend

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React | 18.3.1 |
| **Language** | TypeScript | Latest |
| **Build Tool** | Vite | 5.4.19 |
| **Compiler** | SWC | Latest |
| **Routing** | React Router DOM | 6.30.1 |
| **Styling** | Tailwind CSS | 3.4.17 |
| **UI Components** | Radix UI + shadcn/ui | Latest |
| **Form Management** | React Hook Form | 7.61.1 |
| **Schema Validation** | Zod | Latest |
| **State Management** | Context API | Native |
| **Async State** | TanStack React Query | 5.83.0 |
| **Charting** | Recharts | 2.15.4 |
| **Icons** | Lucide React, Hugeicons | Latest |
| **Notifications** | Sonner Toast | Latest |
| **Testing** | Vitest, Playwright, @testing-library/react | Latest |

### Backend & Data Layer

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Database** | PostgreSQL (via Supabase) | Primary data storage |
| **Authentication** | Supabase Auth | OAuth (Google) + Email |
| **Security** | RLS (Row-Level Security) | Data access control |
| **File Storage** | Supabase Storage | Document/image storage |

### AI & External Services

| Service | Provider | Use Case |
|---------|----------|----------|
| **LLM (Text)** | Groq API | AI interview questions, claim narrative |
| **Vision Model** | Groq API | Damage analysis from images |
| **Vision Models** | Llama 4 Scout, Llama 3.3 70B | Multimodal AI analysis |

### Development Tools

- **Code Quality**: ESLint (strict TypeScript mode)
- **Package Manager**: Bun
- **Version Control**: Git
- **Development Server**: Vite dev server (port 8080)

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     USER BROWSER                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ↓
        ┌──────────────────────────────────────┐
        │    REACT SINGLE PAGE APPLICATION      │
        │                                       │
        │  ┌─────────────────────────────────┐  │
        │  │    React Router (SPA Routes)    │  │
        │  │  ├─ /landing (public)          │  │
        │  │  ├─ /app/* (user routes)       │  │
        │  │  └─ /admin/* (company routes)  │  │
        │  └─────────────────────────────────┘  │
        │                                       │
        │  ┌─────────────────────────────────┐  │
        │  │    Context API Providers        │  │
        │  │  ├─ AuthContext (User/Role)    │  │
        │  │  ├─ ClaimContext (Form State)  │  │
        │  │  └─ LanguageContext (i18n)     │  │
        │  └─────────────────────────────────┘  │
        │                                       │
        │  ┌─────────────────────────────────┐  │
        │  │   Component Hierarchy           │  │
        │  │  ├─ Pages (28 pages)            │  │
        │  │  ├─ Layouts (4 layouts)         │  │
        │  │  └─ Components (45+ UI)         │  │
        │  └─────────────────────────────────┘  │
        │                                       │
        │  ┌─────────────────────────────────┐  │
        │  │  TanStack Query (Server State)  │  │
        │  │  ├─ Query cache                │  │
        │  │  ├─ Mutation handlers          │  │
        │  │  └─ Background sync            │  │
        │  └─────────────────────────────────┘  │
        └──────────────┬───────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ↓             ↓             ↓
    ┌────────┐   ┌──────────┐   ┌─────────┐
    │Supabase│   │Groq API  │   │Analytics│
    │(Auth & │   │(AI/LLM)  │   │Services │
    │Storage)│   │(Vision)  │   │         │
    └────────┘   └──────────┘   └─────────┘
         │             │             │
         ↓             ↓             ↓
    ┌────────────────────────────────────────┐
    │     EXTERNAL SERVICES LAYER             │
    │                                         │
    │  ├─ Supabase (PostgreSQL, Auth, Files) │
    │  ├─ Groq Cloud (LLM Services)          │
    │  └─ OAuth Providers (Google)           │
    └────────────────────────────────────────┘
```

---

## Directory Structure

```
incybic/
├── public/                          # Static assets
│   └── robots.txt
│
├── src/
│   ├── main.tsx                     # React root entry point
│   ├── App.tsx                      # Main app component with routes
│   ├── App.css                      # Global styles
│   ├── index.css                    # Tailwind base styles
│   ├── vite-env.d.ts               # Vite type definitions
│   │
│   ├── pages/                       # Route components (28 total)
│   │   ├── Index.tsx               # Landing page (public)
│   │   ├── NotFound.tsx            # 404 page
│   │   │
│   │   ├── app/                     # User app routes (19 pages)
│   │   │   ├── LoginRegister.tsx
│   │   │   ├── KYCVerification.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ProfilePreferences.tsx
│   │   │   │
│   │   │   ├── [Claim Intake Flow - 6 Steps]
│   │   │   │   ├── PolicyLookup.tsx
│   │   │   │   ├── AccidentDetails.tsx
│   │   │   │   ├── AIInterview.tsx
│   │   │   │   ├── DocumentUpload.tsx
│   │   │   │   ├── GarageSelection.tsx
│   │   │   │   └── DamageAnalysis.tsx
│   │   │   │
│   │   │   ├── [Claim Processing]
│   │   │   │   ├── ClaimTracking.tsx
│   │   │   │   ├── UserClaimTracking.tsx
│   │   │   │   ├── RepairApproval.tsx
│   │   │   │   ├── ClaimApproved.tsx
│   │   │   │   ├── ClaimDenied.tsx
│   │   │   │   ├── DecisionExplanation.tsx
│   │   │   │   ├── AppealPage.tsx
│   │   │   │   └── SettlementDone.tsx
│   │   │   │
│   │   │   └── ClaimHistory.tsx
│   │   │
│   │   └── admin/                   # Admin/company routes (7 pages)
│   │       ├── CompanyDashboard.tsx
│   │       ├── Users.tsx
│   │       ├── Claims.tsx
│   │       ├── Tracking.tsx
│   │       ├── Analytics.tsx
│   │       ├── GroupDashboard.tsx
│   │       └── GroupManagement.tsx
│   │
│   ├── components/                  # Reusable components
│   │   ├── NavLink.tsx
│   │   │
│   │   ├── landing/                 # Landing page components (9)
│   │   │   ├── Navbar.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── PainSolutionSection.tsx
│   │   │   ├── HowItWorksSection.tsx
│   │   │   ├── TrustSection.tsx
│   │   │   ├── TestimonialSection.tsx
│   │   │   ├── CTASection.tsx
│   │   │   └── Footer.tsx
│   │   │
│   │   ├── group/                   # Group management (4)
│   │   │   ├── GroupAllClaims.tsx
│   │   │   ├── GroupAnalytics.tsx
│   │   │   ├── GroupSettings.tsx
│   │   │   └── GroupUsers.tsx
│   │   │
│   │   └── ui/                      # Shadcn/UI components (45+)
│   │       ├── accordion
│   │       ├── alert
│   │       ├── avatar
│   │       ├── badge
│   │       ├── button
│   │       ├── card
│   │       ├── calendar
│   │       ├── carousel
│   │       ├── dialog
│   │       ├── drawer
│   │       ├── dropdown-menu
│   │       ├── form
│   │       ├── input
│   │       ├── label
│   │       ├── select
│   │       ├── sidebar
│   │       ├── table
│   │       ├── tabs
│   │       ├── chart
│   │       ├── progress
│   │       ├── slider
│   │       └── [and more...]
│   │
│   ├── contexts/                    # Global context providers (3)
│   │   ├── AuthContext.tsx         # User auth & role
│   │   ├── ClaimContext.tsx        # Claim form state
│   │   └── LanguageContext.tsx     # i18n language toggle
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   │
│   ├── layouts/                     # Page layout wrappers (4)
│   │   ├── DashboardLayout.tsx
│   │   ├── AuthLayout.tsx
│   │   ├── ClaimIntakeLayout.tsx
│   │   └── AdminLayout.tsx
│   │
│   ├── lib/                         # Utilities & services
│   │   ├── supabase.ts             # Supabase client setup
│   │   ├── gemini.ts               # Groq AI integration
│   │   └── utils.ts                # Helper functions (cn, etc.)
│   │
│   ├── types/                       # TypeScript type definitions
│   │   └── index.ts                # All app types & enums
│   │
│   ├── assets/                      # Static images/icons
│   └── test/                        # Test files
│       ├── setup.ts
│       └── example.test.ts
│
├── sql/                             # Database setup scripts
│   ├── step1_profiles.sql
│   ├── step2_policy_holders.sql
│   ├── step3_companies.sql
│   ├── step4_trigger.sql
│   ├── step5_sample_data.sql
│   ├── step6_enable_rls.sql
│   ├── step7_fix_ph_rls.sql
│   ├── step8_fix_trigger.sql
│   ├── step9_claim_tables.sql
│   ├── step10_dashboard_sql.sql
│   ├── step11_fix_all_tables.sql
│   ├── step12_create_groups.sql
│   └── [and more RLS scripts]
│
├── Configuration Files
│   ├── vite.config.ts              # Vite build & dev config
│   ├── vitest.config.ts            # Test runner config
│   ├── playwright.config.ts        # E2E test config
│   ├── playwright-fixture.ts       # Test fixtures
│   ├── tsconfig.json               # TypeScript config
│   ├── tsconfig.app.json           # App-specific TS config
│   ├── tsconfig.node.json          # Node TS config
│   ├── tailwind.config.ts          # Tailwind CSS config
│   ├── postcss.config.js           # PostCSS config
│   ├── eslint.config.js            # ESLint rules
│   ├── components.json             # Shadcn/UI metadata
│   ├── package.json                # Dependencies & scripts
│   ├── bun.lockb                   # Lock file (bun package manager)
│   └── playwright-fixture.ts       # Playwright test setup
│
├── ROOT_LEVEL_DOCS
│   ├── SYSTEM_ARCHITECTURE.md      # This file
│   ├── DATABASE_SETUP_GUIDE.md
│   ├── RLS_FIX_GUIDE.md
│   ├── GROUP_DASHBOARD_SETUP.md
│   ├── CLAIMS_TRACKING_INTEGRATION.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   └── [and more documentation]
│
└── README.md                        # Project readme
```

---

## Application Layers

### Layer 1: Presentation Layer

**Responsibility**: User Interface rendering and interaction

**Components**:
- **Pages** (28 route components)
  - Public pages: Landing, 404
  - User app pages: Claims intake, tracking, dashboard
  - Admin pages: Company management, analytics
  
- **Layouts** (4 wrapper components)
  - DashboardLayout: Sidebar + header for user dashboard
  - AuthLayout: Centered card layout for login
  - ClaimIntakeLayout: Progress bar + step wrapper
  - AdminLayout: Two-panel admin navigation

- **UI Components** (45+ reusable Radix + shadcn components)
  - Form inputs, buttons, cards, dialogs, tables, charts
  - All styled with Tailwind CSS

- **Landing Components** (9 marketing components)
  - Navbar, hero, features, testimonials, CTA, footer

### Layer 2: State Management Layer

**Responsibility**: Managing application and server state

**Components**:
- **Context Providers** (3 global contexts)
  - `AuthContext`: User identity, role, authentication state
  - `ClaimContext`: Claim form state with localStorage persistence
  - `LanguageContext`: Current language selection (i18n)

- **TanStack Query**
  - Query caching for server data
  - Mutation handlers for create/update operations
  - Background synchronization
  - Automatic stale state management

- **LocalStorage**
  - Multi-step form persistence
  - User preferences (language, theme)
  - Session recovery

### Layer 3: Business Logic Layer

**Responsibility**: Core application logic and business rules

**Components**:
- **Form Handling**: React Hook Form + Zod validation
  - Type-safe form submission
  - Field-level validation
  - Error handling per field

- **Claims Processing Logic**
  - Multi-step workflow orchestration
  - Claim submission and tracking
  - Status transitions and state machine

- **AI Integration**
  - Groq API calls for interview questions
  - Vision model image analysis
  - Rate limiting (3 req/min)

- **Authentication Flow**
  - OAuth with Google
  - Session management
  - Role-based access decisions

### Layer 4: Integration Layer

**Responsibility**: External service communication

**Components**:
- **Supabase Integration** ([lib/supabase.ts](src/lib/supabase.ts))
  - Database queries and mutations
  - Authentication state management
  - Real-time subscriptions (if configured)
  - File upload/download

- **Groq API Integration** ([lib/gemini.ts](src/lib/gemini.ts))
  - LLM text completions
  - Vision model image analysis
  - Request rate limiting
  - Error handling and retries

- **OAuth/Google Auth**
  - Token exchange
  - User profile retrieval
  - Session management

### Layer 5: Data Layer

**Responsibility**: Data persistence and retrieval

**Components**:
- **Supabase PostgreSQL**
  - Primary database for all persistent data
  - Row-Level Security (RLS) for data isolation
  - Relationships and foreign keys

- **Data Tables**:
  - `auth.users` (Supabase Auth built-in)
  - `profiles` (User profile data)
  - `policy_holders` (Policy holder registration)
  - `policies` (Insurance policy records)
  - `claims` (Claim records)
  - `claim_accident` (Accident details)
  - `claim_analysis` (AI analysis results)
  - `companies` (Insurance company accounts)
  - `groups` (Multi-company group memberships)

---

## Core Modules

### 1. Authentication Module

**File**: [src/contexts/AuthContext.tsx](src/contexts/AuthContext.tsx)

**Responsibilities**:
- User login/logout
- Session persistence
- Role determination (user vs company)
- OAuth integration (Google)
- Profile auto-creation

**Key Functions**:
```typescript
// User types
type UserRole = "user" | "company";

interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  language: Language;
  isKycDone: boolean;
  role: UserRole;
}

// Context methods
AuthContext.login(email, password)
AuthContext.logout()
AuthContext.oauthLogin() // Google
AuthContext.updateProfile(updates)
```

**Flow**:
1. User navigates to /login
2. Google OAuth popup or email/password entry
3. Supabase handles authentication
4. Profile created/updated in `profiles` table
5. User role determined from `policy_holders` or `companies` table membership
6. Session persisted in browser storage

### 2. Claims Processing Module

**Files**: 
- [src/contexts/ClaimContext.tsx](src/contexts/ClaimContext.tsx)
- [src/pages/app/*](src/pages/app/) (6 intake step pages)

**Responsibilities**:
- Multi-step claim intake workflow
- Claim form state management
- Claim submission to database
- Status tracking and timeline

**Workflow Steps**:
```
Step 1: PolicyLookup
  ↓ (Enter policy number)
  
Step 2: AccidentDetails
  ↓ (Incident date, time, location, type)
  
Step 3: AIInterview
  ↓ (AI asks questions, narrative collected)
  
Step 4: DocumentUpload
  ↓ (Receipt, photos, reports)
  
Step 5: GarageSelection
  ↓ (Choose cashless/distance repair center)
  
Step 6: DamageAnalysis
  ↓ (Vision model analyzes damage from photos)
  
→ Claim Submitted
```

**Key Data Structure**:
```typescript
interface Claim {
  id: string;
  claimNumber: string;
  policyId: string;
  status: ClaimStatus; // draft → submitted → approved/denied → settled
  type: ClaimType; // accident, theft, flood, fire
  location: string;
  dateOfLoss: Date;
  damageZones: DamageZone[];
  totalEstimate: number;
  payoutAmount?: number;
  documents: ClaimDocument[];
  denialReason?: string;
  timeline: TimelineStep[];
}
```

### 3. AI Integration Module

**File**: [src/lib/gemini.ts](src/lib/gemini.ts)

**Responsibilities**:
- Call Groq LLM for text generation
- Process images with vision models
- Rate limiting
- Error handling

**Models Used**:
- **Text**: `llama-3.3-70b-versatile`
- **Vision**: `meta-llama/llama-4-scout-17b-16e-instruct`

**Key Functions**:
```typescript
askGroq(prompt: string): Promise<string>
  // Use case: Generate interview questions, claim narrative

callGroqVision(prompt: string, file: File): Promise<string>
  // Use case: Analyze damage from photos

fileToBase64DataUrl(file: File): Promise<string>
  // Utility: Convert image to base64 for API transmission
```

**Rate Limiting**:
- 3 requests per minute per session
- Enforced client-side in gemini.ts

### 4. Database Module

**File**: [src/lib/supabase.ts](src/lib/supabase.ts)

**Responsibilities**:
- Supabase client initialization
- Database connection management
- Authentication integration

**Key Exports**:
```typescript
export const supabase = createClient(url, key);
export type Profile = Database['public']['Tables']['profiles']['Row'];
```

**Typical Operations**:
```typescript
// Read
const { data } = await supabase
  .from('claims')
  .select('*')
  .eq('user_id', userId);

// Write
await supabase
  .from('claims')
  .insert(claimData);

// Update
await supabase
  .from('claims')
  .update({ status: 'approved' })
  .eq('id', claimId);

// Delete (soft delete via status)
await supabase
  .from('claims')
  .update({ status: 'cancelled' })
  .eq('id', claimId);

// Auth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google'
});
```

### 5. Language Module

**File**: [src/contexts/LanguageContext.tsx](src/contexts/LanguageContext.tsx)

**Supported Languages**:
- English (en)
- Hindi (hi)
- Marathi (mr)
- Tamil (ta)

**Implementation**:
```typescript
interface LanguageContextType {
  lang: Language;
  toggle(): void;
}

// Usage in components
const { lang } = useLanguage();
const text = lang === 'en' ? 'Payment Received' : 'भुगतान प्राप्त';
```

---

## Data Model & Database Schema

### Database Architecture

**Provider**: Supabase (Managed PostgreSQL)

**Security Model**: Row-Level Security (RLS)
- Policies restrict access to user's own data
- Company role sees related policy holders' data
- Admin scope limited to company's records

### Core Tables

#### 1. `auth.users` (Supabase System Table)
```sql
-- Managed by Supabase Auth
id: UUID              -- Primary key
email: STRING
phone: STRING (optional)
encrypted_password: STRING
last_sign_in_at: TIMESTAMP
created_at: TIMESTAMP
```

#### 2. `profiles`
```sql
id: UUID PRIMARY KEY
auth_user_id: UUID -> auth.users(id)
name: STRING
email: STRING
phone: STRING
language: ENUM ('en', 'hi', 'mr', 'ta')
is_kyc_done: BOOLEAN
role: ENUM ('user', 'company')
created_at: TIMESTAMP
updated_at: TIMESTAMP

-- RLS: Users see only own row
```

#### 3. `policy_holders`
```sql
id: UUID PRIMARY KEY
auth_user_id: UUID -> auth.users(id)
profile_id: UUID -> profiles(id)
status: ENUM ('active', 'inactive', 'suspended')
verified_at: TIMESTAMP (nullable)
created_at: TIMESTAMP
updated_at: TIMESTAMP

-- RLS: Users see own; Company sees assigned holders
```

#### 4. `policies`
```sql
id: UUID PRIMARY KEY
policy_number: STRING UNIQUE
policy_holder_id: UUID -> policy_holders(id)
vehicle_name: STRING
vehicle_registration: STRING
policy_type: ENUM ('comprehensive', 'third_party', 'own_damage')
coverage_type: STRING
premium_amount: NUMERIC
is_active: BOOLEAN
start_date: DATE
end_date: DATE (nullable)
coverage_details: JSONB
exclusions: JSONB
created_at: TIMESTAMP
updated_at: TIMESTAMP

-- RLS: Users see own; Admin sees division's policies
```

#### 5. `claims`
```sql
id: UUID PRIMARY KEY
claim_number: STRING UNIQUE
policy_id: UUID -> policies(id)
policy_holder_id: UUID -> policy_holders(id)
status: ENUM (
  'draft',              -- Incomplete form
  'submitted',          -- Intake form completed
  'ai_review',          -- Under AI analysis
  'surveyor_scheduled', -- Surveyor assigned
  'surveyor_done',      -- Physical inspection complete
  'repair_approval',    -- Awaiting repair quote approval
  'approved',           -- Claim approved
  'denied',             -- Claim denied
  'settled'             -- Payment processed
)
claim_type: ENUM ('accident', 'theft', 'flood', 'fire', 'other')
date_of_loss: DATE
reported_at: TIMESTAMP
submitted_at: TIMESTAMP (nullable)
location_description: STRING
location_latitude: NUMERIC (nullable)
location_longitude: NUMERIC (nullable)
total_loss_estimate: NUMERIC
approved_payout: NUMERIC (nullable)
actual_payout: NUMERIC (nullable)
denial_reason: TEXT (nullable)
appeal_reason: TEXT (nullable)
settlement_method: STRING (nullable) -- 'cashless', 'reimbursement'
settled_at: TIMESTAMP (nullable)
created_at: TIMESTAMP
updated_at: TIMESTAMP

-- RLS: Users see own; Admin sees division's claims
```

#### 6. `claim_accident`
```sql
id: UUID PRIMARY KEY
claim_id: UUID -> claims(id) UNIQUE
accident_type: ENUM ('collision', 'single_vehicle', 'hit_run', 'theft', 'flood', 'fire', 'other')
accident_date: DATE
accident_time: TIME (nullable)
location: STRING
police_fir_number: STRING (nullable)
third_party_info: JSONB (nullable)
  {
    "name": "...",
    "phone": "...",
    "vehicle_reg": "...",
    "insurance_company": "...",
    "claim_number": "..."
  }
narrative: TEXT -- AI-generated from interview
interview_responses: JSONB -- Chat history from Step 3
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### 7. `claim_analysis`
```sql
id: UUID PRIMARY KEY
claim_id: UUID -> claims(id)
risk_level: ENUM ('low', 'medium', 'high')
damage_assessment: JSONB
  {
    "zones": [
      { "part": "front_bumper", "severity": "minor", "estimate": 5000 },
      { "part": "windshield", "severity": "moderate", "estimate": 8000 }
    ],
    "total_estimate": 13000,
    "vision_model_confidence": 0.95
  }
fraud_risk_score: NUMERIC (0-100)
fraud_indicators: JSONB
recommendation: ENUM ('approve', 'deny', 'manual_review', 'escalate')
analysis_comments: TEXT
analyzed_at: TIMESTAMP
created_at: TIMESTAMP

-- RLS: Admin and surveyors only
```

#### 8. `claim_documents`
```sql
id: UUID PRIMARY KEY
claim_id: UUID -> claims(id)
document_type: ENUM ('receipt', 'police_fir', 'photo', 'video', 'prior_invoice', 'estimate', 'other')
file_name: STRING
file_size: INTEGER
mime_type: STRING
storage_path: STRING -- Supabase Storage path
uploaded_by: UUID -> auth.users(id)
access_by: ARRAY[ENUM] ['user', 'admin', 'surveyor']
uploaded_at: TIMESTAMP
expires_at: TIMESTAMP (nullable)

-- RLS: Uploader and admins can view
```

#### 9. `companies`
```sql
id: UUID PRIMARY KEY
name: STRING UNIQUE
registration_number: STRING
phone: STRING
email: STRING
address: JSONB
is_active: BOOLEAN
group_id: UUID -> groups(id) (nullable)
api_key: STRING (hashed, for external integrations)
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### 10. `company_users`
```sql
id: UUID PRIMARY KEY
company_id: UUID -> companies(id)
user_id: UUID -> auth.users(id)
role: ENUM ('admin', 'supervisor', 'claims_processor')
permissions: JSONB -- Fine-grained permissions
is_active: BOOLEAN
assigned_at: TIMESTAMP
```

#### 11. `groups`
```sql
id: UUID PRIMARY KEY
name: STRING
description: TEXT
parent_group_id: UUID -> groups(id) (nullable) -- For hierarchical groups
created_by: UUID -> auth.users(id)
created_at: TIMESTAMP
updated_at: TIMESTAMP

-- Example: Group A contains Companies X, Y, Z
```

#### 12. `garages`
```sql
id: UUID PRIMARY KEY
name: STRING
address: STRING
city: STRING
phone: STRING
is_cashless: BOOLEAN
latitude: NUMERIC
longitude: NUMERIC
distance_from_user: NUMERIC (calculated)
rating: NUMERIC (1-5)
approved_by_company: BOOLEAN
company_id: UUID -> companies(id) (nullable)
created_at: TIMESTAMP

-- Referenced by claim for repair selection
```

### Entity Relationship Diagram

```
┌─────────────┐
│ auth.users  │
└──────┬──────┘
       │
       │ 1:1
       ├──────────────────┐
       │                  │
       ↓ 1:1              ↓ 1:many
   ┌─────────┐      ┌──────────────┐
   │ profiles │      │ company_users│
   └────┬────┘      └──────────────┘
        │ 1:1              │
        ↓                  ↓ many:1
   ┌──────────────┐   ┌────────────┐
   │policy_holders│   │  companies │
   └──────┬───────┘   └──────┬─────┘
          │ 1:many           │ many:1
          ↓                  ↓
      ┌─────────┐       ┌────────┐
      │ policies│       │ groups │
      └────┬────┘       └────────┘
           │ 1:many
           ↓
      ┌──────────┐
      │  claims  │
      └────┬─────┘
           │ 1:1 (optional)
           ├──────────────┬──────────────┬──────────────┐
           ↓              ↓              ↓              ↓
    ┌──────────────┐ ┌─────────────┐ ┌───────────┐ ┌──────────────┐
    │claim_accident│ │claim_analysis│ │claim_docs │ │  claim_...*  │
    └──────────────┘ └─────────────┘ └───────────┘ └──────────────┘
```

---

## Authentication & Authorization

### Authentication Flow

1. **OAuth (Google)**
   ```
   User → Google OAuth Button
   → Supabase redirects to Google
   → User authorizes incybic
   → Google returns token to Supabase
   → Supabase creates/updates user
   → JWT session token issued
   → Redirect to /app/dashboard
   ```

2. **Email/Password** (Fallback)
   ```
   User → Email + Password form
   → Supabase Auth validation
   → JWT session token issued
   → Session stored in browser
   ```

3. **Session Persistence**
   ```
   Browser tab refresh
   → AuthContext checks localStorage
   → Calls supabase.auth.getSession()
   → Validates JWT token
   → If valid: Load user data
   → If expired: Redirect to login
   ```

### Authorization Model

**Role-Based Access Control (RBAC)**:

| Role | Access Level | Pages | Capabilities |
|------|--------------|-------|--------------|
| **user** | Policy Holder | `/app/*` | Submit claims, track status, view profile |
| **company** | Insurance Admin | `/admin/*` | Manage users, review claims, generate reports |
| **surveyor** | Company Sub-role | Limited `/admin/*` | View assigned claims, upload assessment |
| **analyst** | Company Sub-role | Limited `/admin/*` | Approve/deny claims, set payout |

**Route Guards** (in [App.tsx](src/App.tsx)):
```typescript
<UserGuard>
  {/* Only accessible to role === 'user' */}
  <Route path="/app/*" element={<UserPages />} />
</UserGuard>

<CompanyGuard>
  {/* Only accessible to role === 'company' */}
  <Route path="/admin/*" element={<AdminPages />} />
</CompanyGuard>

<AuthGuard>
  {/* Only authenticated users */}
  <Route path="/protected/*" element={<ProtectedPages />} />
</AuthGuard>
```

### Row-Level Security (RLS) Policies

**Example RLS Policy on `claims` table**:
```sql
-- Users see only own claims
CREATE POLICY "users_see_own_claims" ON claims
FOR SELECT
USING (
  policy_holder_id IN (
    SELECT id FROM policy_holders 
    WHERE auth_user_id = auth.uid()
  )
);

-- Companies see claims of their policy holders
CREATE POLICY "companies_see_division_claims" ON claims
FOR SELECT
USING (
  policy_holder_id IN (
    SELECT policy_holder_id FROM policy_holders
    WHERE company_id = auth.jwt() -> 'company_id'
  )
);
```

**Protection Model**:
- Database enforces access at row level
- Frontend RBAC provides UX navigation
- Supabase RLS prevents data leaks even if API bypassed

---

## Workflow Processes

### A. User Claim Intake Workflow

```
LOGIN/REGISTER
    ↓
    ├─ Google OAuth or Email/Password
    ├─ Profile created in `profiles` table
    └─ Role assigned based on company membership
        
KYC VERIFICATION (if required)
    ↓
    └─ Government ID upload
    └─ Verification status: pending → verified
        
CLAIM INTAKE (6 Steps)
    ↓
    Step 1: Policy Lookup
    ├─ Search policy by number
    ├─ Display policy summary
    └─ Store selected policy in ClaimContext
    
    Step 2: Accident Details
    ├─ Enter accident date, time
    ├─ Provide location
    ├─ Select accident type (collision, theft, etc.)
    └─ Store in ClaimContext
    
    Step 3: AI Interview
    ├─ Groq LLM generates 5-7 contextual questions
    ├─ User responds in chat interface
    ├─ AI generates narrative from responses
    └─ Store interview_responses + narrative in ClaimContext
    
    Step 4: Document Upload
    ├─ Upload photos (max 5)
    ├─ Upload receipt/invoice
    ├─ Upload police FIR (if applicable)
    ├─ Store in Supabase Storage + metadata in claim_documents
    └─ Store in ClaimContext
    
    Step 5: Garage Selection
    ├─ Show nearby garages (cashless or distance-based)
    ├─ Display ratings, distance, availability
    ├─ User selects preferred garage
    └─ Store in ClaimContext
    
    Step 6: Damage Analysis
    ├─ Upload clear vehicle damage photos
    ├─ Groq Vision model analyzes
    ├─ Returns damage zones, severity, estimate
    ├─ Display analysis to user
    └─ Store in ClaimContext
        
CLAIM SUBMISSION
    ↓
    ├─ Create `claims` row with status='submitted'
    ├─ Create `claim_accident` row with narrative
    ├─ Create `claim_analysis` row if damage analyzed
    ├─ Create `claim_documents` rows for uploads
    └─ ClaimContext cleared
        
CLAIM TRACKING (Real-time)
    ↓
    ├─ Status polling or subscription (claim_updated event)
    ├─ Timeline populated from policy workflow
    ├─ User sees: Submission → AI Review → Surveyor → Approved/Denied
    └─ Notifications on major updates

CLAIM DECISION
    ├─ If APPROVED:
    │  ├─ Display DecisionExplanation page
    │  ├─ Show estimated vs approved payout
    │  ├─ Provide settlement options
    │  └─ Schedule settlement
    │
    └─ If DENIED:
       ├─ Display denial reason
       ├─ Offer appeal option
       └─ Provide support contact
        
SETTLEMENT
    ├─ Payment processed (cashless via garage or reimbursement)
    ├─ Confirmation sent to user email/SMS
    ├─ Settlement date recorded in claims table
    └─ Claim archived
```

### B. Admin Claim Processing Workflow

```
LOGIN (Company/Admin)
    ↓
    └─ OAuth or email + password
    
ADMIN DASHBOARD
    ├─ View key metrics (pending claims, avg processing time)
    ├─ Quick stats (new claims, this month, approval rate)
    └─ Recent claims list
    
CLAIMS MANAGEMENT
    ↓
    ├─ Filter by status, date range, claim type
    ├─ Bulk actions (assign surveyor, schedule)
    └─ Claim detail view
    
CLAIM REVIEW (Per Claim)
    ├─ Review intake details: policy, accident, narrative
    ├─ View uploaded documents
    ├─ View AI analysis (damage zones, fraud score)
    ├─ Decide: Approve, Deny, or Request More Info
    ├─ Enter approval amount (may differ from estimate)
    ├─ Optional: Add comments for decision
    └─ Submit decision
    
SURVEYOR MANAGEMENT
    ├─ Assign surveyor to high-value claims
    ├─ Track surveyor appointment details
    ├─ Receive surveyor report uploads
    └─ Update claim_analysis with surveyor findings
    
ANALYTICS & REPORTING
    ├─ View KPIs (approval rate, avg settlement time, fraud rate)
    ├─ Generate monthly/quarterly reports
    ├─ Track individual claim processor performance
    └─ Export data to CSV
    
GROUP MANAGEMENT (Multi-company)
    ├─ Dashboard overview of all divisions
    ├─ Centralized user management
    ├─ Consolidated analytics
    └─ Master-level approval workflows
```

### C. AI Interview Workflow

```
User uploads photos + accident details
    ↓
    
GROQ LLM PROMPT (Context):
  "Generate 5-7 interview questions for this auto insurance claim:
   - Accident type: {type}
   - Location: {location}
   - Date: {date}
   - Already provided: {summary}
   Make questions conversational and gather: 
   - Witnesses
   - Contributing factors
   - Prior damage
   - Repair history"
    ↓
    
LLM returns JSON array of questions
    ↓
    
User responds in chat interface
    ↓
    
NARRATIVE GENERATION PROMPT:
  "Summarize this interview into a 2-3 paragraph 
   professional claim narrative:
   Q&A: {interview_history}"
    ↓
    
LLM returns narrative text
    ↓
    
Store in claim_accident.interview_responses + narrative
```

### D. Damage Analysis Workflow

```
User uploads clear vehicle photos from multiple angles
    ↓
    
Images converted to Base64 via fileToBase64DataUrl()
    ↓
    
GROQ VISION PROMPT:
  "Analyze the vehicle damage in these images:
   - Identify all damaged areas
   - Rate severity (minor/moderate/severe) for each
   - Estimate repair cost per area
   - Provide total estimate
   - Confidence score (0-1)
   - Flag any suspicious patterns"
    ↓
    
Vision model returns JSON:
  {
    zones: [
      { part: "front_bumper", severity: "minor", estimate: 5000 },
      { part: "hood", severity: "severe", estimate: 35000 }
    ],
    total_estimate: 40000,
    confidence: 0.87,
    fraud_flags: ["none"]
  }
    ↓
    
Store in claim_analysis.damage_assessment
    ↓
    
Display summary to user before submission
```

---

## State Management

### Context API Architecture

#### 1. AuthContext
**Purpose**: Global authentication state

**State Structure**:
```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Methods
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  oauthSignIn(provider: 'google'): Promise<void>;
  updateProfile(updates: Partial<User>): Promise<void>;
}

// Usage
const auth = useContext(AuthContext);
if (!auth.isAuthenticated) redirect('/login');
```

**Persistence**:
- Session token in Supabase session storage
- User data in React state
- Rehydrated on app load from Supabase session

#### 2. ClaimContext
**Purpose**: Multi-step claim form state

**State Structure**:
```typescript
interface ClaimContextType {
  activeClaim: Partial<Claim>;
  activePolicy: Policy | null;
  
  // Methods
  updateClaim(updates: Partial<Claim>): void;
  setActivePolicy(policy: Policy): void;
  resetClaim(): void;
}

// Usage
const { activeClaim, updateClaim } = useContext(ClaimContext);
updateClaim({ location: 'Delhi' });
```

**Persistence**:
- LocalStorage key: `incybic_active_claim`
- Survives page refresh during intake flow
- Cleared on successful submission

#### 3. LanguageContext
**Purpose**: Application language selection

**State Structure**:
```typescript
interface LanguageContextType {
  lang: Language;
  toggle(): void;
}

type Language = 'en' | 'hi' | 'mr' | 'ta';

// Usage
const { lang, toggle } = useContext(LanguageContext);
const label = lang === 'en' ? 'Submit' : 'जमा दें';
```

**Persistence**:
- LocalStorage key: `incybic_language`
- Survives session reload

### TanStack Query Integration

**Purpose**: Server state management

**Typical Patterns**:
```typescript
// Fetching data
const { data: claims, isLoading } = useQuery({
  queryKey: ['claims', userId],
  queryFn: () => supabase
    .from('claims')
    .select('*')
    .eq('user_id', userId),
});

// Mutations (CREATE, UPDATE)
const { mutate: submitClaim } = useMutation({
  mutationFn: (claimData) => supabase
    .from('claims')
    .insert(claimData),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['claims'] });
  },
});

// Optimistic updates
const { mutate: approve } = useMutation({
  mutationFn: updateClaimStatus,
  onMutate: async (newStatus) => {
    await queryClient.cancelQueries({ queryKey: ['claims'] });
    const previous = queryClient.getQueryData(['claims']);
    queryClient.setQueryData(['claims'], old => ({...old, status: newStatus}));
    return { previous };
  },
  onError: (err, _, context) => {
    queryClient.setQueryData(['claims'], context.previous);
  },
});
```

### LocalStorage Schema

**Keys Used**:
```
incybic_active_claim     → Partial<Claim> (JSON)
incybic_language         → Language ('en'|'hi'|'mr'|'ta')
supabase.auth.token      → JWT session (managed by Supabase)
```

---

## API Integration

### Supabase Integration

**Initialization** ([lib/supabase.ts](src/lib/supabase.ts)):
```typescript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**Common Operations**:

```typescript
// SELECT
const { data, error } = await supabase
  .from('claims')
  .select(`
    *,
    claim_accident(*),
    claim_analysis(*)
  `)
  .eq('id', claimId)
  .single();

// INSERT
const { data, error } = await supabase
  .from('claims')
  .insert([claimData])
  .select();

// UPDATE
const { data, error } = await supabase
  .from('claims')
  .update({ status: 'approved', approved_payout: 50000 })
  .eq('id', claimId)
  .select();

// DELETE (soft delete via status)
const { error } = await supabase
  .from('claims')
  .update({ status: 'cancelled' })
  .eq('id', claimId);

// File Upload
const { data, error } = await supabase.storage
  .from('claim-documents')
  .upload(`${claimId}/${Date.now()}.jpg`, file);

// Auth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: window.location.origin }
});

// Real-time subscription (if implemented)
supabase
  .channel('claims')
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'claims' },
    (payload) => console.log('Update:', payload)
  )
  .subscribe();
```

### Groq AI Integration

**Initialization** ([lib/gemini.ts](src/lib/gemini.ts)):
```typescript
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Rate limiting: 3 requests per minute
const RATE_LIMIT = 3;
const RATE_LIMIT_WINDOW = 60000; // ms
```

**Text Generation**:
```typescript
async function askGroq(prompt: string): Promise<string> {
  // Check rate limit
  if (recentRequests.length >= RATE_LIMIT) {
    throw new Error('Rate limited. Try again later.');
  }
  
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
}
```

**Vision Analysis**:
```typescript
async function callGroqVision(
  prompt: string,
  file: File
): Promise<string> {
  const base64Data = await fileToBase64DataUrl(file);
  
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: { url: base64Data },
          },
        ],
      }],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });
  
  const data = await response.json();
  return data.choices[0].message.content;
}
```

---

## Component Hierarchy

### Page Hierarchy

```
App.tsx
├── Landing Page (Index.tsx) [PUBLIC]
│   ├── Navbar
│   ├── HeroSection
│   ├── FeaturesSection
│   ├── PainSolutionSection
│   ├── HowItWorksSection
│   ├── TrustSection
│   ├── TestimonialSection
│   ├── CTASection
│   └── Footer
│
├── Login/Register (LoginRegister.tsx) [PUBLIC]
│   └── AuthLayout
│       └── Google OAuth + Email/Password Form
│
├── User Dashboard (/app/dashboard) [PROTECTED]
│   └── DashboardLayout
│       ├── Sidebar Navigation
│       ├── Header (user profile, logout)
│       └── Dashboard Content
│           ├── Claims Overview (cards, charts)
│           ├── Recent Claims (table)
│           └── Quick Actions (new claim button)
│
├── Claim Intake Workflow (/app/claims/*) [PROTECTED]
│   └── ClaimIntakeLayout
│       ├── Progress Bar (Step X of 6)
│       ├── Step 1: PolicyLookup
│       ├── Step 2: AccidentDetails
│       ├── Step 3: AIInterview
│       ├── Step 4: DocumentUpload
│       ├── Step 5: GarageSelection
│       └── Step 6: DamageAnalysis
│
├── Claim Tracking (/app/tracking/:claimId) [PROTECTED]
│   └── DashboardLayout
│       └── ClaimTimeline Component
│           ├── TimelineStep 1 (submitted)
│           ├── TimelineStep 2 (ai_review)
│           ├── TimelineStep 3 (surveyor)
│           ├── ... (status flow)
│           └── ClaimAction (approve/deny/appeal)
│
├── Admin Dashboard (/admin/dashboard) [COMPANY ONLY]
│   └── AdminLayout
│       ├── Company Navigation
│       ├── Key Metrics Cards
│       ├── Claims Table (filterable)
│       ├── Analytics Charts (Recharts)
│       └── User Management
│
└── 404 Page (NotFound.tsx)
    └── Error message + home link
```

### Shared Component Tree

```
App.tsx (Routes, Providers)
├── AuthProvider (AuthContext)
├── ClaimProvider (ClaimContext)
├── LanguageProvider (LanguageContext)
├── QueryClientProvider (TanStack Query)
├── BrowserRouter (React Router)
├── TooltipProvider (Radix UI)
└── Sonner (Toast notifications)

Layouts/
├── DashboardLayout
│   ├── Sidebar (navigation links)
│   ├── Header (user profile, notifications)
│   └── Main content area
│
├── ClaimIntakeLayout
│   ├── Progress bar
│   ├── Step content
│   └── Navigation buttons (Next, Previous)
│
├── AuthLayout
│   └── Centered card with form
│
└── AdminLayout
    ├── Company sidebar
    ├── Header
    └── Main content area

Components/ui/
├── Button, Input, Label, Select
├── Card, Tabs, Accordion
├── Dialog, Drawer, DropdownMenu
├── Form (React Hook Form wrapper)
├── Table, DataTable (with sorting/filtering)
├── Chart (Recharts wrapper)
└── [40+ more shadcn/ui components]

Landing/
├── Navbar
├── HeroSection
└── [7 more marketing sections]

Types/
└── TypeScript interfaces and enums
```

---

## Deployment Architecture

### Development Environment

**Setup**:
```bash
cd incybic
bun install           # Install dependencies
cp .env.local.example .env.local  # Configure Supabase & Groq keys
bun run dev          # Start Vite dev server on :8080
```

**Environment Variables** ([.env.local](template)):
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_GROQ_API_KEY=gsk_...
```

### Production Build

**Build Process**:
```bash
bun run build        # Vite production build
# Output: dist/ directory with optimized JS/CSS/HTML
```

**Optimizations**:
- Tree-shaking of unused code
- Minification of JS/CSS
- Image optimization
- Code splitting per route
- Lazy loading of components

### Deployment Options

#### Option 1: Static Hosting (Recommended)
- **Platforms**: Vercel, Netlify, AWS S3 + CloudFront
- **Build Command**: `bun run build`
- **Deploy Directory**: `dist/`
- **Environment**: Pass variables via platform dashboard

#### Option 2: Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build
EXPOSE 5173
CMD ["bun", "run", "dev"]
```

**Deploy to**: Render, Railway, AWS ECS, DigitalOcean, etc.

#### Option 3: Traditional Server
- **Build**: `bun run build`
- **Serve**: nginx/Apache to serve `dist/` folder
- **Reverse Proxy**: Forward API requests to Supabase

### Monitoring & Observability

**Frontend Monitoring**:
- **Error Tracking**: Sentry configuration (optional)
- **Performance**: Vite build analysis plugin
- **Analytics**: Google Analytics or custom event tracking

**Backend (via Supabase**):
- **Logs**: Supabase dashboard logs
- **Database**: Query performance in Supabase dashboard
- **Auth**: Session health in Supabase Auth dashboard

---

## Performance & Scalability

### Frontend Performance

**Optimization Strategies**:

1. **Code Splitting**
   - Route-based splitting via React Router
   - Lazy load admin pages only for company users
   - Lazy load landing components

2. **Caching**
   - API response caching via TanStack Query
   - Stale-while-revalidate pattern
   - LocalStorage for form persistence

3. **Bundle Size**
   - Tree-shaking unused components
   - Vite's efficient bundling
   - Tailwind CSS purging (only include used classes)
   - Remove unused Radix UI imports

4. **Image Optimization**
   - Compress images before upload
   - Use WebP format where supported
   - Lazy load images below fold

5. **Network**
   - HTTP/2 multiplexing
   - Gzip compression
   - CDN for static assets

**Build Size Target**:
- Main bundle: < 300KB gzipped
- Chunk size per route: < 100KB gzipped

### Backend Scalability

**Supabase Scaling**:
- PostgreSQL connection pooling (Supabase handles)
- Read replicas for high-traffic dashboards
- Storage scalability (auto-scaling)
- Auth scalability (managed by Supabase)

**Database Optimization**:
- Indexes on `claims(status)`, `claims(user_id)`, `claims(created_at)`
- Indexes on `policy_holders(company_id)`
- Appropriate RLS policies (avoid N+1 queries)

**API Efficiency**:
- Batch requests where possible
- Use `select` to fetch only needed columns
- Implement pagination for large result sets

### Rate Limiting

**Groq API Client-Side**:
- 3 requests per minute per session
- Enforced in [`lib/gemini.ts`](src/lib/gemini.ts)
- Queue management (FIFO queue)

**Best Practices**:
- Cache LLM responses (don't re-ask identical questions)
- Timeout requests after 30 seconds
- Retry with exponential backoff on failure

### Concurrent User Capacity

**Estimated Capacity** (with standard Supabase setup):
- **Concurrent Users**: 1,000+ with proper indexing
- **Daily Active Users**: 10,000+
- **Claim Submissions/Day**: 5,000+

**To Scale Beyond**:
- Implement caching layer (Redis)
- Database connection pooling (PgBouncer)
- CDN for static assets
- API rate limiting per user/company
- Consider database sharding

---

## Summary

**INCYBIC** is a sophisticated, production-ready insurance claims platform built on modern React technologies with a secure Supabase backend and AI-powered claim analysis.

### Key Architectural Principles:
✅ **Separation of Concerns**: Clear layers (presentation, state, business logic, integration, data)  
✅ **Type Safety**: Full TypeScript with strict mode  
✅ **Security**: Row-Level Security, role-based access, OAuth  
✅ **Scalability**: Optimized for 10K+ daily users  
✅ **Maintainability**: Organized file structure, reusable components, documented patterns  
✅ **User Experience**: Multi-step workflows, AI assistance, real-time tracking  
✅ **Extensibility**: Easy to add new AI models, integrations, or companies  

---

## Quick Reference

| Aspect | Details |
|--------|---------|
| **Repository** | `/incybic` |
| **Tech Stack** | React 18 + TypeScript + Vite + Tailwind |
| **Package Manager** | Bun |
| **Development** | `bun run dev` → localhost:8080 |
| **Build** | `bun run build` → `dist/` directory |
| **Testing** | `bun run test` (Vitest + Playwright) |
| **Database** | Supabase PostgreSQL + RLS |
| **AI** | Groq LLM (text + vision) |
| **Auth** | Google OAuth + Email |
| **Deployment** | Static hosting (Vercel, Netlify) or Docker |
| **Key Features** | 6-step claim intake, AI analysis, multi-role dashboards |
| **Documentation** | This file + inline code comments |
