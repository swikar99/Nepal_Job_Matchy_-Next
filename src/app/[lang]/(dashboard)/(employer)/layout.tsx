import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ShellUser } from "@/components/dashboard/shell-user";

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="employer" user={<ShellUser role="employer" />}>{children}</DashboardShell>;
}
