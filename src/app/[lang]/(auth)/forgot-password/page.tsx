import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetForm } from "@/features/auth/components/reset-form";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Forgot password" });

export default function ForgotPasswordPage() {
  return <AuthShell role="jobseeker"><ResetForm /></AuthShell>;
}
