import { ProxyForm } from "@/components/forms/proxy-form";
import { TopProxySyncForm } from "@/components/forms/topproxy-sync-form";
import { PageHeader } from "@/components/layout/page-header";
import { ProxyFilters } from "@/components/proxy-filters";
import { ProxyTable } from "@/components/proxy-table";
import { getDashboardData } from "@/lib/queries";
import { tinhSoNgayConLai } from "@/lib/utils";

export default async function ProxyGocPage({
  searchParams,
}: {
  searchParams?: Promise<{
    timKiem?: string;
    trangThai?: string;
    hanProxy?: string;
  }>;
}) {
  const data = await getDashboardData();
  const boLoc = (await searchParams) ?? {};

  const danhSach = data.proxy.filter((item) => {
    const timKiem = boLoc.timKiem?.trim().toLowerCase();
    const soNgayConLai = tinhSoNgayConLai(item.ngayHetHanGoc);

    const hopTimKiem =
      !timKiem ||
      [item.maProxy, item.chuoiProxy, item.nhaCungCap, item.loaiGoi, item.loaiProxyNguon ?? ""].some((value) =>
        value.toLowerCase().includes(timKiem),
      );

    const hopTrangThai = !boLoc.trangThai || item.trangThai === boLoc.trangThai;
    const hopHanProxy =
      !boLoc.hanProxy ||
      (boLoc.hanProxy === "con-han" && soNgayConLai > 7) ||
      (boLoc.hanProxy === "sap-het-han" && soNgayConLai >= 0 && soNgayConLai <= 7) ||
      (boLoc.hanProxy === "het-han" && soNgayConLai < 0);

    return hopTimKiem && hopTrangThai && hopHanProxy;
  });

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Proxy gốc"
        tieuDe="Danh sách proxy gốc"
        moTa="Quản lý đầy đủ vòng đời proxy đầu vào: nhà cung cấp, gói mua, hạn gốc, giá nhập và tình trạng cảnh báo."
      />

      <div className="flex justify-end">
        <ProxyForm />
      </div>

      <TopProxySyncForm />

      <ProxyFilters timKiem={boLoc.timKiem} trangThai={boLoc.trangThai} hanProxy={boLoc.hanProxy} />

      <ProxyTable
        items={danhSach.map((item) => ({
          ...item,
          soKhachHangDaDung: new Set(data.phanBo.filter((row) => row.proxyId === item.id).map((row) => row.khachHangId)).size,
        }))}
      />
    </main>
  );
}
