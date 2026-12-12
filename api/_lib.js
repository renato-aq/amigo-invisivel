import { randomInt } from "node:crypto";
import { createClient } from "redis";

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

export const CHAVE_SORTEIO = "amigo:sorteio";
export const CHAVE_VISTOS = "amigo:vistos";

// Uma conexão por instância da função, reaproveitada entre requisições.
let conexao = null;
export function redis() {
  if (!conexao) {
    const url = process.env.REDIS_URL;
    if (!url) throw new Error("REDIS_URL não configurada");
    const cliente = createClient({ url });
    cliente.on("error", (e) => console.error("redis:", e.message));
    conexao = cliente.connect().then(() => cliente).catch((e) => {
      conexao = null;
      throw e;
    });
  }
  return conexao;
}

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
  const r = await redis();
  let salvo = await r.get(CHAVE_SORTEIO);
  if (!salvo) {
    await r.set(CHAVE_SORTEIO, JSON.stringify(gerarSorteio()), { NX: true });
    salvo = await r.get(CHAVE_SORTEIO);
  }
  return JSON.parse(salvo);
}

export function semCache(res) {
  res.setHeader("Cache-Control", "no-store");
}
