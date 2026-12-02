const { Router } = require("express");
const yt = require("../services/youtube"),
  cc = require("../services/compiler"),
  pk = require("../services/pokemon");
const r = Router(),
  hits = new Map();
// limite simples por IP (requisições por minuto)
const limite = (max) => (req, res, next) => {
  const n = Date.now(),
    h = (hits.get(req.ip + req.path) || []).filter((t) => n - t < 60000);
  if (h.length >= max)
    return res.status(429).json({ erro: "muitas requisições" });
  h.push(n);
  hits.set(req.ip + req.path, h);
  next();
};
r.get("/config", async (req, res) =>
  res.json({
    volume: Number(process.env.VOLUME) || 15,
    videos: await yt.listaDeVideos(),
  }),
);
r.post("/compile", limite(10), async (req, res) => {
  const code = String((req.body || {}).code || "");
  if (!code || code.length > 5000)
    return res.status(400).json({ erro: "código inválido" });
  try {
    res.json(await cc.compilar(code));
  } catch (e) {
    res.status(502).json({ erro: "compilador indisponível" });
  }
});
r.get("/pokemon", limite(120), async (req, res) => {
  try {
    res.json({ sprite: await pk.sprite() });
  } catch (e) {
    res.status(502).json({ erro: "pokeapi indisponível" });
  }
});
r.get("/code", async (req, res) => {
  const u = process.env.CODE_URL;
  if (!u) return res.json({});
  try {
    res.json({ code: await (await fetch(u)).text() });
  } catch (e) {
    res.json({});
  }
});
module.exports = r;
