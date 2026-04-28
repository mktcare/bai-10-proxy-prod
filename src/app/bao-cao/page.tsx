import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { PlatformChart, RevenueChart } from "@/components/reports/chart-card";
import { SectionCard } from "@/components/section-card";
import { getDashboardData } from "@/lib/queries";
import { cn, dinhDangNgay, dinhDangTien, tinhSoNgayConLai } from "@/lib/utils";

function tinhSoNgayKhachHang(khachHangId: string, data: Awaited<ReturnType<typeof getDashboardData>>) {
  const khach = data.khachHang.find((item) => item.id === khachHangId);
  const danhSachPhanBo = data.phanBo.filter((item) => item.khachHangId === khachHangId);
  const soNgayCoBan = danhSachPhanBo.length > 0 ? Math.min(...danhSachPhanBo.map((item) => tinhSoNgayConLai(item.ngayHetHanKhach))) : null;

  if (soNgayCoBan === null) {
    return null;
  }

  return soNgayCoBan + (khach?.soNgayCongThem ?? 0);
}

function hienThiTrangThaiKhachHang(soNgay: number | null) {
  if (soNgay === null) {
    return {
      nhan: "Chưa có dữ liệu",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    };
  }

  if (soNgay < 1) {
    return {
      nhan: `Hết hạn ${Math.abs(soNgay)} ngày`,
      className: "border-rose-300 bg-rose-100 text-rose-800",
    };
  }

  if (soNgay >= 3 && soNgay <= 10) {
    return {
      nhan: "Sắp hết hạn",
      className: "border-amber-300 bg-amber-100 text-amber-800",
    };
  }

  return {
    nhan: "Bình thường",
    className: "border-emerald-300 bg-emerald-100 text-emerald-800",
  };
}

export default async function BaoCaoPage() {
  const data = await getDashboardData();

  const danhSachHetHan = data.proxy
    .filter((item) => tinhSoNgayConLai(item.ngayHetHanGoc) < 0)
    .sort((a, b) => tinhSoNgayConLai(a.ngayHetHanGoc) - tinhSoNgayConLai(b.ngayHetHanGoc));

  const danhSachCanGiaHan = data.khachHang
    .map((item) => ({
      ...item,
      soNgayConLai: tinhSoNgayKhachHang(item.id, data),
    }))
    .filter((item) => item.soNgayConLai !== null && item.soNgayConLai <= 10)
    .sort((a, b) => (a.soNgayConLai ?? Number.MAX_SAFE_INTEGER) - (b.soNgayConLai ?? Number.MAX_SAFE_INTEGER));

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Báo cáo"
        tieuDe="Báo cáo vận hành"
        moTa="Tổng hợp doanh thu, lợi nhuận, cơ cấu nhà cung cấp, nền tảng sử dụng và các danh sách cần xử lý ưu tiên."
      />

      <section className="grid gap-6 xl:grid-cols-2">
        <RevenueChart data={data.doanhThuTheoThang} />
        <PlatformChart data={data.phanBoTheoNenTang} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionCard tieuDe="Số lượng proxy theo nhà cung cấp" moTa="Phân bổ nguồn hàng hiện tại theo từng nhà cung cấp.">
          <div className="space-y-4">
            {data.soLuongTheoNhaCungCap.map((item) => (
              <div key={item.nhaCungCap} className="rounded-3xl bg-slate-50 px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-900">{item.nhaCungCap}</p>
                  <span className="rounded-full bg-cyan-100 px-3 py-1 text-sm font-semibold text-cyan-800">{item.soLuong} proxy</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard tieuDe="Danh sách khách hàng sắp cần gia hạn" moTa="Tính theo số ngày còn lại đang hiển thị tại trang khách hàng.">
          <div className="space-y-4">
            {danhSachCanGiaHan.map((item) => {
              const trangThai = hienThiTrangThaiKhachHang(item.soNgayConLai);
              return (
                <div key={item.id} className="rounded-3xl bg-slate-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{item.tenKhachHang}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.maKhachHang} • {item.soDienThoai ?? "Chưa có số điện thoại"}
                      </p>
                    </div>
                    <span className={cn("inline-flex rounded-2xl border px-3 py-2 text-sm font-extrabold", trangThai.className)}>{trangThai.nhan}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <p>Số ngày còn lại: {item.soNgayConLai} ngày</p>
                    <p>Ngày cộng thêm: {item.soNgayCongThem ?? 0} ngày</p>
                    <p>Email: {item.email ?? "Chưa có email"}</p>
                    <p>Telegram: {item.telegram ?? "Chưa có Telegram"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </section>

      <DataTable
        tieuDe="Danh sách proxy hết hạn"
        moTa="Dùng để rà soát thay mới hoặc làm việc lại với nhà cung cấp."
        headers={["Mã proxy", "Nhà cung cấp", "Ngày hết hạn gốc", "Số ngày quá hạn", "Giá nhập", "Ghi chú"]}
        rows={danhSachHetHan.map((item) => [
          <span key={`${item.id}-ma`} className="font-semibold text-slate-950">
            {item.maProxy}
          </span>,
          <span key={`${item.id}-ncc`}>{item.nhaCungCap}</span>,
          <span key={`${item.id}-date`}>{dinhDangNgay(item.ngayHetHanGoc)}</span>,
          <span key={`${item.id}-overdue`} className="font-medium text-rose-700">
            {Math.abs(tinhSoNgayConLai(item.ngayHetHanGoc))} ngày
          </span>,
          <span key={`${item.id}-gia`}>{dinhDangTien(item.giaNhap)}</span>,
          <span key={`${item.id}-note`}>{item.ghiChu ?? "Không có ghi chú"}</span>,
        ])}
      />
    </main>
  );
}
