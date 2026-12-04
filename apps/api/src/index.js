const http = require("node:http");

const port = Number(process.env.API_PORT || 4000);

const server = http.createServer((request, response) => {
  response.setHeader("Content-Type", "application/json");

  if (request.url === "/health") {
    response.end(JSON.stringify({ status: "ok" }));
    return;
  }

  response.statusCode = 404;
  response.end(JSON.stringify({ error: "Not found" }));
});

server.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
