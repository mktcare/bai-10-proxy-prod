"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Funnel, RotateCcw, Search } from "lucide-react";

type ProxyFiltersProps = {
  timKiem?: string;
  trangThai?: string;
  hanProxy?: string;
};

export function ProxyFilters({ timKiem = "", trangThai = "", hanProxy = "" }: ProxyFiltersProps) {
  const pathname = usePathname();
  const [tuKhoa, setTuKhoa] = useState(timKiem);
  const [trangThaiDangChon, setTrangThaiDangChon] = useState(trangThai);
  const [hanDangChon, setHanDangChon] = useState(hanProxy);

  function apDungBoLoc(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    if (tuKhoa.trim()) params.set("timKiem", tuKhoa.trim());
    if (trangThaiDangChon) params.set("trangThai", trangThaiDangChon);
    if (hanDangChon) params.set("hanProxy", hanDangChon);

    const query = params.toString();
    window.location.href = query ? `${pathname}?${query}` : pathname;
  }

  function xoaBoLoc() {
    setTuKhoa("");
    setTrangThaiDangChon("");
    setHanDangChon("");
    window.location.href = pathname;
  }

  return (
    <form
      onSubmit={apDungBoLoc}
      className="grid gap-3 rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 p-5 shadow-[0_20px_55px_rgba(15,23,42,0.07)] md:grid-cols-2 xl:grid-cols-5"
    >
      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3">
        <Search className="h-4 w-4 text-blue-600" />
        <input
          name="timKiem"
          value={tuKhoa}
          onChange={(event) => setTuKhoa(event.target.value)}
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          placeholder="Tìm theo mã proxy, chuỗi proxy..."
        />
      </label>

      <select
        name="trangThai"
        value={trangThaiDangChon}
        onChange={(event) => setTrangThaiDangChon(event.target.value)}
        className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none"
      >
        <option value="">Tất cả trạng thái</option>
        <option value="Bình thường">Bình thường</option>
        <option value="Sắp hết hạn">Sắp hết hạn</option>
        <option value="Hết hạn">Hết hạn</option>
        <option value="Tạm ngừng">Tạm ngừng</option>
      </select>

      <select
        name="hanProxy"
        value={hanDangChon}
        onChange={(event) => setHanDangChon(event.target.value)}
        className="rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-sm text-slate-700 outline-none"
      >
        <option value="">Tất cả hạn proxy gốc</option>
        <option value="con-han">Còn hạn bình thường</option>
        <option value="sap-het-han">Sắp hết hạn trong 7 ngày</option>
        <option value="het-han">Đã hết hạn</option>
      </select>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(37,99,235,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_30px_rgba(37,99,235,0.26)]"
      >
        <Funnel className="h-4 w-4" />
        Lọc dữ liệu
      </button>

      <button
        type="button"
        onClick={xoaBoLoc}
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
      >
        <RotateCcw className="h-4 w-4" />
        Xóa bộ lọc
      </button>
    </form>
  );
}
