import { CopyProxyButton } from "@/components/copy-proxy-button";
import { DataTable } from "@/components/data-table";
import { AllocationForm } from "@/components/forms/allocation-form";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { getDashboardData } from "@/lib/queries";
import { dinhDangNgay, dinhDangTien, moTaNgayConLai } from "@/lib/utils";

export default async function PhanBoProxyPage({
  searchParams,
}: {
  searchParams?: Promise<{
    khachHang?: string;
    mucSuDung?: string;
  }>;
}) {
  const data = await getDashboardData();
  const boLoc = (await searchParams) ?? {};

  const danhSach = data.phanBo.filter((item) => {
    const khach = data.khachHang.find((row) => row.id === item.khachHangId);
    const soKhachDaSuDung = new Set(data.phanBo.filter((row) => row.proxyId === item.proxyId).map((row) => row.khachHangId)).size;

    const hopKhachHang =
      !boLoc.khachHang ||
      (khach?.tenKhachHang ?? "").toLowerCase().includes(boLoc.khachHang.toLowerCase()) ||
      (khach?.maKhachHang ?? "").toLowerCase().includes(boLoc.khachHang.toLowerCase());

    const hopMucSuDung =
      !boLoc.mucSuDung ||
      (boLoc.mucSuDung === "1" && soKhachDaSuDung === 1) ||
      (boLoc.mucSuDung === "2-3" && soKhachDaSuDung >= 2 && soKhachDaSuDung <= 3) ||
      (boLoc.mucSuDung === "4+" && soKhachDaSuDung >= 4);

    return hopKhachHang && hopMucSuDung;
  });

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Phân bổ proxy"
        tieuDe="Phân bổ proxy cho khách hàng"
        moTa="Quản lý phần quan trọng nhất của hệ thống: mỗi proxy gốc có thể được phân bổ cho nhiều khách hàng với hạn sử dụng riêng."
      />

      <div className="flex justify-end">
        <AllocationForm proxy={data.proxy} khachHang={data.khachHang} phanBo={data.phanBo} />
      </div>

      <form className="grid gap-3 rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.06)] md:grid-cols-2 xl:grid-cols-4">
        <input
          name="khachHang"
          defaultValue={boLoc.khachHang ?? ""}
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none placeholder:text-slate-400"
          placeholder="Lọc theo khách hàng đã dùng"
        />
        <select
          name="mucSuDung"
          defaultValue={boLoc.mucSuDung ?? ""}
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none"
        >
          <option value="">Tất cả mức sử dụng proxy</option>
          <option value="1">Proxy dùng bởi 1 khách hàng</option>
          <option value="2-3">Proxy dùng bởi 2-3 khách hàng</option>
          <option value="4+">Proxy dùng bởi từ 4 khách hàng</option>
        </select>
        <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">
          Lọc dữ liệu
        </button>
        <a href="/phan-bo-proxy" className="rounded-2xl border border-slate-200 px-4 py-3 text-center text-sm font-medium text-slate-700">
          Xóa bộ lọc
        </a>
      </form>

      <DataTable
        tieuDe="Danh sách phân bổ proxy"
        moTa="Hiển thị song song hạn khách hàng, hạn proxy gốc và cảnh báo liên đới nếu proxy gốc đã hết hạn."
        headers={["STT", "Mã phân bổ", "Khách hàng", "Proxy gốc", "Nền tảng", "Hạn khách hàng", "Giá bán", "Trạng thái", "Thao tác"]}
        rows={danhSach.map((item, index) => {
          const proxy = data.proxy.find((proxyItem) => proxyItem.id === item.proxyId);
          const khach = data.khachHang.find((khachHang) => khachHang.id === item.khachHangId);
          const soKhachDaSuDung = new Set(data.phanBo.filter((row) => row.proxyId === item.proxyId).map((row) => row.khachHangId)).size;

          return [
            <span key={`${item.id}-stt`} className="font-medium text-slate-500">
              {index + 1}
            </span>,
            <div key={`${item.id}-ma`}>
              <p className="font-semibold text-slate-950">{item.maPhanBo}</p>
              <p className="mt-1 text-xs text-slate-500">{item.nhanTaiKhoan ?? "Chưa có nhãn tài khoản"}</p>
            </div>,
            <div key={`${item.id}-kh`}>
              <p className="font-medium text-slate-950">{khach?.tenKhachHang ?? "Khách hàng chưa xác định"}</p>
              <p className="mt-1 text-xs text-slate-500">{khach?.soDienThoai ?? "Chưa có số điện thoại"}</p>
            </div>,
            <div key={`${item.id}-proxy`} className="max-w-md">
              <p className="break-all">{proxy?.chuoiProxy ?? "Proxy không tồn tại"}</p>
              <p className="mt-1 text-xs text-slate-500">{proxy ? moTaNgayConLai(proxy.ngayHetHanGoc) : "Không có dữ liệu"}</p>
              <p className="mt-1 text-xs text-slate-500">Đã dùng bởi {soKhachDaSuDung} khách hàng</p>
            </div>,
            <span key={`${item.id}-nenTang`}>{item.nenTangSuDung}</span>,
            <div key={`${item.id}-han`}>
              <p>{dinhDangNgay(item.ngayHetHanKhach)}</p>
              <p className="mt-1 text-xs text-slate-500">{moTaNgayConLai(item.ngayHetHanKhach)}</p>
            </div>,
            <span key={`${item.id}-gia`}>{dinhDangTien(item.giaBan)}</span>,
            <StatusBadge key={`${item.id}-tt`} trangThai={item.trangThai} />,
            <div key={`${item.id}-actions`} className="flex flex-wrap gap-2">
              {proxy?.chuoiProxy ? <CopyProxyButton proxy={proxy.chuoiProxy} /> : null}
              <button className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Gia hạn</button>
              <button className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Đổi proxy</button>
              <button className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Ngừng sử dụng</button>
            </div>,
          ];
        })}
      />
    </main>
  );
}
