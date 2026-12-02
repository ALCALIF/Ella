const { supabaseFetch, verifyToken, parseCookies } = require("../_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const cookies = parseCookies(req);
  const session = verifyToken(cookies.ella_admin);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [forgiveness, gifts, visits] = await Promise.all([
      supabaseFetch("forgiveness_responses?select=*&order=id.desc"),
      supabaseFetch("spin_gifts?select=*&order=id.desc"),
      supabaseFetch("page_visits?select=*&order=id.desc&limit=100")
    ]);
    return res.status(200).json({ forgiveness, gifts, visits });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

