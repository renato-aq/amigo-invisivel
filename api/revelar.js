import { PESSOAS, redis, CHAVE_VISTOS, obterSorteio, semCache } from "./_lib.js";

export default async function handler(req, res) {
  semCache(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "metodo_invalido" });
  }

  const id = req.body && req.body.id;
  if (!PESSOAS.some((p) => p.id === id)) {
    return res.status(400).json({ erro: "pessoa_invalida" });
  }

  try {
    const sorteio = await obterSorteio();
    // HSETNX é atômico: só a primeira tentativa para cada pessoa passa.
    const r = await redis();
    const primeiraVez = await r.hSetNX(CHAVE_VISTOS, id, new Date().toISOString());
    if (!Number(primeiraVez)) {
      return res.status(409).json({ erro: "ja_viu" });
    }
    return res.status(200).json({ amigo: sorteio[id] });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "falha_servidor" });
  }
}
