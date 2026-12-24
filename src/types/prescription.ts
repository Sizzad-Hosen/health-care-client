import { ApiMeta } from "@/types/api";
import { Appointment, Schedule } from "@/types/appointment";
import { PatientSummary } from "@/types/doctor-dashboard";
import { Doctor } from "@/types/public";

export type PaginatedResult<T> = {
  data: T[];
  meta?: ApiMeta;
};

export type Prescription = {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  instructions: string;
  followUpDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  doctor?: Doctor;
  patient?: PatientSummary;
  appointment?: Appointment & {
    schedule?: Schedule;
    doctor?: Doctor;
    patient?: PatientSummary;
  };
};

export type CreatePrescriptionRequest = {
  appointmentId: string;
  instructions: string;
};

export type PrescriptionQuery = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  patientEmail?: string;
  doctorEmail?: string;
};
