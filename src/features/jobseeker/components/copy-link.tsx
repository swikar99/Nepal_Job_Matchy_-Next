"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useT } from "#i18n";

export function CopyLink({ link }: { link: string }) {
  const tr = useT();
  const [copied, setCopied] = useState(false);
  return (
    <Button size="xl" className="rounded-xl sm:h-13" onClick={async () => {
      try {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        toast.error(tr("Copying isn't allowed here. Select the link and copy it."));
      }
    }}>
      {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />} {copied ? tr("Copied") : tr("Copy link")}
    </Button>
  );
}
