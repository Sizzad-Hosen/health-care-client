import { AuthPageGuard } from "@/components/auth/AuthPageGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSafeRedirectPath } from "@/lib/auth";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Create Account",
  description:
    "Create your CareFlow patient or doctor account to book appointments, manage schedules, and access digital prescriptions.",
  path: "/register",
});

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const redirectTo = getSafeRedirectPath(
    typeof params.redirect === "string" ? params.redirect : null,
  );
  const oauthError =
    typeof params.oauthError === "string" && params.oauthError.trim()
      ? params.oauthError.trim()
      : null;

  return (
    <AuthPageGuard redirectTo={redirectTo}>
      <AuthShell
        eyebrow="Get started"
        title="Create your CareFlow account"
        description={
          redirectTo
            ? "Create a patient account to continue your booking. You'll be returned to your selected doctor right after."
            : "Continue with Google as a patient, or select your role below to register with email."
        }
      >
        <RegisterForm redirectTo={redirectTo} initialError={oauthError} />
      </AuthShell>
    </AuthPageGuard>
  );
}
