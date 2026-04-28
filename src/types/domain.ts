export type TrangThaiHienThi =
  | "Bình thường"
  | "Sắp hết hạn"
  | "Hết hạn"
  | "Tạm ngừng"
  | "Đã dừng"
  | "Đã đổi proxy";

export type NenTangHienThi =
  | "Facebook"
  | "TikTok"
  | "Zalo"
  | "Telegram"
  | "WhatsApp"
  | "Khác";

export interface ProxyItem {
  id: string;
  maProxy: string;
  maProxyNhaCungCap?: string;
  nguonDongBo?: string;
  loaiProxyNguon?: string;
  chuoiProxy: string;
  nhaCungCap: string;
  loaiGoi: string;
  nenTangMacDinh?: NenTangHienThi;
  ngayMua: string;
  ngayHetHanGoc: string;
  thoiHanNgay: number;
  giaNhap: number;
  trangThai: TrangThaiHienThi;
  ghiChu?: string;
  lanDongBoCuoi?: string;
}

export interface KhachHangItem {
  id: string;
  maKhachHang: string;
  tenKhachHang: string;
  soDienThoai?: string;
  email?: string;
  telegram?: string;
  zalo?: string;
  ghiChu?: string;
  soNgayCongThem?: number;
  trangThai: TrangThaiHienThi;
}

export interface PhanBoItem {
  id: string;
  maPhanBo: string;
  proxyId: string;
  khachHangId: string;
  nenTangSuDung: NenTangHienThi;
  ngayBatDau: string;
  ngayHetHanKhach: string;
  giaBan: number;
  nhanTaiKhoan?: string;
  ghiChu?: string;
  trangThai: TrangThaiHienThi;
}

export interface LichSuItem {
  id: string;
  hanhDong: string;
  moTa: string;
  nguoiThaoTac: string;
  proxyId?: string;
  khachHangId?: string;
  phanBoId?: string;
  thoiGianThaoTac: string;
}

export interface DashboardMetric {
  tieuDe: string;
  giaTri: string;
  moTa: string;
  xuHuong?: string;
  mauSac: "xanh" | "cam" | "do" | "tim";
}

export interface DashboardData {
  proxy: ProxyItem[];
  khachHang: KhachHangItem[];
  phanBo: PhanBoItem[];
  lichSu: LichSuItem[];
  chiSo: DashboardMetric[];
  doanhThuTheoThang: Array<{ thang: string; doanhThu: number; loiNhuan: number }>;
  phanBoTheoNenTang: Array<{ nenTang: string; soLuong: number }>;
  soLuongTheoNhaCungCap: Array<{ nhaCungCap: string; soLuong: number }>;
}
