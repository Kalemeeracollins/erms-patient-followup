export type UserRole = "ADMIN" | "DOCTOR" | "NURSE" | "RECEPTIONIST";

export interface ManagedUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export type CreateManagedUserRequest = {
  username: string;
  password: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
};

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface DashboardStats {
  totalPatients: number;
  totalVisits: number;
  totalFollowUps: number;
  pendingFollowUps: number;
  completedFollowUps: number;
  missedFollowUps: number;
  todayFollowUps: number;
  overdueFollowUps: number;
}

export interface FollowUp {
  id: number;
  patientId: number;
  patientName: string;
  visitId: number;
  followUpDate: string;
  reason: string | null;
  status: "PENDING" | "COMPLETED" | "MISSED" | "CANCELLED" | "RESCHEDULED";
  notificationSent: boolean;
}

export interface Visit {
  id: number;
  visitNumber: string;
  patientId: number;
  patientName: string;
  visitDate: string;
  diagnosis: string | null;
  followUpRequired: boolean | null;
  nextReviewDate: string | null;
  reasonForVisit: string | null;
  treatment: string | null;
  notes: string | null;
}

export type ClinicalNoteStatus = "DRAFT" | "SIGNED";

export interface ClinicalNote {
  id: number;
  visitId: number;
  authorId: number;
  authorName: string;
  supersedesId: number | null;
  status: ClinicalNoteStatus;
  subjective: string | null;
  objective: string | null;
  assessment: string | null;
  plan: string | null;
  createdAt: string;
  signedAt: string | null;
}

export type ClinicalNoteRequest = {
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
};

export type VisitRequest = {
  patientId: number;
  visitDate: string;
  reasonForVisit?: string;
  diagnosis?: string;
  treatment?: string;
  notes?: string;
  followUpRequired?: boolean;
  nextReviewDate?: string;
};

export type FollowUpRequest = {
  patientId: number;
  visitId: number;
  followUpDate: string;
  reason?: string;
  notes?: string;
};

export type RescheduleRequest = {
  newDate: string;
  reason?: string;
};

export interface Patient {
  id: number;
  patientNumber: string;
  fullName: string;
  gender: string | null;
  age: number | null;
  phoneNumber: string;
  email: string | null;
  active: boolean;
  deceased: boolean;
  dateOfBirth: string | null;
  alternativePhoneNumber: string | null;
  address: string | null;
  occupation: string | null;
  nationalId: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  allergies: string | null;
  bloodGroup: string | null;
}

export type PatientRequest = {
  firstName: string;
  lastName: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  dateOfBirth?: string;
  phoneNumber: string;
  alternativePhoneNumber?: string;
  email?: string;
  address?: string;
  occupation?: string;
  nationalId?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  allergies?: string;
  bloodGroup?: string;
};

export interface SystemSettings {
  id: number;
  hospitalName: string;
  shortName: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  timeZone: string;
  currency: string;
  primaryColor: string;
}

export interface ApiError {
  message?: string;
  errors?: Record<string, string>;
}

export interface PageResult<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  clinicianId: number | null;
  clinicianName: string | null;
  scheduledAt: string;
  endsAt: string;
  reason: string;
  status: AppointmentStatus;
}

export type AppointmentRequest = {
  patientId: number;
  clinicianId?: number;
  scheduledAt: string;
  durationMinutes: number;
  reason: string;
};

export type LabOrderStatus = "ORDERED" | "COLLECTED" | "RESULT_ENTERED" | "REVIEWED" | "CANCELLED";

export interface LabOrder {
  id: number;
  patientId: number;
  patientName: string;
  visitId: number | null;
  testName: string;
  indication: string | null;
  resultText: string | null;
  referenceRange: string | null;
  units: string | null;
  status: LabOrderStatus;
  orderedBy: string;
  reviewedBy: string | null;
  createdAt: string;
  collectedAt: string | null;
  resultEnteredAt: string | null;
  reviewedAt: string | null;
}

export type MedicationRecord = {
  id: number;
  patientId: number;
  medicationName: string;
  strength: string | null;
  reportedInstructions: string | null;
  source: "PATIENT_REPORTED" | "CLINICIAN_RECORDED";
  status: "ACTIVE" | "STOPPED";
  recordedBy: string;
  createdAt: string;
  stoppedAt: string | null;
};

export type BillPayment = {
  id: number;
  amountUgx: number;
  method: "CASH" | "BANK_TRANSFER" | "MOBILE_MONEY" | "INSURANCE" | "OTHER";
  reference: string | null;
  recordedBy: string;
  createdAt: string;
};

export type BillCharge = {
  id: number;
  patientId: number;
  patientName: string;
  description: string;
  amountUgx: number;
  paidUgx: number;
  balanceUgx: number;
  status: "OPEN" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";
  createdBy: string;
  createdAt: string;
  payments: BillPayment[];
};

export interface PatientDocument {
  id: number;
  patientId: number;
  originalFilename: string;
  contentType: string;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId: number | null;
  username: string;
  createdAt: string;
}

export interface MonthlyReport {
  period: string;
  totalFollowUps: number;
  completedFollowUps: number;
  missedFollowUps: number;
  returnRate: number;
}
