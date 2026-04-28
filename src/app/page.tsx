import { AllocationForm } from "@/components/forms/allocation-form";
import { CustomerForm } from "@/components/forms/customer-form";
import { ProxyForm } from "@/components/forms/proxy-form";
import { TelegramAlertForm } from "@/components/forms/telegram-alert-form";
import { PageHeader } from "@/components/layout/page-header";
import { PlatformChart, RevenueChart } from "@/components/reports/chart-card";
import { SectionCard } from "@/components/section-card";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import Link from "next/link";
import { getDashboardData } from "@/lib/queries";
import { cn, dinhDangNgay, dinhDangTien, moTaNgayConLai, tinhSoNgayConLai } from "@/lib/utils";

function tinhSoNgayKhachHang(khachHangId: string, data: Awaited<ReturnType<typeof getDashboardData>>) {
  const khach = data.khachHang.find((item) => item.id === khachHangId);
  const danhSachPhanBo = data.phanBo.filter((item) => item.khachHangId === khachHangId);
  const soNgayCoBan = danhSachPhanBo.length > 0 ? Math.min(...danhSachPhanBo.map((item) => tinhSoNgayConLai(item.ngayHetHanKhach))) : null;

  if (soNgayCoBan === null) {
    return null;
  }

  return soNgayCoBan + (khach?.soNgayCongThem ?? 0);
}

function trangThaiKhachHangTheoNgay(soNgay: number | null) {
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

  if (soNgay > 10) {
    return {
      nhan: "Bình thường",
      className: "border-emerald-300 bg-emerald-100 text-emerald-800",
    };
  }

  return {
    nhan: "Bình thường",
    className: "border-emerald-300 bg-emerald-100 text-emerald-800",
  };
}

export default async function TongQuanPage() {
  const data = await getDashboardData();
  const tongSoProxy = data.proxy.length;
  const soProxyDangHoatDong = data.proxy.filter((item) => tinhSoNgayConLai(item.ngayHetHanGoc) > 7).length;
  const soProxySapHetHan = data.proxy.filter((item) => {
    const soNgay = tinhSoNgayConLai(item.ngayHetHanGoc);
    return soNgay >= 0 && soNgay <= 7;
  }).length;
  const soProxyHetHan = data.proxy.filter((item) => tinhSoNgayConLai(item.ngayHetHanGoc) < 0).length;
  const tongDoanhThu = data.phanBo.reduce((tong, item) => tong + item.giaBan, 0);
  const tongGiaNhap = data.proxy.reduce((tong, item) => tong + item.giaNhap, 0);

  const proxySapHetHan = data.proxy
    .filter((item) => {
      const soNgay = tinhSoNgayConLai(item.ngayHetHanGoc);
      return soNgay <= 7;
    })
    .sort((a, b) => tinhSoNgayConLai(a.ngayHetHanGoc) - tinhSoNgayConLai(b.ngayHetHanGoc))
    .slice(0, 6);

  const khachHangTongHop = data.khachHang
    .map((item) => ({
      ...item,
      soNgayConLai: tinhSoNgayKhachHang(item.id, data),
    }))
    .sort((a, b) => (a.soNgayConLai ?? Number.MAX_SAFE_INTEGER) - (b.soNgayConLai ?? Number.MAX_SAFE_INTEGER));

  const khachCanGiaHan = khachHangTongHop.filter((item) => item.soNgayConLai !== null && item.soNgayConLai <= 10).slice(0, 6);

  const phanBoCanChuY = data.phanBo
    .map((item) => ({
      ...item,
      proxy: data.proxy.find((proxy) => proxy.id === item.proxyId),
      khachHang: data.khachHang.find((khach) => khach.id === item.khachHangId),
    }))
    .filter((item) => item.trangThai === "Sắp hết hạn" || item.trangThai === "Hết hạn" || item.proxy?.trangThai === "Hết hạn")
    .slice(0, 6);

  const chiSoTongHop = [
    {
      tieuDe: "Tổng số proxy",
      giaTri: String(tongSoProxy),
      moTa: "Bao gồm toàn bộ proxy nhập tay và proxy đã đồng bộ từ web.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Proxy đang hoạt động",
      giaTri: String(soProxyDangHoatDong),
      moTa: "Proxy gốc còn trên 7 ngày theo hạn gốc.",
      mauSac: "tim" as const,
    },
    {
      tieuDe: "Proxy sắp hết hạn",
      giaTri: String(soProxySapHetHan),
      moTa: "Proxy gốc còn từ 0 đến 7 ngày.",
      mauSac: "cam" as const,
    },
    {
      tieuDe: "Proxy đã hết hạn",
      giaTri: String(soProxyHetHan),
      moTa: "Proxy gốc đã hết hạn theo ngày hết hạn gốc.",
      mauSac: "do" as const,
    },
    {
      tieuDe: "Tổng số khách hàng",
      giaTri: String(data.khachHang.length),
      moTa: "Số khách hàng đang còn hiệu lực trong hệ thống.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Khách hàng sắp hết hạn",
      giaTri: String(khachCanGiaHan.length),
      moTa: "Tính theo số ngày còn lại hiển thị ở trang khách hàng.",
      mauSac: "cam" as const,
    },
    {
      tieuDe: "Doanh thu dự kiến",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu) + " đ",
      moTa: "Tổng doanh thu từ tất cả bản ghi phân bổ hiện có.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Lợi nhuận tạm tính",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu - tongGiaNhap) + " đ",
      moTa: "Chênh lệch giữa tổng doanh thu và tổng giá nhập proxy.",
      mauSac: "tim" as const,
    },
  ];

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Tổng quan"
        tieuDe="Tổng quan hệ thống"
        moTa="Theo dõi nhanh toàn bộ tình trạng proxy gốc, khách hàng, phân bổ, gia hạn và lịch sử thao tác trong cùng một màn hình."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {chiSoTongHop.map((item) => (
          <StatCard key={item.tieuDe} item={item} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <RevenueChart data={data.doanhThuTheoThang} />
        <SectionCard tieuDe="Tác vụ nhanh" moTa="Mở biểu mẫu để thêm mới dữ liệu ngay trong màn hình tổng quan.">
          <div className="flex flex-wrap gap-3">
            <ProxyForm />
            <CustomerForm />
            <AllocationForm proxy={data.proxy} khachHang={data.khachHang} phanBo={data.phanBo} />
          </div>
        </SectionCard>
      </section>

      <section>
        <TelegramAlertForm />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <PlatformChart data={data.phanBoTheoNenTang} />
        <SectionCard tieuDe="Tình hình toàn hệ thống" moTa="Tóm tắt nhanh những điểm cần hành động trong ngày.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">Proxy đang hoạt động</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-700">
                {data.proxy.filter((item) => item.trangThai === "Bình thường").length}
              </p>
              <p className="mt-2 text-sm text-slate-500">Số proxy gốc đang còn hạn và sẵn sàng phân bổ.</p>
            </div>
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">Phân bổ cần chú ý</p>
              <p className="mt-3 text-3xl font-semibold text-amber-700">{phanBoCanChuY.length}</p>
              <p className="mt-2 text-sm text-slate-500">Bao gồm phân bổ sắp hết hạn, hết hạn hoặc dính proxy gốc đã hết hạn.</p>
            </div>
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">Khách hàng đã cộng thêm ngày</p>
              <p className="mt-3 text-3xl font-semibold text-cyan-700">
                {data.khachHang.filter((item) => (item.soNgayCongThem ?? 0) > 0).length}
              </p>
              <p className="mt-2 text-sm text-slate-500">Khách hàng đã được gia hạn phần số ngày còn lại ở cấp khách hàng.</p>
            </div>
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">Nhà cung cấp đang có dữ liệu</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{data.soLuongTheoNhaCungCap.length}</p>
              <p className="mt-2 text-sm text-slate-500">Số nhà cung cấp đang có proxy được quản lý trong hệ thống.</p>
            </div>
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <SectionCard tieuDe="Proxy sắp hết hạn" moTa="Danh sách proxy cần ưu tiên làm việc với nhà cung cấp.">
          <div className="space-y-4">
            {proxySapHetHan.map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{item.maProxy}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.nhaCungCap} • {item.loaiGoi}
                    </p>
                  </div>
                  <StatusBadge trangThai={item.trangThai} />
                </div>
                <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <p>Ngày hết hạn gốc: {dinhDangNgay(item.ngayHetHanGoc)}</p>
                  <p>{moTaNgayConLai(item.ngayHetHanGoc)}</p>
                  <p>Giá nhập: {dinhDangTien(item.giaNhap)}</p>
                  <p>Nguồn: {item.nguonDongBo ?? "Nhập tay"}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <section>
        <SectionCard tieuDe="Danh sách khách hàng sắp hết hạn" moTa="Hiển thị riêng để theo dõi các khách hàng cần xử lý gia hạn trước.">
          <div className="space-y-4">
            {khachCanGiaHan.map((item) => {
              const trangThai = trangThaiKhachHangTheoNgay(item.soNgayConLai);
              return (
                <Link
                  key={item.id}
                  href="/khach-hang"
                  className="block rounded-3xl border border-slate-100 bg-slate-50 p-4 transition hover:border-cyan-200 hover:bg-cyan-50/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.tenKhachHang}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.maKhachHang} • {item.soDienThoai ?? "Chưa có số điện thoại"}
                      </p>
                    </div>
                    <span className={cn("inline-flex rounded-2xl border px-3 py-2 text-sm font-extrabold", trangThai.className)}>{trangThai.nhan}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <p>Số ngày còn lại: {item.soNgayConLai === null ? "Chưa có" : `${item.soNgayConLai} ngày`}</p>
                    <p>Ngày cộng thêm: {item.soNgayCongThem ?? 0} ngày</p>
                    <p>Email: {item.email ?? "Chưa có email"}</p>
                    <p>Telegram: {item.telegram ?? "Chưa có Telegram"}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </SectionCard>
      </section>

      <section>
        <SectionCard tieuDe="Phân bổ cần chú ý" moTa="Các phân bổ có rủi ro từ hạn khách hàng hoặc từ proxy gốc.">
          <div className="space-y-4">
            {phanBoCanChuY.map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{item.maPhanBo}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.khachHang?.tenKhachHang ?? "Khách hàng chưa xác định"} • {item.nenTangSuDung}
                    </p>
                  </div>
                  <StatusBadge trangThai={item.trangThai} />
                </div>
                <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <p>Proxy: {item.proxy?.maProxy ?? "Không xác định"}</p>
                  <p>Ngày hết hạn khách: {dinhDangNgay(item.ngayHetHanKhach)}</p>
                  <p>{moTaNgayConLai(item.ngayHetHanKhach)}</p>
                  <p>Giá bán: {dinhDangTien(item.giaBan)}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>
    </main>
  );
}
