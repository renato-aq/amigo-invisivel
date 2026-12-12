import { randomInt } from "node:crypto";
import { Redis } from "@upstash/redis";

export const PESSOAS = [
  { id: "renato", nome: "Renato" },
  { id: "carol", nome: "Carol" },
  { id: "caio", nome: "Caio" },
  { id: "clenda", nome: "Clenda" },
  { id: "clecio", nome: "Clécio" },
  { id: "boca", nome: "Boca" },
  { id: "cleide", nome: "Cleide" },
  { id: "gabriel", nome: "Gabriel" },
  { id: "matheus", nome: "Matheus" },
  { id: "lourdes", nome: "Lourdes" },
  { id: "neves", nome: "Neves" },
];

export const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

export const CHAVE_SORTEIO = "amigo:sorteio";
export const CHAVE_VISTOS = "amigo:vistos";

// Sattolo: gera um único ciclo, então ninguém tira a si mesmo
// e todo mundo é tirado exatamente uma vez.
function gerarSorteio() {
  const idx = PESSOAS.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const pares = {};
  PESSOAS.forEach((p, i) => { pares[p.id] = PESSOAS[idx[i]].nome; });
  return pares;
}

// Cria o sorteio uma única vez (SET NX) e sempre devolve o que está salvo,
// mesmo que duas pessoas abram ao mesmo tempo.
export async function obterSorteio() {
  const salvo = await redis.get(CHAVE_SORTEIO);
  if (salvo) return salvo;
  await redis.set(CHAVE_SORTEIO, gerarSorteio(), { nx: true });
  return redis.get(CHAVE_SORTEIO);
}

export function semCache(res) {
  res.setHeader("Cache-Control", "no-store");
}
