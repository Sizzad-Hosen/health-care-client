import { AuthPageGuard } from "@/components/auth/AuthPageGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Sign In",
  description:
    "Sign in to your CareFlow account to manage appointments, prescriptions, schedules, and healthcare workflows.",
  path: "/login",
});

export default function LoginPage() {
  return (
    <AuthPageGuard>
      <AuthShell
        eyebrow="Welcome back"
        title="Sign in to CareFlow"
        description="Enter your registered email and password to access your role-based healthcare workspace."
      >
        <LoginForm />
      </AuthShell>
    </AuthPageGuard>
  );
}
