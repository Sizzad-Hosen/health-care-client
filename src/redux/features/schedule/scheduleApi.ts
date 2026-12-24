import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { adminDashboardApi } from "@/redux/features/adminDashboard/adminDashboardApi";
import { doctorScheduleApi } from "@/redux/features/doctorSchedule/doctorScheduleApi";
import { ApiMeta, ApiResponse } from "@/types/api";
import {
  CreateScheduleRequest,
  PaginatedResult,
  ScheduleQuery,
  ScheduleSlot,
  UpdateScheduleRequest,
} from "@/types/schedule";

type BackendListPayload<T> = {
  data?: T[] | { data?: T[]; meta?: ApiMeta };
  meta?: ApiMeta;
};

const apiV1 = "/api/backend/api/v1";

function toSearchParams(query: ScheduleQuery = {}) {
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

function invalidateRelated(dispatch: (action: unknown) => unknown) {
  dispatch(adminDashboardApi.util.invalidateTags(["Schedules", "AdminMeta"]));
  dispatch(doctorScheduleApi.util.invalidateTags(["DoctorSchedules", "AvailableSchedules"]));
}

export const scheduleApi = createApi({
  reducerPath: "scheduleApi",
  baseQuery: fetchBaseQuery({ baseUrl: "" }),
  tagTypes: ["Schedules"],
  endpoints: (builder) => ({
    getSchedules: builder.query<PaginatedResult<ScheduleSlot>, ScheduleQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/schedules${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<ScheduleSlot>) =>
        normalizeList(response),
      providesTags: ["Schedules"],
    }),
    createSchedules: builder.mutation<ApiResponse<ScheduleSlot[]>, CreateScheduleRequest>({
      query: (body) => ({
        url: `${apiV1}/schedules`,
        method: "POST",
        body,
      }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          invalidateRelated(dispatch);
        } catch {
          // Component toast handles create failures.
        }
      },
      invalidatesTags: ["Schedules"],
    }),
    updateSchedule: builder.mutation<ApiResponse<ScheduleSlot>, UpdateScheduleRequest>({
      query: ({ id, ...body }) => ({
        url: `${apiV1}/schedules/${id}`,
        method: "PATCH",
        body,
      }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          invalidateRelated(dispatch);
        } catch {
          // Component toast handles update failures.
        }
      },
      invalidatesTags: ["Schedules"],
    }),
    deleteSchedule: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/schedules/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          invalidateRelated(dispatch);
        } catch {
          // Component toast handles delete failures.
        }
      },
      invalidatesTags: ["Schedules"],
    }),
  }),
});

export const {
  useCreateSchedulesMutation,
  useDeleteScheduleMutation,
  useGetSchedulesQuery,
  useUpdateScheduleMutation,
} = scheduleApi;
