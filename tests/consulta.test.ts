import assert from "node:assert/strict";
import test from "node:test";
import { apurar, montarCadeia, verificarCadeia, type Entrada } from "../src/consulta.ts";
import { ENTRADA_DEMO, resultadoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo apura 30 votos e elege a proposta mais votada", () => {
  const r = resultadoDemo();
  assert.equal(r.total_votos, 30);
  assert.equal(r.simulacao, true);
  assert.match(r.aviso, /SIMULAÇÃO ROTULADA/);
  const soma = r.propostas.reduce((s, p) => s + p.votos, 0);
  assert.equal(soma, 30);
  assert.equal(r.vencedora, r.propostas[0].id);
  for (let i = 1; i < r.propostas.length; i++)
    assert.ok(r.propostas[i - 1].votos >= r.propostas[i].votos);
});

test("cadeia de hashes é íntegra e detecta adulteração", () => {
  const cadeia = montarCadeia(ENTRADA_DEMO.votos);
  assert.equal(verificarCadeia(cadeia), true);
  const adulterada = cadeia.map((e) => ({ ...e }));
  adulterada[3].proposta = adulterada[3].proposta === "P1" ? "P2" : "P1";
  assert.equal(verificarCadeia(adulterada), false);
  const removida = cadeia.filter((_, i) => i !== 5);
  assert.equal(verificarCadeia(removida), false);
  const reordenada = [...cadeia];
  [reordenada[1], reordenada[2]] = [reordenada[2], reordenada[1]];
  assert.equal(verificarCadeia(reordenada), false);
});

test("representatividade: desvios somam ~0 e participação confere", () => {
  const r = resultadoDemo();
  const somaDesvios = r.bairros.reduce((s, b) => s + b.desvio_pp, 0);
  assert.ok(Math.abs(somaDesvios) < 0.05, `soma ${somaDesvios}`);
  const centro = r.bairros.find((b) => b.nome === "Centro")!;
  assert.equal(centro.votos, 12);
  assert.ok(Math.abs(centro.participacao_pct - (12 / 900) * 100) < 0.01);
});

test("validação rejeita voto duplicado e referências inválidas", () => {
  const base: Entrada = structuredClone(ENTRADA_DEMO);
  assert.throws(() => apurar({ ...base, votos: [...base.votos, base.votos[0]] }), /duas vezes/);
  assert.throws(
    () => apurar({ ...base, votos: [{ eleitor: "x", bairro: "Centro", proposta: "P9" }] }),
    /proposta desconhecida/,
  );
  assert.throws(
    () => apurar({ ...base, votos: [{ eleitor: "x", bairro: "Lua", proposta: "P1" }] }),
    /bairro desconhecido/,
  );
  assert.throws(() => apurar({ ...base, propostas: [] }), /nenhuma proposta/);
});

test("consulta sem votos não tem vencedora", () => {
  const r = apurar({ ...ENTRADA_DEMO, votos: [] });
  assert.equal(r.total_votos, 0);
  assert.equal(r.vencedora, null);
  assert.equal(r.integra, true);
});

test("gráfico determinístico e rotulado", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /não é eleição real/);
});
