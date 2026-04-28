# Hệ thống quản lý proxy nội bộ

## Giới thiệu dự án

Đây là một ứng dụng quản trị nội bộ giúp quản lý proxy gốc, khách hàng, phân bổ proxy và lịch sử thao tác theo đúng bài toán bán lại proxy cho nhiều khách hàng khác nhau.

Điểm trọng tâm của hệ thống:

- Quản lý 2 lớp thời gian: hạn proxy gốc và hạn sử dụng của từng khách hàng.
- Một proxy gốc có thể có nhiều bản ghi phân bổ.
- Cảnh báo sớm khi proxy gốc sắp hết hạn trong 7 ngày.
- Cảnh báo sớm khi khách hàng sắp hết hạn trong 3 ngày.
- Nếu proxy gốc hết hạn thì mọi bản ghi phân bổ liên quan đều hiển thị cảnh báo.
- Toàn bộ giao diện người dùng hiển thị bằng tiếng Việt.

## Công nghệ sử dụng

- Next.js
- TypeScript
- PostgreSQL
- Prisma ORM
- Tailwind CSS
- Recharts
- React Hook Form
- Zod
- date-fns

## Tính năng chính

- Trang Tổng quan hệ thống
- Trang Proxy gốc
- Trang Khách hàng
- Trang Phân bổ proxy
- Trang Lịch sử thao tác
- Trang Báo cáo
- Biểu mẫu thêm mới cho proxy, khách hàng và phân bổ
- Validation dữ liệu đầu vào
- Hỗ trợ soft delete ở tầng dữ liệu
- Dữ liệu demo tiếng Việt để xem giao diện ngay cả khi chưa cấu hình CSDL
- Đồng bộ proxy IPv4 tĩnh từ TopProxy

## Cách cài đặt

### 1. Cài dependency

```bash
npm install
```

### 2. Cấu hình biến môi trường

Sao chép file mẫu:

```bash
cp .env.example .env
```

Chỉnh lại giá trị `DATABASE_URL` để trỏ tới PostgreSQL của bạn.

Ví dụ:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/quan_ly_proxy?schema=public"
TOPPROXY_API_KEY=""
TOPPROXY_USERNAME=""
TOPPROXY_PASSWORD=""
TOPPROXY_SYNC_SECRET=""
TELEGRAM_BOT_TOKEN=""
TELEGRAM_CHAT_ID=""
TELEGRAM_ALERT_SECRET=""
CRON_SECRET=""
```

Ghi chú cho TopProxy:

- Ưu tiên điền `TOPPROXY_API_KEY` nếu bạn đã có sẵn key.
- Nếu chưa có key, hệ thống có thể tự đăng nhập TopProxy bằng `TOPPROXY_USERNAME` và `TOPPROXY_PASSWORD` để lấy key từ trang `Api Proxy ipv4 Tĩnh`.
- `TOPPROXY_SYNC_SECRET` dùng để bảo vệ API đồng bộ nếu bạn muốn gọi tự động từ lịch hệ thống.

Ghi chú cho Telegram:

- `TELEGRAM_BOT_TOKEN` là token của bot Telegram dùng để gửi tin nhắn.
- `TELEGRAM_CHAT_ID` là chat id cá nhân nhận thông báo.
- `TELEGRAM_ALERT_SECRET` dùng để bảo vệ API gửi cảnh báo nếu bạn gọi tự động từ lịch hệ thống.
- `CRON_SECRET` dùng cho lịch tự động trên Vercel. Theo tài liệu Vercel, giá trị này sẽ được gửi qua header `Authorization` khi cron job gọi vào route bảo vệ đó. Nguồn: [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs) và [Managing Cron Jobs](https://vercel.com/docs/cron-jobs/manage-cron-jobs).

## Cách chạy migration

```bash
npm run prisma:generate
npm run prisma:migrate
```

Nếu bạn muốn áp dụng file migration đã dựng sẵn, Prisma sẽ dùng thư mục `prisma/migrations`.

## Cách seed dữ liệu

```bash
npm run prisma:seed
```

Seed mặc định tạo dữ liệu tiếng Việt sát nghiệp vụ thực tế, ví dụ:

- Nhà cung cấp: TopProxy, ProxyVN, Kho Proxy
- Khách hàng: Nguyễn Văn A, Công ty ABC, Shop Mỹ Phẩm Hana
- Nền tảng: Facebook, TikTok, Zalo, Telegram
- Trạng thái: Bình thường, Sắp hết hạn, Hết hạn, Tạm ngừng

## Cách chạy local

```bash
npm run dev
```

Truy cập ứng dụng tại:

[http://localhost:3000](http://localhost:3000)

## Đồng bộ TopProxy IPv4 tĩnh

Hệ thống đã hỗ trợ đồng bộ riêng cho IPv4 tĩnh của TopProxy.

### Đồng bộ thủ công

- Vào trang `Proxy gốc`
- Bấm nút `Đồng bộ ngay`

### Đồng bộ bằng lệnh

```bash
npm run topproxy:sync
```

### Đồng bộ qua API nội bộ

Gửi `POST` tới:

```text
/api/dong-bo/topproxy
```

Nếu bạn cấu hình `TOPPROXY_SYNC_SECRET`, hãy truyền thêm header:

```text
x-dong-bo-token: <giá trị TOPPROXY_SYNC_SECRET>
```

### Luồng hoạt động

- Hệ thống gọi `https://topproxy.vn/apiv2/listproxy.php`
- Lấy toàn bộ proxy đã mua theo từng loại IPv4 tĩnh
- Chống trùng theo `idproxy` của TopProxy
- Nếu proxy đã có thì cập nhật lại chuỗi proxy và hạn gốc
- Nếu proxy chưa có thì tự tạo mới vào `Proxy gốc`

### Gợi ý chạy tự động mỗi 5 phút

Nếu bạn dùng máy Windows nội bộ, có thể tạo lịch chạy:

```bash
npm run topproxy:sync
```

theo chu kỳ 5 phút bằng Task Scheduler.

## Cảnh báo hằng ngày qua Telegram

Hệ thống đã hỗ trợ gửi cảnh báo Telegram cá nhân cho:

- Proxy gốc còn dưới 7 ngày
- Khách hàng còn dưới 7 ngày

### Gửi thử ngay trong giao diện

- Vào trang `Tổng quan`
- Bấm `Gửi thử Telegram`

### Gửi bằng lệnh

```bash
npm run telegram:alerts
```

### Gửi qua API nội bộ

Gửi `POST` tới:

```text
/api/thong-bao/telegram
```

Nếu bạn cấu hình `TELEGRAM_ALERT_SECRET`, hãy truyền thêm header:

```text
x-telegram-alert-token: <giá trị TELEGRAM_ALERT_SECRET>
```

### Gợi ý chạy hằng ngày trên Windows

Nếu bạn đang vận hành nội bộ trên máy Windows, có thể dùng Task Scheduler để chạy:

```bash
npm run telegram:alerts
```

vào một khung giờ cố định mỗi ngày, ví dụ `09:00 sáng`.

### Tự động gửi lúc 09:00 trên Vercel

Dự án đã có sẵn file [vercel.json](E:/Hoc-Codex/bai-10-proxy/vercel.json) để Vercel gọi route:

```text
/api/thong-bao/telegram
```

vào `02:00 UTC`, tương đương `09:00` giờ Việt Nam.

Lưu ý:

- Theo tài liệu Vercel, múi giờ của cron luôn là `UTC`
- Cron trên gói Hobby chạy `mỗi ngày một lần` là phù hợp
- Hệ thống hiện đã được chỉnh để:
- có cảnh báo thì mới gửi Telegram
- không có cảnh báo thì bỏ qua, không gửi tin nhắn rỗng

### Tự động gửi lúc 09:00 trên cPanel

Nếu bạn chạy trên cPanel, cách dễ nhất là tạo `Cron Jobs` gọi thẳng URL:

```bash
curl -s "https://mktsoftwares.net/api/thong-bao/telegram?token=123456" > /dev/null 2>&1
```

Thiết lập thời gian:

- Minute: `0`
- Hour: `9`
- Day: `*`
- Month: `*`
- Weekday: `*`

Lưu ý:

- `token=123456` phải trùng với `TELEGRAM_ALERT_SECRET` hoặc `CRON_SECRET` trong `.env`
- route này chỉ gửi khi thực sự có proxy hoặc khách hàng cần cảnh báo
- không có dữ liệu cảnh báo thì hệ thống sẽ bỏ qua

## Tài khoản demo

Phiên bản MVP hiện chưa bật đăng nhập. Mặc định dùng vai trò nội bộ và hiển thị người thao tác mẫu trong lịch sử.

## Cấu trúc thư mục chính

```text
prisma/
  migrations/
  schema.prisma
  seed.ts
src/
  app/
    bao-cao/
    khach-hang/
    lich-su-thao-tac/
    phan-bo-proxy/
    proxy-goc/
    actions.ts
    layout.tsx
    page.tsx
  components/
    forms/
    layout/
    reports/
  lib/
    constants.ts
    demo-data.ts
    prisma.ts
    queries.ts
    utils.ts
  types/
    domain.ts
```

## Ghi chú vận hành

- Nếu chưa cấu hình PostgreSQL, ứng dụng vẫn hiển thị dữ liệu demo để bạn xem giao diện và nghiệp vụ.
- Khi đã cấu hình `DATABASE_URL`, các biểu mẫu thêm mới sẽ ghi dữ liệu thật xuống PostgreSQL thông qua Prisma.
- Nên dùng PostgreSQL 14 trở lên để tương thích tốt với Prisma hiện tại.

## Định hướng nâng cấp tiếp theo

- Thêm đăng nhập và phân quyền theo vai trò quản trị viên, kinh doanh, chăm sóc khách hàng.
- Thêm bộ lọc và phân trang tương tác có truy vấn thật.
- Bổ sung chỉnh sửa, gia hạn, đổi proxy và xóa mềm bằng server actions hoàn chỉnh.
- Tạo biểu đồ nâng cao hơn theo tuần, theo nhà cung cấp và theo nhóm khách hàng.
- Thêm xuất báo cáo Excel hoặc PDF.
- Tích hợp nhắc gia hạn tự động qua Telegram hoặc Zalo.
- Thêm trang cấu hình nhà cung cấp để nhập API key ngay trong giao diện thay vì dùng `.env`.
