"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareProfileButtonProps {
  profileUrl: string;
}

export function ShareProfileButton({ profileUrl }: ShareProfileButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const urlToCopy =
      typeof window !== "undefined" ? window.location.href : profileUrl;

    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = urlToCopy;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-emerald-700">Link Copied</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-spark" />
          <span>Copy Share Link</span>
        </>
      )}
    </button>
  );
}
