import { layMauTrangThai } from "@/lib/utils";

export function StatusBadge({ trangThai }: { trangThai: string }) {
  return (
    <span className={`inline-flex rounded-2xl border px-3 py-2 text-xs font-extrabold uppercase tracking-[0.08em] shadow-sm ${layMauTrangThai(trangThai)}`}>
      {trangThai}
    </span>
  );
}
