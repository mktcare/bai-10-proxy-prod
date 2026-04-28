import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { TEN_COOKIE_DANG_NHAP, kiemTraGiaTriPhien } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const laTrangDangNhap = pathname === "/dang-nhap";
  const daDangNhap = kiemTraGiaTriPhien(request.cookies.get(TEN_COOKIE_DANG_NHAP)?.value);

  if (laTrangDangNhap && daDangNhap) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!laTrangDangNhap && !daDangNhap) {
    return NextResponse.redirect(new URL("/dang-nhap", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
