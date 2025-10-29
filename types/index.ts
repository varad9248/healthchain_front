// types/index.ts

// User object based on your backend's /auth/me response
export interface User {
  id: string;
  email: string;
  role: 'patient' | 'doctor' | 'lab' | 'admin' | 'insurance' | 'researcher' | 'diagnostic';
  fabricId: string;
  patientId?: string; // Only present for patient users
}

// Basic structure for an EHR (expand this as needed)
export interface EHR {
  ID: string;
  Name: string;
  DOB: string;
  Authorized: string[];
  MedicalHistory: any[];
  LabResults: any[];
  DiagnosticReports: any[];
  InsuranceClaims: any[];
  ResearchConsents: any[];
}

// Type for paginated EHR query results (for Doctors, Labs, etc.)
export interface PaginatedEHRs {
  records: EHR[];
  fetchedRecordsCount: number;
  bookmark: string;
}