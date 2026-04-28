"use client";

import { taoProxyAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/action-form";
import { Field, SelectField, TextArea } from "@/components/forms/form-fields";

export function ProxyForm() {
  return (
    <ActionForm
      tieuDe="Thêm nhiều proxy gốc"
      moTa="Dán nhiều proxy, mỗi dòng một proxy theo dạng ip:port:user:pass. Hệ thống sẽ tự sinh mã proxy và lưu hàng loạt trong một lần thao tác."
      nutMo="Thêm mới"
      action={taoProxyAction}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Tiền tố mã proxy" name="tienToMaProxy" placeholder="Ví dụ: PX" defaultValue="PX" required />
        <Field label="Nhà cung cấp" name="nhaCungCap" placeholder="Ví dụ: TopProxy" required />
        <Field label="Loại gói" name="loaiGoi" placeholder="Ví dụ: Proxy IPv4 tĩnh" required />
        <SelectField
          label="Nền tảng mặc định"
          name="nenTangMacDinh"
          options={[
            { value: "FACEBOOK", label: "Facebook" },
            { value: "TIKTOK", label: "TikTok" },
            { value: "ZALO", label: "Zalo" },
            { value: "TELEGRAM", label: "Telegram" },
            { value: "WHATSAPP", label: "WhatsApp" },
            { value: "KHAC", label: "Khác" },
          ]}
        />
        <Field label="Ngày mua" name="ngayMua" type="date" required />
        <Field label="Ngày hết hạn gốc" name="ngayHetHanGoc" type="date" required />
        <Field label="Thời hạn (ngày)" name="thoiHanNgay" type="number" placeholder="30" required />
        <Field label="Giá nhập" name="giaNhap" type="number" placeholder="450000" required />
      </div>

      <TextArea
        label="Danh sách proxy gốc"
        name="danhSachProxy"
        placeholder={`103.90.224.11:21001:hana_fb:matkhau001\n45.117.83.22:22008:tiktok_team:matkhau002\n14.177.12.90:24003:zalo_shop:matkhau003`}
      />

      <p className="text-xs leading-5 text-slate-500">Mỗi dòng là một proxy. Hệ thống tự bỏ qua các proxy trùng chuỗi.</p>

      <TextArea label="Ghi chú" name="ghiChu" placeholder="Thông tin nội bộ hoặc lưu ý với nhà cung cấp" />
    </ActionForm>
  );
}
