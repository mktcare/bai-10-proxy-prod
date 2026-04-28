import { NGUONG_CANH_BAO_PROXY } from "@/lib/constants";
import { getDashboardData } from "@/lib/queries";
import { dinhDangNgay, tinhSoNgayConLai } from "@/lib/utils";

const NGUONG_CANH_BAO_TELEGRAM = 7;
const GIOI_HAN_TIN_NHAN = 3500;

type CanhBaoProxyTelegram = {
  id: string;
  maProxy: string;
  chuoiProxy: string;
  nhaCungCap: string;
  ngayHetHanGoc: string;
  soNgayConLai: number;
};

type CanhBaoKhachHangTelegram = {
  id: string;
  maKhachHang: string;
  tenKhachHang: string;
  soNgayConLai: number;
  soNgayCongThem: number;
  soProxyDangDung: number;
  telegram: string | undefined;
};

export type TongHopCanhBaoTelegram = {
  proxySapHetHan: CanhBaoProxyTelegram[];
  khachHangSapHetHan: CanhBaoKhachHangTelegram[];
};

function moTaSoNgay(soNgay: number) {
  if (soNgay < 0) return `Đã hết hạn ${Math.abs(soNgay)} ngày`;
  if (soNgay === 0) return "Hết hạn hôm nay";
  return `Còn ${soNgay} ngày`;
}

function tinhSoNgayKhachHang(
  khachHangId: string,
  data: Awaited<ReturnType<typeof getDashboardData>>,
) {
  const khachHang = data.khachHang.find((item) => item.id === khachHangId);
  const danhSachPhanBo = data.phanBo.filter((item) => item.khachHangId === khachHangId);
  const soNgayCoBan =
    danhSachPhanBo.length > 0 ? Math.min(...danhSachPhanBo.map((item) => tinhSoNgayConLai(item.ngayHetHanKhach))) : null;

  if (soNgayCoBan === null) {
    return null;
  }

  return soNgayCoBan + (khachHang?.soNgayCongThem ?? 0);
}

export async function layTongHopCanhBaoTelegram(
  nguongCanhBao = NGUONG_CANH_BAO_TELEGRAM,
): Promise<TongHopCanhBaoTelegram> {
  const data = await getDashboardData();

  const proxySapHetHan = data.proxy
    .map((item) => ({
      id: item.id,
      maProxy: item.maProxy,
      chuoiProxy: item.chuoiProxy,
      nhaCungCap: item.nhaCungCap,
      ngayHetHanGoc: item.ngayHetHanGoc,
      soNgayConLai: tinhSoNgayConLai(item.ngayHetHanGoc),
    }))
    .filter((item) => item.soNgayConLai <= nguongCanhBao)
    .sort((a, b) => a.soNgayConLai - b.soNgayConLai);

  const khachHangSapHetHan = data.khachHang
    .map((item) => ({
      id: item.id,
      maKhachHang: item.maKhachHang,
      tenKhachHang: item.tenKhachHang,
      soNgayConLai: tinhSoNgayKhachHang(item.id, data),
      soNgayCongThem: item.soNgayCongThem ?? 0,
      soProxyDangDung: data.phanBo.filter((phanBo) => phanBo.khachHangId === item.id).length,
      telegram: item.telegram,
    }))
    .filter(
      (
        item,
      ): item is {
        id: string;
        maKhachHang: string;
        tenKhachHang: string;
        soNgayConLai: number;
        soNgayCongThem: number;
        soProxyDangDung: number;
        telegram: string | undefined;
      } => item.soNgayConLai !== null,
    )
    .filter((item) => item.soNgayConLai <= nguongCanhBao)
    .sort((a, b) => a.soNgayConLai - b.soNgayConLai);

  return {
    proxySapHetHan,
    khachHangSapHetHan,
  };
}

export function taoNoiDungCanhBaoTelegram(tongHop: TongHopCanhBaoTelegram) {
  const dong: string[] = [];
  const tongCanhBao = tongHop.proxySapHetHan.length + tongHop.khachHangSapHetHan.length;

  dong.push(`CẢNH BÁO HẠN DÙNG NGÀY ${dinhDangNgay(new Date())}`);
  dong.push("");
  dong.push(`Tổng số mục cần chú ý: ${tongCanhBao}`);
  dong.push("");
  dong.push(`1. Proxy gốc còn dưới ${NGUONG_CANH_BAO_PROXY} ngày`);

  if (tongHop.proxySapHetHan.length === 0) {
    dong.push("- Không có proxy gốc cần cảnh báo.");
  } else {
    for (const item of tongHop.proxySapHetHan) {
      dong.push(`- ${item.maProxy} | ${item.nhaCungCap} | ${moTaSoNgay(item.soNgayConLai)} | Hạn gốc: ${dinhDangNgay(item.ngayHetHanGoc)}`);
    }
  }

  dong.push("");
  dong.push(`2. Khách hàng còn dưới ${NGUONG_CANH_BAO_TELEGRAM} ngày`);

  if (tongHop.khachHangSapHetHan.length === 0) {
    dong.push("- Không có khách hàng cần gia hạn.");
  } else {
    for (const item of tongHop.khachHangSapHetHan) {
      dong.push(
        `- ${item.tenKhachHang} (${item.maKhachHang}) | ${moTaSoNgay(item.soNgayConLai)} | Đang dùng ${item.soProxyDangDung} proxy`,
      );
    }
  }

  return dong.join("\n");
}

function tachTinNhan(noiDung: string) {
  if (noiDung.length <= GIOI_HAN_TIN_NHAN) {
    return [noiDung];
  }

  const ketQua: string[] = [];
  let conLai = noiDung;

  while (conLai.length > GIOI_HAN_TIN_NHAN) {
    const doan = conLai.slice(0, GIOI_HAN_TIN_NHAN);
    const viTriNgat = doan.lastIndexOf("\n");
    const diemCat = viTriNgat > 0 ? viTriNgat : GIOI_HAN_TIN_NHAN;
    ketQua.push(conLai.slice(0, diemCat));
    conLai = conLai.slice(diemCat).trimStart();
  }

  if (conLai.length > 0) {
    ketQua.push(conLai);
  }

  return ketQua;
}

export async function guiTinNhanTelegram(noiDung: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    throw new Error("Bạn chưa cấu hình TELEGRAM_BOT_TOKEN hoặc TELEGRAM_CHAT_ID.");
  }

  const cacDoan = tachTinNhan(noiDung);

  for (const doan of cacDoan) {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: doan,
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const chiTiet = await response.text();
      throw new Error(`Telegram trả về lỗi: ${chiTiet}`);
    }
  }
}

export async function guiCanhBaoTelegramHangNgay() {
  const tongHop = await layTongHopCanhBaoTelegram();
  const tongCanhBao = tongHop.proxySapHetHan.length + tongHop.khachHangSapHetHan.length;

  if (tongCanhBao === 0) {
    return {
      tongProxy: 0,
      tongKhachHang: 0,
      tongCanhBao: 0,
      daGui: false,
    };
  }

  const noiDung = taoNoiDungCanhBaoTelegram(tongHop);
  await guiTinNhanTelegram(noiDung);

  return {
    tongProxy: tongHop.proxySapHetHan.length,
    tongKhachHang: tongHop.khachHangSapHetHan.length,
    tongCanhBao,
    daGui: true,
  };
}
