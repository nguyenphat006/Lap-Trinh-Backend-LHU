const http = require("node:http");

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "GET" && req.url === "/") {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: "Hello Backend" }));
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ message: "Không tìm thấy đường dẫn" }));
});

server.listen(3000, "localhost");
