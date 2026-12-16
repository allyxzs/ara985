import { apurar, AVISO, type Entrada, type Resultado, type Voto } from "./consulta.ts";

// Consulta fictícia da Praça Central (cidade inventada), referência
// fixa 2026-12-16. Votos gerados por regra determinística simples.
const BAIRROS = [
  { nome: "Centro", populacao: 900 },
  { nome: "Ribeirinho", populacao: 700 },
  { nome: "Colina", populacao: 500 },
  { nome: "Porto", populacao: 400 },
];

// quantos votos fictícios por bairro e a distribuição entre propostas
const PLANO: Record<string, string[]> = {
  Centro: ["P1", "P1", "P2", "P1", "P3", "P1", "P3", "P1", "P4", "P1", "P2", "P3"],
  Ribeirinho: ["P2", "P2", "P1", "P2", "P4", "P2", "P1", "P2"],
  Colina: ["P3", "P1", "P3", "P3", "P2", "P3"],
  Porto: ["P4", "P2", "P4", "P1"],
};

function votosDemo(): Voto[] {
  const votos: Voto[] = [];
  let n = 0;
  for (const bairro of BAIRROS) {
    for (const proposta of PLANO[bairro.nome]) {
      n++;
      votos.push({
        eleitor: `morador-${String(n).padStart(3, "0")}`,
        bairro: bairro.nome,
        proposta,
      });
    }
  }
  return votos;
}

export const ENTRADA_DEMO: Entrada = {
  titulo: "Consulta simulada da Praça Central — o que priorizar em 2027?",
  propostas: [
    { id: "P1", titulo: "Horta comunitária na praça", tema: "verde" },
    { id: "P2", titulo: "Iluminação e calçadas do Ribeirinho", tema: "infraestrutura" },
    { id: "P3", titulo: "Biblioteca aberta até às 22h", tema: "cultura" },
    { id: "P4", titulo: "Feira de produtores no Porto", tema: "economia local" },
  ],
  bairros: BAIRROS,
  votos: votosDemo(),
};

export function resultadoDemo(): Resultado {
  return apurar(ENTRADA_DEMO);
}

export function imprimirResultado(r: Resultado): void {
  console.log("ARA 985 — Democracia Digital (praça pública com urna transparente)");
  console.log(AVISO);
  console.log(`\n${r.titulo}`);
  console.log(`votos de brinquedo apurados: ${r.total_votos} · cadeia íntegra: ${r.integra ? "sim" : "NÃO"} · hash final: ${r.hash_final}\n`);
  console.log("propostas fictícias (mural da praça):");
  for (const p of r.propostas) {
    const marca = p.id === r.vencedora ? "★" : " ";
    console.log(`${marca} ${p.id} ${p.titulo} — ${p.votos} votos (${p.pct.toFixed(1)}%) [${p.tema}]`);
  }
  console.log("\nrepresentatividade por bairro fictício:");
  for (const b of r.bairros) {
    const sinal = b.desvio_pp >= 0 ? "+" : "";
    console.log(
      `  ${b.nome}: ${b.votos} votos · participação ${b.participacao_pct.toFixed(2)}% da população · ` +
        `peso nos votos ${b.peso_nos_votos_pct.toFixed(1)}% × peso populacional ${b.peso_populacional_pct.toFixed(1)}% (desvio ${sinal}${b.desvio_pp.toFixed(1)} p.p.)`,
    );
  }
  console.log("\nauditoria de brinquedo: cada voto é um elo da cadeia de hashes;");
  console.log("trocar, remover ou reordenar um voto quebra a verificação.");
}
