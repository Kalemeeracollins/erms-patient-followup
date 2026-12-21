import type {
  ApiError, Appointment, AppointmentRequest, AppointmentStatus, AuditLog, BillCharge, BillPayment,
  ClinicalNote, ClinicalNoteRequest,
  CreateManagedUserRequest, DashboardStats, FollowUp, FollowUpRequest, LabOrder, LoginResponse,
  ManagedUser, MedicationRecord, MonthlyReport, SystemSettings,
  PageResult, Patient, PatientDocument, PatientRequest, RescheduleRequest, Visit, VisitRequest,
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? window.localStorage.getItem("accessToken") : null;
  const headers = new Headers(init?.headers);
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    let payload: ApiError = {};
    try {
      payload = (await response.json()) as ApiError;
    } catch {
      // The API may return an empty body for some errors.
    }
    throw new ApiRequestError(payload.message ?? "The request could not be completed.", response.status);
  }

  const body = await response.text();
  if (!body) return undefined as T;
  try {
    return JSON.parse(body) as T;
  } catch {
    return body as T;
  }
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  managedUsers: () => request<ManagedUser[]>("/users"),
  createManagedUser: (payload: CreateManagedUserRequest) =>
    request<ManagedUser>("/users", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request<{ message: string }>("/auth/logout", { method: "POST" }),
  dashboard: () => request<DashboardStats>("/dashboard/stats"),
  followUps: (path = "/followups") => request<FollowUp[]>(path),
  patients: () => request<Patient[]>("/patients"),
  searchPatients: (keyword = "", page = 0, size = 25) =>
    request<PageResult<Patient>>(`/patients/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`),
  visits: () => request<Visit[]>("/visits"),
  patientVisits: (patientId: number) => request<Visit[]>(`/visits/patient/${patientId}`),
  createVisit: (payload: VisitRequest) => request<Visit>("/visits", {
    method: "POST", body: JSON.stringify(payload),
  }),
  clinicalNotes: (visitId: number) => request<ClinicalNote[]>(`/visits/${visitId}/notes`),
  createClinicalNote: (visitId: number, payload: ClinicalNoteRequest) =>
    request<ClinicalNote>(`/visits/${visitId}/notes`, { method: "POST", body: JSON.stringify(payload) }),
  updateClinicalNote: (visitId: number, noteId: number, payload: ClinicalNoteRequest) =>
    request<ClinicalNote>(`/visits/${visitId}/notes/${noteId}`, { method: "PUT", body: JSON.stringify(payload) }),
  signClinicalNote: (visitId: number, noteId: number) =>
    request<ClinicalNote>(`/visits/${visitId}/notes/${noteId}/sign`, { method: "POST" }),
  amendClinicalNote: (visitId: number, noteId: number, payload: ClinicalNoteRequest) =>
    request<ClinicalNote>(`/visits/${visitId}/notes/${noteId}/amendments`, { method: "POST", body: JSON.stringify(payload) }),
  createPatient: (payload: PatientRequest) => request<Patient>("/patients", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  patient: (id: number) => request<Patient>(`/patients/${id}`),
  updatePatient: (id: number, payload: PatientRequest) => request<Patient>(`/patients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }),
  createFollowUp: (payload: FollowUpRequest) => request<FollowUp>("/followups", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  completeFollowUp: (id: number) => request<string>(`/followups/${id}/complete`, { method: "PATCH" }),
  missFollowUp: (id: number) => request<string>(`/followups/${id}/missed`, { method: "PATCH" }),
  cancelFollowUp: (id: number) => request<string>(`/followups/${id}/cancel`, { method: "PATCH" }),
  rescheduleFollowUp: (id: number, payload: RescheduleRequest) => request<FollowUp>(`/followups/${id}/reschedule`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }),
  appointments: (from: string, to: string, page = 0, size = 50) =>
    request<PageResult<Appointment>>(`/appointments?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&page=${page}&size=${size}`),
  createAppointment: (payload: AppointmentRequest) => request<Appointment>("/appointments", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  updateAppointmentStatus: (id: number, status: AppointmentStatus) =>
    request<Appointment>(`/appointments/${id}/status?status=${status}`, { method: "PATCH" }),
  labOrders: (page = 0, size = 50) =>
    request<PageResult<LabOrder>>(`/laboratory/orders?page=${page}&size=${size}`),
  createLabOrder: (payload: { patientId: number; visitId?: number; testName: string; indication?: string }) =>
    request<LabOrder>("/laboratory/orders", { method: "POST", body: JSON.stringify(payload) }),
  collectLabOrder: (id: number) =>
    request<LabOrder>(`/laboratory/orders/${id}/collect`, { method: "POST" }),
  enterLabResult: (id: number, payload: { resultText: string; referenceRange?: string; units?: string }) =>
    request<LabOrder>(`/laboratory/orders/${id}/result`, { method: "POST", body: JSON.stringify(payload) }),
  reviewLabResult: (id: number) =>
    request<LabOrder>(`/laboratory/orders/${id}/review`, { method: "POST" }),
  medicationRecords: (patientId: number, page = 0, size = 50) =>
    request<PageResult<MedicationRecord>>(`/pharmacy/medication-records?patientId=${patientId}&page=${page}&size=${size}`),
  createMedicationRecord: (payload: {
    patientId: number; medicationName: string; strength?: string; reportedInstructions?: string;
    source: "PATIENT_REPORTED" | "CLINICIAN_RECORDED";
  }) => request<MedicationRecord>("/pharmacy/medication-records", {
    method: "POST", body: JSON.stringify(payload),
  }),
  stopMedicationRecord: (id: number) =>
    request<MedicationRecord>(`/pharmacy/medication-records/${id}/stop`, { method: "POST" }),
  billCharges: (patientId: number, page = 0, size = 50) =>
    request<PageResult<BillCharge>>(`/billing/charges?patientId=${patientId}&page=${page}&size=${size}`),
  createBillCharge: (payload: { patientId: number; description: string; amountUgx: number }) =>
    request<BillCharge>("/billing/charges", { method: "POST", body: JSON.stringify(payload) }),
  recordBillPayment: (chargeId: number, payload: {
    amountUgx: number; method: BillPayment["method"]; reference?: string;
  }) => request<BillCharge>(`/billing/charges/${chargeId}/payments`, {
    method: "POST", body: JSON.stringify(payload),
  }),
  patientDocuments: (patientId: number, page = 0, size = 50) =>
    request<PageResult<PatientDocument>>(`/documents/patients/${patientId}?page=${page}&size=${size}`),
  uploadPatientDocument: (patientId: number, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<PatientDocument>(`/documents/patients/${patientId}`, { method: "POST", body: form });
  },
  downloadPatientDocument: async (id: number): Promise<Blob> => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("accessToken") : null;
    const response = await fetch(`${API_BASE_URL}/documents/${id}/content`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
    });
    if (!response.ok) {
      throw new ApiRequestError("The document could not be downloaded.", response.status);
    }
    return response.blob();
  },
  auditLogs: (page = 0, size = 50, filters: { username?: string; action?: string } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (filters.username) params.set("username", filters.username);
    if (filters.action) params.set("action", filters.action);
    return request<PageResult<AuditLog>>(`/audit-logs?${params}`);
  },
  systemSettings: () => request<SystemSettings>("/system/settings"),
  updateSystemSettings: (payload: SystemSettings) => request<SystemSettings>("/system/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  }),
  monthlyReport: (month?: string) =>
    request<MonthlyReport>(`/reports/monthly${month ? `?month=${encodeURIComponent(month)}` : ""}`),
};
