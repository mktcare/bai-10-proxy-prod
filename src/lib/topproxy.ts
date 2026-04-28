const TOPPROXY_BASE_URL = "https://topproxy.vn";

const LOAI_PROXY_TOPPROXY = [
  "Viettel",
  "FPT",
  "VNPT",
  "US",
  "DatacenterA",
  "DatacenterB",
  "DatacenterC",
] as const;

type LoaiProxyTopProxy = (typeof LOAI_PROXY_TOPPROXY)[number];

export interface TopProxyItem {
  idproxy: number;
  ip: string;
  proxy: string;
  type: string;
  time: number;
  loaiproxy: LoaiProxyTopProxy;
}

function layCookie(response: Response) {
  const raw = response.headers.get("set-cookie");

  if (!raw) {
    return "";
  }

  return raw
    .split(/,(?=[^;]+=[^;]+)/)
    .map((item) => item.split(";")[0]?.trim())
    .filter(Boolean)
    .join("; ");
}

async function dangNhapVaLayApiKey() {
  if (process.env.TOPPROXY_API_KEY) {
    return process.env.TOPPROXY_API_KEY;
  }

  const username = process.env.TOPPROXY_USERNAME;
  const password = process.env.TOPPROXY_PASSWORD;

  if (!username || !password) {
    throw new Error("Bạn chưa cấu hình TOPPROXY_API_KEY hoặc TOPPROXY_USERNAME/TOPPROXY_PASSWORD.");
  }

  const loginResponse = await fetch(`${TOPPROXY_BASE_URL}/dangnhap.php`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      Ten_Login: username,
      password,
    }),
    redirect: "manual",
    cache: "no-store",
  });

  const cookie = layCookie(loginResponse);

  const apiPage = await fetch(`${TOPPROXY_BASE_URL}/?home=apiv2`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  const html = await apiPage.text();
  const match = html.match(/key=([A-Za-z0-9]+)/i);

  if (!match?.[1]) {
    throw new Error("Không lấy được API key từ trang API IPv4 tĩnh của TopProxy.");
  }

  return match[1];
}

async function layDanhSachTheoLoai(apiKey: string, loaiproxy: LoaiProxyTopProxy): Promise<TopProxyItem[]> {
  const query = new URLSearchParams({
    loaiproxy,
    key: apiKey,
    idproxy: "all",
  });

  const response = await fetch(`${TOPPROXY_BASE_URL}/apiv2/listproxy.php?${query.toString()}`, {
    cache: "no-store",
  });

  const text = await response.text();
  const data = JSON.parse(text) as unknown;

  if (Array.isArray(data)) {
    return data
      .filter((item): item is Omit<TopProxyItem, "loaiproxy"> => {
        if (!item || typeof item !== "object") return false;
        const row = item as Record<string, unknown>;
        return typeof row.idproxy === "number" && typeof row.proxy === "string" && typeof row.type === "string" && typeof row.time === "number";
      })
      .map((item) => ({
        ...item,
        loaiproxy,
      }));
  }

  return [];
}

export async function layTatCaProxyTopProxy() {
  const apiKey = await dangNhapVaLayApiKey();
  const groups = await Promise.all(LOAI_PROXY_TOPPROXY.map((loai) => layDanhSachTheoLoai(apiKey, loai)));

  return groups.flat();
}
