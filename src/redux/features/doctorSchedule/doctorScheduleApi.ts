import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { adminDashboardApi } from "@/redux/features/adminDashboard/adminDashboardApi";
import { appointmentApi } from "@/redux/features/appointment/appointmentApi";
import { doctorDashboardApi } from "@/redux/features/doctorDashboard/doctorDashboardApi";
import { ApiMeta, ApiResponse } from "@/types/api";
import {
  AssignDoctorSchedulesRequest,
  DoctorScheduleQuery,
  DoctorScheduleSlot,
  PaginatedResult,
  ScheduleSlot,
} from "@/types/schedule";

type BackendListPayload<T> = {
  data?: T[] | { data?: T[]; meta?: ApiMeta };
  meta?: ApiMeta;
};

const apiV1 = "/api/backend/api/v1";

function toSearchParams(query: DoctorScheduleQuery = {}) {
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

export const doctorScheduleApi = createApi({
  reducerPath: "doctorScheduleApi",
  baseQuery: fetchBaseQuery({ baseUrl: "" }),
  tagTypes: ["DoctorSchedules", "AvailableSchedules"],
  endpoints: (builder) => ({
    getAvailableSchedules: builder.query<PaginatedResult<ScheduleSlot>, DoctorScheduleQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 20 });
        return `${apiV1}/schedules${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<ScheduleSlot>) =>
        normalizeList(response),
      providesTags: ["AvailableSchedules"],
    }),
    getDoctorSchedules: builder.query<PaginatedResult<DoctorScheduleSlot>, DoctorScheduleQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/doctorSchedules${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<DoctorScheduleSlot>) =>
        normalizeList(response),
      providesTags: ["DoctorSchedules"],
    }),
    getMyDoctorSchedules: builder.query<PaginatedResult<DoctorScheduleSlot>, DoctorScheduleQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/doctorSchedules/my-schedule${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<DoctorScheduleSlot>) =>
        normalizeList(response),
      providesTags: ["DoctorSchedules"],
    }),
    assignDoctorSchedules: builder.mutation<
      ApiResponse<{ count?: number }>,
      AssignDoctorSchedulesRequest
    >({
      query: (body) => ({
        url: `${apiV1}/doctorSchedules`,
        method: "POST",
        body,
      }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(adminDashboardApi.util.invalidateTags(["Schedules", "AdminMeta"]));
          dispatch(doctorDashboardApi.util.invalidateTags(["DoctorSchedules", "AvailableSchedules", "DoctorMeta"]));
        } catch {
          // Component toast handles assignment failures.
        }
      },
      invalidatesTags: ["DoctorSchedules", "AvailableSchedules"],
    }),
    deleteDoctorSchedule: builder.mutation<ApiResponse<unknown>, string>({
      query: (scheduleId) => ({
        url: `${apiV1}/doctorSchedules/${scheduleId}`,
        method: "DELETE",
      }),
      async onQueryStarted(scheduleId, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(adminDashboardApi.util.invalidateTags(["Schedules", "AdminMeta"]));
          dispatch(doctorDashboardApi.util.invalidateTags(["DoctorSchedules", "AvailableSchedules", "DoctorMeta"]));
          dispatch(appointmentApi.util.invalidateTags([{ type: "DoctorSchedules", id: scheduleId }]));
        } catch {
          // Component toast handles delete failures.
        }
      },
      invalidatesTags: ["DoctorSchedules", "AvailableSchedules"],
    }),
  }),
});

export const {
  useAssignDoctorSchedulesMutation,
  useDeleteDoctorScheduleMutation,
  useGetAvailableSchedulesQuery,
  useGetDoctorSchedulesQuery,
  useGetMyDoctorSchedulesQuery,
} = doctorScheduleApi;
