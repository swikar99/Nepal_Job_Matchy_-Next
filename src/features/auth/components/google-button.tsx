"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { continueWithGoogle } from "../actions";
import type { Role } from "../types";
import { useT } from "#i18n";

type GoogleId = {
  initialize(options: { client_id: string; callback: (response: { credential?: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
};
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const MAX_WIDTH = 400; // Google's limit
const LOAD_TIMEOUT = 8000;
const UNAVAILABLE = "Google sign-in couldn't load. Use your email instead.";

// Google allows one initialize() per page load, so its callback uses whichever button is mounted.
let initialized = false;
let onCredential: ((credential?: string) => void) | null = null;

export function GoogleButton({ role, mode }: { role: Role; mode: "login" | "register" }) {
  const tr = useT();
  const slot = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    onCredential = (credential) => {
      if (!credential) return setMessage(tr("Google didn't complete the sign-in. Try again."));
      setMessage(undefined);
      const query = new URLSearchParams(window.location.search);
      startTransition(async () => {
        const result = await continueWithGoogle(role, mode, credential, {
          next: query.get("next") ?? "",
          referral: query.get("ref") ?? "",
        });
        setMessage(result.message);
      });
    };
    return () => {
      onCredential = null;
    };
  }, [role, mode, tr]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const render = useCallback(() => {
    const id = window.google?.accounts?.id;
    if (!id || !slot.current || !CLIENT_ID) return;
    if (!initialized) {
      id.initialize({ client_id: CLIENT_ID, callback: ({ credential }) => onCredential?.(credential) });
      initialized = true;
    }
    slot.current.replaceChildren();
    id.renderButton(slot.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "rectangular",
      logo_alignment: "center",
      locale: tr.lang,
      text: mode === "login" ? "signin_with" : "signup_with",
      width: Math.min(MAX_WIDTH, slot.current.offsetWidth),
    });
    if (process.env.NODE_ENV === "development") {
      // Google's frame stays empty when this address isn't approved for the client ID.
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        if (slot.current?.querySelector("iframe")?.offsetHeight) return;
        setMessage(
          tr("Google may be blocking this address. Add {0} to the client ID's Authorized JavaScript origins. (Only shown in development.)", window.location.origin),
        );
      }, LOAD_TIMEOUT);
    }
  }, [mode, tr]);

  if (!CLIENT_ID) return null;

  return (
    <div className="mt-6">
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={render}
        onError={() => setMessage(UNAVAILABLE)}
      />
      <div className="flex items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {tr("or")}
      </div>
      <div ref={slot} inert={pending} className="mt-5 flex min-h-11 justify-center" />
      {pending && <p role="status" className="mt-2 text-center text-sm text-muted-foreground">{tr("Signing in with Google…")}</p>}
      {message && <p role="alert" className="mt-3 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{tr(message)}</p>}
    </div>
  );
}
