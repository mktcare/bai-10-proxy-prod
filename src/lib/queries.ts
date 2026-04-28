import { Prisma, NenTang, TrangThaiProxy, TrangThaiKhachHang, TrangThaiPhanBo, HanhDongLichSu } from "@prisma/client";
import { duLieuDemo } from "@/lib/demo-data";
import { NGUONG_CANH_BAO_KHACH, NGUONG_CANH_BAO_PROXY } from "@/lib/constants";
import { coTheDungDatabase } from "@/lib/db-health";
import { layDashboardTuCucBo } from "@/lib/local-store";
import { prisma } from "@/lib/prisma";
import { tinhSoNgayConLai } from "@/lib/utils";
import type { DashboardData, KhachHangItem, LichSuItem, PhanBoItem, ProxyItem, TrangThaiHienThi } from "@/types/domain";

function mapNenTang(value?: NenTang | null): ProxyItem["nenTangMacDinh"] {
  switch (value) {
    case NenTang.FACEBOOK:
      return "Facebook";
    case NenTang.TIKTOK:
      return "TikTok";
    case NenTang.ZALO:
      return "Zalo";
    case NenTang.TELEGRAM:
      return "Telegram";
    case NenTang.WHATSAPP:
      return "WhatsApp";
    case NenTang.KHAC:
      return "Khác";
    default:
      return undefined;
  }
}

function mapTrangThai(
  value: TrangThaiProxy | TrangThaiKhachHang | TrangThaiPhanBo | null | undefined,
): TrangThaiHienThi {
  switch (value) {
    case TrangThaiProxy.DANG_HOAT_DONG:
    case TrangThaiKhachHang.DANG_HOAT_DONG:
    case TrangThaiPhanBo.DANG_SU_DUNG:
      return "Bình thường";
    case TrangThaiProxy.SAP_HET_HAN:
    case TrangThaiKhachHang.SAP_HET_HAN:
    case TrangThaiPhanBo.SAP_HET_HAN:
      return "Sắp hết hạn";
    case TrangThaiProxy.HET_HAN:
    case TrangThaiKhachHang.HET_HAN:
    case TrangThaiPhanBo.HET_HAN:
      return "Hết hạn";
    case TrangThaiProxy.TAM_NGUNG:
    case TrangThaiKhachHang.TAM_NGUNG:
    case TrangThaiPhanBo.TAM_NGUNG:
      return "Tạm ngừng";
    case TrangThaiPhanBo.DA_DUNG:
      return "Đã dừng";
    case TrangThaiPhanBo.DA_DOI_PROXY:
      return "Đã đổi proxy";
    default:
      return "Bình thường";
  }
}

function tuDongTrangThaiTheoNgay(soNgay: number, nguong: number): TrangThaiHienThi {
  if (soNgay < 0) return "Hết hạn";
  if (soNgay <= nguong) return "Sắp hết hạn";
  return "Bình thường";
}

function mapHanhDong(value: HanhDongLichSu) {
  switch (value) {
    case HanhDongLichSu.THEM_PROXY:
      return "Thêm proxy";
    case HanhDongLichSu.SUA_PROXY:
      return "Sửa proxy";
    case HanhDongLichSu.THEM_KHACH_HANG:
      return "Thêm khách hàng";
    case HanhDongLichSu.SUA_KHACH_HANG:
      return "Sửa khách hàng";
    case HanhDongLichSu.GAN_PROXY:
      return "Gán proxy";
    case HanhDongLichSu.GIA_HAN:
      return "Gia hạn";
    case HanhDongLichSu.DOI_PROXY:
      return "Đổi proxy";
    case HanhDongLichSu.NGUNG_SU_DUNG:
      return "Ngừng sử dụng";
    default:
      return "Xóa mềm";
  }
}

function tinhChiSo(data: Omit<DashboardData, "chiSo">): DashboardData["chiSo"] {
  const tongDoanhThu = data.phanBo.reduce((sum, item) => sum + item.giaBan, 0);
  const tongGiaNhap = data.proxy.reduce((sum, item) => sum + item.giaNhap, 0);

  return [
    {
      tieuDe: "Tổng số proxy",
      giaTri: String(data.proxy.length),
      moTa: "Toàn bộ proxy gốc đang được quản lý.",
      mauSac: "xanh",
    },
    {
      tieuDe: "Proxy đang hoạt động",
      giaTri: String(data.proxy.filter((item) => item.trangThai === "Bình thường").length),
      moTa: "Proxy còn hạn và sẵn sàng cấp cho khách hàng.",
      mauSac: "tim",
    },
    {
      tieuDe: "Proxy sắp hết hạn",
      giaTri: String(data.proxy.filter((item) => item.trangThai === "Sắp hết hạn").length),
      moTa: "Cần chủ động gia hạn trong 7 ngày tới.",
      mauSac: "cam",
    },
    {
      tieuDe: "Proxy đã hết hạn",
      giaTri: String(data.proxy.filter((item) => item.trangThai === "Hết hạn").length),
      moTa: "Cần xử lý đổi hoặc gia hạn ngay.",
      mauSac: "do",
    },
    {
      tieuDe: "Tổng số khách hàng",
      giaTri: String(data.khachHang.length),
      moTa: "Số khách hàng đang được theo dõi trong hệ thống.",
      mauSac: "xanh",
    },
    {
      tieuDe: "Tổng số phân bổ đang hoạt động",
      giaTri: String(data.phanBo.filter((item) => item.trangThai === "Bình thường").length),
      moTa: "Các bản ghi phân bổ còn hạn sử dụng.",
      mauSac: "tim",
    },
    {
      tieuDe: "Doanh thu dự kiến",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu) + " đ",
      moTa: "Tổng doanh thu từ các bản ghi phân bổ hiện tại.",
      mauSac: "xanh",
    },
    {
      tieuDe: "Lợi nhuận tạm tính",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu - tongGiaNhap) + " đ",
      moTa: "Chênh lệch giữa doanh thu bán ra và giá nhập.",
      mauSac: "tim",
    },
  ];
}

export async function getDashboardData(): Promise<DashboardData> {
  if (!(await coTheDungDatabase())) {
    return layDashboardTuCucBo();
  }

  try {
    const [proxyDb, khachHangDb, phanBoDb, lichSuDb] = await Promise.all([
      prisma.proxy.findMany({
        where: { daXoa: false },
        orderBy: { ngayCapNhat: "desc" },
      }),
      prisma.khachHang.findMany({
        where: { daXoa: false },
        orderBy: { ngayCapNhat: "desc" },
      }),
      prisma.phanBo.findMany({
        where: { daXoa: false },
        orderBy: { ngayCapNhat: "desc" },
      }),
      prisma.lichSuThaoTac.findMany({
        orderBy: { thoiGianThaoTac: "desc" },
        take: 50,
      }),
    ]);

    const proxy = proxyDb.map<ProxyItem>((item) => {
      const soNgay = tinhSoNgayConLai(item.ngayHetHanGoc);
      return {
        id: item.id,
        maProxy: item.maProxy,
        maProxyNhaCungCap: item.maProxyNhaCungCap ?? undefined,
        nguonDongBo: item.nguonDongBo ?? undefined,
        loaiProxyNguon: item.loaiProxyNguon ?? undefined,
        chuoiProxy: item.chuoiProxy,
        nhaCungCap: item.nhaCungCap,
        loaiGoi: item.loaiGoi,
        nenTangMacDinh: mapNenTang(item.nenTangMacDinh),
        ngayMua: item.ngayMua.toISOString(),
        ngayHetHanGoc: item.ngayHetHanGoc.toISOString(),
        thoiHanNgay: item.thoiHanNgay,
        giaNhap: Number(item.giaNhap),
        trangThai: item.trangThai === TrangThaiProxy.TAM_NGUNG ? "Tạm ngừng" : tuDongTrangThaiTheoNgay(soNgay, NGUONG_CANH_BAO_PROXY),
        ghiChu: item.ghiChu ?? undefined,
        lanDongBoCuoi: item.lanDongBoCuoi?.toISOString(),
      };
    });

    const khachHang = khachHangDb.map<KhachHangItem>((item) => ({
      id: item.id,
      maKhachHang: item.maKhachHang,
      tenKhachHang: item.tenKhachHang,
      soDienThoai: item.soDienThoai ?? undefined,
      email: item.email ?? undefined,
      telegram: item.telegram ?? undefined,
      zalo: item.zalo ?? undefined,
      ghiChu: item.ghiChu ?? undefined,
      soNgayCongThem: item.soNgayCongThem,
      trangThai: mapTrangThai(item.trangThai),
    }));

    const phanBo = phanBoDb.map<PhanBoItem>((item) => {
      const proxyGoc = proxy.find((proxyItem) => proxyItem.id === item.proxyId);
      const soNgay = tinhSoNgayConLai(item.ngayHetHanKhach);
      const trangThai = proxyGoc?.trangThai === "Hết hạn" ? "Hết hạn" : item.trangThai === TrangThaiPhanBo.TAM_NGUNG ? "Tạm ngừng" : tuDongTrangThaiTheoNgay(soNgay, NGUONG_CANH_BAO_KHACH);

      return {
        id: item.id,
        maPhanBo: item.maPhanBo,
        proxyId: item.proxyId,
        khachHangId: item.khachHangId,
        nenTangSuDung: mapNenTang(item.nenTangSuDung) ?? "Khác",
        ngayBatDau: item.ngayBatDau.toISOString(),
        ngayHetHanKhach: item.ngayHetHanKhach.toISOString(),
        giaBan: Number(item.giaBan),
        nhanTaiKhoan: item.nhanTaiKhoan ?? undefined,
        ghiChu: item.ghiChu ?? undefined,
        trangThai,
      };
    });

    const lichSu = lichSuDb.map<LichSuItem>((item) => ({
      id: item.id,
      hanhDong: mapHanhDong(item.hanhDong),
      moTa: item.moTa,
      nguoiThaoTac: item.nguoiThaoTac,
      proxyId: item.proxyId ?? undefined,
      khachHangId: item.khachHangId ?? undefined,
      phanBoId: item.phanBoId ?? undefined,
      thoiGianThaoTac: item.thoiGianThaoTac.toISOString(),
    }));

    const doanhThuTheoThang = await prisma.phanBo.groupBy({
      by: ["ngayBatDau"],
      _sum: { giaBan: true },
      where: { daXoa: false },
      orderBy: { ngayBatDau: "asc" },
    });

    const doanhThuMap = doanhThuTheoThang.map((item) => ({
      thang: new Intl.DateTimeFormat("vi-VN", { month: "short" }).format(item.ngayBatDau),
      doanhThu: Number(item._sum.giaBan ?? 0),
      loiNhuan: Math.round(Number(item._sum.giaBan ?? 0) * 0.35),
    }));

    const phanBoTheoNenTang = Object.entries(
      phanBo.reduce<Record<string, number>>((acc, item) => {
        acc[item.nenTangSuDung] = (acc[item.nenTangSuDung] ?? 0) + 1;
        return acc;
      }, {}),
    ).map(([nenTang, soLuong]) => ({ nenTang, soLuong }));

    const soLuongTheoNhaCungCap = Object.entries(
      proxy.reduce<Record<string, number>>((acc, item) => {
        acc[item.nhaCungCap] = (acc[item.nhaCungCap] ?? 0) + 1;
        return acc;
      }, {}),
    ).map(([nhaCungCap, soLuong]) => ({ nhaCungCap, soLuong }));

    const data = {
      proxy,
      khachHang,
      phanBo,
      lichSu,
      doanhThuTheoThang: doanhThuMap,
      phanBoTheoNenTang,
      soLuongTheoNhaCungCap,
    };

    return {
      ...data,
      chiSo: tinhChiSo(data),
    };
  } catch {
    return layDashboardTuCucBo();
  }
}

export type TaoProxyInput = {
  maProxy: string;
  chuoiProxy: string;
  nhaCungCap: string;
  loaiGoi: string;
  nenTangMacDinh?: NenTang | null;
  ngayMua: string;
  ngayHetHanGoc: string;
  thoiHanNgay: number;
  giaNhap: number;
  ghiChu?: string;
};

export async function taoProxy(input: TaoProxyInput) {
  return prisma.proxy.create({
    data: {
      ...input,
      ngayMua: new Date(input.ngayMua),
      ngayHetHanGoc: new Date(input.ngayHetHanGoc),
      giaNhap: new Prisma.Decimal(input.giaNhap),
    },
  });
}

export async function taoNhieuProxy(inputs: TaoProxyInput[]) {
  return prisma.$transaction(
    inputs.map((input) =>
      prisma.proxy.create({
        data: {
          ...input,
          ngayMua: new Date(input.ngayMua),
          ngayHetHanGoc: new Date(input.ngayHetHanGoc),
          giaNhap: new Prisma.Decimal(input.giaNhap),
        },
      }),
    ),
  );
}

export async function taoKhachHang(input: {
  maKhachHang: string;
  tenKhachHang: string;
  soDienThoai?: string;
  email?: string;
  telegram?: string;
  zalo?: string;
  ghiChu?: string;
}) {
  return prisma.khachHang.create({ data: input });
}

export async function capNhatKhachHang(input: {
  id: string;
  tenKhachHang: string;
  soDienThoai?: string;
  email?: string;
  telegram?: string;
  zalo?: string;
  ghiChu?: string;
  trangThai: TrangThaiKhachHang;
}) {
  return prisma.khachHang.update({
    where: { id: input.id },
    data: {
      tenKhachHang: input.tenKhachHang,
      soDienThoai: input.soDienThoai,
      email: input.email,
      telegram: input.telegram,
      zalo: input.zalo,
      ghiChu: input.ghiChu,
      trangThai: input.trangThai,
    },
  });
}

export async function giaHanKhachHang(input: {
  khachHangId: string;
  soNgayGiaHan: number;
}) {
  const khachHang = await prisma.khachHang.findUnique({
    where: { id: input.khachHangId },
  });

  if (!khachHang || khachHang.daXoa) {
    throw new Error("Khách hàng này không tồn tại hoặc đã bị xóa.");
  }

  await prisma.khachHang.update({
    where: { id: input.khachHangId },
    data: {
      soNgayCongThem: {
        increment: input.soNgayGiaHan,
      },
    },
  });

  return {
    soPhanBo: 1,
  };
}

export async function xoaKhachHang(input: {
  khachHangId: string;
}) {
  await prisma.$transaction([
    prisma.khachHang.update({
      where: { id: input.khachHangId },
      data: {
        daXoa: true,
        ngayXoa: new Date(),
      },
    }),
    prisma.phanBo.updateMany({
      where: {
        khachHangId: input.khachHangId,
        daXoa: false,
      },
      data: {
        daXoa: true,
        ngayXoa: new Date(),
      },
    }),
  ]);
}

export async function xoaNhieuProxy(input: {
  proxyIds: string[];
}) {
  const thoiDiemXoa = new Date();

  await prisma.$transaction([
    prisma.proxy.updateMany({
      where: {
        id: { in: input.proxyIds },
        daXoa: false,
      },
      data: {
        daXoa: true,
        ngayXoa: thoiDiemXoa,
      },
    }),
    prisma.phanBo.updateMany({
      where: {
        proxyId: { in: input.proxyIds },
        daXoa: false,
      },
      data: {
        daXoa: true,
        ngayXoa: thoiDiemXoa,
      },
    }),
  ]);
}

export async function capNhatProxy(input: {
  id: string;
  chuoiProxy: string;
  nhaCungCap: string;
  loaiGoi: string;
  nenTangMacDinh?: NenTang | null;
  ngayMua: string;
  ngayHetHanGoc: string;
  thoiHanNgay: number;
  giaNhap: number;
  ghiChu?: string;
}) {
  return prisma.proxy.update({
    where: { id: input.id },
    data: {
      chuoiProxy: input.chuoiProxy,
      nhaCungCap: input.nhaCungCap,
      loaiGoi: input.loaiGoi,
      nenTangMacDinh: input.nenTangMacDinh,
      ngayMua: new Date(input.ngayMua),
      ngayHetHanGoc: new Date(input.ngayHetHanGoc),
      thoiHanNgay: input.thoiHanNgay,
      giaNhap: new Prisma.Decimal(input.giaNhap),
      ghiChu: input.ghiChu,
    },
  });
}

export async function giaHanNhieuProxy(input: {
  proxyIds: string[];
  soNgayGiaHan: number;
}) {
  const danhSach = await prisma.proxy.findMany({
    where: {
      id: { in: input.proxyIds },
      daXoa: false,
    },
  });

  await prisma.$transaction(
    danhSach.map((item) => {
      const ngayHetHanMoi = new Date(item.ngayHetHanGoc);
      ngayHetHanMoi.setDate(ngayHetHanMoi.getDate() + input.soNgayGiaHan);

      return prisma.proxy.update({
        where: { id: item.id },
        data: {
          ngayHetHanGoc: ngayHetHanMoi,
          thoiHanNgay: item.thoiHanNgay + input.soNgayGiaHan,
          trangThai: TrangThaiProxy.DANG_HOAT_DONG,
        },
      });
    }),
  );

  return {
    daCapNhat: danhSach.length,
  };
}

export async function taoPhanBo(input: {
  maPhanBo: string;
  proxyId: string;
  khachHangId: string;
  nenTangSuDung: NenTang;
  ngayBatDau: string;
  ngayHetHanKhach: string;
  giaBan: number;
  nhanTaiKhoan?: string;
  ghiChu?: string;
}) {
  return prisma.phanBo.create({
    data: {
      ...input,
      ngayBatDau: new Date(input.ngayBatDau),
      ngayHetHanKhach: new Date(input.ngayHetHanKhach),
      giaBan: new Prisma.Decimal(input.giaBan),
    },
  });
}

export async function taoNhieuPhanBo(
  inputs: Array<{
    maPhanBo: string;
    proxyId: string;
    khachHangId: string;
    nenTangSuDung: NenTang;
    ngayBatDau: string;
    ngayHetHanKhach: string;
    giaBan: number;
    nhanTaiKhoan?: string;
    ghiChu?: string;
  }>,
) {
  return prisma.$transaction(
    inputs.map((input) =>
      prisma.phanBo.create({
        data: {
          ...input,
          ngayBatDau: new Date(input.ngayBatDau),
          ngayHetHanKhach: new Date(input.ngayHetHanKhach),
          giaBan: new Prisma.Decimal(input.giaBan),
        },
      }),
    ),
  );
}
