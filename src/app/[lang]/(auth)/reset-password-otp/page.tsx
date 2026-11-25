import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetForm } from "@/features/auth/components/reset-form";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({ title: "Reset password" });

export default function ResetPasswordPage() {
  return <AuthShell role="jobseeker"><ResetForm startWithCode /></AuthShell>;
}
