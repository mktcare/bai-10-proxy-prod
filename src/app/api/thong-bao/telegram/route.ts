import { NextResponse } from "next/server";
import { guiCanhBaoTelegramHangNgay } from "@/lib/telegram-alerts";

function khongHopLe(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const telegramSecret = process.env.TELEGRAM_ALERT_SECRET;
  const authHeader = request.headers.get("authorization");
  const telegramToken = request.headers.get("x-telegram-alert-token");
  const url = new URL(request.url);
  const tokenQuery = url.searchParams.get("token");

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return false;
  }

  if (telegramSecret && telegramToken === telegramSecret) {
    return false;
  }

  if (telegramSecret && tokenQuery === telegramSecret) {
    return false;
  }

  if (cronSecret && tokenQuery === cronSecret) {
    return false;
  }

  if (!cronSecret && !telegramSecret) {
    return false;
  }

  return true;
}

async function xuLyGui(request: Request) {
  if (khongHopLe(request)) {
    return NextResponse.json({ thanhCong: false, thongDiep: "Token gửi cảnh báo Telegram không hợp lệ." }, { status: 401 });
  }

  try {
    const ketQua = await guiCanhBaoTelegramHangNgay();
    return NextResponse.json({
      thanhCong: true,
      thongDiep: ketQua.daGui ? "Đã gửi cảnh báo Telegram." : "Không có dữ liệu cần cảnh báo, hệ thống không gửi Telegram.",
      duLieu: ketQua,
    });
  } catch (error) {
    return NextResponse.json(
      {
        thanhCong: false,
        thongDiep: error instanceof Error ? error.message : "Không thể gửi cảnh báo Telegram.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  return xuLyGui(request);
}

export async function GET(request: Request) {
  return xuLyGui(request);
}
