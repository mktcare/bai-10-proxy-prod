import { guiCanhBaoTelegramHangNgay } from "../src/lib/telegram-alerts";

async function main() {
  const ketQua = await guiCanhBaoTelegramHangNgay();
  if (!ketQua.daGui) {
    console.log("Hôm nay không có proxy hoặc khách hàng nào cần cảnh báo. Hệ thống không gửi Telegram.");
    return;
  }

  console.log(`Đã gửi Telegram thành công. Proxy cần chú ý: ${ketQua.tongProxy}. Khách hàng cần gia hạn: ${ketQua.tongKhachHang}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Không thể gửi cảnh báo Telegram.");
  process.exit(1);
});
