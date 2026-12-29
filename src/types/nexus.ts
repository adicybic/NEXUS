// User & Auth Types
export interface User {
  id: string;
  phone: string;
  name: string;
  language: "en" | "hi";
  kyc: KYCData;
  bankDetails?: BankDetails;
  linkedPolicies: Policy[];
}

export interface KYCData {
  aadhaarVerified: boolean;
  panVerified: boolean;
  aadhaarNumber?: string;
  panNumber?: string;
  selfieVerified: boolean;
}

export interface BankDetails {
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}

// Policy Types
export interface Policy {
  id: string;
  policyNumber: string;
  insurer: string;
  vehicleNumber: string;
  vehicleType: "two-wheeler" | "four-wheeler" | "commercial";
  coverageType: "third-party" | "comprehensive";
  premiumAmount: number;
  activeFrom: string;
  activeTill: string;
  status: "active" | "lapsed" | "expired";
  coverageDetails: CoverageDetail[];
}

export interface CoverageDetail {
  type: string;
  limit: number;
  covered: boolean;
  deductible?: number;
}

// Claim Types
export interface Claim {
  id: string;
  userId: string;
  policyId: string;
  claimNumber: string;
  status: 
    | "submitted"
    | "processing"
    | "under-review"
    | "surveyor-assigned"
    | "approved"
    | "denied"
    | "appealed"
    | "settled";
  createdAt: string;
  updatedAt: string;
  incidentDetails: IncidentDetails;
  evidence: Evidence;
  assessmentDetails?: AssessmentDetails;
  repairEstimate?: RepairEstimate;
  decision?: ClaimDecision;
  settlementDetails?: SettlementDetails;
  timelineEvents: TimelineEvent[];
}

export interface IncidentDetails {
  incidentType: "accident" | "theft" | "vandalism" | "natural-disaster";
  incidentDate: string;
  incidentLocation: string;
  injuryInvolved: boolean;
  thirdPartyInvolved: boolean;
  thirdPartyDetails?: ThirdPartyDetails;
  firReport?: string;
  description: string;
}

export interface ThirdPartyDetails {
  name: string;
  phone: string;
  vehicleNumber?: string;
  insuranceCompany?: string;
  policyNumber?: string;
}

export interface Evidence {
  accidentPhotos: EvidenceFile[];
  accidentVideo?: EvidenceFile;
  firDocument?: EvidenceFile;
  rcDocument?: EvidenceFile;
  dlDocument?: EvidenceFile;
  aadhaarDocument?: EvidenceFile;
  otherDocuments: EvidenceFile[];
}

export interface EvidenceFile {
  id: string;
  url: string;
  type: "photo" | "video" | "document";
  uploadedAt: string;
  verified: boolean;
}

export interface AssessmentDetails {
  surveyorName: string;
  surveyorPhone: string;
  assessmentDate?: string;
  damageAnalysis: DamageAnalysis;
  repairGarage?: Garage;
}

export interface DamageAnalysis {
  severity: "minor" | "moderate" | "severe" | "total-loss";
  affectedParts: AffectedPart[];
  estimatedRepairCost: number;
  totalLossValue?: number;
}

export interface AffectedPart {
  name: string;
  damage: string;
  repairOrReplace: "repair" | "replace";
  estimatedCost: number;
}

export interface Garage {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  isNetworkPartner: boolean;
  estimatedRepairTime: number;
}

export interface RepairEstimate {
  estimateId: string;
  garageId: string;
  totalEstimate: number;
  parts: RepairPart[];
  labour: number;
  tax: number;
  coveredAmount: number;
  uncoveredAmount: number;
  uncoveredReasons: string[];
}

export interface RepairPart {
  name: string;
  estimatedCost: number;
  isCovered: boolean;
  reason?: string;
}

export interface ClaimDecision {
  status: "approved" | "denied" | "partial";
  approvedAmount: number;
  denialReason?: string;
  explanationText: string;
  shapExplanation?: string;
  applicablePolicyClauses: PolicyClause[];
  decidedAt: string;
  decidedBy: string;
}

export interface PolicyClause {
  clause: string;
  description: string;
  impact: "positive" | "negative";
}

export interface SettlementDetails {
  settlementAmount: number;
  paymentMethod: "upi" | "bank-transfer" | "check" | "dd";
  paymentDate: string;
  referenceNumber: string;
  warranty?: WarrantyDetails;
}

export interface WarrantyDetails {
  duration: number;
  durationUnit: "days" | "months" | "years";
  coverage: string;
}

export interface TimelineEvent {
  id: string;
  stage: number;
  stageName: string;
  status: "completed" | "current" | "pending";
  timestamp: string;
  description: string;
  actionRequired?: boolean;
  actionDetails?: string;
}

// UI/Form Types
export interface FormStepProps {
  onNext: (data: Record<string, any>) => void;
  onBack?: () => void;
  loading?: boolean;
}

export interface ProgressStage {
  stage: number;
  name: string;
  completed: boolean;
  current: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

// Notification Types
export interface NotificationPrefs {
  email: boolean;
  sms: boolean;
  push: boolean;
  language: "en" | "hi";
}

export interface AppealSubmission {
  claimId: string;
  userId: string;
  reason: string;
  additionalDocuments: EvidenceFile[];
  submittedAt: string;
  status: "submitted" | "under-review" | "approved" | "denied";
  reviewedAt?: string;
  irdaiEscalationPath?: string;
}
