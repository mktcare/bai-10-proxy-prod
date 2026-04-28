"use client";

import { useActionState } from "react";
import { BellRing, CircleAlert, CircleCheckBig, Send } from "lucide-react";
import { guiCanhBaoTelegramAction, type TrangThaiHanhDong } from "@/app/actions";
import { cn } from "@/lib/utils";

const macDinh: TrangThaiHanhDong = {
  thanhCong: false,
  thongDiep: "",
};

export function TelegramAlertForm() {
  const [state, formAction, pending] = useActionState(guiCanhBaoTelegramAction, macDinh);

  return (
    <div className="rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 p-5 shadow-[0_20px_55px_rgba(15,23,42,0.07)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-blue-700">
            <BellRing className="h-3.5 w-3.5" />
            Cảnh báo Telegram
          </p>
          <h3 className="mt-3 text-lg font-semibold text-slate-950">Gửi cảnh báo hết hạn về Telegram cá nhân</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Hệ thống sẽ gom danh sách proxy gốc còn dưới 7 ngày và khách hàng còn dưới 7 ngày, sau đó gửi một tin nhắn tổng hợp về Telegram của bạn.
          </p>
        </div>

        <form action={formAction}>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(37,99,235,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_32px_rgba(37,99,235,0.28)] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Send className={cn("h-4 w-4", pending && "animate-pulse")} />
            {pending ? "Đang gửi..." : "Gửi thử Telegram"}
          </button>
        </form>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">Proxy gốc cảnh báo: dưới 7 ngày</div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">Khách hàng cảnh báo: dưới 7 ngày</div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">Đích nhận: Telegram cá nhân của bạn</div>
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
