# Hướng dẫn chạy trên cPanel cho `mktsoftwares.net`

## 1. Thư mục ứng dụng

Ứng dụng Node.js nên chạy từ:

```text
/home/muaviag1/mktsoftwares.net
```

Nếu bạn đổi thư mục chạy trong `Setup Node.js App` thì thay lại đường dẫn tương ứng.

## 2. File `.env`

Tạo file:

```text
/home/muaviag1/mktsoftwares.net/.env
```

Nội dung tối thiểu:

```env
ADMIN_USERNAME="minhquang"
ADMIN_PASSWORD="minhquang2001"
SESSION_SECRET="doi-secret-session-ngay"

TOPPROXY_USERNAME="0819551862"
TOPPROXY_PASSWORD="minhquang2001"
TOPPROXY_SYNC_SECRET="123456"

TELEGRAM_BOT_TOKEN="8608844814:AAHongcARK3qpLsPEOsIqZFSPQlhgq1Q7vk"
TELEGRAM_CHAT_ID="1603196463"
TELEGRAM_ALERT_SECRET="123456"
CRON_SECRET="123456"
```

Nếu có PostgreSQL production thì thêm:

```env
DATABASE_URL="..."
```

## 3. Cài thư viện và build

Mở `Terminal` trong cPanel rồi chạy:

```bash
source /home/muaviag1/nodevenv/mktsoftwares.net/20/bin/activate
cd /home/muaviag1/mktsoftwares.net
npm install
npm run build
```

## 4. Khởi động lại ứng dụng

Vào `Setup Node.js App` rồi bấm:

- `Khởi động lại`

## 5. Đăng nhập hệ thống

- Tên đăng nhập: `minhquang`
- Mật khẩu: `minhquang2001`

## 6. Tạo Cron Jobs dễ nhất cho người mới

### Gửi Telegram lúc 09:00 mỗi ngày

Trong `Cron Jobs`, tạo job mới với:

- `Minute`: `0`
- `Hour`: `9`
- `Day`: `*`
- `Month`: `*`
- `Weekday`: `*`

Lệnh:

```bash
curl -s "https://mktsoftwares.net/api/thong-bao/telegram?token=123456" > /dev/null 2>&1
```

Giải thích:

- `token=123456` phải trùng với `TELEGRAM_ALERT_SECRET` hoặc `CRON_SECRET` trong `.env`
- Hệ thống chỉ gửi Telegram khi có:
  - proxy gốc còn dưới hoặc bằng 7 ngày
  - khách hàng còn dưới hoặc bằng 7 ngày
- Nếu không có dữ liệu cảnh báo thì hệ thống sẽ bỏ qua, không gửi tin nhắn rỗng

### Đồng bộ TopProxy mỗi 5 phút

Nếu bạn muốn đồng bộ tự động, tạo thêm một cron job:

- `Minute`: `*/5`
- `Hour`: `*`
- `Day`: `*`
- `Month`: `*`
- `Weekday`: `*`

Lệnh:

```bash
source /home/muaviag1/nodevenv/mktsoftwares.net/20/bin/activate && cd /home/muaviag1/mktsoftwares.net && npm run topproxy:sync > /dev/null 2>&1
```

## 7. Kiểm tra nhanh

### Kiểm tra route gửi Telegram

Mở trình duyệt:

```text
https://mktsoftwares.net/api/thong-bao/telegram?token=123456
```

Nếu token đúng thì route sẽ trả JSON thành công hoặc thông báo không có dữ liệu cần cảnh báo.

### Kiểm tra web chính

Mở:

```text
https://mktsoftwares.net
```

Kết quả đúng:

- hiện trang đăng nhập
- đăng nhập được
- vào được hệ thống quản lý proxy
