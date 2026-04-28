"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, CircleAlert, CircleCheckBig, Copy, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { xoaProxyAction, type TrangThaiHanhDong } from "@/app/actions";
import { capNhatProxyAction, giaHanProxyAction, type TrangThaiProxyAction } from "@/app/proxy-actions";
import { StatusBadge } from "@/components/status-badge";
import { cn, dinhDangNgay, dinhDangTien, moTaNgayConLai, tinhSoNgayConLai } from "@/lib/utils";
import type { ProxyItem } from "@/types/domain";

type ProxyTableItem = ProxyItem & {
  soKhachHangDaDung: number;
};

type CotSapXep =
  | "stt"
  | "maProxy"
  | "chuoiProxy"
  | "nhaCungCap"
  | "loaiGoi"
  | "soKhachHangDaDung"
  | "hanProxyGoc"
  | "giaNhap"
  | "trangThai";

type HuongSapXep = "asc" | "desc";

const trangThaiMacDinh: TrangThaiHanhDong = {
  thanhCong: false,
  thongDiep: "",
};

const trangThaiProxyMacDinh: TrangThaiProxyAction = {
  thanhCong: false,
  thongDiep: "",
};

function ThongBaoHanhDong({ state }: { state: { thanhCong: boolean; thongDiep: string } }) {
  if (!state.thongDiep) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl px-4 py-3 text-sm",
        state.thanhCong ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
      )}
    >
      {state.thanhCong ? <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{state.thongDiep}</span>
    </div>
  );
}

function KhungModal({
  tieuDe,
  moTa,
  onDong,
  children,
}: {
  tieuDe: string;
  moTa: string;
  onDong: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/38 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/50 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-700">Thao tác proxy gốc</p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{tieuDe}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{moTa}</p>
          </div>
          <button
            type="button"
            onClick={onDong}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
          >
            Hủy
          </button>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function SuaProxyButton({ item }: { item: ProxyTableItem }) {
  const [mo, setMo] = useState(false);
  const [state, formAction, pending] = useActionState(capNhatProxyAction, trangThaiProxyMacDinh);

  useEffect(() => {
    if (state.thanhCong) {
      setMo(false);
    }
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => setMo(true)}
        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
      >
        Chỉnh sửa
      </button>

      {mo ? (
        <KhungModal
          tieuDe={`Chỉnh sửa ${item.maProxy}`}
          moTa="Cập nhật thông tin proxy gốc để đồng bộ với tình hình sử dụng thực tế."
          onDong={() => setMo(false)}
        >
          <ThongBaoHanhDong state={state} />
          <form action={formAction} className="mt-5 space-y-5">
            <input type="hidden" name="proxyId" value={item.id} />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Nhà cung cấp</span>
                <input
                  name="nhaCungCap"
                  defaultValue={item.nhaCungCap}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Loại gói</span>
                <input
                  name="loaiGoi"
                  defaultValue={item.loaiGoi}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Chuỗi proxy</span>
                <input
                  name="chuoiProxy"
                  defaultValue={item.chuoiProxy}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Nền tảng mặc định</span>
                <select
                  name="nenTangMacDinh"
                  defaultValue={
                    item.nenTangMacDinh === "Facebook"
                      ? "FACEBOOK"
                      : item.nenTangMacDinh === "TikTok"
                        ? "TIKTOK"
                        : item.nenTangMacDinh === "Zalo"
                          ? "ZALO"
                          : item.nenTangMacDinh === "Telegram"
                            ? "TELEGRAM"
                            : item.nenTangMacDinh === "WhatsApp"
                              ? "WHATSAPP"
                              : item.nenTangMacDinh === "Khác"
                                ? "KHAC"
                                : ""
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                >
                  <option value="">Chưa chọn</option>
                  <option value="FACEBOOK">Facebook</option>
                  <option value="TIKTOK">TikTok</option>
                  <option value="ZALO">Zalo</option>
                  <option value="TELEGRAM">Telegram</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="KHAC">Khác</option>
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Ngày mua</span>
                <input
                  name="ngayMua"
                  type="date"
                  defaultValue={String(item.ngayMua).slice(0, 10)}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Ngày hết hạn gốc</span>
                <input
                  name="ngayHetHanGoc"
                  type="date"
                  defaultValue={String(item.ngayHetHanGoc).slice(0, 10)}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Thời hạn (ngày)</span>
                <input
                  name="thoiHanNgay"
                  type="number"
                  defaultValue={item.thoiHanNgay}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Giá nhập</span>
                <input
                  name="giaNhap"
                  type="number"
                  defaultValue={item.giaNhap}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
              <label className="block space-y-2 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Ghi chú</span>
                <textarea
                  name="ghiChu"
                  rows={3}
                  defaultValue={item.ghiChu ?? ""}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setMo(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {pending ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </KhungModal>
      ) : null}
    </>
  );
}

function GiaHanProxyButton({ proxyId, maProxy }: { proxyId: string; maProxy: string }) {
  const [mo, setMo] = useState(false);
  const [state, formAction, pending] = useActionState(giaHanProxyAction, trangThaiProxyMacDinh);

  useEffect(() => {
    if (state.thanhCong) {
      setMo(false);
    }
  }, [state]);

  return (
    <>
      <button
        type="button"
        onClick={() => setMo(true)}
        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
      >
        Gia hạn
      </button>

      {mo ? (
        <KhungModal
          tieuDe={`Gia hạn ${maProxy}`}
          moTa="Nhập số ngày cần gia hạn thêm. Hệ thống sẽ cộng trực tiếp vào hạn proxy gốc."
          onDong={() => setMo(false)}
        >
          <ThongBaoHanhDong state={state} />
          <form action={formAction} className="mt-5 space-y-5">
            <input type="hidden" name="proxyIds" value={proxyId} />
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">Số ngày gia hạn thêm</span>
              <input
                name="soNgayGiaHan"
                type="number"
                min={1}
                defaultValue={30}
                required
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
              />
            </label>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setMo(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {pending ? "Đang gia hạn..." : "Xác nhận gia hạn"}
              </button>
            </div>
          </form>
        </KhungModal>
      ) : null}
    </>
  );
}

function GiaHanNhieuProxyButton({ proxyIds, onThanhCong }: { proxyIds: string[]; onThanhCong: () => void }) {
  const [mo, setMo] = useState(false);
  const [state, formAction, pending] = useActionState(giaHanProxyAction, trangThaiProxyMacDinh);

  useEffect(() => {
    if (state.thanhCong) {
      onThanhCong();
      setMo(false);
    }
  }, [state, onThanhCong]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (proxyIds.length > 0) {
            setMo(true);
          }
        }}
        disabled={proxyIds.length === 0}
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw className="h-4 w-4" />
        Gia hạn hàng loạt
      </button>

      {mo ? (
        <KhungModal
          tieuDe="Gia hạn hàng loạt"
          moTa={`Gia hạn thêm cho ${proxyIds.length} proxy đã chọn trong một lần thao tác.`}
          onDong={() => setMo(false)}
        >
          <ThongBaoHanhDong state={state} />
          <form action={formAction} className="mt-5 space-y-5">
            {proxyIds.map((id) => (
              <input key={id} type="hidden" name="proxyIds" value={id} />
            ))}
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">Số ngày gia hạn thêm</span>
              <input
                name="soNgayGiaHan"
                type="number"
                min={1}
                defaultValue={30}
                required
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
              />
            </label>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setMo(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
              >
                {pending ? "Đang gia hạn..." : "Gia hạn các proxy đã chọn"}
              </button>
            </div>
          </form>
        </KhungModal>
      ) : null}
    </>
  );
}

function XoaMotProxyButton({ proxyId, maProxy }: { proxyId: string; maProxy: string }) {
  const [state, formAction, pending] = useActionState(xoaProxyAction, trangThaiMacDinh);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Bạn có chắc muốn xóa mềm proxy ${maProxy}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="proxyIds" value={proxyId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
        title={state.thongDiep || "Xóa proxy"}
      >
        {pending ? "Đang xóa..." : "Xóa"}
      </button>
    </form>
  );
}

export function ProxyTable({ items }: { items: ProxyTableItem[] }) {
  const [idsDaChon, setIdsDaChon] = useState<string[]>([]);
  const [chiSoChonCuoi, setChiSoChonCuoi] = useState<number | null>(null);
  const [cotSapXep, setCotSapXep] = useState<CotSapXep>("stt");
  const [huongSapXep, setHuongSapXep] = useState<HuongSapXep>("asc");
  const [stateXoaNhieu, formActionXoaNhieu, dangXoaNhieu] = useActionState(xoaProxyAction, trangThaiMacDinh);
  const [thongDiepXoa, setThongDiepXoa] = useState("");

  const itemsDaSapXep = useMemo(() => {
    const danhSach = items.map((item, index) => ({ ...item, stt: index + 1 }));

    danhSach.sort((a, b) => {
      let ketQua = 0;

      switch (cotSapXep) {
        case "stt":
          ketQua = a.stt - b.stt;
          break;
        case "maProxy":
          ketQua = a.maProxy.localeCompare(b.maProxy);
          break;
        case "chuoiProxy":
          ketQua = a.chuoiProxy.localeCompare(b.chuoiProxy);
          break;
        case "nhaCungCap":
          ketQua = a.nhaCungCap.localeCompare(b.nhaCungCap);
          break;
        case "loaiGoi":
          ketQua = a.loaiGoi.localeCompare(b.loaiGoi);
          break;
        case "soKhachHangDaDung":
          ketQua = a.soKhachHangDaDung - b.soKhachHangDaDung;
          break;
        case "hanProxyGoc":
          ketQua = tinhSoNgayConLai(a.ngayHetHanGoc) - tinhSoNgayConLai(b.ngayHetHanGoc);
          break;
        case "giaNhap":
          ketQua = a.giaNhap - b.giaNhap;
          break;
        case "trangThai":
          ketQua = a.trangThai.localeCompare(b.trangThai);
          break;
      }

      return huongSapXep === "asc" ? ketQua : -ketQua;
    });

    return danhSach;
  }, [items, cotSapXep, huongSapXep]);

  const chuoiProxyDangChon = useMemo(
    () => itemsDaSapXep.filter((item) => idsDaChon.includes(item.id)).map((item) => item.chuoiProxy),
    [itemsDaSapXep, idsDaChon],
  );

  const daChonTatCa = itemsDaSapXep.length > 0 && itemsDaSapXep.every((item) => idsDaChon.includes(item.id));

  useEffect(() => {
    if (stateXoaNhieu.thanhCong) {
      setThongDiepXoa(idsDaChon.length <= 1 ? "Đã xóa mềm proxy đã chọn." : "Đã xóa mềm các proxy đã chọn.");
      setIdsDaChon([]);
      setChiSoChonCuoi(null);
    }
  }, [stateXoaNhieu, idsDaChon.length]);

  function doiSapXep(cot: CotSapXep) {
    if (cotSapXep === cot) {
      setHuongSapXep((hienTai) => (hienTai === "asc" ? "desc" : "asc"));
      return;
    }

    setCotSapXep(cot);
    setHuongSapXep("asc");
  }

  function chuyenChon(id: string, chiSo: number, shiftKey: boolean) {
    if (shiftKey && chiSoChonCuoi !== null) {
      const batDau = Math.min(chiSoChonCuoi, chiSo);
      const ketThuc = Math.max(chiSoChonCuoi, chiSo);
      const idsTrongKhoang = itemsDaSapXep.slice(batDau, ketThuc + 1).map((item) => item.id);
      setIdsDaChon((hienTai) => Array.from(new Set([...hienTai, ...idsTrongKhoang])));
      return;
    }

    setChiSoChonCuoi(chiSo);
    setIdsDaChon((hienTai) => (hienTai.includes(id) ? hienTai.filter((item) => item !== id) : [...hienTai, id]));
  }

  function chuyenTatCa() {
    setIdsDaChon(daChonTatCa ? [] : itemsDaSapXep.map((item) => item.id));
  }

  async function copyTatCaProxyDaChon() {
    if (chuoiProxyDangChon.length === 0) {
      return;
    }

    try {
      await navigator.clipboard.writeText(chuoiProxyDangChon.join("\n"));
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard.
    }
  }

  function tieuDeCot(cot: CotSapXep, nhan: string) {
    const dangChon = cotSapXep === cot;
    const Icon = dangChon && huongSapXep === "desc" ? ArrowDownAZ : ArrowUpAZ;

    return (
      <button type="button" onClick={() => doiSapXep(cot)} className="inline-flex items-center gap-1 transition hover:text-slate-950">
        {nhan}
        <Icon className={cn("h-3.5 w-3.5", dangChon ? "opacity-100" : "opacity-30")} />
      </button>
    );
  }

  if (itemsDaSapXep.length === 0) {
    return (
      <div className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-slate-950">Chưa có dữ liệu</h3>
          <p className="mt-2 text-sm text-slate-500">Không tìm thấy kết quả phù hợp với bộ lọc hiện tại.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/85 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">Bảng proxy gốc</h3>
          <p className="mt-1 text-sm text-slate-500">Theo dõi hạn gốc, chi phí nhập và thao tác chọn nhiều proxy để copy, gia hạn hoặc xóa nhanh.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Hiển thị {itemsDaSapXep.length} bản ghi</div>
          <button
            type="button"
            onClick={copyTatCaProxyDaChon}
            disabled={chuoiProxyDangChon.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="h-4 w-4" />
            Copy proxy đã chọn
          </button>
          <GiaHanNhieuProxyButton
            proxyIds={idsDaChon}
            onThanhCong={() => {
              setIdsDaChon([]);
              setChiSoChonCuoi(null);
            }}
          />
          <form
            action={formActionXoaNhieu}
            onSubmit={(event) => {
              if (idsDaChon.length === 0) {
                event.preventDefault();
                return;
              }

              if (!window.confirm(`Bạn có chắc muốn xóa mềm ${idsDaChon.length} proxy đã chọn?`)) {
                event.preventDefault();
              }
            }}
          >
            {idsDaChon.map((id) => (
              <input key={id} type="hidden" name="proxyIds" value={id} />
            ))}
            <button
              type="submit"
              disabled={idsDaChon.length === 0 || dangXoaNhieu}
              className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {dangXoaNhieu ? "Đang xóa..." : "Xóa proxy đã chọn"}
            </button>
          </form>
        </div>
      </div>

      {stateXoaNhieu.thongDiep || thongDiepXoa ? (
        <div className="mx-6 mt-5">
          <ThongBaoHanhDong
            state={{
              thanhCong: stateXoaNhieu.thanhCong,
              thongDiep: stateXoaNhieu.thanhCong ? thongDiepXoa : "Không thể xóa proxy. Vui lòng thử lại.",
            }}
          />
        </div>
      ) : null}

      <div className="border-b border-slate-100 px-6 py-3 text-sm text-slate-600">
        Đã chọn {idsDaChon.length} proxy. Dùng `Shift + click` để chọn nhanh nhiều dòng liền nhau.
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <input
                  type="checkbox"
                  checked={daChonTatCa}
                  onChange={chuyenTatCa}
                  className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                  aria-label="Chọn tất cả proxy"
                />
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("stt", "STT")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("maProxy", "Mã proxy")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("chuoiProxy", "Chuỗi proxy")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("nhaCungCap", "Nhà cung cấp")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("loaiGoi", "Loại gói")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {tieuDeCot("soKhachHangDaDung", "Số khách hàng đã dùng")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("hanProxyGoc", "Hạn proxy gốc")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("giaNhap", "Giá nhập")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{tieuDeCot("trangThai", "Trạng thái")}</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white/60">
            {itemsDaSapXep.map((item, index) => {
              const dangChon = idsDaChon.includes(item.id);

              return (
                <tr key={item.id} className={cn("align-top", dangChon && "bg-cyan-50/60")}>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={dangChon}
                      onChange={(event) =>
                        chuyenChon(
                          item.id,
                          index,
                          "shiftKey" in event.nativeEvent ? Boolean((event.nativeEvent as MouseEvent).shiftKey) : false,
                        )
                      }
                      className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                      aria-label={`Chọn proxy ${item.maProxy}`}
                    />
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{index + 1}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p className="font-semibold text-slate-950">{item.maProxy}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.nenTangMacDinh ?? item.loaiProxyNguon ?? "Chưa gán nền tảng mặc định"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div className="max-w-sm">
                      <p className="break-all text-slate-700">{item.chuoiProxy}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.nguonDongBo ? `Nguồn: ${item.nguonDongBo}` : `Mua ngày ${dinhDangNgay(item.ngayMua)}`}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{item.nhaCungCap}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p>{item.loaiGoi}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.lanDongBoCuoi ? `Đồng bộ: ${dinhDangNgay(item.lanDongBoCuoi)}` : `Mua ngày ${dinhDangNgay(item.ngayMua)}`}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p className="font-medium text-slate-900">{item.soKhachHangDaDung}</p>
                      <p className="mt-1 text-xs text-slate-500">Khách hàng đã từng dùng proxy này</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div>
                      <p>{dinhDangNgay(item.ngayHetHanGoc)}</p>
                      <p className="mt-1 text-xs text-slate-500">{moTaNgayConLai(item.ngayHetHanGoc)}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{dinhDangTien(item.giaNhap)}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <StatusBadge trangThai={item.trangThai} />
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <div className="flex flex-wrap gap-2">
                      <SuaProxyButton item={item} />
                      <GiaHanProxyButton proxyId={item.id} maProxy={item.maProxy} />
                      <XoaMotProxyButton proxyId={item.id} maProxy={item.maProxy} />
                    </div>
                  </td>
                </tr>
              );
            })}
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
  );
}
