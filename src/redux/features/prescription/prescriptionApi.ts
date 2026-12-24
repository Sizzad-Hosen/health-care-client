import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { adminDashboardApi } from "@/redux/features/adminDashboard/adminDashboardApi";
import { doctorDashboardApi } from "@/redux/features/doctorDashboard/doctorDashboardApi";
import { patientDashboardApi } from "@/redux/features/patientDashboard/patientDashboardApi";
import { ApiMeta, ApiResponse } from "@/types/api";
import {
  CreatePrescriptionRequest,
  PaginatedResult,
  Prescription,
  PrescriptionQuery,
} from "@/types/prescription";

type BackendListPayload<T> = {
  data?: T[] | { data?: T[]; meta?: ApiMeta };
  meta?: ApiMeta;
};

const apiV1 = "/api/backend/api/v1";

function toSearchParams(query: PrescriptionQuery = {}) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      params.set(key, String(value));
    }
  });

  return params.toString();
}

function normalizeList<T>(response: BackendListPayload<T>): PaginatedResult<T> {
  if (Array.isArray(response.data)) {
    return { data: response.data, meta: response.meta };
  }

  return {
    data: response.data?.data ?? [],
    meta: response.data?.meta ?? response.meta,
  };
}

export const prescriptionApi = createApi({
  reducerPath: "prescriptionApi",
  baseQuery: fetchBaseQuery({ baseUrl: "" }),
  tagTypes: ["Prescriptions"],
  endpoints: (builder) => ({
    getPrescriptions: builder.query<PaginatedResult<Prescription>, PrescriptionQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/prescriptions${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<Prescription>) =>
        normalizeList(response),
      providesTags: ["Prescriptions"],
    }),
    getMyPrescriptions: builder.query<PaginatedResult<Prescription>, PrescriptionQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/prescriptions/my-prescription${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<Prescription>) =>
        normalizeList(response),
      providesTags: ["Prescriptions"],
    }),
    createPrescription: builder.mutation<ApiResponse<Prescription>, CreatePrescriptionRequest>({
      query: (body) => ({
        url: `${apiV1}/prescriptions`,
        method: "POST",
        body,
      }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(doctorDashboardApi.util.invalidateTags(["DoctorAppointments", "DoctorMeta"]));
          dispatch(patientDashboardApi.util.invalidateTags(["Prescriptions", "Meta"]));
          dispatch(adminDashboardApi.util.invalidateTags(["Prescriptions", "Appointments"]));
        } catch {
          // The component toast handles create errors; caches remain unchanged.
        }
      },
      invalidatesTags: ["Prescriptions"],
    }),
  }),
});

export const {
  useCreatePrescriptionMutation,
  useGetMyPrescriptionsQuery,
  useGetPrescriptionsQuery,
} = prescriptionApi;
