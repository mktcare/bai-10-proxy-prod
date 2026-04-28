import { Search, SlidersHorizontal } from "lucide-react";
import { DANH_SACH_NEN_TANG, DANH_SACH_TRANG_THAI } from "@/lib/constants";

export function Filters() {
  return (
    <div className="grid gap-3 rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 p-5 shadow-[0_20px_55px_rgba(15,23,42,0.07)] md:grid-cols-2 xl:grid-cols-6">
      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3">
        <Search className="h-4 w-4 text-blue-600" />
        <input className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" placeholder="Tìm kiếm theo mã, tên, chuỗi proxy..." />
      </label>
      <select className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none">
        <option>Nhà cung cấp</option>
        <option>TopProxy</option>
        <option>ProxyVN</option>
        <option>Kho Proxy</option>
      </select>
      <select className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none">
        <option>Nền tảng</option>
        {DANH_SACH_NEN_TANG.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none">
        <option>Trạng thái</option>
        {DANH_SACH_TRANG_THAI.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <select className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none">
        <option>Sắp hết hạn</option>
        <option>Trong 3 ngày</option>
        <option>Trong 7 ngày</option>
        <option>Đã hết hạn</option>
      </select>
      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3">
        <SlidersHorizontal className="h-4 w-4 text-slate-500" />
        <input className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" placeholder="Khoảng thời gian" />
      </label>
    </div>
  );
}
