const { createServer } = require("node:http");
const next = require("next");

const port = Number(process.env.PORT || 3000);
const hostname = "0.0.0.0";
const app = next({
  dev: false,
  hostname,
  port,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => {
      handle(req, res);
    }).listen(port, hostname, () => {
      console.log(`> Hệ thống quản lý proxy đang chạy tại http://${hostname}:${port}`);
    });
  })
  .catch((error) => {
    console.error("Không thể khởi động ứng dụng:", error);
    process.exit(1);
  });
