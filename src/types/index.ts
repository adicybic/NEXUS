export type ClaimStatus =
  | "draft" | "submitted" | "ai_review" | "surveyor_scheduled"
  | "surveyor_done" | "repair_approval" | "approved" | "denied" | "settled";

export type ClaimType = "accident" | "theft" | "flood" | "fire";
export type SeverityLevel = "minor" | "moderate" | "severe";
export type Language = "en" | "hi" | "mr" | "ta";

export type UserRole = "user" | "company";

// Meeting Types
export type MeetingStatus = "scheduled" | "ongoing" | "completed" | "cancelled";

export interface Meeting {
  id: string;
  meetingRoomId: string;
  initiatorId: string;
  initiatorRole: UserRole;
  participantId: string;
  participantRole: UserRole;
  initiatorName: string;
  participantName: string;
  initiatorEmail?: string;
  participantEmail?: string;
  status: MeetingStatus;
  claimId?: string;
  title: string;
  description?: string;
  scheduledAt: string;
  startedAt?: string;
  endedAt?: string;
  duration?: number; // in minutes
  recordingUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Database schema (snake_case from Supabase)
export interface MeetingDB {
  id: string;
  meeting_room_id: string;
  initiator_id: string;
  initiator_role: UserRole;
  participant_id: string;
  participant_role: UserRole;
  initiator_name: string;
  participant_name: string;
  initiator_email?: string;
  participant_email?: string;
  status: MeetingStatus;
  claim_id?: string;
  title: string;
  description?: string;
  scheduled_at: string;
  started_at?: string;
  ended_at?: string;
  duration?: number;
  recording_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  language: Language;
  avatarUrl?: string;
  isKycDone: boolean;
  role: UserRole;
}

export interface Policy {
  id: string;
  policyNumber: string;
  vehicleName: string;
  vehicleReg: string;
  type: "comprehensive" | "third_party";
  status: "active" | "lapsed";
  covered: string[];
  notCovered: string[];
}

export interface DamageZone {
  part: string;
  severity: SeverityLevel;
  label: string;
}

export interface Claim {
  id: string;
  claimNumber: string;
  policyId: string;
  status: ClaimStatus;
  type: ClaimType;
  incidentDate: string;
  incidentTime: string;
  location: string;
  description: string;
  hasInjury: boolean;
  hasThirdParty: boolean;
  needsTowing: boolean;
  damageZones: DamageZone[];
  selectedGarageId?: string;
  estimateTotal?: number;
  deductions?: { label: string; amount: number }[];
  payoutAmount?: number;
  denialReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Garage {
  id: string;
  name: string;
  address: string;
  rating: number;
  distanceKm: number;
  isCashless: boolean;
}

export interface ChatMessage {
  id: string;
  role: "ai" | "user";
  content: string;
  timestamp: string;
  chips?: string[];
}

export interface TimelineStep {
  id: string;
  label: string;
  date?: string;
  status: "done" | "active" | "pending";
}

export interface ClaimDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  accessBy: string[];
}
