"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NenTang, TrangThaiKhachHang } from "@prisma/client";
import { z } from "zod";
import { TEN_COOKIE_DANG_NHAP, taoGiaTriPhienDangNhap, thongTinDangNhapHopLe } from "@/lib/auth";
import { coTheDungDatabase } from "@/lib/db-health";
import {
  capNhatKhachHangCucBo,
  giaHanKhachHangCucBo,
  taoKhachHangCucBo,
  taoNhieuPhanBoCucBo,
  taoNhieuProxyCucBo,
  xoaKhachHangCucBo,
  xoaNhieuProxyCucBo,
} from "@/lib/local-store";
import { dongBoTopProxyIpv4Tinh } from "@/lib/provider-sync";
import {
  capNhatKhachHang,
  giaHanKhachHang,
  taoKhachHang,
  taoNhieuPhanBo,
  taoNhieuProxy,
  xoaKhachHang,
  xoaNhieuProxy,
} from "@/lib/queries";
import { guiCanhBaoTelegramHangNgay } from "@/lib/telegram-alerts";

const proxySchema = z.object({
  danhSachProxy: z.string().min(7, "Vui lòng nhập ít nhất một proxy."),
  tienToMaProxy: z.string().trim().min(2, "Tiền tố mã proxy phải có ít nhất 2 ký tự."),
  nhaCungCap: z.string().min(2, "Vui lòng nhập nhà cung cấp."),
  loaiGoi: z.string().min(2, "Vui lòng nhập loại gói."),
  nenTangMacDinh: z.enum(["FACEBOOK", "TIKTOK", "ZALO", "TELEGRAM", "WHATSAPP", "KHAC"]).optional(),
  ngayMua: z.string().min(1, "Vui lòng chọn ngày mua."),
  ngayHetHanGoc: z.string().min(1, "Vui lòng chọn ngày hết hạn gốc."),
  thoiHanNgay: z.coerce.number().min(1, "Thời hạn phải lớn hơn 0."),
  giaNhap: z.coerce.number().min(0, "Giá nhập không được âm."),
  ghiChu: z.string().optional(),
});

const khachHangSchema = z.object({
  maKhachHang: z.string().min(3, "Mã khách hàng phải có ít nhất 3 ký tự."),
  tenKhachHang: z.string().min(2, "Vui lòng nhập tên khách hàng."),
  soDienThoai: z.string().optional(),
  email: z.string().email("Email không hợp lệ.").optional().or(z.literal("")),
  telegram: z.string().optional(),
  zalo: z.string().optional(),
  ghiChu: z.string().optional(),
});

const phanBoSchema = z.object({
  maPhanBo: z.string().min(3, "Mã nhóm phân bổ phải có ít nhất 3 ký tự."),
  proxyIds: z.array(z.string().min(1)).min(1, "Vui lòng chọn ít nhất một proxy."),
  khachHangId: z.string().min(1, "Vui lòng chọn khách hàng."),
  nenTangSuDung: z.enum(["FACEBOOK", "TIKTOK", "ZALO", "TELEGRAM", "WHATSAPP", "KHAC"]),
  ngayBatDau: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
  ngayHetHanKhach: z.string().min(1, "Vui lòng chọn ngày hết hạn của khách hàng."),
  giaBan: z.coerce.number().min(0, "Giá bán không được âm."),
  nhanTaiKhoan: z.string().optional(),
  ghiChu: z.string().optional(),
});

const capNhatKhachHangSchema = z.object({
  khachHangId: z.string().min(1, "Thiếu khách hàng cần cập nhật."),
  tenKhachHang: z.string().min(2, "Vui lòng nhập tên khách hàng."),
  soDienThoai: z.string().optional(),
  email: z.string().email("Email không hợp lệ.").optional().or(z.literal("")),
  telegram: z.string().optional(),
  zalo: z.string().optional(),
  ghiChu: z.string().optional(),
  trangThai: z.enum(["DANG_HOAT_DONG", "SAP_HET_HAN", "HET_HAN", "TAM_NGUNG"]),
});

const giaHanKhachHangSchema = z.object({
  khachHangId: z.string().min(1, "Thiếu khách hàng cần gia hạn."),
  soNgayGiaHan: z.coerce.number().int().min(1, "Số ngày gia hạn phải lớn hơn 0."),
});

const xoaKhachHangSchema = z.object({
  khachHangId: z.string().min(1, "Thiếu khách hàng cần xóa."),
});

const xoaProxySchema = z.object({
  proxyIds: z.array(z.string().min(1)).min(1, "Vui lÃ²ng chá»n Ã­t nháº¥t má»™t proxy cáº§n xÃ³a."),
});

export type TrangThaiHanhDong = {
  thanhCong: boolean;
  thongDiep: string;
};

const dangNhapSchema = z.object({
  tenDangNhap: z.string().min(1, "Vui lòng nhập tên đăng nhập."),
  matKhau: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export async function dangNhapAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = dangNhapSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu đăng nhập chưa hợp lệ." };
  }

  if (!thongTinDangNhapHopLe(parsed.data.tenDangNhap, parsed.data.matKhau)) {
    return { thanhCong: false, thongDiep: "Tên đăng nhập hoặc mật khẩu không đúng." };
  }

  const cookieStore = await cookies();
  cookieStore.set(TEN_COOKIE_DANG_NHAP, taoGiaTriPhienDangNhap(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { thanhCong: true, thongDiep: "Đăng nhập thành công." };
}

export async function xoaProxyAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = xoaProxySchema.safeParse({
    proxyIds: formData.getAll("proxyIds"),
  });

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dá»¯ liá»‡u chÆ°a há»£p lá»‡." };
  }

  try {
    if (await coTheDungDatabase()) {
      await xoaNhieuProxy({
        proxyIds: parsed.data.proxyIds,
      });
    } else {
      await xoaNhieuProxyCucBo({
        proxyIds: parsed.data.proxyIds,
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
          ? "ÄÃ£ xÃ³a má»m proxy Ä‘Ã£ chá»n."
          : `ÄÃ£ xÃ³a má»m ${parsed.data.proxyIds.length} proxy Ä‘Ã£ chá»n.`,
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "KhÃ´ng thá»ƒ xÃ³a proxy.",
    };
  }
}

export async function dangXuatAction() {
  const cookieStore = await cookies();
  cookieStore.delete(TEN_COOKIE_DANG_NHAP);
}

function mapTrangThaiKhachHangHienThi(value: string) {
  switch (value) {
    case "DANG_HOAT_DONG":
      return "Bình thường" as const;
    case "SAP_HET_HAN":
      return "Sắp hết hạn" as const;
    case "HET_HAN":
      return "Hết hạn" as const;
    case "TAM_NGUNG":
      return "Tạm ngừng" as const;
    default:
      return "Bình thường" as const;
  }
}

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

function tachDanhSachProxy(danhSachProxy: string) {
  return Array.from(
    new Set(
      danhSachProxy
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export async function taoProxyAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = proxySchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  const danhSachProxy = tachDanhSachProxy(parsed.data.danhSachProxy);

  if (danhSachProxy.length === 0) {
    return { thanhCong: false, thongDiep: "Vui lòng nhập ít nhất một proxy hợp lệ." };
  }

  const tienToMaProxy = parsed.data.tienToMaProxy.toUpperCase().replace(/[^A-Z0-9]/g, "") || "PX";
  const mocSinhMa = Date.now();
  const danhSachInput = danhSachProxy.map((chuoiProxy, index) => ({
    maProxy: `${tienToMaProxy}-${String(mocSinhMa).slice(-8)}-${String(index + 1).padStart(2, "0")}`,
    chuoiProxy,
    nhaCungCap: parsed.data.nhaCungCap,
    loaiGoi: parsed.data.loaiGoi,
    nenTangMacDinh: mapNenTangVeEnum(parsed.data.nenTangMacDinh),
    ngayMua: parsed.data.ngayMua,
    ngayHetHanGoc: parsed.data.ngayHetHanGoc,
    thoiHanNgay: parsed.data.thoiHanNgay,
    giaNhap: parsed.data.giaNhap,
    ghiChu: parsed.data.ghiChu,
  }));

  try {
    if (await coTheDungDatabase()) {
      await taoNhieuProxy(danhSachInput);
      revalidatePath("/");
      revalidatePath("/proxy-goc");
      return {
        thanhCong: true,
        thongDiep: `Đã thêm ${danhSachInput.length} proxy gốc thành công.`,
      };
    }

    const ketQua = await taoNhieuProxyCucBo(
      danhSachInput.map((item) => ({
        ...item,
        nenTangMacDinh: mapNenTangHienThi(parsed.data.nenTangMacDinh),
      })),
    );

    revalidatePath("/");
    revalidatePath("/proxy-goc");
    return {
      thanhCong: true,
      thongDiep: `Đã thêm ${ketQua.daThem} proxy gốc. Bỏ qua ${ketQua.boQua} proxy bị trùng.`,
    };
  } catch {
    return { thanhCong: false, thongDiep: "Không thể thêm proxy. Vui lòng kiểm tra dữ liệu hoặc kết nối CSDL." };
  }
}

export async function taoKhachHangAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = khachHangSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    const duLieuKhachHang = {
      ...parsed.data,
      email: parsed.data.email || undefined,
    };

    if (await coTheDungDatabase()) {
      await taoKhachHang(duLieuKhachHang);
    } else {
      await taoKhachHangCucBo(duLieuKhachHang);
    }

    revalidatePath("/");
    revalidatePath("/khach-hang");
    revalidatePath("/bao-cao");
    revalidatePath("/lich-su-thao-tac");
    return { thanhCong: true, thongDiep: "Đã thêm khách hàng thành công." };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể thêm khách hàng. Vui lòng kiểm tra dữ liệu.",
    };
  }
}

export async function taoPhanBoAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = phanBoSchema.safeParse({
    ...Object.fromEntries(formData.entries()),
    proxyIds: formData.getAll("proxyIds"),
  });

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    const danhSachInput = parsed.data.proxyIds.map((proxyId, index) => ({
      maPhanBo: parsed.data.proxyIds.length === 1 ? parsed.data.maPhanBo : `${parsed.data.maPhanBo}-${String(index + 1).padStart(2, "0")}`,
      proxyId,
      khachHangId: parsed.data.khachHangId,
      nenTangSuDung: NenTang[parsed.data.nenTangSuDung],
      ngayBatDau: parsed.data.ngayBatDau,
      ngayHetHanKhach: parsed.data.ngayHetHanKhach,
      giaBan: parsed.data.giaBan,
      nhanTaiKhoan: parsed.data.nhanTaiKhoan,
      ghiChu: parsed.data.ghiChu,
    }));

    if (await coTheDungDatabase()) {
      await taoNhieuPhanBo(danhSachInput);
    } else {
      await taoNhieuPhanBoCucBo(
        danhSachInput.map((item) => ({
          ...item,
          nenTangSuDung: mapNenTangHienThi(parsed.data.nenTangSuDung) ?? "Khác",
        })),
      );
    }

    revalidatePath("/");
    revalidatePath("/khach-hang");
    revalidatePath("/phan-bo-proxy");
    revalidatePath("/proxy-goc");
    revalidatePath("/bao-cao");
    revalidatePath("/lich-su-thao-tac");
    return {
      thanhCong: true,
      thongDiep: `Đã gán ${parsed.data.proxyIds.length} proxy cho khách hàng thành công.`,
    };
  } catch {
    return { thanhCong: false, thongDiep: "Không thể gán proxy. Vui lòng kiểm tra dữ liệu và trạng thái proxy." };
  }
}

export async function dongBoTopProxyAction(_: TrangThaiHanhDong, _formData: FormData): Promise<TrangThaiHanhDong> {
  try {
    const ketQua = await dongBoTopProxyIpv4Tinh();
    revalidatePath("/");
    revalidatePath("/proxy-goc");
    revalidatePath("/khach-hang");
    revalidatePath("/phan-bo-proxy");
    revalidatePath("/bao-cao");
    revalidatePath("/lich-su-thao-tac");

    return {
      thanhCong: true,
      thongDiep: `Đồng bộ thành công ${ketQua.tongNhanDuoc} proxy từ TopProxy. Thêm mới ${ketQua.taoMoi}, cập nhật ${ketQua.capNhat}.`,
    };
  } catch (error) {
    const thongDiep = error instanceof Error ? error.message : "Không thể đồng bộ TopProxy.";
    return { thanhCong: false, thongDiep };
  }
}

export async function guiCanhBaoTelegramAction(_: TrangThaiHanhDong, _formData: FormData): Promise<TrangThaiHanhDong> {
  try {
    const ketQua = await guiCanhBaoTelegramHangNgay();

    return {
      thanhCong: true,
      thongDiep: ketQua.daGui
        ? `Đã gửi Telegram thành công. Proxy cần chú ý: ${ketQua.tongProxy}. Khách hàng cần gia hạn: ${ketQua.tongKhachHang}.`
        : "Hôm nay không có proxy hoặc khách hàng nào cần cảnh báo. Hệ thống không gửi Telegram.",
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể gửi cảnh báo Telegram.",
    };
  }
}

export async function capNhatKhachHangAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = capNhatKhachHangSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    if (await coTheDungDatabase()) {
      await capNhatKhachHang({
        id: parsed.data.khachHangId,
        tenKhachHang: parsed.data.tenKhachHang,
        soDienThoai: parsed.data.soDienThoai || undefined,
        email: parsed.data.email || undefined,
        telegram: parsed.data.telegram || undefined,
        zalo: parsed.data.zalo || undefined,
        ghiChu: parsed.data.ghiChu || undefined,
        trangThai: TrangThaiKhachHang[parsed.data.trangThai],
      });
    } else {
      await capNhatKhachHangCucBo({
        id: parsed.data.khachHangId,
        tenKhachHang: parsed.data.tenKhachHang,
        soDienThoai: parsed.data.soDienThoai || undefined,
        email: parsed.data.email || undefined,
        telegram: parsed.data.telegram || undefined,
        zalo: parsed.data.zalo || undefined,
        ghiChu: parsed.data.ghiChu || undefined,
        trangThai: mapTrangThaiKhachHangHienThi(parsed.data.trangThai),
      });
    }

    revalidatePath("/");
    revalidatePath("/khach-hang");
    return { thanhCong: true, thongDiep: "Đã cập nhật thông tin khách hàng." };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể cập nhật khách hàng.",
    };
  }
}

export async function giaHanKhachHangAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = giaHanKhachHangSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    const dungDatabase = await coTheDungDatabase();
    if (dungDatabase) {
      await giaHanKhachHang({
        khachHangId: parsed.data.khachHangId,
        soNgayGiaHan: parsed.data.soNgayGiaHan,
      });
    } else {
      await giaHanKhachHangCucBo({
        khachHangId: parsed.data.khachHangId,
        soNgayGiaHan: parsed.data.soNgayGiaHan,
      });
    }

    revalidatePath("/");
    revalidatePath("/khach-hang");
    revalidatePath("/phan-bo-proxy");
    return {
      thanhCong: true,
      thongDiep: `Đã cộng thêm ${parsed.data.soNgayGiaHan} ngày vào số ngày còn lại của khách hàng.`,
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể gia hạn khách hàng.",
    };
  }
}

export async function xoaKhachHangAction(_: TrangThaiHanhDong, formData: FormData): Promise<TrangThaiHanhDong> {
  const parsed = xoaKhachHangSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { thanhCong: false, thongDiep: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  }

  try {
    if (await coTheDungDatabase()) {
      await xoaKhachHang({
        khachHangId: parsed.data.khachHangId,
      });
    } else {
      await xoaKhachHangCucBo({
        khachHangId: parsed.data.khachHangId,
      });
    }

    revalidatePath("/");
    revalidatePath("/khach-hang");
    revalidatePath("/phan-bo-proxy");
    return {
      thanhCong: true,
      thongDiep: "Đã xóa mềm khách hàng.",
    };
  } catch (error) {
    return {
      thanhCong: false,
      thongDiep: error instanceof Error ? error.message : "Không thể xóa khách hàng.",
    };
  }
}
