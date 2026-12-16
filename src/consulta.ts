// ARA 985 — Democracia Digital (praça pública com urna transparente).
//
// Núcleo: consulta simulada e rotulada. Propostas fictícias recebem
// votos de brinquedo; cada voto entra numa cadeia de hashes (cada elo
// mistura o hash anterior), de modo que adulterar um voto quebra a
// verificação — auditoria de brinquedo, didática. Também mede a
// representatividade: participação de cada bairro × peso populacional.
//
// NÃO é eleição real, não coleta voto de ninguém e não substitui
// processo eleitoral oficial. Tudo fictício, local e offline.

export const AVISO =
  "SIMULAÇÃO ROTULADA: consulta e votos fictícios de brinquedo — não é eleição real nem coleta voto de ninguém.";

export interface Proposta {
  id: string;
  titulo: string;
  tema: string;
}

export interface Voto {
  eleitor: string; // apelido fictício, ex.: "morador-017"
  bairro: string;
  proposta: string; // id da proposta
}

export interface Bairro {
  nome: string;
  populacao: number; // fictícia
}

export interface Entrada {
  titulo: string;
  propostas: Proposta[];
  bairros: Bairro[];
  votos: Voto[];
}

export interface Elo {
  indice: number;
  eleitor: string;
  bairro: string;
  proposta: string;
  hash: string;
}

export interface LinhaProposta {
  id: string;
  titulo: string;
  tema: string;
  votos: number;
  pct: number;
}

export interface LinhaBairro {
  nome: string;
  populacao: number;
  votos: number;
  participacao_pct: number; // votos/população
  peso_populacional_pct: number;
  peso_nos_votos_pct: number;
  desvio_pp: number; // peso nos votos − peso populacional (p.p.)
}

export interface Resultado {
  aviso: string;
  simulacao: boolean;
  titulo: string;
  total_votos: number;
  propostas: LinhaProposta[]; // ordenadas por votos desc
  vencedora: string | null;
  bairros: LinhaBairro[];
  cadeia: Elo[];
  hash_final: string;
  integra: boolean;
}

// FNV-1a 32 bits em hexadecimal — simples, determinístico, didático.
export function hashTexto(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function montarCadeia(votos: Voto[]): Elo[] {
  const cadeia: Elo[] = [];
  let anterior = "genesis-ara985";
  votos.forEach((v, i) => {
    const hash = hashTexto(`${anterior}|${i}|${v.eleitor}|${v.bairro}|${v.proposta}`);
    cadeia.push({ indice: i, eleitor: v.eleitor, bairro: v.bairro, proposta: v.proposta, hash });
    anterior = hash;
  });
  return cadeia;
}

// Recomputa a cadeia e confere elo a elo: qualquer voto trocado,
// removido ou reordenado quebra a verificação.
export function verificarCadeia(cadeia: Elo[]): boolean {
  let anterior = "genesis-ara985";
  for (let i = 0; i < cadeia.length; i++) {
    const elo = cadeia[i];
    const esperado = hashTexto(
      `${anterior}|${i}|${elo.eleitor}|${elo.bairro}|${elo.proposta}`,
    );
    if (elo.indice !== i || elo.hash !== esperado) return false;
    anterior = elo.hash;
  }
  return true;
}

function arredonda(v: number): number {
  return Math.round(v * 100) / 100;
}

function validar(e: Entrada): void {
  if (!e || !Array.isArray(e.propostas) || e.propostas.length === 0)
    throw new Error("nenhuma proposta na entrada");
  if (!Array.isArray(e.bairros) || e.bairros.length === 0)
    throw new Error("nenhum bairro na entrada");
  if (!Array.isArray(e.votos)) throw new Error("votos deve ser uma lista");
  const ids = new Set<string>();
  for (const p of e.propostas) {
    if (!p.id || !p.titulo) throw new Error("proposta sem id/titulo");
    if (ids.has(p.id)) throw new Error(`proposta duplicada: ${p.id}`);
    ids.add(p.id);
  }
  const nomes = new Set<string>();
  for (const b of e.bairros) {
    if (!b.nome || !(b.populacao > 0))
      throw new Error(`bairro inválido: ${b.nome ?? "?"}`);
    if (nomes.has(b.nome)) throw new Error(`bairro duplicado: ${b.nome}`);
    nomes.add(b.nome);
  }
  const eleitores = new Set<string>();
  for (const v of e.votos) {
    if (!ids.has(v.proposta)) throw new Error(`voto em proposta desconhecida: ${v.proposta}`);
    if (!nomes.has(v.bairro)) throw new Error(`voto de bairro desconhecido: ${v.bairro}`);
    if (eleitores.has(v.eleitor)) throw new Error(`eleitor fictício votou duas vezes: ${v.eleitor}`);
    eleitores.add(v.eleitor);
  }
}

export function apurar(e: Entrada): Resultado {
  validar(e);
  const total = e.votos.length;
  const porProposta = new Map<string, number>(e.propostas.map((p) => [p.id, 0]));
  const porBairro = new Map<string, number>(e.bairros.map((b) => [b.nome, 0]));
  for (const v of e.votos) {
    porProposta.set(v.proposta, (porProposta.get(v.proposta) ?? 0) + 1);
    porBairro.set(v.bairro, (porBairro.get(v.bairro) ?? 0) + 1);
  }
  const propostas: LinhaProposta[] = e.propostas
    .map((p) => ({
      id: p.id,
      titulo: p.titulo,
      tema: p.tema,
      votos: porProposta.get(p.id) ?? 0,
      pct: total ? arredonda(((porProposta.get(p.id) ?? 0) / total) * 100) : 0,
    }))
    .sort((a, b) => b.votos - a.votos || a.id.localeCompare(b.id));
  const popTotal = e.bairros.reduce((s, b) => s + b.populacao, 0);
  const bairros: LinhaBairro[] = e.bairros.map((b) => {
    const votos = porBairro.get(b.nome) ?? 0;
    const pesoPop = (b.populacao / popTotal) * 100;
    const pesoVotos = total ? (votos / total) * 100 : 0;
    return {
      nome: b.nome,
      populacao: b.populacao,
      votos,
      participacao_pct: arredonda((votos / b.populacao) * 100),
      peso_populacional_pct: arredonda(pesoPop),
      peso_nos_votos_pct: arredonda(pesoVotos),
      desvio_pp: arredonda(pesoVotos - pesoPop),
    };
  });
  const cadeia = montarCadeia(e.votos);
  return {
    aviso: AVISO,
    simulacao: true,
    titulo: e.titulo ?? "Consulta simulada",
    total_votos: total,
    propostas,
    vencedora: total && propostas[0].votos > 0 ? propostas[0].id : null,
    bairros,
    cadeia,
    hash_final: cadeia.length ? cadeia[cadeia.length - 1].hash : "genesis-ara985",
    integra: verificarCadeia(cadeia),
  };
}
