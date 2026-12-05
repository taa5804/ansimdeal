export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  try {
    const opts = {
      method: req.method,
      headers: { "Content-Type": "application/json" }
    };
    if (req.method === "POST") {
      opts.body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    }
    const r = await fetch("https://www.wooriapt.app/api/mgm-ledger", opts);
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (err) {
    return res.status(500).json({ ok: false, message: "연동 오류: " + err.message });
  }
}
