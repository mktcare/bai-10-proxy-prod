import { clsx } from "clsx";
import { format, differenceInCalendarDays } from "date-fns";
import { vi } from "date-fns/locale";

export function cn(...inputs: Array<string | false | null | undefined>) {
  return clsx(inputs);
}

export function dinhDangNgay(ngay: string | Date) {
  return format(new Date(ngay), "dd/MM/yyyy", { locale: vi });
}

export function dinhDangTien(tien: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(tien);
}

export function tinhSoNgayConLai(ngayHetHan: string | Date) {
  return differenceInCalendarDays(new Date(ngayHetHan), new Date());
}

export function moTaNgayConLai(ngayHetHan: string | Date) {
  const soNgay = tinhSoNgayConLai(ngayHetHan);

  if (soNgay < 0) {
    return `Đã quá hạn ${Math.abs(soNgay)} ngày`;
  }

  if (soNgay === 0) {
    return "Hết hạn hôm nay";
  }

  return `Còn ${soNgay} ngày`;
}

export function layMauTrangThai(trangThai: string) {
  switch (trangThai) {
    case "Bình thường":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Sắp hết hạn":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "Hết hạn":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    case "Tạm ngừng":
      return "bg-slate-100 text-slate-700 ring-slate-200";
    case "Đã đổi proxy":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    default:
      return "bg-slate-50 text-slate-700 ring-slate-200";
  }
}
