import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { format } from "date-fns";
import { duLieuDemo } from "@/lib/demo-data";
import { NGUONG_CANH_BAO_KHACH, NGUONG_CANH_BAO_PROXY } from "@/lib/constants";
import { tinhSoNgayConLai } from "@/lib/utils";
import type { DashboardData, KhachHangItem, LichSuItem, PhanBoItem, ProxyItem, TrangThaiHienThi } from "@/types/domain";

const thuMucDuLieu = path.join(process.cwd(), "data");
const tepDongBo = path.join(thuMucDuLieu, "dong-bo-topproxy.json");

type DuLieuDongBo = {
  proxy: ProxyItem[];
  proxyDaXoa: string[];
  khachHang: KhachHangItem[];
  khachHangDaXoa: string[];
  phanBo: PhanBoItem[];
  lichSu: LichSuItem[];
};

async function damBaoThuMuc() {
  await mkdir(thuMucDuLieu, { recursive: true });
}

function tinhTrangThaiTheoNgay(soNgay: number, nguong: number): TrangThaiHienThi {
  if (soNgay < 0) return "Hết hạn";
  if (soNgay <= nguong) return "Sắp hết hạn";
  return "Bình thường";
}

export async function docDongBoCucBo(): Promise<DuLieuDongBo> {
  try {
    const noiDung = await readFile(tepDongBo, "utf8");
    const raw = JSON.parse(noiDung) as Partial<DuLieuDongBo>;

    return {
      proxy: Array.isArray(raw.proxy) ? raw.proxy : [],
      proxyDaXoa: Array.isArray(raw.proxyDaXoa) ? raw.proxyDaXoa : [],
      khachHang: Array.isArray(raw.khachHang) ? raw.khachHang : [],
      khachHangDaXoa: Array.isArray(raw.khachHangDaXoa) ? raw.khachHangDaXoa : [],
      phanBo: Array.isArray(raw.phanBo) ? raw.phanBo : [],
      lichSu: Array.isArray(raw.lichSu) ? raw.lichSu : [],
    };
  } catch {
    return { proxy: [], proxyDaXoa: [], khachHang: [], khachHangDaXoa: [], phanBo: [], lichSu: [] };
  }
}

export async function ghiDongBoCucBo(data: DuLieuDongBo) {
  await damBaoThuMuc();
  await writeFile(tepDongBo, JSON.stringify(data, null, 2), "utf8");
}

export async function layDashboardTuCucBo(): Promise<DashboardData> {
  const cache = await docDongBoCucBo();
  const proxyMap = new Map<string, ProxyItem>();
  const khachHangMap = new Map<string, KhachHangItem>();
  const phanBoMap = new Map<string, PhanBoItem>();
  const proxyDaXoa = new Set(cache.proxyDaXoa);
  const khachHangDaXoa = new Set(cache.khachHangDaXoa);

  for (const item of duLieuDemo.proxy) {
    if (!proxyDaXoa.has(item.id)) {
      proxyMap.set(item.id, item);
    }
  }

  for (const item of cache.proxy) {
    if (!proxyDaXoa.has(item.id)) {
      proxyMap.set(item.id, item);
    }
  }

  for (const item of duLieuDemo.khachHang) {
    if (!khachHangDaXoa.has(item.id)) {
      khachHangMap.set(item.id, item);
    }
  }

  for (const item of cache.khachHang) {
    if (!khachHangDaXoa.has(item.id)) {
      khachHangMap.set(item.id, item);
    }
  }

  for (const item of duLieuDemo.phanBo) {
    if (!khachHangDaXoa.has(item.khachHangId) && !proxyDaXoa.has(item.proxyId)) {
      phanBoMap.set(item.id, item);
    }
  }

  for (const item of cache.phanBo) {
    if (!khachHangDaXoa.has(item.khachHangId) && !proxyDaXoa.has(item.proxyId)) {
      phanBoMap.set(item.id, item);
    }
  }

  const proxy = Array.from(proxyMap.values())
    .map((item) => ({
      ...item,
      trangThai: item.trangThai === "Tạm ngừng" ? "Tạm ngừng" : tinhTrangThaiTheoNgay(tinhSoNgayConLai(item.ngayHetHanGoc), NGUONG_CANH_BAO_PROXY),
    }))
    .sort((a, b) => (b.lanDongBoCuoi ?? "").localeCompare(a.lanDongBoCuoi ?? ""));

  const khachHang = Array.from(khachHangMap.values());

  const phanBo = Array.from(phanBoMap.values())
    .map((item) => {
      const proxyGoc = proxy.find((proxyItem) => proxyItem.id === item.proxyId);
      const soNgay = tinhSoNgayConLai(item.ngayHetHanKhach);
      return {
        ...item,
        trangThai: proxyGoc?.trangThai === "Hết hạn" ? "Hết hạn" : item.trangThai === "Tạm ngừng" ? "Tạm ngừng" : tinhTrangThaiTheoNgay(soNgay, NGUONG_CANH_BAO_KHACH),
      };
    });

  const lichSu = [...cache.lichSu, ...duLieuDemo.lichSu].slice(0, 50);
  const tongDoanhThu = phanBo.reduce((sum, item) => sum + item.giaBan, 0);
  const tongGiaNhap = proxy.reduce((sum, item) => sum + item.giaNhap, 0);
  const doanhThuTheoThang = Object.values(
    phanBo.reduce<Record<string, { thang: string; doanhThu: number; loiNhuan: number }>>((acc, item) => {
      const key = format(new Date(item.ngayBatDau), "yyyy-MM");
      if (!acc[key]) {
        acc[key] = { thang: format(new Date(item.ngayBatDau), "MM/yyyy"), doanhThu: 0, loiNhuan: 0 };
      }
      acc[key].doanhThu += item.giaBan;
      return acc;
    }, {}),
  )
    .map((item) => ({
      ...item,
      loiNhuan: Math.max(0, item.doanhThu - Math.round(tongGiaNhap / Math.max(proxy.length, 1))),
    }))
    .sort((a, b) => a.thang.localeCompare(b.thang));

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

  const chiSo = [
    {
      tieuDe: "Tổng số proxy",
      giaTri: String(proxy.length),
      moTa: "Toàn bộ proxy gốc đang được quản lý.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Proxy đang hoạt động",
      giaTri: String(proxy.filter((item) => item.trangThai === "Bình thường").length),
      moTa: "Proxy còn hạn và sẵn sàng cấp cho khách hàng.",
      mauSac: "tim" as const,
    },
    {
      tieuDe: "Proxy sắp hết hạn",
      giaTri: String(proxy.filter((item) => item.trangThai === "Sắp hết hạn").length),
      moTa: "Cần chủ động gia hạn trong 7 ngày tới.",
      mauSac: "cam" as const,
    },
    {
      tieuDe: "Proxy đã hết hạn",
      giaTri: String(proxy.filter((item) => item.trangThai === "Hết hạn").length),
      moTa: "Cần xử lý đổi hoặc gia hạn ngay.",
      mauSac: "do" as const,
    },
    {
      tieuDe: "Tổng số khách hàng",
      giaTri: String(khachHang.length),
      moTa: "Số khách hàng đang được theo dõi trong hệ thống.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Tổng số phân bổ đang hoạt động",
      giaTri: String(phanBo.filter((item) => item.trangThai === "Bình thường").length),
      moTa: "Các bản ghi phân bổ còn hạn sử dụng.",
      mauSac: "tim" as const,
    },
    {
      tieuDe: "Doanh thu dự kiến",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu) + " đ",
      moTa: "Tổng doanh thu từ các bản ghi phân bổ hiện tại.",
      mauSac: "xanh" as const,
    },
    {
      tieuDe: "Lợi nhuận tạm tính",
      giaTri: new Intl.NumberFormat("vi-VN").format(tongDoanhThu - tongGiaNhap) + " đ",
      moTa: "Chênh lệch giữa doanh thu bán ra và giá nhập.",
      mauSac: "tim" as const,
    },
  ];

  return {
    proxy,
    khachHang,
    phanBo,
    lichSu,
    chiSo,
    doanhThuTheoThang,
    phanBoTheoNenTang,
    soLuongTheoNhaCungCap,
  };
}

export async function taoNhieuPhanBoCucBo(
  inputs: Array<{
    maPhanBo: string;
    proxyId: string;
    khachHangId: string;
    nenTangSuDung: PhanBoItem["nenTangSuDung"];
    ngayBatDau: string;
    ngayHetHanKhach: string;
    giaBan: number;
    nhanTaiKhoan?: string;
    ghiChu?: string;
  }>,
) {
  const cache = await docDongBoCucBo();
  const phanBoMoi: PhanBoItem[] = inputs.map((input, index) => ({
    id: `pb-local-${Date.now()}-${index}`,
    maPhanBo: input.maPhanBo,
    proxyId: input.proxyId,
    khachHangId: input.khachHangId,
    nenTangSuDung: input.nenTangSuDung,
    ngayBatDau: input.ngayBatDau,
    ngayHetHanKhach: input.ngayHetHanKhach,
    giaBan: input.giaBan,
    nhanTaiKhoan: input.nhanTaiKhoan,
    ghiChu: input.ghiChu,
    trangThai: "Bình thường",
  }));

  const lichSuMoi: LichSuItem[] = phanBoMoi.map((item) => ({
    id: `ls-local-${item.id}`,
    hanhDong: "Gán proxy",
    moTa: `Tạo phân bổ ${item.maPhanBo} ở chế độ lưu cục bộ khi PostgreSQL chưa sẵn sàng.`,
    nguoiThaoTac: "Quản trị viên",
    proxyId: item.proxyId,
    khachHangId: item.khachHangId,
    phanBoId: item.id,
    thoiGianThaoTac: new Date().toISOString(),
  }));

  await ghiDongBoCucBo({
    ...cache,
    phanBo: [...phanBoMoi, ...cache.phanBo],
    lichSu: [...lichSuMoi, ...cache.lichSu].slice(0, 100),
  });
}

export async function taoNhieuProxyCucBo(
  inputs: Array<{
    maProxy: string;
    chuoiProxy: string;
    nhaCungCap: string;
    loaiGoi: string;
    nenTangMacDinh?: ProxyItem["nenTangMacDinh"];
    ngayMua: string;
    ngayHetHanGoc: string;
    thoiHanNgay: number;
    giaNhap: number;
    ghiChu?: string;
  }>,
) {
  const cache = await docDongBoCucBo();
  const chuoiProxyDangCo = new Set([...duLieuDemo.proxy, ...cache.proxy].map((item) => item.chuoiProxy));

  const proxyMoi: ProxyItem[] = inputs
    .filter((input) => !chuoiProxyDangCo.has(input.chuoiProxy))
    .map((input, index) => ({
      id: `proxy-local-${Date.now()}-${index}`,
      maProxy: input.maProxy,
      nguonDongBo: "Nhập tay",
      chuoiProxy: input.chuoiProxy,
      nhaCungCap: input.nhaCungCap,
      loaiGoi: input.loaiGoi,
      nenTangMacDinh: input.nenTangMacDinh,
      ngayMua: input.ngayMua,
      ngayHetHanGoc: input.ngayHetHanGoc,
      thoiHanNgay: input.thoiHanNgay,
      giaNhap: input.giaNhap,
      trangThai: "Bình thường",
      ghiChu: input.ghiChu,
      lanDongBoCuoi: new Date().toISOString(),
    }));

  const lichSuMoi: LichSuItem[] = proxyMoi.map((item) => ({
    id: `ls-local-${item.id}`,
    hanhDong: "Thêm proxy",
    moTa: `Thêm mới ${item.maProxy} ở chế độ lưu cục bộ khi PostgreSQL chưa sẵn sàng.`,
    nguoiThaoTac: "Quản trị viên",
    proxyId: item.id,
    thoiGianThaoTac: new Date().toISOString(),
  }));

  await ghiDongBoCucBo({
    ...cache,
    proxy: [...proxyMoi, ...cache.proxy],
    lichSu: [...lichSuMoi, ...cache.lichSu].slice(0, 100),
  });

  return {
    daThem: proxyMoi.length,
    boQua: inputs.length - proxyMoi.length,
  };
}

export async function capNhatKhachHangCucBo(input: {
  id: string;
  tenKhachHang: string;
  soDienThoai?: string;
  email?: string;
  telegram?: string;
  zalo?: string;
  ghiChu?: string;
  trangThai: TrangThaiHienThi;
}) {
  const cache = await docDongBoCucBo();
  const khachHangMap = new Map<string, KhachHangItem>();

  for (const item of duLieuDemo.khachHang) {
    khachHangMap.set(item.id, item);
  }

  for (const item of cache.khachHang) {
    khachHangMap.set(item.id, item);
  }

  const hienTai = khachHangMap.get(input.id);

  if (!hienTai) {
    throw new Error("Không tìm thấy khách hàng cần cập nhật.");
  }

  const daCapNhat: KhachHangItem = {
    ...hienTai,
    tenKhachHang: input.tenKhachHang,
    soDienThoai: input.soDienThoai || undefined,
    email: input.email || undefined,
    telegram: input.telegram || undefined,
    zalo: input.zalo || undefined,
    ghiChu: input.ghiChu || undefined,
    soNgayCongThem: hienTai.soNgayCongThem ?? 0,
    trangThai: input.trangThai,
  };

  khachHangMap.set(input.id, daCapNhat);

  const lichSuMoi: LichSuItem = {
    id: `ls-kh-local-${input.id}-${Date.now()}`,
    hanhDong: "Sửa khách hàng",
    moTa: `Cập nhật thông tin khách hàng ${daCapNhat.maKhachHang} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    khachHangId: input.id,
    thoiGianThaoTac: new Date().toISOString(),
  };

  await ghiDongBoCucBo({
    ...cache,
    khachHang: Array.from(khachHangMap.values()),
    lichSu: [lichSuMoi, ...cache.lichSu].slice(0, 100),
  });
}

export async function giaHanKhachHangCucBo(input: {
  khachHangId: string;
  soNgayGiaHan: number;
}) {
  const cache = await docDongBoCucBo();
  const khachHangMap = new Map<string, KhachHangItem>();

  for (const item of duLieuDemo.khachHang) {
    khachHangMap.set(item.id, item);
  }

  for (const item of cache.khachHang) {
    khachHangMap.set(item.id, item);
  }

  const khachHang = khachHangMap.get(input.khachHangId);

  if (!khachHang) {
    throw new Error("Khách hàng này không tồn tại hoặc đã bị xóa.");
  }

  khachHangMap.set(input.khachHangId, {
    ...khachHang,
    soNgayCongThem: (khachHang.soNgayCongThem ?? 0) + input.soNgayGiaHan,
  });

  const lichSuMoi: LichSuItem = {
    id: `ls-giahan-local-${input.khachHangId}-${Date.now()}`,
    hanhDong: "Gia hạn",
    moTa: `Gia hạn thêm ${input.soNgayGiaHan} ngày cho khách hàng ${khachHang.maKhachHang} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    khachHangId: input.khachHangId,
    thoiGianThaoTac: new Date().toISOString(),
  };

  await ghiDongBoCucBo({
    ...cache,
    khachHang: Array.from(khachHangMap.values()),
    lichSu: [lichSuMoi, ...cache.lichSu].slice(0, 100),
  });

  return {
    soPhanBo: 1,
  };
}

export async function xoaKhachHangCucBo(input: {
  khachHangId: string;
}) {
  const cache = await docDongBoCucBo();
  const daXoa = new Set(cache.khachHangDaXoa);
  daXoa.add(input.khachHangId);

  const khachHangHienTai = [...cache.khachHang, ...duLieuDemo.khachHang].find((item) => item.id === input.khachHangId);

  if (!khachHangHienTai) {
    throw new Error("Không tìm thấy khách hàng cần xóa.");
  }

  const lichSuMoi: LichSuItem = {
    id: `ls-xoa-kh-local-${input.khachHangId}-${Date.now()}`,
    hanhDong: "Xóa mềm",
    moTa: `Xóa mềm khách hàng ${khachHangHienTai.maKhachHang} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    khachHangId: input.khachHangId,
    thoiGianThaoTac: new Date().toISOString(),
  };

  await ghiDongBoCucBo({
    ...cache,
    khachHangDaXoa: Array.from(daXoa),
    lichSu: [lichSuMoi, ...cache.lichSu].slice(0, 100),
  });
}

export async function xoaNhieuProxyCucBo(input: {
  proxyIds: string[];
}) {
  const cache = await docDongBoCucBo();
  const daXoa = new Set(cache.proxyDaXoa);
  const tatCaProxy = [...cache.proxy, ...duLieuDemo.proxy];
  const proxyHopLe = input.proxyIds
    .map((proxyId) => tatCaProxy.find((item) => item.id === proxyId))
    .filter((item): item is ProxyItem => Boolean(item));

  if (proxyHopLe.length === 0) {
    throw new Error("KhÃ´ng tÃ¬m tháº¥y proxy cáº§n xÃ³a.");
  }

  for (const item of proxyHopLe) {
    daXoa.add(item.id);
  }

  const lichSuMoi: LichSuItem[] = proxyHopLe.map((item) => ({
    id: `ls-xoa-proxy-local-${item.id}-${Date.now()}`,
    hanhDong: "XÃ³a má»m",
    moTa: `XÃ³a má»m proxy ${item.maProxy} á»Ÿ cháº¿ Ä‘á»™ lÆ°u cá»¥c bá»™.`,
    nguoiThaoTac: "Quáº£n trá»‹ viÃªn",
    proxyId: item.id,
    thoiGianThaoTac: new Date().toISOString(),
  }));

  await ghiDongBoCucBo({
    ...cache,
    proxyDaXoa: Array.from(daXoa),
    lichSu: [...lichSuMoi, ...cache.lichSu].slice(0, 100),
  });

  return {
    daXoa: proxyHopLe.length,
  };
}

export async function capNhatProxyCucBo(input: {
  id: string;
  chuoiProxy: string;
  nhaCungCap: string;
  loaiGoi: string;
  nenTangMacDinh?: ProxyItem["nenTangMacDinh"];
  ngayMua: string;
  ngayHetHanGoc: string;
  thoiHanNgay: number;
  giaNhap: number;
  ghiChu?: string;
}) {
  const cache = await docDongBoCucBo();
  const proxyMap = new Map<string, ProxyItem>();

  for (const item of duLieuDemo.proxy) {
    proxyMap.set(item.id, item);
  }

  for (const item of cache.proxy) {
    proxyMap.set(item.id, item);
  }

  const hienTai = proxyMap.get(input.id);

  if (!hienTai) {
    throw new Error("Không tìm thấy proxy cần cập nhật.");
  }

  proxyMap.set(input.id, {
    ...hienTai,
    chuoiProxy: input.chuoiProxy,
    nhaCungCap: input.nhaCungCap,
    loaiGoi: input.loaiGoi,
    nenTangMacDinh: input.nenTangMacDinh,
    ngayMua: input.ngayMua,
    ngayHetHanGoc: input.ngayHetHanGoc,
    thoiHanNgay: input.thoiHanNgay,
    giaNhap: input.giaNhap,
    ghiChu: input.ghiChu,
  });

  const lichSuMoi: LichSuItem = {
    id: `ls-sua-proxy-local-${input.id}-${Date.now()}`,
    hanhDong: "Sửa proxy",
    moTa: `Cập nhật proxy ${hienTai.maProxy} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    proxyId: input.id,
    thoiGianThaoTac: new Date().toISOString(),
  };

  await ghiDongBoCucBo({
    ...cache,
    proxy: Array.from(proxyMap.values()),
    lichSu: [lichSuMoi, ...cache.lichSu].slice(0, 100),
  });
}

export async function giaHanNhieuProxyCucBo(input: {
  proxyIds: string[];
  soNgayGiaHan: number;
}) {
  const cache = await docDongBoCucBo();
  const proxyMap = new Map<string, ProxyItem>();

  for (const item of duLieuDemo.proxy) {
    proxyMap.set(item.id, item);
  }

  for (const item of cache.proxy) {
    proxyMap.set(item.id, item);
  }

  const proxiesCanCapNhat = input.proxyIds
    .map((proxyId) => proxyMap.get(proxyId))
    .filter((item): item is ProxyItem => Boolean(item));

  if (proxiesCanCapNhat.length === 0) {
    throw new Error("Không tìm thấy proxy cần gia hạn.");
  }

  for (const proxy of proxiesCanCapNhat) {
    const ngayHetHanMoi = new Date(proxy.ngayHetHanGoc);
    ngayHetHanMoi.setDate(ngayHetHanMoi.getDate() + input.soNgayGiaHan);

    proxyMap.set(proxy.id, {
      ...proxy,
      ngayHetHanGoc: ngayHetHanMoi.toISOString(),
      thoiHanNgay: proxy.thoiHanNgay + input.soNgayGiaHan,
      trangThai: "Bình thường",
    });
  }

  const lichSuMoi: LichSuItem[] = proxiesCanCapNhat.map((proxy) => ({
    id: `ls-gia-han-proxy-local-${proxy.id}-${Date.now()}`,
    hanhDong: "Gia hạn",
    moTa: `Gia hạn thêm ${input.soNgayGiaHan} ngày cho proxy ${proxy.maProxy} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    proxyId: proxy.id,
    thoiGianThaoTac: new Date().toISOString(),
  }));

  await ghiDongBoCucBo({
    ...cache,
    proxy: Array.from(proxyMap.values()),
    lichSu: [...lichSuMoi, ...cache.lichSu].slice(0, 100),
  });

  return {
    daCapNhat: proxiesCanCapNhat.length,
  };
}

export async function taoKhachHangCucBo(input: {
  maKhachHang: string;
  tenKhachHang: string;
  soDienThoai?: string;
  email?: string;
  telegram?: string;
  zalo?: string;
  ghiChu?: string;
}) {
  const cache = await docDongBoCucBo();
  const tatCaKhachHang = [...duLieuDemo.khachHang, ...cache.khachHang];

  const maDaTonTai = tatCaKhachHang.some((item) => item.maKhachHang.trim().toLowerCase() === input.maKhachHang.trim().toLowerCase());

  if (maDaTonTai) {
    throw new Error("Mã khách hàng đã tồn tại.");
  }

  const emailDaTonTai =
    input.email &&
    tatCaKhachHang.some((item) => (item.email ?? "").trim().toLowerCase() !== "" && (item.email ?? "").trim().toLowerCase() === input.email?.trim().toLowerCase());

  if (emailDaTonTai) {
    throw new Error("Email khách hàng đã tồn tại.");
  }

  const khachHangMoi: KhachHangItem = {
    id: `kh-local-${Date.now()}`,
    maKhachHang: input.maKhachHang.trim(),
    tenKhachHang: input.tenKhachHang.trim(),
    soDienThoai: input.soDienThoai || undefined,
    email: input.email || undefined,
    telegram: input.telegram || undefined,
    zalo: input.zalo || undefined,
    ghiChu: input.ghiChu || undefined,
    soNgayCongThem: 0,
    trangThai: "Bình thường",
  };

  const lichSuMoi: LichSuItem = {
    id: `ls-them-khach-hang-local-${Date.now()}`,
    hanhDong: "Thêm khách hàng",
    moTa: `Thêm mới khách hàng ${khachHangMoi.maKhachHang} ở chế độ lưu cục bộ.`,
    nguoiThaoTac: "Quản trị viên",
    khachHangId: khachHangMoi.id,
    thoiGianThaoTac: new Date().toISOString(),
  };

  await ghiDongBoCucBo({
    ...cache,
    khachHang: [khachHangMoi, ...cache.khachHang],
    lichSu: [lichSuMoi, ...cache.lichSu].slice(0, 100),
  });

  return khachHangMoi;
}
