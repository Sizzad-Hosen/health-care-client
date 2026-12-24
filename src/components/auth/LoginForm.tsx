"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CalendarCheck, Loader2, Lock, LogIn, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { FieldErrors, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useToast } from "@/components/ui/toast";
import { buildAuthHref, resolvePostAuthPath } from "@/lib/auth";
import { getApiErrorMessage } from "@/lib/errors";
import { LoginFormValues, loginSchema } from "@/lib/validations/auth.schema";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import { setCredentials } from "@/redux/features/auth/authSlice";
import { AppDispatch } from "@/redux/store";
import { GoogleAuthButton } from "./GoogleAuthButton";

function getFirstValidationError(errors: FieldErrors<LoginFormValues>) {
  const firstError = Object.values(errors).find((item) => item?.message);
  return firstError?.message ?? "Please check your email and password.";
}

export function LoginForm({
  redirectTo,
  initialError,
}: {
  redirectTo?: string | null;
  initialError?: string | null;
}) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [login, { isLoading }] = useLoginMutation();
  const [error, setError] = useState<string | null>(initialError ?? null);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setError(null);

    try {
      const result = await login({
        email: values.email.trim(),
        password: values.password,
      }).unwrap();
      dispatch(setCredentials(result));
      toast({
        title: "Signed in successfully",
        description: `Welcome back, ${result.user.name}.`,
        variant: "success",
      });
      router.replace(resolvePostAuthPath(result.user.role, redirectTo));
    } catch (submitError) {
      const message = getApiErrorMessage(
        submitError,
        "Invalid email or password. Please try again.",
      );

      setError(message);
      toast({
        title: "Sign in failed",
        description: message,
        variant: "error",
      });
    }
  };

  const onInvalid = (errors: FieldErrors<LoginFormValues>) => {
    const message = getFirstValidationError(errors);
    setError(message);
    toast({
      title: "Please check your details",
      description: message,
      variant: "error",
    });
  };

  const emailError = form.formState.errors.email?.message;
  const passwordError = form.formState.errors.password?.message;

  return (
    <Card className="rounded-2xl border-slate-200/90 bg-white shadow-xl shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="p-6 sm:p-7">
        {redirectTo ? (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-100">
            <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="text-xs leading-5">
              Please sign in to continue. You&apos;ll be returned to your previous page right
              after signing in. New here? Create a patient account below.
            </p>
          </div>
        ) : null}
        <GoogleAuthButton
          from="login"
          redirectTo={redirectTo}
          disabled={isLoading}
        />

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            or continue with email
          </span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <Form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          aria-label="Sign in form"
          className="space-y-5"
        >
          {error ? (
            <Alert
              role="alert"
              className="rounded-xl border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <FormItem>
            <FormLabel htmlFor="login-email">Email address</FormLabel>
            <FormControl>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "login-email-error" : undefined}
                  className={`h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                    emailError ? "border-red-400 focus-visible:ring-red-500" : ""
                  }`}
                  {...form.register("email")}
                />
              </div>
            </FormControl>
            <FormMessage id="login-email-error">{emailError}</FormMessage>
          </FormItem>

          <FormItem>
            <div className="flex items-center justify-between gap-3">
              <FormLabel htmlFor="login-password">Password</FormLabel>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Forgot password?
              </Link>
            </div>
            <FormControl>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? "login-password-error" : undefined}
                  className={`h-11 rounded-xl pl-10 dark:border-slate-700 dark:bg-slate-950 dark:text-white ${
                    passwordError ? "border-red-400 focus-visible:ring-red-500" : ""
                  }`}
                  {...form.register("password")}
                />
              </div>
            </FormControl>
            <FormMessage id="login-password-error">{passwordError}</FormMessage>
          </FormItem>

          <Button
            type="submit"
            className="h-11 w-full rounded-xl bg-emerald-600 text-white shadow-sm transition-all hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </>
            )}
          </Button>
        </Form>

        <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Protected by encrypted HTTP-only sessions and role-based access control.</span>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          New to CareFlow?{" "}
          <Link
            className="font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            href={buildAuthHref("/register", redirectTo)}
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
