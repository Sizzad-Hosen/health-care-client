import { ApiMeta } from "@/types/api";
import { DoctorSchedule, Schedule } from "@/types/appointment";

export type PaginatedResult<T> = {
  data: T[];
  meta?: ApiMeta;
};

export type ScheduleQuery = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  startDate?: string;
  endDate?: string;
};

export type CreateScheduleRequest = {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
};

export type UpdateScheduleRequest = CreateScheduleRequest & {
  id: string;
};

export type DoctorScheduleQuery = ScheduleQuery & {
  doctorId?: string;
  isBooked?: boolean;
  searchTerm?: string;
};

export type AssignDoctorSchedulesRequest = {
  scheduleIds: string[];
};

export type ScheduleSlot = Schedule;
export type DoctorScheduleSlot = DoctorSchedule;
