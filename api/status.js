import { redis, CHAVE_VISTOS, semCache } from "./_lib.js";

export default async function handler(req, res) {
  semCache(res);
  try {
    const vistos = (await (await redis()).hGetAll(CHAVE_VISTOS)) || {};
    res.status(200).json({ vistos: Object.keys(vistos) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "falha_servidor" });
  }
}
