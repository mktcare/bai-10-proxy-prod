"use server";

import { revalidatePath } from "next/cache";
import { NenTang } from "@prisma/client";
import { z } from "zod";
import { coTheDungDatabase } from "@/lib/db-health";
import { capNhatProxyCucBo, giaHanNhieuProxyCucBo } from "@/lib/local-store";
import { capNhatProxy, giaHanNhieuProxy } from "@/lib/queries";

export type TrangThaiProxyAction = {
  thanhCong: boolean;
  thongDiep: string;
};

const capNhatProxySchema = z.object({
  proxyId: z.string().min(1, "Thiếu proxy cần cập nhật."),
  chuoiProxy: z.string().min(7, "Vui lòng nhập chuỗi proxy."),
  nhaCungCap: z.string().min(2, "Vui lòng nhập nhà cung cấp."),
  loaiGoi: z.string().min(2, "Vui lòng nhập loại gói."),
  nenTangMacDinh: z.enum(["FACEBOOK", "TIKTOK", "ZALO", "TELEGRAM", "WHATSAPP", "KHAC"]).optional(),
  ngayMua: z.string().min(1, "Vui lòng chọn ngày mua."),
  ngayHetHanGoc: z.string().min(1, "Vui lòng chọn ngày hết hạn gốc."),
  thoiHanNgay: z.coerce.number().int().min(1, "Thời hạn phải lớn hơn 0."),
  giaNhap: z.coerce.number().min(0, "Giá nhập không được âm."),
  ghiChu: z.string().optional(),
});

const giaHanProxySchema = z.object({
  proxyIds: z.array(z.string().min(1)).min(1, "Vui lòng chọn ít nhất một proxy."),
  soNgayGiaHan: z.coerce.number().int().min(1, "Số ngày gia hạn phải lớn hơn 0."),
});

function mapNenTangVeEnum(nenTang?: string) {
  return nenTang ? NenTang[nenTang as keyof typeof NenTang] : null;
}

function mapNenTangHienThi(nenTang?: string) {
  switch (nenTang) {
    case "FACEBOOK":
      return "Facebook" as const;
    case "TIKTOK":
      return "TikTok" as const;
    case "ZALO":
      return "Zalo" as const;
    case "TELEGRAM":
      return "Telegram" as const;
    case "WHATSAPP":
      return "WhatsApp" as const;
    case "KHAC":
      return "Khác" as const;
    default:
      return undefined;
  }
}

export async function capNhatProxyAction(_: TrangThaiProxyAction, formData: FormData): Promise<TrangThaiProxyAction> {
  const parsed = capNhatProxySchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    if (await coTheDungDatabase()) {
      await capNhatProxy({
        id: parsed.data.proxyId,
        chuoiProxy: parsed.data.chuoiProxy,
        nhaCungCap: parsed.data.nhaCungCap,
        loaiGoi: parsed.data.loaiGoi,
        nenTangMacDinh: mapNenTangVeEnum(parsed.data.nenTangMacDinh),
        ngayMua: parsed.data.ngayMua,
        ngayHetHanGoc: parsed.data.ngayHetHanGoc,
        thoiHanNgay: parsed.data.thoiHanNgay,
        giaNhap: parsed.data.giaNhap,
        ghiChu: parsed.data.ghiChu,
      });
    } else {
      await capNhatProxyCucBo({
        id: parsed.data.proxyId,
        chuoiProxy: parsed.data.chuoiProxy,
        nhaCungCap: parsed.data.nhaCungCap,
        loaiGoi: parsed.data.loaiGoi,
        nenTangMacDinh: mapNenTangHienThi(parsed.data.nenTangMacDinh),
        ngayMua: parsed.data.ngayMua,
        ngayHetHanGoc: parsed.data.ngayHetHanGoc,
        thoiHanNgay: parsed.data.thoiHanNgay,
        giaNhap: parsed.data.giaNhap,
        ghiChu: parsed.data.ghiChu,
      });
    }

    revalidatePath("/");
    revalidatePath("/proxy-goc");
    revalidatePath("/phan-bo-proxy");
    revalidatePath("/bao-cao");
    return {
      thanhCong: true,
      thongDiep: "Đã cập nhật proxy thành công.",
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể cập nhật proxy.",
    };
  }
}

export async function giaHanProxyAction(_: TrangThaiProxyAction, formData: FormData): Promise<TrangThaiProxyAction> {
  const parsed = giaHanProxySchema.safeParse({
    proxyIds: formData.getAll("proxyIds"),
    soNgayGiaHan: formData.get("soNgayGiaHan"),
  });

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    if (await coTheDungDatabase()) {
      await giaHanNhieuProxy({
        proxyIds: parsed.data.proxyIds,
        soNgayGiaHan: parsed.data.soNgayGiaHan,
      });
    } else {
      await giaHanNhieuProxyCucBo({
        proxyIds: parsed.data.proxyIds,
        soNgayGiaHan: parsed.data.soNgayGiaHan,
      });
    }

    revalidatePath("/");
    revalidatePath("/proxy-goc");
    revalidatePath("/phan-bo-proxy");
    revalidatePath("/bao-cao");
    return {
      thanhCong: true,
      thongDiep:
        parsed.data.proxyIds.length === 1
          ? `Đã gia hạn thêm ${parsed.data.soNgayGiaHan} ngày cho proxy đã chọn.`
          : `Đã gia hạn thêm ${parsed.data.soNgayGiaHan} ngày cho ${parsed.data.proxyIds.length} proxy đã chọn.`,
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể gia hạn proxy.",
    };
  }
}
