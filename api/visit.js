const { supabaseFetch } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { path = "/" } = req.body || {};
    const userAgent = req.headers["user-agent"] || "";
    await supabaseFetch("page_visits", {
      method: "POST",
      body: JSON.stringify({ path: String(path), user_agent: String(userAgent) })
    });
    return res.status(201).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

