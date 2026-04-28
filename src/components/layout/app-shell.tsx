"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Clock3, DatabaseZap, LayoutDashboard, LogOut, Network, Users } from "lucide-react";
import { dangXuatAction } from "@/app/actions";
import { cn } from "@/lib/utils";

const menu = [
  { href: "/", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/proxy-goc", label: "Proxy gốc", icon: DatabaseZap },
  { href: "/khach-hang", label: "Khách hàng", icon: Users },
  { href: "/phan-bo-proxy", label: "Phân bổ proxy", icon: Network },
  { href: "/lich-su-thao-tac", label: "Lịch sử thao tác", icon: Clock3 },
  { href: "/bao-cao", label: "Báo cáo", icon: BarChart3 },
] satisfies Array<{ href: Route; label: string; icon: React.ComponentType<{ className?: string }> }>;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const laTrangDangNhap = pathname === "/dang-nhap";

  if (laTrangDangNhap) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div className="min-h-screen text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1680px] gap-6 px-4 py-6 lg:px-6 xl:gap-8 xl:px-8">
        <aside className="hidden w-80 shrink-0 rounded-[32px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/60 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)] xl:block">
          <div className="mb-10">
            <div className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-blue-700">
              Quản trị nội bộ
            </div>
            <h1 className="mt-4 text-[2rem] font-black leading-tight tracking-[-0.03em] text-slate-950">Hệ thống quản lý proxy</h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Theo dõi proxy gốc, khách hàng và phân bổ với giao diện gọn, rõ và dễ dùng cho đội vận hành.
            </p>
          </div>

          <nav className="space-y-2.5">
            {menu.map((item) => {
              const Icon = item.icon;
              const dangChon = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition",
                    dangChon
                      ? "border border-blue-700 bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-[0_16px_32px_rgba(37,99,235,0.24)]"
                      : "border border-transparent text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-950",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      dangChon ? "bg-white/12 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-700",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-blue-50 to-slate-50 p-5">
            <p className="text-sm font-bold tracking-[0.02em] text-slate-950">Lưu ý vận hành</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>Proxy gốc sắp hết hạn trong 7 ngày cần được kiểm tra và gia hạn sớm.</li>
              <li>Khách hàng sắp hết hạn nên được theo dõi theo số ngày còn lại đang hiển thị.</li>
              <li>Nếu proxy gốc hết hạn, mọi phân bổ liên quan đều cần được rà soát lại.</li>
            </ul>
          </div>

          <form action={dangXuatAction} className="mt-4">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </form>
        </aside>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
