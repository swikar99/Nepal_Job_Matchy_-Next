import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ShellUser } from "@/components/dashboard/shell-user";

export default function JobseekerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="jobseeker" user={<ShellUser role="jobseeker" />}>{children}</DashboardShell>;
}
