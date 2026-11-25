import type { Role } from "../types";
import { AuthShell } from "./auth-shell";
import { LoginForm } from "./login-form";

export function LoginPage({ role }: { role: Role }) {
  return (
    <AuthShell role={role}>
      <LoginForm role={role} />
    </AuthShell>
  );
}
