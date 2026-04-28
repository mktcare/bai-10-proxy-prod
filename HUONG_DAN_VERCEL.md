# Đưa Dự Án Lên Vercel

Tài liệu này dành cho đúng dự án `bai-10-proxy`.

## 1. Những gì bắt buộc phải có

Để dự án chạy được trên Vercel, bạn bắt buộc phải có:

- 1 repo GitHub chứa mã nguồn
- 1 cơ sở dữ liệu PostgreSQL online
- 1 tài khoản Vercel

Lưu ý quan trọng:

- Không đưa file `.env` thật lên GitHub
- Không đưa `node_modules` lên GitHub
- Không đưa `.next` lên GitHub

## 2. Những file cần có trong repo

Repo GitHub nên chứa:

- `src`
- `prisma`
- `scripts`
- `data`
- `package.json`
- `package-lock.json`
- `.env.example`
- `README.md`
- `server.js`
- `vercel.json`
- các file cấu hình như `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`

Không nên có:

- `.env`
- `node_modules`
- `.next`
- `proxy-app-deploy.zip`

## 3. Tạo cơ sở dữ liệu PostgreSQL online

Bạn có thể dùng một trong các dịch vụ:

- Prisma Postgres trên Vercel Marketplace
- Neon
- Supabase
- Railway Postgres

Sau khi tạo xong, bạn cần lấy:

- `DATABASE_URL`

Theo tài liệu Prisma, khi deploy Prisma lên Vercel nên luôn chạy lại `prisma generate` trong lúc cài thư viện để tránh client Prisma bị lệch do cache dependency:

- Prisma docs: [Deploy to Vercel](https://www.prisma.io/docs/orm/prisma-client/deployment/serverless/deploy-to-vercel)

Dự án này đã được chuẩn bị sẵn script:

```json
"postinstall": "prisma generate"
```

## 4. Tạo repo GitHub

Tạo một repo mới, ví dụ:

- `bai-10-proxy`

Sau đó đưa mã nguồn của dự án này lên repo đó.

## 5. Import vào Vercel

Trong Vercel:

1. Bấm `Add New...`
2. Chọn `Project`
3. Chọn repo GitHub của dự án
4. Vercel sẽ tự nhận framework là `Next.js`

Theo tài liệu chính thức:

- Vercel docs: [Next.js on Vercel](https://vercel.com/docs/frameworks/nextjs)

## 6. Khai báo biến môi trường trên Vercel

Trong `Project -> Settings -> Environment Variables`, thêm các biến sau:

```env
DATABASE_URL=
ADMIN_USERNAME=
ADMIN_PASSWORD=
SESSION_SECRET=
TOPPROXY_API_KEY=
TOPPROXY_USERNAME=
TOPPROXY_PASSWORD=
TOPPROXY_SYNC_SECRET=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_ALERT_SECRET=
CRON_SECRET=
```

Tối thiểu để hệ thống chạy được:

- `DATABASE_URL`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

Muốn dùng đủ các tính năng:

- Đồng bộ TopProxy: thêm `TOPPROXY_API_KEY` hoặc `TOPPROXY_USERNAME` + `TOPPROXY_PASSWORD`
- Telegram: thêm `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_ALERT_SECRET`, `CRON_SECRET`

Theo tài liệu Vercel:

- Vercel docs: [Environment Variables](https://vercel.com/docs/environment-variables)

## 7. Build command trên Vercel

Dự án này đã có script:

```json
"vercel-build": "prisma generate && next build"
```

Bạn nên vào `Project Settings -> Build and Deployment` và đặt:

- `Build Command`: `npm run vercel-build`

## 8. Chạy migration Prisma

Vercel không tự chạy migration cho bạn.

Bạn cần chạy migration vào database production bằng lệnh:

```bash
npx prisma migrate deploy
```

Nếu muốn seed dữ liệu mẫu:

```bash
npm run prisma:seed
```

Theo Prisma docs, `prisma migrate deploy` là cách phù hợp để áp dụng migration trong môi trường CI/CD và production:

- Prisma docs: [Deploy to Vercel](https://www.prisma.io/docs/orm/prisma-client/deployment/serverless/deploy-to-vercel)

## 9. Cron Telegram 09:00 sáng

Dự án đã có sẵn `vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "crons": [
    {
      "path": "/api/thong-bao/telegram",
      "schedule": "0 2 * * *"
    }
  ]
}
```

`02:00 UTC` tương đương `09:00` giờ Việt Nam.

Theo tài liệu Vercel:

- Vercel docs: [Cron Jobs](https://vercel.com/docs/cron-jobs)
- Vercel docs: [Managing Cron Jobs](https://vercel.com/docs/cron-jobs/manage-cron-jobs)

Lưu ý:

- Trên gói Hobby, cron chạy mỗi ngày 1 lần là hợp lệ
- Độ chính xác giờ chạy có thể lệch trong khung giờ đó

## 10. Domain riêng

Sau khi deploy thành công:

1. Vào `Project -> Settings -> Domains`
2. Thêm domain
3. Trỏ DNS theo hướng dẫn Vercel

Tài liệu chính thức:

- Vercel docs: [Add a Domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## 11. Kiểm tra sau khi deploy

Sau khi lên Vercel, bạn cần test:

1. Trang đăng nhập
2. Trang `Proxy gốc`
3. Nút `Đồng bộ ngay`
4. Trang `Khách hàng`
5. Nút `Gửi thử Telegram`
6. API:
   - `/api/thong-bao/telegram`
   - `/api/dong-bo/topproxy`

## 12. Điều kiện để chạy được thật

Nếu chưa có `DATABASE_URL`, dự án có thể vẫn hiển thị phần đọc dữ liệu ở local, nhưng trên Vercel bạn không nên dùng lưu cục bộ bằng file vì môi trường serverless không phù hợp cho ghi file lâu dài.

Vì vậy, muốn chạy ổn định trên Vercel thì bắt buộc nên có:

- PostgreSQL online

## 13. Khuyến nghị ngắn gọn

Phương án ổn định nhất:

- GitHub để chứa mã nguồn
- Vercel để deploy app
- PostgreSQL online để lưu dữ liệu thật
- Telegram để nhận cảnh báo hằng ngày
