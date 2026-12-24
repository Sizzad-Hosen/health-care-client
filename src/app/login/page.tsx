import { AuthPageGuard } from "@/components/auth/AuthPageGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSafeRedirectPath } from "@/lib/auth";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Sign In",
  description:
    "Sign in to your CareFlow account to manage appointments, prescriptions, schedules, and healthcare workflows.",
  path: "/login",
});

export default async function LoginPage({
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
        eyebrow="Welcome back"
        title="Sign in to CareFlow"
        description={
          redirectTo
            ? "Sign in to continue where you left off. You'll be returned to your previous page right after."
            : "Enter your registered email and password, or continue with Google to access your workspace."
        }
      >
        <LoginForm redirectTo={redirectTo} initialError={oauthError} />
      </AuthShell>
    </AuthPageGuard>
  );
}
