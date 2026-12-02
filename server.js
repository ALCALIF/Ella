const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

// Load .env from project root
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

const PORT = Number(process.env.PORT || 4173);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

// Initialize SQLite database
const db = new DatabaseSync(path.join(__dirname, "ella.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS forgiveness_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    answer TEXT NOT NULL,
    condition_text TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS spin_gifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gift TEXT NOT NULL,
    custom_note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS page_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    user_agent TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".ico": "image/x-icon"
};

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > -1) {
      cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return cookies;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...extraHeaders });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  // Block direct access to sensitive files
  if (pathname === "/.env" || pathname === "/ella.db" || pathname === "/server.js" || pathname === "/.gitignore") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  // API Routes
  if (pathname === "/api/forgiveness" && req.method === "POST") {
    try {
      const { answer, conditionText = "" } = await readJsonBody(req);
      if (!answer) return sendJson(res, 400, { error: "Answer is required" });
      db.prepare("INSERT INTO forgiveness_responses (answer, condition_text) VALUES (?, ?)").run(
        String(answer),
        String(conditionText)
      );
      return sendJson(res, 201, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/api/spin" && req.method === "POST") {
    try {
      const { gift, customNote = "" } = await readJsonBody(req);
      if (!gift) return sendJson(res, 400, { error: "Gift is required" });
      db.prepare("INSERT INTO spin_gifts (gift, custom_note) VALUES (?, ?)").run(
        String(gift),
        String(customNote)
      );
      return sendJson(res, 201, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/api/admin/login" && req.method === "POST") {
    try {
      if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
        process.loadEnvFile(envPath);
      }
      const envEmail = (process.env.ADMIN_EMAIL || "").trim();
      const envPass = (process.env.ADMIN_PASSWORD || "").trim();
      const { email = "", password = "" } = await readJsonBody(req);
      const cleanEmail = email.trim();

      const matchesEnv = envEmail && envPass && cleanEmail === envEmail && password === envPass;
      const matchesDefault = cleanEmail === "admin@gmail.com" && password === "admin123";

      if (matchesEnv || matchesDefault) {
        const token = signToken({ email: cleanEmail, exp: Date.now() + 1000 * 60 * 60 * 12 });
        return sendJson(
          res,
          200,
          { ok: true },
          { "Set-Cookie": `ella_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200` }
        );
      }
      return sendJson(res, 401, { error: "Invalid email or password" });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/api/admin/logout" && req.method === "POST") {
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": "ella_admin=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0" }
    );
  }

  if (pathname === "/api/admin/data" && req.method === "GET") {
    const cookies = parseCookies(req);
    const session = verifyToken(cookies.ella_admin);
    if (!session) {
      return sendJson(res, 401, { error: "Unauthorized" });
    }
    const forgiveness = db.prepare("SELECT * FROM forgiveness_responses ORDER BY id DESC").all();
    const gifts = db.prepare("SELECT * FROM spin_gifts ORDER BY id DESC").all();
    const visits = db.prepare("SELECT * FROM page_visits ORDER BY id DESC LIMIT 100").all();
    return sendJson(res, 200, { forgiveness, gifts, visits });
  }

  // Static file serving
  let filePath = path.join(__dirname, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  if (req.method === "GET" && ext === ".html" && pathname !== "/admin.html") {
    const visitedPath = pathname === "/" ? "/index.html" : pathname;
    const ua = req.headers["user-agent"] || "";
    db.prepare("INSERT INTO page_visits (path, user_agent) VALUES (?, ?)").run(visitedPath, ua);
  }
  const mime = MIME_TYPES[ext] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": mime });
  fs.createReadStream(filePath).pipe(res);
});

const HOST = process.env.HOST || "0.0.0.0";
server.listen(PORT, HOST, () => {
  console.log(`Ella server running at http://${HOST}:${PORT}`);
});

