import net from "node:net";

function timeout(ms: number) {
  return new Promise<boolean>((resolve) => {
    setTimeout(() => resolve(false), ms);
  });
}

async function kiemTraCong(host: string, port: number) {
  return Promise.race<boolean>([
    new Promise<boolean>((resolve) => {
      const socket = new net.Socket();

      socket.setTimeout(1200);
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("error", () => {
        socket.destroy();
        resolve(false);
      });
      socket.once("timeout", () => {
        socket.destroy();
        resolve(false);
      });
      socket.connect(port, host);
    }),
    timeout(1500),
  ]);
}

export async function coTheDungDatabase() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    const port = Number(parsed.port || "5432");
    return kiemTraCong(host, port);
  } catch {
    return false;
  }
}
