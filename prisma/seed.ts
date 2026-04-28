import { PrismaClient, NenTang, TrangThaiKhachHang, TrangThaiPhanBo, TrangThaiProxy, HanhDongLichSu } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.lichSuThaoTac.deleteMany();
  await prisma.phanBo.deleteMany();
  await prisma.khachHang.deleteMany();
  await prisma.proxy.deleteMany();

  const proxy1 = await prisma.proxy.create({
    data: {
      maProxy: "PX-001",
      chuoiProxy: "103.90.224.11:21001:hana_fb:matkhau001",
      nhaCungCap: "TopProxy",
      loaiGoi: "Proxy dân cư cố định",
      nenTangMacDinh: NenTang.FACEBOOK,
      ngayMua: new Date("2026-03-01"),
      ngayHetHanGoc: new Date("2026-05-01"),
      thoiHanNgay: 61,
      giaNhap: 450000,
      trangThai: TrangThaiProxy.DANG_HOAT_DONG,
      ghiChu: "Ưu tiên cho nhóm quảng cáo Facebook.",
    },
  });

  const proxy2 = await prisma.proxy.create({
    data: {
      maProxy: "PX-002",
      chuoiProxy: "45.117.83.22:22008:tiktok_team:matkhau002",
      nhaCungCap: "ProxyVN",
      loaiGoi: "Proxy IPv4 riêng",
      nenTangMacDinh: NenTang.TIKTOK,
      ngayMua: new Date("2026-02-15"),
      ngayHetHanGoc: new Date("2026-04-28"),
      thoiHanNgay: 72,
      giaNhap: 380000,
      trangThai: TrangThaiProxy.SAP_HET_HAN,
      ghiChu: "Sắp cần gia hạn với nhà cung cấp.",
    },
  });

  const proxy3 = await prisma.proxy.create({
    data: {
      maProxy: "PX-003",
      chuoiProxy: "14.177.12.90:24003:zalo_shop:matkhau003",
      nhaCungCap: "Kho Proxy",
      loaiGoi: "Proxy xoay theo phiên",
      nenTangMacDinh: NenTang.ZALO,
      ngayMua: new Date("2026-01-10"),
      ngayHetHanGoc: new Date("2026-04-18"),
      thoiHanNgay: 98,
      giaNhap: 320000,
      trangThai: TrangThaiProxy.HET_HAN,
      ghiChu: "Đã hết hạn, cần thay mới.",
    },
  });

  const khach1 = await prisma.khachHang.create({
    data: {
      maKhachHang: "KH-001",
      tenKhachHang: "Nguyễn Văn A",
      soDienThoai: "0901234567",
      email: "nguyenvana@example.com",
      telegram: "@nguyenvana",
      zalo: "0901234567",
      ghiChu: "Khách lẻ, ưu tiên hỗ trợ nhanh.",
      trangThai: TrangThaiKhachHang.DANG_HOAT_DONG,
    },
  });

  const khach2 = await prisma.khachHang.create({
    data: {
      maKhachHang: "KH-002",
      tenKhachHang: "Công ty ABC",
      soDienThoai: "02873001234",
      email: "it@abc.vn",
      telegram: "@abc_support",
      zalo: "Công ty ABC",
      ghiChu: "Khách doanh nghiệp, xuất hóa đơn cuối tháng.",
      trangThai: TrangThaiKhachHang.DANG_HOAT_DONG,
    },
  });

  const khach3 = await prisma.khachHang.create({
    data: {
      maKhachHang: "KH-003",
      tenKhachHang: "Shop Mỹ Phẩm Hana",
      soDienThoai: "0938123456",
      email: "hana.shop@example.com",
      telegram: "@hana_shop",
      zalo: "Shop Mỹ Phẩm Hana",
      ghiChu: "Đang chạy quảng cáo đa nền tảng.",
      trangThai: TrangThaiKhachHang.SAP_HET_HAN,
    },
  });

  const phanBo1 = await prisma.phanBo.create({
    data: {
      maPhanBo: "PB-001",
      proxyId: proxy1.id,
      khachHangId: khach1.id,
      nenTangSuDung: NenTang.FACEBOOK,
      ngayBatDau: new Date("2026-04-01"),
      ngayHetHanKhach: new Date("2026-04-30"),
      giaBan: 650000,
      nhanTaiKhoan: "TK quảng cáo cá nhân",
      ghiChu: "Dùng cho chiến dịch bán hàng tháng 4.",
      trangThai: TrangThaiPhanBo.DANG_SU_DUNG,
    },
  });

  const phanBo2 = await prisma.phanBo.create({
    data: {
      maPhanBo: "PB-002",
      proxyId: proxy2.id,
      khachHangId: khach2.id,
      nenTangSuDung: NenTang.TIKTOK,
      ngayBatDau: new Date("2026-04-05"),
      ngayHetHanKhach: new Date("2026-04-25"),
      giaBan: 720000,
      nhanTaiKhoan: "TikTok Ads đội media",
      ghiChu: "Khách cần gia hạn trước cuối tuần.",
      trangThai: TrangThaiPhanBo.SAP_HET_HAN,
    },
  });

  const phanBo3 = await prisma.phanBo.create({
    data: {
      maPhanBo: "PB-003",
      proxyId: proxy3.id,
      khachHangId: khach3.id,
      nenTangSuDung: NenTang.ZALO,
      ngayBatDau: new Date("2026-03-20"),
      ngayHetHanKhach: new Date("2026-04-21"),
      giaBan: 510000,
      nhanTaiKhoan: "Chăm sóc khách hàng Zalo OA",
      ghiChu: "Bản ghi này đang bị cảnh báo do proxy gốc hết hạn.",
      trangThai: TrangThaiPhanBo.HET_HAN,
    },
  });

  await prisma.lichSuThaoTac.createMany({
    data: [
      {
        hanhDong: HanhDongLichSu.THEM_PROXY,
        moTa: "Thêm mới proxy PX-001 từ nhà cung cấp TopProxy.",
        nguoiThaoTac: "Quản trị viên",
        proxyId: proxy1.id,
        duLieuMoi: { maProxy: "PX-001" },
      },
      {
        hanhDong: HanhDongLichSu.THEM_KHACH_HANG,
        moTa: "Thêm mới khách hàng Công ty ABC.",
        nguoiThaoTac: "Quản trị viên",
        khachHangId: khach2.id,
        duLieuMoi: { maKhachHang: "KH-002" },
      },
      {
        hanhDong: HanhDongLichSu.GAN_PROXY,
        moTa: "Gán proxy PX-002 cho Công ty ABC trên nền tảng TikTok.",
        nguoiThaoTac: "Nhân viên kinh doanh",
        proxyId: proxy2.id,
        khachHangId: khach2.id,
        phanBoId: phanBo2.id,
        duLieuMoi: { maPhanBo: "PB-002" },
      },
      {
        hanhDong: HanhDongLichSu.NGUNG_SU_DUNG,
        moTa: "Tạm ngừng phân bổ PB-003 do proxy gốc hết hạn.",
        nguoiThaoTac: "Quản trị viên",
        proxyId: proxy3.id,
        khachHangId: khach3.id,
        phanBoId: phanBo3.id,
        duLieuMoi: { tinhTrang: "Cảnh báo hết hạn" },
      },
      {
        hanhDong: HanhDongLichSu.GIA_HAN,
        moTa: "Gia hạn dự kiến cho khách hàng Nguyễn Văn A thêm 30 ngày.",
        nguoiThaoTac: "Nhân viên chăm sóc",
        proxyId: proxy1.id,
        khachHangId: khach1.id,
        phanBoId: phanBo1.id,
        duLieuMoi: { thoiHanMoi: "2026-05-30" },
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
