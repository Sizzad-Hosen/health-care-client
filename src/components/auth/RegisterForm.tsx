"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, CalendarCheck, Loader2, Stethoscope, UserPlus, UserRound } from "lucide-react";
import { useState } from "react";
import { FieldErrors, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { buildAuthHref } from "@/lib/auth";
import {
  RegisterFormValues,
  registerSchema,
} from "@/lib/validations/auth.schema";
import { DoctorRegisterForm } from "./register/DoctorRegisterForm";
import { PatientRegisterForm } from "./register/PatientRegisterForm";
import { RegisterRoleSelect } from "./register/RegisterRoleSelect";
import { RegisterRole } from "./register/types";
import { useRegisterSubmit } from "./register/useRegisterSubmit";
import { GoogleAuthButton } from "./GoogleAuthButton";

const defaultRegisterValues: RegisterFormValues = {
  name: "",
  email: "",
  password: "",
  contactNumber: "",
  address: "",
  role: "patient",
  registrationNumber: "",
  experience: "",
  gender: "",
  appointmentFee: "",
  qualification: "",
  currentWorkingPlace: "",
  designation: "",
};

function getFirstValidationError(errors: FieldErrors<RegisterFormValues>) {
  const firstError = Object.values(errors).find((item) => item?.message);
  return firstError?.message ?? "Please complete all required fields correctly.";
}

export function RegisterForm({
  redirectTo,
  initialError,
}: {
  redirectTo?: string | null;
  initialError?: string | null;
}) {
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(initialError ?? null);
  // When the visitor arrives from a booking flow, start directly with the patient form.
  const [selectedRole, setSelectedRole] = useState<RegisterRole | null>(
    redirectTo ? "patient" : null,
  );
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: defaultRegisterValues,
  });
  const { isLoading, submitRegistration } = useRegisterSubmit({
    onError: setError,
    redirectTo,
  });

  const chooseRole = (role: RegisterRole) => {
    setError(null);
    setSelectedRole(role);
    form.clearErrors();
    form.setValue("role", role, { shouldValidate: false });
  };

  const changeRole = () => {
    setError(null);
    form.clearErrors();
    setSelectedRole(null);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setError(null);
    await submitRegistration(values);
  };

  const onInvalid = (errors: FieldErrors<RegisterFormValues>) => {
    const message = getFirstValidationError(errors);
    setError(message);
    toast({
      title: "Please check your registration details",
      description: message,
      variant: "error",
    });
  };

  return (
    <Card className="rounded-2xl border-slate-200/90 bg-white shadow-xl shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="p-6 sm:p-7">
        {/* Step Indicator */}
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            >
              Step {selectedRole ? "2" : "1"} of 2
            </Badge>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {selectedRole ? "Account & profile details" : "Choose account type"}
            </span>
          </div>
          {selectedRole ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg px-2.5 text-xs"
              onClick={changeRole}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Change role
            </Button>
          ) : null}
        </div>

        {redirectTo ? (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-100">
            <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="text-xs leading-5">
              Your booking is saved. After creating your account you&apos;ll return to the
              doctor&apos;s page to confirm your selected appointment.
            </p>
          </div>
        ) : null}

        {!selectedRole && error ? (
          <Alert
            role="alert"
            className="mb-5 rounded-xl border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="mb-5">
          <GoogleAuthButton
            from="register"
            redirectTo={redirectTo}
            label="Continue with Google (Patient)"
            disabled={isLoading}
          />
          <div className="mt-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              or register with email
            </span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!selectedRole ? (
            <motion.div
              key="role-select"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              <RegisterRoleSelect onSelect={chooseRole} />
            </motion.div>
          ) : (
            <motion.div
              key={selectedRole}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Form
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                aria-label={
                  selectedRole === "patient"
                    ? "Patient registration form"
                    : "Doctor registration form"
                }
                className="space-y-4"
              >
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                    {selectedRole === "patient" ? (
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Stethoscope className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {selectedRole === "patient"
                        ? "Patient Registration"
                        : "Doctor Registration"}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {selectedRole === "patient"
                        ? "Book appointments, view prescriptions, and manage your care."
                        : "Enter your medical registration, qualifications, and consultation fee."}
                    </p>
                  </div>
                </div>

                {error ? (
                  <Alert
                    role="alert"
                    className="rounded-xl border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}

                <input type="hidden" {...form.register("role")} />

                {selectedRole === "patient" ? (
                  <PatientRegisterForm form={form} />
                ) : (
                  <DoctorRegisterForm form={form} />
                )}

                <Button
                  type="submit"
                  className="mt-2 h-11 w-full rounded-xl bg-emerald-600 text-white shadow-sm transition-all hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      Create {selectedRole} account
                    </>
                  )}
                </Button>

                <p className="text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
                  By creating an account, you agree to our{" "}
                  <Link
                    href="/terms-and-conditions"
                    className="font-medium text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-medium text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Already have an account?{" "}
          <Link
            className="font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            href={buildAuthHref("/login", redirectTo)}
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
