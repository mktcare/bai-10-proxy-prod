"use client";

import { useActionState } from "react";
import { CircleAlert, CircleCheckBig, RefreshCw } from "lucide-react";
import { dongBoTopProxyAction, type TrangThaiHanhDong } from "@/app/actions";
import { cn } from "@/lib/utils";

const macDinh: TrangThaiHanhDong = {
  thanhCong: false,
  thongDiep: "",
};

export function TopProxySyncForm() {
  const [state, formAction, pending] = useActionState(dongBoTopProxyAction, macDinh);

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">Đồng bộ nhà cung cấp</p>
          <h3 className="mt-2 text-lg font-semibold text-slate-950">Đồng bộ TopProxy IPv4 tĩnh</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Hệ thống lấy danh sách proxy đã mua từ TopProxy bằng API `listproxy.php`, tự chống trùng theo `idproxy` của nhà cung cấp.
          </p>
        </div>

        <form action={formAction}>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw className={cn("h-4 w-4", pending && "animate-spin")} />
            {pending ? "Đang đồng bộ..." : "Đồng bộ ngay"}
          </button>
        </form>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Nguồn: TopProxy `apiv2/listproxy.php`</div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Phạm vi: chỉ IPv4 tĩnh</div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Giá nhập: giữ nguyên nếu bạn đã nhập tay</div>
      </div>

      {state.thongDiep ? (
        <div
          className={cn(
            "mt-4 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm",
            state.thanhCong ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
          )}
        >
          {state.thanhCong ? <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{state.thongDiep}</span>
        </div>
      ) : null}
    </div>
  );
}
