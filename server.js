import http from "node:http";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-v4-flash";
const LOG_DIR = join(__dirname, "logs");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function safeStaticPath(urlPath) {
  const requested = urlPath === "/" ? "/index.html" : decodeURIComponent(urlPath);
  const safe = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  return join(__dirname, safe);
}

async function handleDeepSeek(req, res) {
  if (!DEEPSEEK_API_KEY) {
    sendJson(res, 503, {
      error: "DEEPSEEK_API_KEY 未配置。请用 DEEPSEEK_API_KEY=你的key npm start 启动。"
    });
    return;
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    sendJson(res, 400, { error: "请求体不是有效 JSON。" });
    return;
  }

  const payload = {
    model: body.model || DEEPSEEK_MODEL,
    messages: body.messages || [],
    temperature: typeof body.temperature === "number" ? body.temperature : 1.15,
    max_tokens: body.max_tokens || 2400,
    response_format: body.response_format || { type: "json_object" },
    thinking: body.thinking || { type: "disabled" },
    stream: false
  };

  try {
    const upstream = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(payload)
    });
    const text = await upstream.text();
    res.writeHead(upstream.status, {
      "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    });
    res.end(text);
  } catch (error) {
    sendJson(res, 502, {
      error: "无法连接 DeepSeek。请确认网络、Key、模型名和 base URL。",
      detail: error.message
    });
  }
}

async function handleLog(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch {
    sendJson(res, 400, { error: "日志请求体不是有效 JSON。" });
    return;
  }
  const sessionId = String(body.sessionId || "unknown").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
  const entry = {
    time: new Date().toISOString(),
    type: body.type || "client",
    payload: body.payload || {}
  };
  try {
    await mkdir(LOG_DIR, { recursive: true });
    await appendFile(join(LOG_DIR, `session-${sessionId}.jsonl`), `${JSON.stringify(entry)}\n`, "utf8");
    sendJson(res, 200, { ok: true, file: `logs/session-${sessionId}.jsonl` });
  } catch (error) {
    sendJson(res, 500, { error: "写入日志失败。", detail: error.message });
  }
}

async function handleStatic(req, res) {
  try {
    const filePath = safeStaticPath(new URL(req.url, `http://${req.headers.host}`).pathname);
    const data = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(data);
  } catch {
    sendJson(res, 404, { error: "未找到文件。" });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === "GET" && url.pathname === "/api/status") {
    sendJson(res, 200, {
      ok: Boolean(DEEPSEEK_API_KEY),
      model: DEEPSEEK_MODEL,
      baseUrl: DEEPSEEK_BASE_URL,
      logDir: LOG_DIR,
      message: DEEPSEEK_API_KEY ? "DeepSeek 已配置" : "DeepSeek API Key 未配置"
    });
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/deepseek") {
    await handleDeepSeek(req, res);
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/log") {
    await handleLog(req, res);
    return;
  }
  if (req.method === "GET" || req.method === "HEAD") {
    await handleStatic(req, res);
    return;
  }
  sendJson(res, 405, { error: "Method not allowed" });
});

await mkdir(LOG_DIR, { recursive: true });

server.listen(PORT, HOST, () => {
  console.log(`文字修仙 0.1 已启动: http://${HOST}:${PORT}`);
  console.log(`日志目录: ${LOG_DIR}`);
  console.log(DEEPSEEK_API_KEY ? "DeepSeek: 已配置" : "DeepSeek: 未配置 DEEPSEEK_API_KEY");
});
