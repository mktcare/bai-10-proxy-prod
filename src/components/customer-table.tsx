"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { capNhatKhachHangAction, giaHanKhachHangAction, xoaKhachHangAction, xoaProxyAction } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { cn, dinhDangNgay, dinhDangTien, moTaNgayConLai, tinhSoNgayConLai } from "@/lib/utils";
import type { KhachHangItem, PhanBoItem, ProxyItem } from "@/types/domain";

type LoaiModal = "chi-tiet" | "chinh-sua" | "gia-han" | null;
type TrangThaiKhachHangForm = "DANG_HOAT_DONG" | "SAP_HET_HAN" | "HET_HAN" | "TAM_NGUNG";

type KhachHangTableItem = KhachHangItem & {
  soNgayConLaiGanNhat: number | null;
  soProxyDangSuDung: number;
};

type ChiTietPhanBoRow = PhanBoItem & {
  proxyDangDung?: ProxyItem;
  soNgayConLai: number;
  soNgayConLaiProxyGoc: number | null;
};

const trangThaiMacDinh = {
  thanhCong: false,
  thongDiep: "",
};

function hienThiTrangThaiKhachHang(soNgayConLai: number | null) {
  if (soNgayConLai === null) {
    return {
      nhan: "Chưa có dữ liệu",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    };
  }

  if (soNgayConLai < 1) {
    return {
      nhan: `Hết hạn ${Math.abs(soNgayConLai)} ngày`,
      className: "border-rose-300 bg-rose-100 text-rose-800 shadow-[0_8px_24px_rgba(244,63,94,0.18)]",
    };
  }

  if (soNgayConLai >= 3 && soNgayConLai <= 10) {
    return {
      nhan: "Sắp hết hạn",
      className: "border-amber-300 bg-amber-100 text-amber-800 shadow-[0_8px_24px_rgba(245,158,11,0.18)]",
    };
  }

  return {
    nhan: "Bình thường",
    className: "border-emerald-300 bg-emerald-100 text-emerald-800 shadow-[0_8px_24px_rgba(16,185,129,0.16)]",
  };
}

function mapTrangThaiForm(trangThai: KhachHangItem["trangThai"]): TrangThaiKhachHangForm {
  switch (trangThai) {
    case "Sắp hết hạn":
      return "SAP_HET_HAN";
    case "Hết hạn":
      return "HET_HAN";
    case "Tạm ngừng":
      return "TAM_NGUNG";
    default:
      return "DANG_HOAT_DONG";
  }
}

export function CustomerTable({
  khachHang,
  phanBo,
  proxy,
}: {
  khachHang: KhachHangItem[];
  phanBo: PhanBoItem[];
  proxy: ProxyItem[];
}) {
  const router = useRouter();
  const [khachDangChonId, setKhachDangChonId] = useState<string | null>(null);
  const [loaiModal, setLoaiModal] = useState<LoaiModal>(null);
  const [mocThoiGian] = useState(() => new Date());
  const [dangXuLy, batDauChuyenTrangThai] = useTransition();
  const [thongBao, setThongBao] = useState(trangThaiMacDinh);
  const [soNgayGiaHanNhap, setSoNgayGiaHanNhap] = useState(30);
  const [proxyDangChon, setProxyDangChon] = useState<string[]>([]);
  const [chiSoChonCuoi, setChiSoChonCuoi] = useState<number | null>(null);
  const [proxyDaXoaTam, setProxyDaXoaTam] = useState<string[]>([]);
  const shiftDangNhanRef = useRef(false);

  const duLieuBang = useMemo<KhachHangTableItem[]>(
    () =>
      khachHang.map((item) => {
        const phanBoKhach = phanBo.filter((row) => row.khachHangId === item.id);
        const soNgayConLai = phanBoKhach.map((row) => tinhSoNgayConLai(row.ngayHetHanKhach));
        const soNgayConLaiCoBan = soNgayConLai.length > 0 ? Math.min(...soNgayConLai) : null;
        const soNgayConLaiGanNhat = soNgayConLaiCoBan === null ? null : soNgayConLaiCoBan + (item.soNgayCongThem ?? 0);
        const soProxyDangSuDung = new Set(phanBoKhach.map((row) => row.proxyId)).size;

        return {
          ...item,
          soNgayConLaiGanNhat,
          soProxyDangSuDung,
        };
      }),
    [khachHang, phanBo],
  );

  const khachDangChon = duLieuBang.find((item) => item.id === khachDangChonId) ?? null;

  const chiTietPhanBo = useMemo<ChiTietPhanBoRow[]>(() => {
    if (!khachDangChon) {
      return [];
    }

    return phanBo
      .filter((row) => row.khachHangId === khachDangChon.id)
      .map((row) => {
        const proxyDangDung = proxy.find((item) => item.id === row.proxyId);
        return {
          ...row,
          proxyDangDung,
          soNgayConLai: tinhSoNgayConLai(row.ngayHetHanKhach),
          soNgayConLaiProxyGoc: proxyDangDung ? tinhSoNgayConLai(proxyDangDung.ngayHetHanGoc) : null,
        };
      })
      .sort((a, b) => (a.soNgayConLaiProxyGoc ?? Number.MAX_SAFE_INTEGER) - (b.soNgayConLaiProxyGoc ?? Number.MAX_SAFE_INTEGER));
  }, [khachDangChon, phanBo, proxy]);

  const chiTietPhanBoHienThi = useMemo(
    () => chiTietPhanBo.filter((item) => !proxyDaXoaTam.includes(item.proxyId)),
    [chiTietPhanBo, proxyDaXoaTam],
  );

  const tongProxyDangDung = useMemo(
    () => Array.from(new Set(chiTietPhanBoHienThi.map((item) => item.proxyId))).length,
    [chiTietPhanBoHienThi],
  );

  const soNgayConLaiGanNhatSauLoc = useMemo(() => {
    if (!khachDangChon) {
      return null;
    }

    if (chiTietPhanBoHienThi.length === 0) {
      return null;
    }

    const ds = chiTietPhanBoHienThi.map((item) => item.soNgayConLai);
    return Math.min(...ds) + (khachDangChon.soNgayCongThem ?? 0);
  }, [chiTietPhanBoHienThi, khachDangChon]);

  const danhSachProxyCopy = useMemo(
    () =>
      chiTietPhanBoHienThi
        .map((item) => item.proxyDangDung?.chuoiProxy)
        .filter((item): item is string => Boolean(item))
        .join("\n"),
    [chiTietPhanBoHienThi],
  );

  const danhSachProxyDaChonCopy = useMemo(
    () =>
      chiTietPhanBoHienThi
        .filter((item) => proxyDangChon.includes(item.proxyId))
        .map((item) => item.proxyDangDung?.chuoiProxy)
        .filter((item): item is string => Boolean(item))
        .join("\n"),
    [chiTietPhanBoHienThi, proxyDangChon],
  );

  const danhSachProxyCoTheChon = useMemo(
    () => Array.from(new Set(chiTietPhanBoHienThi.map((item) => item.proxyId))),
    [chiTietPhanBoHienThi],
  );

  const daChonTatCaProxy =
    danhSachProxyCoTheChon.length > 0 && danhSachProxyCoTheChon.every((proxyId) => proxyDangChon.includes(proxyId));

  useEffect(() => {
    setProxyDangChon((hienTai) => hienTai.filter((proxyId) => !proxyDaXoaTam.includes(proxyId)));
  }, [proxyDaXoaTam]);

  function moModal(khachHangId: string, loai: Exclude<LoaiModal, null>) {
    setKhachDangChonId(khachHangId);
    setLoaiModal(loai);
    setThongBao(trangThaiMacDinh);
    setSoNgayGiaHanNhap(30);
    setProxyDangChon([]);
    setChiSoChonCuoi(null);
    setProxyDaXoaTam([]);
  }

  function dongModal() {
    setKhachDangChonId(null);
    setLoaiModal(null);
    setThongBao(trangThaiMacDinh);
    setProxyDangChon([]);
    setChiSoChonCuoi(null);
    setProxyDaXoaTam([]);
  }

  function hienThiNgayConLai(soNgayConLai: number | null) {
    if (soNgayConLai === null) {
      return "Chưa gán proxy";
    }

    const ngayMoc = new Date(mocThoiGian.getTime() + soNgayConLai * 24 * 60 * 60 * 1000);
    return moTaNgayConLai(ngayMoc);
  }

  async function copyTatCaProxy() {
    if (!danhSachProxyCopy) {
      return;
    }

    try {
      await navigator.clipboard.writeText(danhSachProxyCopy);
      setThongBao({
        thanhCong: true,
        thongDiep: "Đã sao chép toàn bộ proxy của khách hàng.",
      });
    } catch {
      setThongBao({
        thanhCong: false,
        thongDiep: "Không thể sao chép danh sách proxy.",
      });
    }
  }

  async function copyProxyDaChon() {
    if (!danhSachProxyDaChonCopy) {
      setThongBao({
        thanhCong: false,
        thongDiep: "Vui lòng chọn ít nhất một proxy để sao chép.",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(danhSachProxyDaChonCopy);
      setThongBao({
        thanhCong: true,
        thongDiep: proxyDangChon.length === 1 ? "Đã sao chép proxy đã chọn." : `Đã sao chép ${proxyDangChon.length} proxy đã chọn.`,
      });
    } catch {
      setThongBao({
        thanhCong: false,
        thongDiep: "Không thể sao chép proxy đã chọn.",
      });
    }
  }

  function chuyenChonProxy(proxyId: string, chiSo: number, shiftKey: boolean) {
    if (shiftKey && chiSoChonCuoi !== null) {
      const batDau = Math.min(chiSoChonCuoi, chiSo);
      const ketThuc = Math.max(chiSoChonCuoi, chiSo);
      const idsTrongKhoang = Array.from(new Set(chiTietPhanBoHienThi.slice(batDau, ketThuc + 1).map((item) => item.proxyId)));
      setProxyDangChon((hienTai) => Array.from(new Set([...hienTai, ...idsTrongKhoang])));
      setChiSoChonCuoi(chiSo);
      return;
    }

    setChiSoChonCuoi(chiSo);
    setProxyDangChon((hienTai) => (hienTai.includes(proxyId) ? hienTai.filter((item) => item !== proxyId) : [...hienTai, proxyId]));
  }

  function chonTatCaProxy() {
    setProxyDangChon(daChonTatCaProxy ? [] : danhSachProxyCoTheChon);
    setChiSoChonCuoi(null);
  }

  function xuLyCapNhatKhachHang(formData: FormData) {
    batDauChuyenTrangThai(async () => {
      const ketQua = await capNhatKhachHangAction(trangThaiMacDinh, formData);
      setThongBao(ketQua);
      if (ketQua.thanhCong) {
        router.refresh();
      }
    });
  }

  function xuLyGiaHanKhachHang(formData: FormData) {
    batDauChuyenTrangThai(async () => {
      const ketQua = await giaHanKhachHangAction(trangThaiMacDinh, formData);
      setThongBao(ketQua);
      if (ketQua.thanhCong) {
        router.refresh();
      }
    });
  }

  function xuLyXoaKhachHang(khachHangId: string) {
    const xacNhan = window.confirm("Bạn có chắc muốn xóa khách hàng này không?");

    if (!xacNhan) {
      return;
    }

    batDauChuyenTrangThai(async () => {
      const formData = new FormData();
      formData.set("khachHangId", khachHangId);
      const ketQua = await xoaKhachHangAction(trangThaiMacDinh, formData);
      setThongBao(ketQua);
      if (ketQua.thanhCong) {
        dongModal();
        router.refresh();
      }
    });
  }

  function xuLyXoaNhieuProxy() {
    if (proxyDangChon.length === 0) {
      setThongBao({
        thanhCong: false,
        thongDiep: "Vui lòng chọn ít nhất một proxy để xóa.",
      });
      return;
    }

    const xacNhan = window.confirm(`Bạn có chắc muốn xóa mềm ${proxyDangChon.length} proxy đã chọn không?`);

    if (!xacNhan) {
      return;
    }

    batDauChuyenTrangThai(async () => {
      const formData = new FormData();
      for (const proxyId of proxyDangChon) {
        formData.append("proxyIds", proxyId);
      }

      const ketQua = await xoaProxyAction(trangThaiMacDinh, formData);
      setThongBao({
        thanhCong: ketQua.thanhCong,
        thongDiep: ketQua.thanhCong
          ? proxyDangChon.length === 1
            ? "Đã xóa mềm proxy đã chọn."
            : `Đã xóa mềm ${proxyDangChon.length} proxy đã chọn.`
          : "Không thể xóa proxy đã chọn.",
      });

      if (ketQua.thanhCong) {
        setProxyDaXoaTam((hienTai) => Array.from(new Set([...hienTai, ...proxyDangChon])));
        setProxyDangChon([]);
        setChiSoChonCuoi(null);
        router.refresh();
      }
    });
  }

  return (
    <>
      <div className="rounded-[28px] border border-white/70 bg-white/85 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Danh sách khách hàng</h3>
            <p className="mt-1 text-sm text-slate-500">Theo dõi đầy đủ thông tin liên hệ, hạn sử dụng proxy và chăm sóc sau bán.</p>
          </div>
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Hiển thị {duLieuBang.length} bản ghi</div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80">
              <tr>
                {["Mã khách hàng", "Tên khách hàng", "Liên hệ", "Kênh chat", "Số proxy đang sử dụng", "Số ngày còn lại", "Ghi chú", "Trạng thái", "Thao tác"].map((header) => (
                  <th key={header} className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/60">
              {duLieuBang.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <span className="font-semibold text-slate-950">{item.maKhachHang}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p className="font-medium text-slate-950">{item.tenKhachHang}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.email ?? "Chưa có email"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p>{item.soDienThoai ?? "Chưa có số điện thoại"}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.zalo ?? "Chưa có Zalo"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{item.telegram ?? "Chưa có Telegram"}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <span className="font-medium text-slate-900">{item.soProxyDangSuDung}</span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={cn(
                        "font-medium",
                        item.soNgayConLaiGanNhat === null
                          ? "text-slate-400"
                          : item.soNgayConLaiGanNhat < 0
                            ? "text-rose-700"
                            : item.soNgayConLaiGanNhat <= 3
                              ? "text-amber-700"
                              : "text-slate-900",
                      )}
                    >
                      {hienThiNgayConLai(item.soNgayConLaiGanNhat)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <p className="max-w-sm leading-6 text-slate-600">{item.ghiChu ?? "Không có ghi chú"}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <span
                      className={cn(
                        "inline-flex rounded-2xl border px-3 py-2 text-sm font-extrabold tracking-[0.01em]",
                        hienThiTrangThaiKhachHang(item.soNgayConLaiGanNhat).className,
                      )}
                    >
                      {hienThiTrangThaiKhachHang(item.soNgayConLaiGanNhat).nhan}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => moModal(item.id, "chinh-sua")}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Chỉnh sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => moModal(item.id, "chi-tiet")}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Xem chi tiết
                      </button>
                      <button
                        type="button"
                        onClick={() => moModal(item.id, "gia-han")}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Gia hạn
                      </button>
                      <button
                        type="button"
                        onClick={() => xuLyXoaKhachHang(item.id)}
                        className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Trang 1 / 1</p>
          <div className="flex items-center gap-2">
            <button className="rounded-xl border border-slate-200 px-3 py-2 text-slate-400">Trang trước</button>
            <button className="rounded-xl border border-slate-200 px-3 py-2 text-slate-700">Trang sau</button>
          </div>
        </div>
      </div>

      {khachDangChon && loaiModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                  {loaiModal === "chi-tiet" ? "Chi tiết khách hàng" : loaiModal === "gia-han" ? "Gia hạn khách hàng" : "Chỉnh sửa khách hàng"}
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-950">{khachDangChon.tenKhachHang}</h3>
                <p className="mt-2 text-sm text-slate-500">
                  {khachDangChon.maKhachHang} • {khachDangChon.soDienThoai ?? "Chưa có số điện thoại"} • {khachDangChon.email ?? "Chưa có email"}
                </p>
              </div>
              <button type="button" onClick={dongModal} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-500">
                Đóng
              </button>
            </div>

            {thongBao.thongDiep ? (
              <div
                className={cn(
                  "mt-4 rounded-2xl px-4 py-3 text-sm",
                  thongBao.thanhCong ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
                )}
              >
                {thongBao.thongDiep}
              </div>
            ) : null}

            <div className="mt-6 grid gap-4 md:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Mã khách hàng</p>
                <p className="mt-2 font-semibold text-slate-950">{khachDangChon.maKhachHang}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Trạng thái</p>
                <div className="mt-2">
                  <span
                    className={cn(
                      "inline-flex rounded-2xl border px-3 py-2 text-sm font-extrabold tracking-[0.01em]",
                      hienThiTrangThaiKhachHang(soNgayConLaiGanNhatSauLoc).className,
                    )}
                  >
                    {hienThiTrangThaiKhachHang(soNgayConLaiGanNhatSauLoc).nhan}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tổng proxy đang dùng</p>
                <p className="mt-2 font-semibold text-slate-950">{tongProxyDangDung}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Số ngày còn lại gần nhất</p>
                <p className="mt-2 font-semibold text-slate-950">{hienThiNgayConLai(soNgayConLaiGanNhatSauLoc)}</p>
              </div>
            </div>

            {loaiModal === "chinh-sua" ? (
              <form action={xuLyCapNhatKhachHang} className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5">
                <input type="hidden" name="khachHangId" value={khachDangChon.id} />
                <h4 className="text-lg font-semibold text-slate-950">Cập nhật thông tin khách hàng</h4>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Tên khách hàng</span>
                    <input name="tenKhachHang" defaultValue={khachDangChon.tenKhachHang} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Số điện thoại</span>
                    <input name="soDienThoai" defaultValue={khachDangChon.soDienThoai} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Email</span>
                    <input name="email" defaultValue={khachDangChon.email} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Telegram</span>
                    <input name="telegram" defaultValue={khachDangChon.telegram} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Zalo</span>
                    <input name="zalo" defaultValue={khachDangChon.zalo} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-700">Trạng thái</span>
                    <select
                      name="trangThai"
                      defaultValue={mapTrangThaiForm(khachDangChon.trangThai)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none"
                    >
                      <option value="DANG_HOAT_DONG">Đang hoạt động</option>
                      <option value="SAP_HET_HAN">Sắp hết hạn</option>
                      <option value="HET_HAN">Hết hạn</option>
                      <option value="TAM_NGUNG">Tạm ngừng</option>
                    </select>
                  </label>
                </div>
                <label className="mt-4 block space-y-2">
                  <span className="text-sm font-medium text-slate-700">Ghi chú</span>
                  <textarea name="ghiChu" defaultValue={khachDangChon.ghiChu} rows={4} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none" />
                </label>
                <div className="mt-5 flex justify-end">
                  <button type="submit" disabled={dangXuLy} className="rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-70">
                    {dangXuLy ? "Đang lưu..." : "Lưu thay đổi"}
                  </button>
                </div>
              </form>
            ) : null}

            {loaiModal === "gia-han" ? (
              <form action={xuLyGiaHanKhachHang} className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5">
                <input type="hidden" name="khachHangId" value={khachDangChon.id} />
                <h4 className="text-lg font-semibold text-slate-950">Gia hạn khách hàng</h4>
                <p className="mt-2 text-sm text-slate-500">Nhập số ngày cần gia hạn thêm. Hệ thống sẽ cộng thêm vào phần số ngày còn lại của khách hàng này.</p>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-white px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Số ngày còn lại hiện tại</p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">{soNgayConLaiGanNhatSauLoc === null ? "Chưa có" : `${soNgayConLaiGanNhatSauLoc} ngày`}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Số ngày gia hạn thêm</p>
                    <p className="mt-2 text-lg font-semibold text-cyan-700">{soNgayGiaHanNhap} ngày</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tổng số ngày sau gia hạn</p>
                    <p className="mt-2 text-lg font-semibold text-emerald-700">
                      {soNgayConLaiGanNhatSauLoc === null ? `${soNgayGiaHanNhap} ngày` : `${soNgayConLaiGanNhatSauLoc + soNgayGiaHanNhap} ngày`}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end">
                  <label className="block flex-1 space-y-2">
                    <span className="text-sm font-medium text-slate-700">Số ngày gia hạn thêm</span>
                    <input
                      name="soNgayGiaHan"
                      type="number"
                      min={1}
                      value={soNgayGiaHanNhap}
                      onChange={(event) => setSoNgayGiaHanNhap(Math.max(1, Number(event.target.value) || 1))}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none"
                    />
                  </label>
                  <button type="submit" disabled={dangXuLy} className="rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-70">
                    {dangXuLy ? "Đang gia hạn..." : "Xác nhận gia hạn"}
                  </button>
                </div>
              </form>
            ) : null}

            {loaiModal === "chinh-sua" ? (
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={() => xuLyXoaKhachHang(khachDangChon.id)} className="rounded-2xl border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700 transition hover:bg-rose-50">
                  Xóa khách hàng
                </button>
              </div>
            ) : null}

            <div className="mt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-slate-950">
                    {loaiModal === "gia-han" ? "Danh sách proxy đang dùng" : "Các proxy khách hàng đang sử dụng"}
                  </h4>
                  {(loaiModal === "chi-tiet" || loaiModal === "chinh-sua") && chiTietPhanBoHienThi.length > 0 ? (
                    <p className="mt-1 text-sm text-slate-500">Giữ Shift + click để chọn nhanh nhiều proxy liền nhau.</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {loaiModal === "chi-tiet" ? (
                    <button type="button" onClick={copyTatCaProxy} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                      Copy tất cả proxy
                    </button>
                  ) : null}
                  {(loaiModal === "chi-tiet" || loaiModal === "chinh-sua") ? (
                    <>
                      <button
                        type="button"
                        onClick={copyProxyDaChon}
                        disabled={proxyDangChon.length === 0}
                        className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Copy proxy đã chọn
                      </button>
                      <button type="button" onClick={chonTatCaProxy} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                        {daChonTatCaProxy ? "Bỏ chọn tất cả proxy" : "Chọn tất cả proxy"}
                      </button>
                      <button
                        type="button"
                        onClick={xuLyXoaNhieuProxy}
                        disabled={proxyDangChon.length === 0 || dangXuLy}
                        className="rounded-2xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Xóa proxy đã chọn
                      </button>
                    </>
                  ) : null}
                </div>
              </div>

              {(loaiModal === "chi-tiet" || loaiModal === "chinh-sua") ? (
                <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Đã chọn {proxyDangChon.length} proxy.</div>
              ) : null}

              <div className="mt-4 overflow-hidden rounded-[24px] border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      {(loaiModal === "chi-tiet" || loaiModal === "chinh-sua") ? (
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Chọn</th>
                      ) : null}
                      {["Mã phân bổ", "Proxy", "Nền tảng", "Ngày bắt đầu", "Ngày hết hạn", "Số ngày còn lại", "Giá bán", "Trạng thái"].map((header) => (
                        <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {chiTietPhanBoHienThi.length === 0 ? (
                      <tr>
                        <td colSpan={loaiModal === "chi-tiet" || loaiModal === "chinh-sua" ? 9 : 8} className="px-4 py-8 text-center text-sm text-slate-500">
                          Khách hàng này chưa có proxy nào được phân bổ.
                        </td>
                      </tr>
                    ) : (
                      chiTietPhanBoHienThi.map((item, index) => (
                        <tr key={item.id}>
                          {(loaiModal === "chi-tiet" || loaiModal === "chinh-sua") ? (
                            <td className="px-4 py-4 text-sm text-slate-700">
                              <input
                                type="checkbox"
                                checked={proxyDangChon.includes(item.proxyId)}
                                onMouseDown={(event) => {
                                  shiftDangNhanRef.current = event.shiftKey;
                                }}
                                onChange={() => {
                                  chuyenChonProxy(item.proxyId, index, shiftDangNhanRef.current);
                                  shiftDangNhanRef.current = false;
                                }}
                                className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                                aria-label={`Chọn proxy ${item.proxyDangDung?.maProxy ?? item.proxyId}`}
                              />
                            </td>
                          ) : null}
                          <td className="px-4 py-4 text-sm text-slate-700">{item.maPhanBo}</td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <div className="max-w-sm">
                              <p className="font-medium text-slate-900">{item.proxyDangDung?.chuoiProxy ?? "Không tìm thấy proxy"}</p>
                              <p className="mt-1 text-xs text-slate-500">{item.proxyDangDung?.nhaCungCap ?? "Chưa có nhà cung cấp"}</p>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">{item.nenTangSuDung}</td>
                          <td className="px-4 py-4 text-sm text-slate-700">{dinhDangNgay(item.ngayBatDau)}</td>
                          <td className="px-4 py-4 text-sm text-slate-700">{dinhDangNgay(item.ngayHetHanKhach)}</td>
                          <td
                            className={cn(
                              "px-4 py-4 text-sm font-medium",
                              item.soNgayConLaiProxyGoc === null
                                ? "text-slate-400"
                                : item.soNgayConLaiProxyGoc < 0
                                  ? "text-rose-700"
                                  : item.soNgayConLaiProxyGoc <= 7
                                    ? "text-amber-700"
                                    : "text-slate-700",
                            )}
                          >
                            {item.proxyDangDung ? moTaNgayConLai(item.proxyDangDung.ngayHetHanGoc) : "Không xác định"}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">{dinhDangTien(item.giaBan)}</td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            <StatusBadge trangThai={item.trangThai} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
