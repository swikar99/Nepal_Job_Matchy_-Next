import { RegisterPage } from "@/features/auth/components/register-page";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Job seeker sign up",
  robots: { index: false },
});

export default function Page() {
  return <RegisterPage role="jobseeker" />;
}
