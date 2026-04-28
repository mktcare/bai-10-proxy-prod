import { NextResponse } from "next/server";
import { dongBoTopProxyIpv4Tinh } from "@/lib/provider-sync";

export async function POST(request: Request) {
  const secret = process.env.TOPPROXY_SYNC_SECRET;

  if (secret) {
    const token = request.headers.get("x-dong-bo-token");

    if (token !== secret) {
      return NextResponse.json(
        {
          thanhCong: false,
          thongDiep: "Thiếu hoặc sai mã bảo vệ đồng bộ.",
        },
        { status: 401 },
      );
    }
  }

  try {
    const ketQua = await dongBoTopProxyIpv4Tinh();
    return NextResponse.json({
      thanhCong: true,
      ...ketQua,
    });
  } catch (error) {
    return NextResponse.json(
      {
        thanhCong: false,
        thongDiep: error instanceof Error ? error.message : "Không thể đồng bộ TopProxy.",
      },
      { status: 500 },
    );
  }
}
