import { CustomerTable } from "@/components/customer-table";
import { CustomerForm } from "@/components/forms/customer-form";
import { Filters } from "@/components/filters";
import { PageHeader } from "@/components/layout/page-header";
import { getDashboardData } from "@/lib/queries";

export default async function KhachHangPage() {
  const data = await getDashboardData();

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Khách hàng"
        tieuDe="Quản lý khách hàng"
        moTa="Lưu thông tin liên hệ, ghi chú chăm sóc và trạng thái tổng thể của từng khách hàng đang sử dụng proxy."
      />

      <div className="flex justify-end">
        <CustomerForm />
      </div>

      <Filters />

      <CustomerTable khachHang={data.khachHang} phanBo={data.phanBo} proxy={data.proxy} />
    </main>
  );
}
