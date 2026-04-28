"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { dangNhapAction, type TrangThaiHanhDong } from "@/app/actions";

const macDinh: TrangThaiHanhDong = {
  thanhCong: false,
  thongDiep: "",
};

export default function DangNhapPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(dangNhapAction, macDinh);

  useEffect(() => {
    if (state.thanhCong) {
      router.push("/");
      router.refresh();
    }
  }, [router, state.thanhCong]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.1)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden bg-gradient-to-b from-slate-900 to-blue-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-blue-100">
              Quản trị nội bộ
            </div>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-[-0.04em]">Hệ thống quản lý proxy</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-200">
              Đăng nhập để theo dõi proxy gốc, khách hàng, phân bổ và cảnh báo gia hạn trên cùng một màn hình quản trị.
            </p>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-white/10 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/10 p-3">
                <ShieldCheck className="h-6 w-6 text-blue-100" />
              </div>
              <div>
                <p className="text-sm font-semibold">Bảo vệ truy cập nội bộ</p>
                <p className="mt-1 text-sm text-slate-200">Chỉ người có tài khoản mới vào được khu vực quản trị.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-md">
            <div className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-blue-700">
              Đăng nhập
            </div>
            <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] text-slate-950">Truy cập hệ thống</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Nhập tài khoản quản trị để vào khu vực quản lý proxy nội bộ.</p>

            <form action={formAction} className="mt-8 space-y-5">
              <label className="block space-y-2">
                <span className="text-sm font-semibold text-slate-700">Tên đăng nhập</span>
                <input
                  name="tenDangNhap"
                  type="text"
                  placeholder="Nhập tên đăng nhập"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-semibold text-slate-700">Mật khẩu</span>
                <input
                  name="matKhau"
                  type="password"
                  placeholder="Nhập mật khẩu"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </label>

              {state.thongDiep ? (
                <div
                  className={`rounded-2xl border px-4 py-3 text-sm ${
                    state.thanhCong ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {state.thongDiep}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={pending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(37,99,235,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_36px_rgba(37,99,235,0.28)] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <LockKeyhole className="h-4 w-4" />
                {pending ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
