import { Appointment, InitPaymentResponse, PaymentStatus, Schedule } from "@/types/appointment";
import { ApiMeta } from "@/types/api";
import { Doctor } from "@/types/public";

export type PatientMeta = {
  appointmentCount?: number;
  prescriptionCount?: number;
  reviewCount?: number;
  formattedAppointmentStatusDistribution?: Array<{
    status: string;
    count: number;
  }>;
};

export type PaginatedResult<T> = {
  data: T[];
  meta?: ApiMeta;
};

export type PatientPaymentGatewayData = {
  provider?: string;
  card_type?: string;
  card_brand?: string;
  card_issuer?: string;
  bank_tran_id?: string;
  currency?: string;
  tran_date?: string;
  val_id?: string;
  status?: string;
  [key: string]: unknown;
};

export type PatientPaymentDetails = {
  provider?: string;
  cardType?: string | null;
  cardBrand?: string | null;
  cardIssuer?: string | null;
  bankTranId?: string | null;
  currency?: string;
  tranDate?: string | null;
};

export type PatientPayment = {
  id: string;
  appointmentId: string;
  amount: number;
  transactionId: string;
  status: PaymentStatus;
  paymentGatewayData?: PatientPaymentGatewayData | null;
  paymentMethod?: string;
  paymentDetails?: PatientPaymentDetails;
  createdAt?: string;
  updatedAt?: string;
  appointment?: Appointment & {
    doctor?: Doctor;
    schedule?: Schedule;
  };
};

export type PatientPaymentMeta = ApiMeta & {
  totalPaidAmount?: number;
  paidCount?: number;
  unpaidCount?: number;
};

export type PatientPaymentsResult = {
  data: PatientPayment[];
  meta?: PatientPaymentMeta;
};

export type PatientAppointment = Appointment & {
  doctor?: Doctor;
  schedule?: Schedule;
  payment?: PatientPayment | null;
  review?: {
    id: string;
    rating: number;
    comment: string;
  } | null;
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
  appointment?: Appointment;
};

export type PatientQuery = {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type PatientInitPaymentResponse = InitPaymentResponse;
