#!/usr/bin/env node
/**
 * Local judge page. Serves the static docs/ site.
 * No signing key is required.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "docs");
const PORT = Number(process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "content-type": type });
  res.end(body);
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  const file = url.pathname === "/" ? "/index.html" : url.pathname;
  if (file.includes("..")) {
    send(res, 400, "bad path", "text/plain; charset=utf-8");
    return;
  }

  try {
    const body = readFileSync(join(DOCS, file));
    send(res, 200, body, TYPES[extname(file)] ?? "application/octet-stream");
  } catch {
    send(res, 404, "not found", "text/plain; charset=utf-8");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Address Harness UI: http://127.0.0.1:${PORT}`);
});
