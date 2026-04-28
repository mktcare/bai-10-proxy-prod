import { taoKhachHangAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/action-form";
import { Field, TextArea } from "@/components/forms/form-fields";

export function CustomerForm() {
  return (
    <ActionForm
      tieuDe="Thêm khách hàng"
      moTa="Lưu thông tin liên hệ để theo dõi khách hàng, trạng thái chăm sóc và các phân bổ liên quan."
      nutMo="Thêm mới"
      action={taoKhachHangAction}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mã khách hàng" name="maKhachHang" placeholder="Ví dụ: KH-004" required />
        <Field label="Tên khách hàng" name="tenKhachHang" placeholder="Ví dụ: Công ty XYZ" required />
        <Field label="Số điện thoại" name="soDienThoai" placeholder="Ví dụ: 0901234567" />
        <Field label="Email" name="email" placeholder="Ví dụ: lienhe@example.com" />
        <Field label="Telegram" name="telegram" placeholder="Ví dụ: @ten_tai_khoan" />
        <Field label="Zalo" name="zalo" placeholder="Ví dụ: 0901234567" />
      </div>
      <TextArea label="Ghi chú" name="ghiChu" placeholder="Nhập lưu ý về nhu cầu, thói quen gia hạn hoặc hỗ trợ sau bán" />
    </ActionForm>
  );
}
