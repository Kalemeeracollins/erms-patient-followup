export type UserRole = "ADMIN" | "DOCTOR" | "NURSE" | "RECEPTIONIST";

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
}

export interface ApiError {
  message?: string;
  errors?: Record<string, string>;
}
