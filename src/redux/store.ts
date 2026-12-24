import { configureStore } from "@reduxjs/toolkit";
import { adminDashboardApi } from "@/redux/features/adminDashboard/adminDashboardApi";
import authReducer from "@/redux/features/auth/authSlice";
import { appointmentApi } from "@/redux/features/appointment/appointmentApi";
import { authApi } from "@/redux/features/auth/authApi";
import { doctorDashboardApi } from "@/redux/features/doctorDashboard/doctorDashboardApi";
import { doctorScheduleApi } from "@/redux/features/doctorSchedule/doctorScheduleApi";
import { patientDashboardApi } from "@/redux/features/patientDashboard/patientDashboardApi";
import { prescriptionApi } from "@/redux/features/prescription/prescriptionApi";
import { publicApi } from "@/redux/features/public/publicApi";
import { reviewApi } from "@/redux/features/review/reviewApi";
import { scheduleApi } from "@/redux/features/schedule/scheduleApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [adminDashboardApi.reducerPath]: adminDashboardApi.reducer,
    [appointmentApi.reducerPath]: appointmentApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [doctorDashboardApi.reducerPath]: doctorDashboardApi.reducer,
    [doctorScheduleApi.reducerPath]: doctorScheduleApi.reducer,
    [patientDashboardApi.reducerPath]: patientDashboardApi.reducer,
    [prescriptionApi.reducerPath]: prescriptionApi.reducer,
    [publicApi.reducerPath]: publicApi.reducer,
    [reviewApi.reducerPath]: reviewApi.reducer,
    [scheduleApi.reducerPath]: scheduleApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      adminDashboardApi.middleware,
      appointmentApi.middleware,
      authApi.middleware,
      doctorDashboardApi.middleware,
      doctorScheduleApi.middleware,
      patientDashboardApi.middleware,
      prescriptionApi.middleware,
      publicApi.middleware,
      reviewApi.middleware,
      scheduleApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
