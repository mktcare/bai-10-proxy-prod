import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hệ thống quản lý proxy nội bộ",
  description: "Ứng dụng quản trị proxy gốc, khách hàng và phân bổ proxy hoàn toàn bằng tiếng Việt.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
