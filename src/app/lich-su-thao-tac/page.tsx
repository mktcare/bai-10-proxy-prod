import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { getDashboardData } from "@/lib/queries";

function chuanHoaHanhDong(hanhDong: string) {
  switch (hanhDong) {
    case "ThÃªm proxy":
      return "Thêm proxy";
    case "Sá»­a proxy":
      return "Sửa proxy";
    case "ThÃªm khÃ¡ch hÃ ng":
      return "Thêm khách hàng";
    case "Sá»­a khÃ¡ch hÃ ng":
      return "Sửa khách hàng";
    case "GÃ¡n proxy":
      return "Gán proxy";
    case "Gia háº¡n":
      return "Gia hạn";
    case "Äá»•i proxy":
      return "Đổi proxy";
    case "Ngá»«ng sá»­ dá»¥ng":
      return "Ngừng sử dụng";
    case "XÃ³a má»m":
      return "Xóa mềm";
    default:
      return hanhDong;
  }
}

export default async function LichSuThaoTacPage() {
  const data = await getDashboardData();

  return (
    <main className="space-y-6 pb-10">
      <PageHeader
        phuDe="Trang Lịch sử thao tác"
        tieuDe="Lịch sử thao tác"
        moTa="Theo dõi toàn bộ hoạt động thêm, sửa, gán proxy, gia hạn, đổi proxy, ngừng sử dụng và xóa mềm trong hệ thống."
      />

      <DataTable
        tieuDe="Nhật ký thao tác"
        moTa="Dữ liệu phục vụ tra soát nội bộ, truy vết lỗi vận hành và kiểm soát thao tác của nhân sự."
        headers={["Hành động", "Mô tả", "Người thao tác", "Mốc thời gian"]}
        rows={data.lichSu.map((item) => [
          <span key={`${item.id}-action`} className="font-semibold text-slate-950">
            {chuanHoaHanhDong(item.hanhDong)}
          </span>,
          <p key={`${item.id}-desc`} className="max-w-2xl leading-6 text-slate-600">
            {item.moTa}
          </p>,
          <span key={`${item.id}-user`}>{item.nguoiThaoTac}</span>,
          <span key={`${item.id}-time`}>
            {new Intl.DateTimeFormat("vi-VN", {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(item.thoiGianThaoTac))}
          </span>,
        ])}
      />
    </main>
  );
}
