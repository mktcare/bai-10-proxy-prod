-- CreateEnum
CREATE TYPE "TrangThaiProxy" AS ENUM ('DANG_HOAT_DONG', 'SAP_HET_HAN', 'HET_HAN', 'TAM_NGUNG');
CREATE TYPE "TrangThaiKhachHang" AS ENUM ('DANG_HOAT_DONG', 'SAP_HET_HAN', 'HET_HAN', 'TAM_NGUNG');
CREATE TYPE "TrangThaiPhanBo" AS ENUM ('DANG_SU_DUNG', 'SAP_HET_HAN', 'HET_HAN', 'TAM_NGUNG', 'DA_DOI_PROXY', 'DA_DUNG');
CREATE TYPE "NenTang" AS ENUM ('FACEBOOK', 'TIKTOK', 'ZALO', 'TELEGRAM', 'WHATSAPP', 'KHAC');
CREATE TYPE "HanhDongLichSu" AS ENUM ('THEM_PROXY', 'SUA_PROXY', 'THEM_KHACH_HANG', 'SUA_KHACH_HANG', 'GAN_PROXY', 'GIA_HAN', 'DOI_PROXY', 'NGUNG_SU_DUNG', 'XOA_MEM');

CREATE TABLE "Proxy" (
  "id" TEXT NOT NULL,
  "maProxy" TEXT NOT NULL,
  "maProxyNhaCungCap" TEXT,
  "nguonDongBo" TEXT,
  "loaiProxyNguon" TEXT,
  "chuoiProxy" TEXT NOT NULL,
  "nhaCungCap" TEXT NOT NULL,
  "loaiGoi" TEXT NOT NULL,
  "nenTangMacDinh" "NenTang",
  "ngayMua" TIMESTAMP(3) NOT NULL,
  "ngayHetHanGoc" TIMESTAMP(3) NOT NULL,
  "thoiHanNgay" INTEGER NOT NULL,
  "giaNhap" DECIMAL(12,2) NOT NULL,
  "trangThai" "TrangThaiProxy" NOT NULL DEFAULT 'DANG_HOAT_DONG',
  "ghiChu" TEXT,
  "lanDongBoCuoi" TIMESTAMP(3),
  "daXoa" BOOLEAN NOT NULL DEFAULT false,
  "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ngayCapNhat" TIMESTAMP(3) NOT NULL,
  "ngayXoa" TIMESTAMP(3),
  CONSTRAINT "Proxy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "KhachHang" (
  "id" TEXT NOT NULL,
  "maKhachHang" TEXT NOT NULL,
  "tenKhachHang" TEXT NOT NULL,
  "soDienThoai" TEXT,
  "email" TEXT,
  "telegram" TEXT,
  "zalo" TEXT,
  "ghiChu" TEXT,
  "trangThai" "TrangThaiKhachHang" NOT NULL DEFAULT 'DANG_HOAT_DONG',
  "daXoa" BOOLEAN NOT NULL DEFAULT false,
  "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ngayCapNhat" TIMESTAMP(3) NOT NULL,
  "ngayXoa" TIMESTAMP(3),
  CONSTRAINT "KhachHang_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PhanBo" (
  "id" TEXT NOT NULL,
  "maPhanBo" TEXT NOT NULL,
  "proxyId" TEXT NOT NULL,
  "khachHangId" TEXT NOT NULL,
  "nenTangSuDung" "NenTang" NOT NULL,
  "ngayBatDau" TIMESTAMP(3) NOT NULL,
  "ngayHetHanKhach" TIMESTAMP(3) NOT NULL,
  "giaBan" DECIMAL(12,2) NOT NULL,
  "nhanTaiKhoan" TEXT,
  "ghiChu" TEXT,
  "trangThai" "TrangThaiPhanBo" NOT NULL DEFAULT 'DANG_SU_DUNG',
  "daXoa" BOOLEAN NOT NULL DEFAULT false,
  "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ngayCapNhat" TIMESTAMP(3) NOT NULL,
  "ngayXoa" TIMESTAMP(3),
  CONSTRAINT "PhanBo_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LichSuThaoTac" (
  "id" TEXT NOT NULL,
  "hanhDong" "HanhDongLichSu" NOT NULL,
  "moTa" TEXT NOT NULL,
  "nguoiThaoTac" TEXT NOT NULL,
  "proxyId" TEXT,
  "khachHangId" TEXT,
  "phanBoId" TEXT,
  "duLieuCu" JSONB,
  "duLieuMoi" JSONB,
  "thoiGianThaoTac" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LichSuThaoTac_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Proxy_maProxy_key" ON "Proxy"("maProxy");
CREATE UNIQUE INDEX "Proxy_maProxyNhaCungCap_key" ON "Proxy"("maProxyNhaCungCap");
CREATE UNIQUE INDEX "KhachHang_maKhachHang_key" ON "KhachHang"("maKhachHang");
CREATE UNIQUE INDEX "PhanBo_maPhanBo_key" ON "PhanBo"("maPhanBo");

CREATE INDEX "Proxy_nhaCungCap_idx" ON "Proxy"("nhaCungCap");
CREATE INDEX "Proxy_trangThai_idx" ON "Proxy"("trangThai");
CREATE INDEX "Proxy_ngayHetHanGoc_idx" ON "Proxy"("ngayHetHanGoc");
CREATE INDEX "KhachHang_tenKhachHang_idx" ON "KhachHang"("tenKhachHang");
CREATE INDEX "KhachHang_trangThai_idx" ON "KhachHang"("trangThai");
CREATE INDEX "PhanBo_proxyId_idx" ON "PhanBo"("proxyId");
CREATE INDEX "PhanBo_khachHangId_idx" ON "PhanBo"("khachHangId");
CREATE INDEX "PhanBo_trangThai_idx" ON "PhanBo"("trangThai");
CREATE INDEX "PhanBo_ngayHetHanKhach_idx" ON "PhanBo"("ngayHetHanKhach");
CREATE INDEX "LichSuThaoTac_hanhDong_idx" ON "LichSuThaoTac"("hanhDong");
CREATE INDEX "LichSuThaoTac_thoiGianThaoTac_idx" ON "LichSuThaoTac"("thoiGianThaoTac");

ALTER TABLE "PhanBo" ADD CONSTRAINT "PhanBo_proxyId_fkey" FOREIGN KEY ("proxyId") REFERENCES "Proxy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PhanBo" ADD CONSTRAINT "PhanBo_khachHangId_fkey" FOREIGN KEY ("khachHangId") REFERENCES "KhachHang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LichSuThaoTac" ADD CONSTRAINT "LichSuThaoTac_proxyId_fkey" FOREIGN KEY ("proxyId") REFERENCES "Proxy"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LichSuThaoTac" ADD CONSTRAINT "LichSuThaoTac_khachHangId_fkey" FOREIGN KEY ("khachHangId") REFERENCES "KhachHang"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LichSuThaoTac" ADD CONSTRAINT "LichSuThaoTac_phanBoId_fkey" FOREIGN KEY ("phanBoId") REFERENCES "PhanBo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
