import { prisma } from "../src/lib/prisma";
import { dongBoTopProxyIpv4Tinh } from "../src/lib/provider-sync";

async function main() {
  const ketQua = await dongBoTopProxyIpv4Tinh();
  console.log(
    JSON.stringify(
      {
        thanhCong: true,
        ...ketQua,
      },
      null,
      2,
    ),
  );
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
