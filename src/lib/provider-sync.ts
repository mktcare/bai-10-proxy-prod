import { Prisma, TrangThaiProxy, HanhDongLichSu } from "@prisma/client";
import { coTheDungDatabase } from "@/lib/db-health";
import { docDongBoCucBo, ghiDongBoCucBo } from "@/lib/local-store";
import { prisma } from "@/lib/prisma";
import { layTatCaProxyTopProxy } from "@/lib/topproxy";
import type { ProxyItem, LichSuItem } from "@/types/domain";

function sinhMaProxyTopProxy(loaiProxy: string, idproxy: number) {
  return `TP-${loaiProxy.toUpperCase()}-${idproxy}`;
}

function tinhNgayMuaVaThoiHan(expiredUnix: number) {
  const ngayHetHanGoc = new Date(expiredUnix * 1000);
  const ngayMua = new Date();
  const thoiHanNgay = Math.max(1, Math.ceil((ngayHetHanGoc.getTime() - ngayMua.getTime()) / (1000 * 60 * 60 * 24)));

  return {
    ngayHetHanGoc,
    ngayMua,
    thoiHanNgay,
  };
}

export async function dongBoTopProxyIpv4Tinh() {
  const danhSach = await layTatCaProxyTopProxy();
  const dungDatabase = await coTheDungDatabase();
  let taoMoi = 0;
  let capNhat = 0;

  if (!dungDatabase) {
    const cache = await docDongBoCucBo();
    const proxyMap = new Map<string, ProxyItem>(cache.proxy.map((item) => [item.id, item]));
    const proxyDaXoa = new Set(cache.proxyDaXoa);
    const lichSuMoi: LichSuItem[] = [];

    for (const item of danhSach) {
      const id = `topproxy-${item.loaiproxy.toLowerCase()}-${item.idproxy}`;
      const maProxy = sinhMaProxyTopProxy(item.loaiproxy, item.idproxy);
      const { ngayHetHanGoc, ngayMua, thoiHanNgay } = tinhNgayMuaVaThoiHan(item.time);
      const hienTai = proxyMap.get(id);

      const proxyItem: ProxyItem = {
        id,
        maProxy,
        maProxyNhaCungCap: `TOPPROXY-${item.loaiproxy}-${item.idproxy}`,
        nguonDongBo: "TopProxy",
        loaiProxyNguon: item.loaiproxy,
        chuoiProxy: item.proxy,
        nhaCungCap: "TopProxy",
        loaiGoi: `IPv4 tĩnh ${item.loaiproxy}`,
        ngayMua: hienTai?.ngayMua ?? ngayMua.toISOString(),
        ngayHetHanGoc: ngayHetHanGoc.toISOString(),
        thoiHanNgay,
        giaNhap: hienTai?.giaNhap ?? 0,
        trangThai: "Bình thường",
        ghiChu: "Đồng bộ cục bộ từ TopProxy khi PostgreSQL chưa sẵn sàng.",
        lanDongBoCuoi: new Date().toISOString(),
      };

      proxyMap.set(id, proxyItem);
      proxyDaXoa.delete(id);
      if (hienTai) {
        capNhat += 1;
      } else {
        taoMoi += 1;
      }

      lichSuMoi.push({
        id: `ls-topproxy-${item.idproxy}-${Date.now()}`,
        hanhDong: hienTai ? "Sửa proxy" : "Thêm proxy",
        moTa: `${hienTai ? "Cập nhật" : "Đồng bộ mới"} proxy ${maProxy} từ TopProxy (${item.loaiproxy}) trong chế độ cục bộ.`,
        nguoiThaoTac: "Đồng bộ TopProxy",
        thoiGianThaoTac: new Date().toISOString(),
      });
    }

    await ghiDongBoCucBo({
      proxy: Array.from(proxyMap.values()),
      proxyDaXoa: Array.from(proxyDaXoa),
      khachHang: cache.khachHang,
      khachHangDaXoa: cache.khachHangDaXoa,
      phanBo: cache.phanBo,
      lichSu: [...lichSuMoi, ...cache.lichSu].slice(0, 100),
    });

    return {
      tongNhanDuoc: danhSach.length,
      taoMoi,
      capNhat,
    };
  }

  for (const item of danhSach) {
    const maProxyNhaCungCap = `TOPPROXY-${item.loaiproxy}-${item.idproxy}`;
    const maProxy = sinhMaProxyTopProxy(item.loaiproxy, item.idproxy);
    const { ngayHetHanGoc, ngayMua, thoiHanNgay } = tinhNgayMuaVaThoiHan(item.time);
    const duLieuChung = {
      maProxyNhaCungCap,
      nguonDongBo: "TopProxy",
      loaiProxyNguon: item.loaiproxy,
      chuoiProxy: item.proxy,
      nhaCungCap: "TopProxy",
      loaiGoi: `IPv4 tĩnh ${item.loaiproxy}`,
      ngayHetHanGoc,
      thoiHanNgay,
      trangThai: TrangThaiProxy.DANG_HOAT_DONG,
      lanDongBoCuoi: new Date(),
      ghiChu: "Đồng bộ tự động từ API TopProxy. Giá nhập cần bổ sung thủ công nếu muốn tính lợi nhuận chính xác.",
      daXoa: false,
      ngayXoa: null,
    };

    const hienTai = await prisma.proxy.findUnique({
      where: { maProxyNhaCungCap },
    });

    if (hienTai) {
      await prisma.proxy.update({
        where: { id: hienTai.id },
        data: {
          maProxyNhaCungCap,
          nguonDongBo: "TopProxy",
          loaiProxyNguon: item.loaiproxy,
          chuoiProxy: item.proxy,
          nhaCungCap: "TopProxy",
          ngayHetHanGoc,
          thoiHanNgay,
          trangThai: TrangThaiProxy.DANG_HOAT_DONG,
          lanDongBoCuoi: new Date(),
          daXoa: false,
          ngayXoa: null,
        },
      });
      capNhat += 1;
    } else {
      await prisma.proxy.create({
        data: {
          ...duLieuChung,
          maProxy,
          ngayMua,
          giaNhap: new Prisma.Decimal(0),
        },
      });
      taoMoi += 1;
    }

    await prisma.lichSuThaoTac.create({
      data: {
        hanhDong: hienTai ? HanhDongLichSu.SUA_PROXY : HanhDongLichSu.THEM_PROXY,
        moTa: `${hienTai ? "Cập nhật" : "Đồng bộ mới"} proxy ${maProxy} từ TopProxy (${item.loaiproxy}).`,
        nguoiThaoTac: "Đồng bộ TopProxy",
        duLieuMoi: {
          maProxy,
          maProxyNhaCungCap,
          loaiproxy: item.loaiproxy,
          idproxy: item.idproxy,
          type: item.type,
        },
      },
    });
  }

  return {
    tongNhanDuoc: danhSach.length,
    taoMoi,
    capNhat,
  };
}
