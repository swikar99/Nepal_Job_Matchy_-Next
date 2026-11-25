import { LoginPage } from "@/features/auth/components/login-page";
import { pageMetadata } from "@/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Job seeker login",
  robots: { index: false },
});

export default function Page() {
  return <LoginPage role="jobseeker" />;
}
