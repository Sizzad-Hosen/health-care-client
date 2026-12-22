import { AuthPageGuard } from "@/components/auth/AuthPageGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Create Account",
  description:
    "Create your CareFlow patient or doctor account to book appointments, manage schedules, and access digital prescriptions.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <AuthPageGuard>
      <AuthShell
        eyebrow="Get started"
        title="Create your CareFlow account"
        description="Select whether you are joining as a patient or a licensed doctor to set up your workspace."
      >
        <RegisterForm />
      </AuthShell>
    </AuthPageGuard>
  );
}
