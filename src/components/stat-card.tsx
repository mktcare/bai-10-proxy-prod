import type { DashboardMetric } from "@/types/domain";
import { cn } from "@/lib/utils";

const mauSacMap = {
  xanh: "border-blue-100 bg-gradient-to-b from-white to-blue-50/60",
  cam: "border-cyan-100 bg-gradient-to-b from-white to-cyan-50/60",
  do: "border-rose-100 bg-gradient-to-b from-white to-rose-50/60",
  tim: "border-slate-200 bg-gradient-to-b from-white to-slate-50/60",
};

export function StatCard({ item }: { item: DashboardMetric }) {
  return (
    <div className={cn("rounded-[28px] border p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]", mauSacMap[item.mauSac])}>
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-[13rem] text-sm font-bold uppercase tracking-[0.12em] text-slate-500">{item.tieuDe}</p>
        <div className="h-3 w-3 rounded-full bg-blue-600 shadow-[0_0_0_6px_rgba(37,99,235,0.12)]" />
      </div>
      <p className="mt-5 text-4xl font-black tracking-[-0.05em] text-slate-950">{item.giaTri}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{item.moTa}</p>
      {item.xuHuong ? <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">{item.xuHuong}</p> : null}
    </div>
  );
}
