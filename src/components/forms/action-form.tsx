"use client";

import { useActionState, useState } from "react";
import { CircleAlert, CircleCheckBig, Plus } from "lucide-react";
import type { TrangThaiHanhDong } from "@/app/actions";
import { cn } from "@/lib/utils";

const macDinh: TrangThaiHanhDong = {
  thanhCong: false,
  thongDiep: "",
};

export function ActionForm({
  tieuDe,
  moTa,
  nutMo,
  children,
  action,
}: {
  tieuDe: string;
  moTa: string;
  nutMo: string;
  children: React.ReactNode;
  action: (state: TrangThaiHanhDong, formData: FormData) => Promise<TrangThaiHanhDong>;
}) {
  const [mo, setMo] = useState(false);
  const [state, formAction, pending] = useActionState(action, macDinh);

  return (
    <>
      <button
        type="button"
        onClick={() => setMo(true)}
        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_16px_30px_rgba(37,99,235,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_34px_rgba(37,99,235,0.28)]"
      >
        <Plus className="h-4 w-4" />
        {nutMo}
      </button>

      {mo ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[30px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/50 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.18)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-700">Biểu mẫu nhập liệu</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{tieuDe}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{moTa}</p>
              </div>
              <button
                type="button"
                onClick={() => setMo(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
              >
                Hủy
              </button>
            </div>

            {state.thongDiep ? (
              <div
                className={cn(
                  "mt-5 flex items-start gap-3 rounded-3xl border px-4 py-4 text-sm",
                  state.thanhCong
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800",
                )}
              >
                {state.thanhCong ? (
                  <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{state.thongDiep}</span>
              </div>
            ) : null}

            <form action={formAction} className="mt-6 space-y-5">
              {children}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setMo(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_26px_rgba(37,99,235,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_30px_rgba(37,99,235,0.26)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pending ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
