export const TEN_COOKIE_DANG_NHAP = "quan_tri_proxy_session";

function docCauHinhDangNhap() {
  const tenDangNhap = process.env.ADMIN_USERNAME ?? "";
  const matKhau = process.env.ADMIN_PASSWORD ?? "";
  const sessionSecret = process.env.SESSION_SECRET ?? "doi-secret-session-ngay";

  return {
    tenDangNhap,
    matKhau,
    sessionSecret,
  };
}

export function thongTinDangNhapHopLe(tenDangNhap: string, matKhau: string) {
  const cauHinh = docCauHinhDangNhap();
  return tenDangNhap === cauHinh.tenDangNhap && matKhau === cauHinh.matKhau;
}

export function taoGiaTriPhienDangNhap() {
  const cauHinh = docCauHinhDangNhap();
  return `${cauHinh.tenDangNhap}::${cauHinh.sessionSecret}`;
}

export function kiemTraGiaTriPhien(giaTri?: string | null) {
  if (!giaTri) return false;
  return giaTri === taoGiaTriPhienDangNhap();
}
