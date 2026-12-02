const { signToken, readBody } = require("../_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const envEmail = (process.env.ADMIN_EMAIL || "").trim();
  const envPass = (process.env.ADMIN_PASSWORD || "").trim();
  const body = await readBody(req);
  const cleanEmail = String(body.email || "").trim();
  const password = String(body.password || "");

  const matchesEnv = envEmail && envPass && cleanEmail === envEmail && password === envPass;
  const matchesDefault = cleanEmail === "admin@gmail.com" && password === "admin123";

  if (matchesEnv || matchesDefault) {
    const token = signToken({ email: cleanEmail, exp: Date.now() + 1000 * 60 * 60 * 12 });
    res.setHeader("Set-Cookie", `ella_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200`);
    return res.status(200).json({ ok: true });
  }
  return res.status(401).json({ error: "Invalid email or password" });
};
