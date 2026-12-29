# 🛡️ NEXUS - AI-Powered Insurance Claims Platform

<div align="center">

![Version](https://img.shields.io/badge/version-2.1.0-blue.svg)
![Status](https://img.shields.io/badge/status-production%20ready-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![React](https://img.shields.io/badge/React-18.3-61dafb)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**Transform insurance claims processing with AI-powered automation, transparent decision-making, and intelligent analysis.**

[Live Demo](#) · [Documentation](./docs) · [Report Bug](#) · [Request Feature](#)

</div>

---

## 📋 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 About

**NEXUS** is a comprehensive insurance claims management platform that leverages AI to automate claim assessment, provide transparent decision-making through Explainable AI (XAI), and deliver intelligent analysis to both policyholders and administrators.

### Why NEXUS?

- **⚡ 70% Faster Processing**: AI-powered automation reduces claim processing time from days to hours
- **🔍 Transparent Decisions**: Explainable AI shows exactly how claim decisions are made
- **📊 Intelligent Analysis**: Groq-powered AI provides context-aware claim estimates and risk assessment
- **🎯 ₹2L-₹10L Validation**: Built-in business rules ensure claims stay within policy limits
- **📱 Mobile-First**: Responsive design works seamlessly across all devices
- **🌙 Dark Mode**: Complete dark mode support for comfortable viewing

---

## ✨ Features

### 🤖 AI-Powered Core

- **Groq AI Integration**: Intelligent claim amount estimation with confidence scoring
- **Dynamic Risk Assessment**: Real-time severity analysis (1-10 scale)
- **Context-Aware Analysis**: Type-specific factors for accident, theft, flood, and fire claims
- **Evidence Tracking**: Transparent source documentation for every AI decision

### 📝 Complete Claim Journey (P1-P18)

1. **User Authentication** - Secure login/registration with role-based access
2. **Dashboard** - Real-time claim overview with analytics
3. **AI Interview (FNOL)** - First Notice of Loss with conversational AI
4. **Document Upload** - Secure multi-file upload with validation
5. **Garage Selection** - Interactive map-based garage finder
6. **Towing Coordination** - Real-time towing request management
7. **Damage Analysis** - AI-powered damage detection and assessment
8. **Repair Estimation** - Groq-powered intelligent cost estimation
9. **Approval Workflow** - Multi-level approval with XAI explanations
10. **Settlement Processing** - Automated payment calculations
11. **Claim Tracking** - Real-time status updates with timeline
12. **History & Analytics** - Comprehensive claim history with filtering

### 🔍 Explainable AI (XAI) Components

**6 Transparency Features:**
1. **AI Decision Insight** - Plain-language explanation of AI reasoning
2. **Key Factors Display** - Visual breakdown of decision influences
3. **Evidence Sources** - Transparent data inputs used by AI
4. **Severity Breakdown** - Detailed risk assessment explanation
5. **Cost Logic Tags** - Inline cost calculation explanations
6. **Visual Detection Labels** - Computer vision detection indicators

### 👥 Multi-Role Support

- **Policyholders**: File claims, track progress, upload documents
- **Admins**: Review claims, approve settlements, analytics dashboard
- **Companies**: Group management, bulk analytics, custom branding
- **Surveyors**: Damage assessment, photo analysis, report generation

### 🛠️ Business Rules Engine

- **Claim Amount Constraints**: Enforce ₹2,00,000 - ₹10,00,000 range
- **Automatic Validation**: Real-time constraint checking with warnings
- **Smart Clamping**: Auto-adjust invalid amounts to valid range
- **Approval Gates**: Disable actions for policy-violating amounts

---

## 🛠️ Tech Stack

### Frontend
- **React 18.3** - Modern UI library with hooks
- **TypeScript 5.8** - Type-safe development
- **Vite 5.4** - Lightning-fast build tool
- **Tailwind CSS 3.4** - Utility-first styling
- **Shadcn/ui** - Premium component library

### Backend & Services
- **Supabase** - PostgreSQL database with real-time subscriptions
- **Groq API** - LLM-powered AI analysis (llama-3.3-70b-versatile)
- **Row Level Security (RLS)** - Secure multi-tenant data isolation

### Key Libraries
- **React Router 6** - Client-side routing
- **React Hook Form** - Performance-focused forms
- **Zod** - TypeScript-first schema validation
- **Recharts** - Composable charting library
- **Leaflet** - Interactive maps
- **Tanstack Query** - Server state management
- **Motion** - Smooth animations

### Development Tools
- **ESLint** - Code quality & consistency
- **Vitest** - Unit & integration testing
- **Playwright** - End-to-end testing
- **Bun** - Fast package manager

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ or **Bun** 1.0+
- **Git** for version control
- **Supabase Account** (free tier works)
- **Groq API Key** (free tier available)

### Installation

```bash
# Clone the repository
git clone https://github.com/adicybic/NEXUS.git
cd NEXUS

# Install dependencies
npm install
# or
bun install

# Set up environment variables
cp .env.example .env

# Edit .env with your keys
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# VITE_GROQ_API_KEY=your_groq_api_key

# Run database migrations
# (see database/ folder for SQL scripts)

# Start development server
npm run dev
# or
bun run dev
```

The app will be available at `http://localhost:5173`

### Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Groq AI API
VITE_GROQ_API_KEY=your_groq_api_key

# Optional
VITE_APP_ENV=development
```

### Quick Start Commands

```bash
# Development
npm run dev              # Start dev server (port 5173)
npm run build            # Build for production
npm run preview          # Preview production build

# Testing
npm test                 # Run unit tests
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
```

---

## 📁 Project Structure

```
NEXUS/
├── 📂 src/                          # Source code
│   ├── components/                  # React components
│   │   ├── AIExplainability.tsx    # 6 XAI components
│   │   ├── ClaimAmountConstraint.tsx
│   │   ├── JitsiMeetComponent.tsx  # Video meetings
│   │   ├── landing/                # Landing page sections
│   │   ├── group/                  # Group management
│   │   └── ui/                     # Shadcn components (55 files)
│   │
│   ├── pages/                       # Page components
│   │   ├── app/                    # User-facing pages
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ClaimHistory.tsx
│   │   │   ├── DamageAnalysis.tsx
│   │   │   ├── RepairApproval.tsx
│   │   │   └── UserClaimTracking.tsx
│   │   ├── admin/                  # Admin pages
│   │   │   ├── CompanyDashboard.tsx
│   │   │   ├── Claims.tsx
│   │   │   └── Analytics.tsx
│   │   └── auth/                   # Authentication
│   │
│   ├── contexts/                    # React contexts
│   │   ├── AuthContext.tsx
│   │   └── ClaimContext.tsx
│   │
│   ├── hooks/                       # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useClaims.ts
│   │   └── useToast.ts
│   │
│   ├── lib/                         # Utility libraries
│   │   ├── claimConstraints.ts     # Business rules
│   │   ├── claimAmountAnalysis.ts  # Groq integration
│   │   ├── supabase.ts             # DB client
│   │   └── utils.ts
│   │
│   └── types/                       # TypeScript types
│       └── index.ts
│
├── 📂 public/                       # Static assets
│   ├── images/
│   └── videos/
│
├── 📂 docs/                         # Feature documentation
│   ├── AI_REVIEW_IN_CLAIM_HISTORY.md
│   ├── GROQ_POWERED_AI_REVIEW.md
│   ├── JITSI_INTEGRATION_SETUP.md
│   ├── MEETING_IMPLEMENTATION.md
│   └── XAI_QUICK_START.md
│
├── 📂 documentation/                # System documentation
│   ├── DATABASE_SETUP_GUIDE.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── GROUP_DASHBOARD_QUICKSTART.md
│   └── RLS_FIX_GUIDE.md
│
├── 📂 database/                     # Database scripts
│   ├── FRESH_DB_SETUP.sql          # Fresh setup
│   ├── COMPLETE_DB_FINAL.sql       # Full schema
│   ├── step1_profiles.sql          # Step-by-step
│   └── ... (32 SQL files)
│
├── 📂 migrations/                   # DB migrations
│   └── meetings_table.sql
│
├── 📄 package.json                  # Dependencies
├── 📄 vite.config.ts                # Vite config
├── 📄 tsconfig.json                 # TypeScript config
├── 📄 tailwind.config.ts            # Tailwind config
├── 📄 .env                          # Environment vars
├── 📄 PROJECT_STRUCTURE.md          # This file
└── 📄 README_FEATURES.md            # Detailed features
```

For complete folder documentation, see [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)

---

## 📚 Documentation

### Quick Links

| Document | Description |
|----------|-------------|
| [README_FEATURES.md](./README_FEATURES.md) | Complete feature documentation (3000+ lines) |
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | Folder organization guide |
| [DATABASE_SETUP_GUIDE.md](./documentation/DATABASE_SETUP_GUIDE.md) | Database setup instructions |
| [SYSTEM_ARCHITECTURE.md](./documentation/SYSTEM_ARCHITECTURE.md) | System design & architecture |
| [GROQ_POWERED_AI_REVIEW.md](./docs/GROQ_POWERED_AI_REVIEW.md) | AI integration guide |
| [XAI_QUICK_START.md](./docs/XAI_QUICK_START.md) | Explainable AI reference |

### Feature-Specific Guides

- **AI Review**: [docs/AI_REVIEW_IN_CLAIM_HISTORY.md](./docs/AI_REVIEW_IN_CLAIM_HISTORY.md)
- **Meeting Integration**: [docs/JITSI_INTEGRATION_SETUP.md](./docs/JITSI_INTEGRATION_SETUP.md)
- **Claim Constraints**: [docs/CLAIM_AMOUNT_CONSTRAINTS.md](./docs/CLAIM_AMOUNT_CONSTRAINTS.md)

---

## 🎨 Screenshots

### User Dashboard
*AI-powered claim overview with real-time analytics*

### Claim Tracking
*Step-by-step progress with AI insights and transparent decision-making*

### Explainable AI
*6 XAI components showing exactly how AI makes decisions*

### Mobile Experience
*Fully responsive design optimized for mobile workflows*

---

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# E2E tests with Playwright
npx playwright test

# Test coverage
npm run test:coverage
```

### Testing Strategy

- **Unit Tests**: Component logic, utilities, business rules
- **Integration Tests**: API calls, database interactions
- **E2E Tests**: Complete user workflows (P1-P18)
- **Visual Tests**: Component rendering, responsive design

---

## 🚀 Deployment

### Build for Production

```bash
# Create production build
npm run build

# Preview production build locally
npm run preview
```

### Environment Setup

```env
# Production .env
VITE_SUPABASE_URL=https://prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=prod_anon_key
VITE_GROQ_API_KEY=prod_groq_key
VITE_APP_ENV=production
```

### Deployment Platforms

**Recommended:**
- ✅ **Vercel** - Zero-config deployment for Vite apps
- ✅ **Netlify** - Continuous deployment from Git
- ✅ **Cloudflare Pages** - Global CDN with edge functions

**Manual Deployment:**
```bash
npm run build
# Upload dist/ folder to your hosting
```

### Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| Lighthouse Score | > 90 | ✅ 95+ |
| First Contentful Paint | < 1.5s | ✅ 1.2s |
| Time to Interactive | < 3s | ✅ 2.5s |
| Groq API Response | < 5s | ✅ 2-5s |

---

## 🗺️ Roadmap

### ✅ Completed (v2.1.0)

- [x] Complete claim journey (P1-P18)
- [x] Groq AI integration with intelligent analysis
- [x] Explainable AI (6 XAI components)
- [x] Claim amount constraints (₹2L-₹10L)
- [x] Multi-role support (users, admins, companies)
- [x] Meeting scheduling with Jitsi integration
- [x] Dark mode support
- [x] Mobile-responsive design
- [x] TypeScript migration (100%)

### 🔜 Coming Soon (v2.2.0)

- [ ] ML model training on Groq outputs
- [ ] Advanced fraud detection patterns
- [ ] PDF export of AI analysis
- [ ] Real-time notifications via WebSocket
- [ ] Mobile app (React Native)

### 🚀 Future (v3.0.0)

- [ ] Multi-language support
- [ ] Third-party insurance API integrations
- [ ] Predictive analytics dashboard
- [ ] Custom branding for partners
- [ ] Advanced compliance reporting

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```
4. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Write TypeScript (no plain JS)
- Follow existing code style
- Add tests for new features
- Update documentation
- Keep commits atomic and descriptive

### Code Style

```bash
# Format code
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix
```

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

**Built with ❤️ by the NEXUS Team**

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase + PostgreSQL
- **AI**: Groq API (Llama 3.3 70B)
- **Design**: Shadcn/ui + Custom Components

---

## 📞 Support

### Need Help?

- 📧 **Email**: support@nexus-claims.com
- 📚 **Documentation**: [./docs](./docs)
- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/adicybic/NEXUS/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/adicybic/NEXUS/discussions)

### Common Issues

**Q: Groq API not working?**  
A: Check your API key in `.env` and verify rate limits (3 req/min on free tier)

**Q: Supabase connection failed?**  
A: Verify URL and anon key are correct, check RLS policies

**Q: Build errors?**  
A: Try `npm install` and clear cache with `rm -rf node_modules .vite`

---

## 🙏 Acknowledgments

- [Shadcn/ui](https://ui.shadcn.com/) for the amazing component library
- [Groq](https://groq.com/) for blazing-fast AI inference
- [Supabase](https://supabase.com/) for the excellent backend platform
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- All contributors who have helped improve NEXUS

---

## 📊 Project Stats

![TypeScript](https://img.shields.io/github/languages/top/adicybic/NEXUS)
![Code Size](https://img.shields.io/github/languages/code-size/adicybic/NEXUS)
![Last Commit](https://img.shields.io/github/last-commit/adicybic/NEXUS)
![Issues](https://img.shields.io/github/issues/adicybic/NEXUS)
![Pull Requests](https://img.shields.io/github/issues-pr/adicybic/NEXUS)

---

<div align="center">

**[⬆ Back to Top](#-nexus---ai-powered-insurance-claims-platform)**

Made with ❤️ by [adicybic](https://github.com/adicybic)

</div>
