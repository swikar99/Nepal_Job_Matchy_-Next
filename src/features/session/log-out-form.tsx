"use client";

import { logOut } from "@/features/auth/actions";
import { announceSignOut } from "./channel";

/** Signs out here, then in every other open tab. */
export function LogOutForm({ children }: { children: React.ReactNode }) {
  return (
    <form
      action={async () => {
        try {
          await logOut();
        } finally {
          announceSignOut();
        }
      }}
    >
      {children}
    </form>
  );
}
