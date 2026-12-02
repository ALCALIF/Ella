const { supabaseFetch, readBody } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = await readBody(req);
    const { gift, customNote = "" } = body;
    if (!gift) return res.status(400).json({ error: "Gift is required" });
    await supabaseFetch("spin_gifts", {
      method: "POST",
      body: JSON.stringify({ gift: String(gift), custom_note: String(customNote) })
    });
    return res.status(201).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
