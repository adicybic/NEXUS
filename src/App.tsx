import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ClaimProvider } from "@/contexts/ClaimContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginRegister from "./pages/app/LoginRegister";
import KYCVerification from "./pages/app/KYCVerification";
import Dashboard from "./pages/app/Dashboard";
import PolicyLookup from "./pages/app/PolicyLookup";
import AccidentDetails from "./pages/app/AccidentDetails";
import AIInterview from "./pages/app/AIInterview";
import DocumentUpload from "./pages/app/DocumentUpload";
import GarageSelection from "./pages/app/GarageSelection";
import DamageAnalysis from "./pages/app/DamageAnalysis";
import ClaimTracking from "./pages/app/ClaimTracking";
import RepairApproval from "./pages/app/RepairApproval";
import ClaimApproved from "./pages/app/ClaimApproved";
import ClaimDenied from "./pages/app/ClaimDenied";
import DecisionExplanation from "./pages/app/DecisionExplanation";
import AppealPage from "./pages/app/AppealPage";
import SettlementDone from "./pages/app/SettlementDone";
import ClaimHistory from "./pages/app/ClaimHistory";
import ProfilePreferences from "./pages/app/ProfilePreferences";
import UserClaimTracking from "./pages/app/UserClaimTracking";
import CompanyDashboard from "./pages/admin/CompanyDashboard";
import GroupDashboard from "./pages/admin/GroupDashboard";
import GroupManagement from "./pages/admin/GroupManagement";
import Users from "./pages/admin/Users";
import Claims from "./pages/admin/Claims";
import Analytics from "./pages/admin/Analytics";
import Tracking from "./pages/admin/Tracking";
import Meetings from "./pages/app/Meetings";
import CompanyMeetings from "./pages/admin/Meetings";

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" /></div>;
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function UserGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "company") return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function CompanyGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "company") return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<LoginRegister />} />
      <Route path="/app/kyc" element={<KYCVerification />} />

      {/* Protected — Users only */}
      <Route path="/app/dashboard" element={<UserGuard><Dashboard /></UserGuard>} />
      <Route path="/app/claims" element={<UserGuard><ClaimHistory /></UserGuard>} />
      <Route path="/app/history" element={<UserGuard><ClaimHistory /></UserGuard>} />
      <Route path="/app/profile" element={<UserGuard><ProfilePreferences /></UserGuard>} />
      <Route path="/app/meetings" element={<UserGuard><Meetings /></UserGuard>} />

      {/* Claim intake flow (P5–P10) */}
      <Route path="/app/claim/policy" element={<UserGuard><PolicyLookup /></UserGuard>} />
      <Route path="/app/claim/accident" element={<UserGuard><AccidentDetails /></UserGuard>} />
      <Route path="/app/claim/interview" element={<UserGuard><AIInterview /></UserGuard>} />
      <Route path="/app/claim/documents" element={<UserGuard><DocumentUpload /></UserGuard>} />
      <Route path="/app/claim/garage" element={<UserGuard><GarageSelection /></UserGuard>} />
      <Route path="/app/claim/analysis" element={<UserGuard><DamageAnalysis /></UserGuard>} />

      {/* Processing & decision */}
      <Route path="/app/claim/tracking" element={<UserGuard><ClaimTracking /></UserGuard>} />
      <Route path="/app/claims/:id/tracking" element={<UserGuard><UserClaimTracking /></UserGuard>} />
      <Route path="/app/claim/repair" element={<UserGuard><RepairApproval /></UserGuard>} />
      <Route path="/app/claim/approved" element={<UserGuard><ClaimApproved /></UserGuard>} />
      <Route path="/app/claim/denied" element={<UserGuard><ClaimDenied /></UserGuard>} />
      <Route path="/app/claim/explanation" element={<UserGuard><DecisionExplanation /></UserGuard>} />
      <Route path="/app/claim/appeal" element={<UserGuard><AppealPage /></UserGuard>} />
      <Route path="/app/claim/settlement" element={<UserGuard><SettlementDone /></UserGuard>} />

      {/* Admin — Company only */}
      <Route path="/admin" element={<CompanyGuard><CompanyDashboard /></CompanyGuard>} />
      <Route path="/admin/users" element={<CompanyGuard><Users /></CompanyGuard>} />
      <Route path="/admin/claims" element={<CompanyGuard><Claims /></CompanyGuard>} />
      <Route path="/admin/tracking" element={<CompanyGuard><Tracking /></CompanyGuard>} />
      <Route path="/admin/meetings" element={<CompanyGuard><CompanyMeetings /></CompanyGuard>} />
      <Route path="/admin/analytics" element={<CompanyGuard><Analytics /></CompanyGuard>} />
      <Route path="/admin/groups" element={<CompanyGuard><GroupManagement /></CompanyGuard>} />
      <Route path="/admin/group" element={<CompanyGuard><GroupDashboard /></CompanyGuard>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <ClaimProvider>
              <AppRoutes />
            </ClaimProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
