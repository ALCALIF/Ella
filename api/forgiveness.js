const { supabaseFetch, readBody } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = await readBody(req);
    const { answer, conditionText = "" } = body;
    if (!answer) return res.status(400).json({ error: "Answer is required" });
    await supabaseFetch("forgiveness_responses", {
      method: "POST",
      body: JSON.stringify({ answer: String(answer), condition_text: String(conditionText) })
    });
    return res.status(201).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
