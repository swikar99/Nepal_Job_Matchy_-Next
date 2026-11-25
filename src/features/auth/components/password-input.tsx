"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "lucide-react";
import { IconInput } from "./icon-input";
import { useT } from "#i18n";

export function PasswordInput(props: Omit<React.ComponentProps<typeof IconInput>, "type" | "icon">) {
  const tr = useT();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;
  return (
    <div className="relative">
      <IconInput {...props} icon={LockIcon} type={visible ? "text" : "password"} className="pr-13" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? tr("Hide password") : tr("Show password")}
        className="absolute inset-y-0 right-0 flex w-13 items-center justify-center rounded-r-xl text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Icon aria-hidden className="size-[1.15rem]" />
      </button>
    </div>
  );
}
