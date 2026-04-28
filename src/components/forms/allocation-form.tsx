"use client";

import { useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ } from "lucide-react";
import type { KhachHangItem, PhanBoItem, ProxyItem } from "@/types/domain";
import { taoPhanBoAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/action-form";
import { Field, SelectField, TextArea } from "@/components/forms/form-fields";
import { cn, moTaNgayConLai, tinhSoNgayConLai } from "@/lib/utils";

type SapXepCot = "stt" | "proxy" | "hanConLai" | "nhaCungCap";
type HuongSapXep = "asc" | "desc";

export function AllocationForm({
  proxy,
  khachHang,
  phanBo,
}: {
  proxy: ProxyItem[];
  khachHang: KhachHangItem[];
  phanBo: PhanBoItem[];
}) {
  const [timKiemProxy, setTimKiemProxy] = useState("");
  const [sapXepCot, setSapXepCot] = useState<SapXepCot>("stt");
  const [huongSapXep, setHuongSapXep] = useState<HuongSapXep>("asc");
  const [proxyDaChon, setProxyDaChon] = useState<string[]>([]);
  const [chiSoChonCuoi, setChiSoChonCuoi] = useState<number | null>(null);

  const proxyDaLoc = useMemo(() => {
    const tuKhoa = timKiemProxy.trim().toLowerCase();

    const danhSach = !tuKhoa
      ? proxy
      : proxy.filter((item) =>
          [item.chuoiProxy, item.nhaCungCap, item.loaiGoi, item.loaiProxyNguon ?? ""].some((value) => value.toLowerCase().includes(tuKhoa)),
        );

    const danhSachCoStt = danhSach.map((item, index) => ({
      ...item,
      stt: index + 1,
      hanConLai: tinhSoNgayConLai(item.ngayHetHanGoc),
      soKhachHangDangSuDung: new Set(phanBo.filter((row) => row.proxyId === item.id).map((row) => row.khachHangId)).size,
    }));

    danhSachCoStt.sort((a, b) => {
      let ketQua = 0;

      switch (sapXepCot) {
        case "stt":
          ketQua = a.stt - b.stt;
          break;
        case "proxy":
          ketQua = a.chuoiProxy.localeCompare(b.chuoiProxy);
          break;
        case "hanConLai":
          ketQua = a.hanConLai - b.hanConLai;
          break;
        case "nhaCungCap":
          ketQua = a.nhaCungCap.localeCompare(b.nhaCungCap);
          break;
      }

      return huongSapXep === "asc" ? ketQua : -ketQua;
    });

    return danhSachCoStt;
  }, [proxy, phanBo, timKiemProxy, sapXepCot, huongSapXep]);

  function doiSapXep(cot: SapXepCot) {
    if (sapXepCot === cot) {
      setHuongSapXep((hienTai) => (hienTai === "asc" ? "desc" : "asc"));
      return;
    }

    setSapXepCot(cot);
    setHuongSapXep("asc");
  }

  function chuyenChon(id: string, chiSo: number, shiftKey: boolean) {
    if (shiftKey && chiSoChonCuoi !== null) {
      const batDau = Math.min(chiSoChonCuoi, chiSo);
      const ketThuc = Math.max(chiSoChonCuoi, chiSo);
      const idsTrongKhoang = proxyDaLoc.slice(batDau, ketThuc + 1).map((item) => item.id);
      setProxyDaChon((hienTai) => Array.from(new Set([...hienTai, ...idsTrongKhoang])));
      return;
    }

    setChiSoChonCuoi(chiSo);
    setProxyDaChon((hienTai) => (hienTai.includes(id) ? hienTai.filter((item) => item !== id) : [...hienTai, id]));
  }

  function chonTatCaDangLoc() {
    setProxyDaChon((hienTai) => Array.from(new Set([...hienTai, ...proxyDaLoc.map((item) => item.id)])));
  }

  function boChonTatCaDangLoc() {
    const idsDangLoc = new Set(proxyDaLoc.map((item) => item.id));
    setProxyDaChon((hienTai) => hienTai.filter((item) => !idsDangLoc.has(item)));
  }

  const daChonTatCaDangLoc = proxyDaLoc.length > 0 && proxyDaLoc.every((item) => proxyDaChon.includes(item.id));

  async function copyTatCaProxyDaChon() {
    const noiDung = proxyDaLoc
      .filter((item) => proxyDaChon.includes(item.id))
      .map((item) => item.chuoiProxy)
      .join("\n");

    if (!noiDung) {
      return;
    }

    try {
      await navigator.clipboard.writeText(noiDung);
    } catch {
      // Bo qua neu clipboard bi chan.
    }
  }

  function nhanSapXep(cot: SapXepCot, nhan: string) {
    const dangChon = sapXepCot === cot;
    const Icon = dangChon && huongSapXep === "desc" ? ArrowDownAZ : ArrowUpAZ;

    return (
      <button
        type="button"
        onClick={() => doiSapXep(cot)}
        className="inline-flex items-center gap-1 font-semibold text-slate-600 transition hover:text-slate-950"
      >
        {nhan}
        <Icon className={cn("h-3.5 w-3.5", dangChon ? "opacity-100" : "opacity-35")} />
      </button>
    );
  }

  return (
    <ActionForm
      tieuDe="Gán proxy cho khách hàng"
      moTa="Chọn nhiều proxy cùng lúc để tạo nhiều bản ghi phân bổ trong một lần thao tác."
      nutMo="Gán proxy"
      action={taoPhanBoAction}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mã nhóm phân bổ" name="maPhanBo" placeholder="Ví dụ: PB-005" required />
        <SelectField
          label="Khách hàng"
          name="khachHangId"
          options={khachHang.map((item) => ({ value: item.id, label: `${item.maKhachHang} - ${item.tenKhachHang}` }))}
        />
        <SelectField
          label="Nền tảng sử dụng"
          name="nenTangSuDung"
          options={[
            { value: "FACEBOOK", label: "Facebook" },
            { value: "TIKTOK", label: "TikTok" },
            { value: "ZALO", label: "Zalo" },
            { value: "TELEGRAM", label: "Telegram" },
            { value: "WHATSAPP", label: "WhatsApp" },
            { value: "KHAC", label: "Khác" },
          ]}
        />
        <Field label="Ngày bắt đầu" name="ngayBatDau" type="date" required />
        <Field label="Ngày hết hạn của khách hàng" name="ngayHetHanKhach" type="date" required />
        <Field label="Giá bán" name="giaBan" type="number" placeholder="720000" required />
        <Field label="Nhãn tài khoản" name="nhanTaiKhoan" placeholder="Ví dụ: TK quảng cáo nhóm A" />
      </div>

      <div className="space-y-3">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">Tìm nhanh proxy gốc</span>
          <input
            value={timKiemProxy}
            onChange={(event) => setTimKiemProxy(event.target.value)}
            placeholder="Tìm theo proxy, nhà cung cấp, loại gói..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700">Chọn nhiều proxy gốc</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={chonTatCaDangLoc} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
              Chọn tất cả đang lọc
            </button>
            <button type="button" onClick={boChonTatCaDangLoc} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
              Bỏ chọn đang lọc
            </button>
            <button type="button" onClick={copyTatCaProxyDaChon} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
              Copy tất cả proxy đã chọn
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-slate-50">
          <div className="grid grid-cols-[52px_72px_minmax(360px,1.6fr)_180px_170px_170px] items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-500">
            <div>
              <input
                type="checkbox"
                checked={daChonTatCaDangLoc}
                onChange={() => {
                  if (daChonTatCaDangLoc) {
                    boChonTatCaDangLoc();
                  } else {
                    chonTatCaDangLoc();
                  }
                }}
                className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                aria-label="Chọn tất cả proxy đang hiển thị"
              />
            </div>
            <div>{nhanSapXep("stt", "STT")}</div>
            <div>{nhanSapXep("proxy", "Proxy")}</div>
            <div>{nhanSapXep("hanConLai", "Hạn còn lại")}</div>
            <div>{nhanSapXep("nhaCungCap", "Nhà cung cấp")}</div>
            <div>Khách đang dùng</div>
          </div>

          <div className="max-h-[500px] overflow-y-auto">
            {proxyDaLoc.map((item, index) => {
              const dangChon = proxyDaChon.includes(item.id);

              return (
                <label
                  key={item.id}
                  className={cn(
                    "grid cursor-pointer grid-cols-[52px_72px_minmax(360px,1.6fr)_180px_170px_170px] items-center gap-3 border-b border-slate-200 px-4 py-4 text-sm transition last:border-b-0",
                    dangChon ? "bg-cyan-50" : "bg-slate-50 hover:bg-white",
                  )}
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={dangChon}
                      onChange={(event) => chuyenChon(item.id, index, "shiftKey" in event.nativeEvent ? Boolean((event.nativeEvent as MouseEvent).shiftKey) : false)}
                      className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                    />
                  </div>
                  <div className="font-medium text-slate-600">{item.stt}</div>
                  <div className="min-w-0">
                    <p className="break-all font-mono text-slate-900">{item.chuoiProxy}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.loaiGoi}</p>
                  </div>
                  <div className="text-slate-700">{moTaNgayConLai(item.ngayHetHanGoc)}</div>
                  <div className="text-slate-700">{item.nhaCungCap}</div>
                  <div className="text-slate-700">{item.soKhachHangDangSuDung === 0 ? "Chưa có khách dùng" : `${item.soKhachHangDangSuDung} khách hàng`}</div>
                </label>
              );
            })}
          </div>
        </div>

        {proxyDaLoc.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">Không có proxy phù hợp với bộ lọc hiện tại.</div> : null}

        {proxyDaChon.map((id) => (
          <input key={id} type="hidden" name="proxyIds" value={id} />
        ))}

        <p className="text-xs leading-5 text-slate-500">
          Đã chọn {proxyDaChon.length} proxy. Bạn có thể tick ô đầu bảng để chọn tất cả, dùng `Shift + click` để chọn nhanh nhiều dòng liên tiếp, hoặc bấm `Copy tất cả proxy đã chọn`.
        </p>
      </div>

      <TextArea label="Ghi chú" name="ghiChu" placeholder="Thông tin thêm về chiến dịch, cách dùng hoặc cam kết hỗ trợ" />
    </ActionForm>
  );
}
