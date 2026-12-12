import { PESSOAS, redis, CHAVE_SORTEIO, CHAVE_VISTOS, semCache } from "./_lib.js";

// Uso (só o organizador, com a variável ADMIN_TOKEN configurada na Vercel):
//   liberar uma pessoa que clicou errado (o sorteio continua o mesmo):
//     curl -X POST https://SEU-SITE/api/admin -H 'content-type: application/json' \
//       -d '{"token":"...","acao":"liberar","id":"carol"}'
//   refazer o sorteio do zero (todo mundo volta a ficar verde):
//     curl -X POST https://SEU-SITE/api/admin -H 'content-type: application/json' \
//       -d '{"token":"...","acao":"resortear"}'
export default async function handler(req, res) {
  semCache(res);
  const segredo = process.env.ADMIN_TOKEN;
  if (!segredo || req.method !== "POST") return res.status(404).end();

  const { token, acao, id } = req.body || {};
  if (token !== segredo) return res.status(401).json({ erro: "token_invalido" });

  try {
    const r = await redis();
    if (acao === "liberar") {
      if (!PESSOAS.some((p) => p.id === id)) return res.status(400).json({ erro: "pessoa_invalida" });
      await r.hDel(CHAVE_VISTOS, id);
      return res.status(200).json({ ok: true, liberado: id });
    }
    if (acao === "resortear") {
      await r.del([CHAVE_SORTEIO, CHAVE_VISTOS]);
      return res.status(200).json({ ok: true, resorteado: true });
    }
    return res.status(400).json({ erro: "acao_invalida" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "falha_servidor" });
  }
}
