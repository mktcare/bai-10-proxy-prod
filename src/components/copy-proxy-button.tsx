"use client";

import { useState } from "react";

export function CopyProxyButton({ proxy }: { proxy: string }) {
  const [daCopy, setDaCopy] = useState(false);

  async function thucHienCopy() {
    try {
      await navigator.clipboard.writeText(proxy);
      setDaCopy(true);
      window.setTimeout(() => setDaCopy(false), 1500);
    } catch {
      setDaCopy(false);
    }
  }

  return (
    <button onClick={thucHienCopy} type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">
      {daCopy ? "Đã sao chép" : "Sao chép proxy"}
    </button>
  );
}
