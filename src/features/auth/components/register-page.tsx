import type { Role } from "../types";
import { AuthShell } from "./auth-shell";
import { RegisterForm } from "./register-form";

export function RegisterPage({ role }: { role: Role }) {
  return (
    <AuthShell role={role}>
      <RegisterForm role={role} />
    </AuthShell>
  );
}
