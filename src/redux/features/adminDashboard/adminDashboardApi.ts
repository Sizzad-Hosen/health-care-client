import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiMeta, ApiResponse } from "@/types/api";
import {
  AdminAppointment,
  AdminDoctor,
  AdminMeta,
  AdminPatient,
  AdminPrescription,
  AdminQuery,
  AdminSchedule,
  AdminSpecialty,
  AdminUser,
  CreateAdminRequest,
  CreateScheduleRequest,
  CreateSpecialtyRequest,
  PaginatedResult,
  PlatformUser,
  UpdateAdminRequest,
  UpdateDoctorRequest,
  UpdatePatientRequest,
  UpdateScheduleRequest,
  UpdateSpecialtyRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from "@/types/admin-dashboard";

type BackendListPayload<T> = {
  data?: T[] | { data?: T[]; meta?: ApiMeta };
  meta?: ApiMeta;
};


const apiV1 = "/api/backend/api/v1";

function toSearchParams(query: AdminQuery = {}) {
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

function specialtyFormData(body: CreateSpecialtyRequest) {
  const formData = new FormData();
  formData.append("data", JSON.stringify({ title: body.title }));

  if (body.file) {
    formData.append("file", body.file);
  }

  return formData;
}

function adminFormData(body: CreateAdminRequest) {
  const formData = new FormData();
  formData.append(
    "data",
    JSON.stringify({
      password: body.password,
      admin: {
        name: body.name,
        email: body.email,
        contactNumber: body.contactNumber,
      },
    }),
  );

  if (body.file) {
    formData.append("file", body.file);
  }

  return formData;
}

export const adminDashboardApi = createApi({
  reducerPath: "adminDashboardApi",
  baseQuery: fetchBaseQuery({ baseUrl: "" }),
  tagTypes: [
    "AdminMeta",
    "Users",
    "Admins",
    "Doctors",
    "Patients",
    "Appointments",
    "Prescriptions",
    "Specialties",
    "Schedules",
  ],
  endpoints: (builder) => ({
    getAdminMeta: builder.query<ApiResponse<AdminMeta>, void>({
      query: () => `${apiV1}/meta`,
      providesTags: ["AdminMeta"],
    }),
    getUsers: builder.query<PaginatedResult<PlatformUser>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/user${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<PlatformUser>) =>
        normalizeList(response),
      providesTags: ["Users"],
    }),
    updateUserRole: builder.mutation<
      ApiResponse<PlatformUser>,
      UpdateUserRoleRequest
    >({
      query: ({ id, role }) => ({
        url: `${apiV1}/user/${id}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: ["Users", "AdminMeta", "Admins", "Doctors", "Patients"],
    }),
    updateUserStatus: builder.mutation<
      ApiResponse<PlatformUser>,
      UpdateUserStatusRequest
    >({
      query: ({ id, status }) => ({
        url: `${apiV1}/user/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Users", "AdminMeta", "Admins", "Doctors", "Patients"],
    }),
    getAdmins: builder.query<PaginatedResult<AdminUser>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/admin${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminUser>) =>
        normalizeList(response),
      providesTags: ["Admins"],
    }),
    getAdminById: builder.query<ApiResponse<AdminUser>, string>({
      query: (id) => `${apiV1}/admin/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Admins", id }],
    }),
    createAdmin: builder.mutation<ApiResponse<AdminUser>, CreateAdminRequest>({
      query: (body) => ({
        url: `${apiV1}/user/create-admin`,
        method: "POST",
        body: adminFormData(body),
      }),
      invalidatesTags: ["Admins", "AdminMeta"],
    }),
    updateAdmin: builder.mutation<ApiResponse<AdminUser>, UpdateAdminRequest>({
      query: ({ id, body }) => ({
        url: `${apiV1}/admin/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Admins",
        "AdminMeta",
        { type: "Admins", id },
      ],
    }),
    softDeleteAdmin: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/admin/soft/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Admins", "AdminMeta"],
    }),
    deleteAdmin: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/admin/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Admins", "AdminMeta"],
    }),
    getDoctors: builder.query<PaginatedResult<AdminDoctor>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/doctor${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminDoctor>) =>
        normalizeList(response),
      providesTags: ["Doctors"],
    }),
    getDoctorById: builder.query<ApiResponse<AdminDoctor>, string>({
      query: (id) => `${apiV1}/doctor/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Doctors", id }],
    }),
    updateDoctor: builder.mutation<ApiResponse<AdminDoctor>, UpdateDoctorRequest>({
      query: ({ id, body }) => ({
        url: `${apiV1}/doctor/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Doctors",
        "AdminMeta",
        { type: "Doctors", id },
      ],
    }),
    softDeleteDoctor: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/doctor/soft/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Doctors", "AdminMeta"],
    }),
    deleteDoctor: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/doctor/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Doctors", "AdminMeta"],
    }),
    getPatients: builder.query<PaginatedResult<AdminPatient>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/patient${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminPatient>) =>
        normalizeList(response),
      providesTags: ["Patients"],
    }),
    getPatientById: builder.query<ApiResponse<AdminPatient>, string>({
      query: (id) => `${apiV1}/patient/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Patients", id }],
    }),
    updatePatient: builder.mutation<ApiResponse<AdminPatient>, UpdatePatientRequest>({
      query: ({ id, body }) => ({
        url: `${apiV1}/patient/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Patients",
        "AdminMeta",
        { type: "Patients", id },
      ],
    }),
    softDeletePatient: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/patient/soft/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Patients", "AdminMeta"],
    }),
    deletePatient: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/patient/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Patients", "AdminMeta"],
    }),
    getAppointments: builder.query<PaginatedResult<AdminAppointment>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/appointments${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminAppointment>) =>
        normalizeList(response),
      providesTags: ["Appointments"],
    }),
    getPrescriptions: builder.query<PaginatedResult<AdminPrescription>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/prescriptions${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminPrescription>) =>
        normalizeList(response),
      providesTags: ["Prescriptions"],
    }),
    getSpecialties: builder.query<PaginatedResult<AdminSpecialty>, void>({
      query: () => `${apiV1}/specalties`,
      transformResponse: (response: BackendListPayload<AdminSpecialty>) =>
        normalizeList(response),
      providesTags: ["Specialties"],
    }),
    createSpecialty: builder.mutation<ApiResponse<AdminSpecialty>, CreateSpecialtyRequest>({
      query: (body) => ({
        url: `${apiV1}/specalties`,
        method: "POST",
        body: specialtyFormData(body),
      }),
      invalidatesTags: ["Specialties", "AdminMeta"],
    }),
    updateSpecialty: builder.mutation<ApiResponse<AdminSpecialty>, UpdateSpecialtyRequest>({
      query: ({ id, ...body }) => ({
        url: `${apiV1}/specalties/${id}`,
        method: "PATCH",
        body: specialtyFormData(body),
      }),
      invalidatesTags: ["Specialties", "AdminMeta"],
    }),
    deleteSpecialty: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/specalties/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Specialties", "AdminMeta"],
    }),
    getSchedules: builder.query<PaginatedResult<AdminSchedule>, AdminQuery | void>({
      query: (query) => {
        const params = toSearchParams(query ?? { page: 1, limit: 10 });
        return `${apiV1}/schedules${params ? `?${params}` : ""}`;
      },
      transformResponse: (response: BackendListPayload<AdminSchedule>) =>
        normalizeList(response),
      providesTags: ["Schedules"],
    }),
    createSchedules: builder.mutation<ApiResponse<AdminSchedule[]>, CreateScheduleRequest>({
      query: (body) => ({
        url: `${apiV1}/schedules`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Schedules", "AdminMeta"],
    }),
    updateSchedule: builder.mutation<ApiResponse<AdminSchedule>, UpdateScheduleRequest>({
      query: ({ id, ...body }) => ({
        url: `${apiV1}/schedules/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Schedules", "AdminMeta"],
    }),
    deleteSchedule: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({
        url: `${apiV1}/schedules/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Schedules", "AdminMeta"],
    }),
  }),
});

export const {
  useCreateAdminMutation,
  useCreateSchedulesMutation,
  useCreateSpecialtyMutation,
  useDeleteAdminMutation,
  useDeleteDoctorMutation,
  useDeletePatientMutation,
  useDeleteScheduleMutation,
  useDeleteSpecialtyMutation,
  useGetAdminByIdQuery,
  useGetAdminMetaQuery,
  useGetAdminsQuery,
  useGetAppointmentsQuery,
  useGetDoctorByIdQuery,
  useGetDoctorsQuery,
  useGetPatientByIdQuery,
  useGetPatientsQuery,
  useGetPrescriptionsQuery,
  useGetSchedulesQuery,
  useGetSpecialtiesQuery,
  useGetUsersQuery,
  useSoftDeleteAdminMutation,
  useSoftDeleteDoctorMutation,
  useSoftDeletePatientMutation,
  useUpdateAdminMutation,
  useUpdateDoctorMutation,
  useUpdatePatientMutation,
  useUpdateScheduleMutation,
  useUpdateSpecialtyMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} = adminDashboardApi;
