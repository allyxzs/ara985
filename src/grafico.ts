import { resultadoDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Barras determinísticas: votos por proposta + desvio de
// representatividade por bairro (simulação rotulada).
export function graficoSvg(): string {
  const r = resultadoDemo();
  const cores = ["#2e7d4f", "#b3392e", "#31597f", "#a67c00"];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="520" viewBox="0 0 880 520">\n`;
  svg += `<rect width="100%" height="100%" fill="#f4efe2"/>\n`;
  svg += `<text x="36" y="42" font-family="Georgia,serif" font-size="24" fill="#33302a">ARA 985 — consulta simulada (urna transparente)</text>\n`;
  svg += `<text x="36" y="66" font-family="sans-serif" font-size="13" fill="#6b6552">${r.total_votos} votos de brinquedo · cadeia íntegra: ${r.integra ? "sim" : "não"} · hash final ${r.hash_final}</text>\n`;
  let y = 100;
  r.propostas.forEach((p, i) => {
    svg += `<text x="36" y="${y + 15}" font-family="sans-serif" font-size="13" fill="#33302a">${p.id} ${esc(p.titulo)}</text>\n`;
    svg += `<rect x="430" y="${y}" width="${(p.votos * 26).toFixed(1)}" height="18" fill="${cores[i % cores.length]}"/>\n`;
    svg += `<text x="${438 + p.votos * 26}" y="${y + 15}" font-family="sans-serif" font-size="13" fill="#33302a">${p.votos} (${p.pct.toFixed(1)}%)</text>\n`;
    y += 42;
  });
  y += 18;
  svg += `<text x="36" y="${y}" font-family="Georgia,serif" font-size="17" fill="#33302a">Desvio de representatividade por bairro (p.p.)</text>\n`;
  y += 16;
  for (const b of r.bairros) {
    const largura = Math.abs(b.desvio_pp) * 22;
    const x = b.desvio_pp >= 0 ? 430 : 430 - largura;
    svg += `<text x="36" y="${y + 15}" font-family="sans-serif" font-size="13" fill="#33302a">${esc(b.nome)}</text>\n`;
    svg += `<line x1="430" y1="${y}" x2="430" y2="${y + 18}" stroke="#33302a"/>\n`;
    svg += `<rect x="${x.toFixed(1)}" y="${y}" width="${largura.toFixed(1)}" height="18" fill="${b.desvio_pp >= 0 ? "#2e7d4f" : "#b3392e"}"/>\n`;
    svg += `<text x="640" y="${y + 15}" font-family="sans-serif" font-size="13" fill="#33302a">${b.desvio_pp >= 0 ? "+" : ""}${b.desvio_pp.toFixed(1)} p.p.</text>\n`;
    y += 34;
  }
  svg += `<text x="36" y="500" font-family="sans-serif" font-size="12" fill="#6b6552">simulação rotulada — não é eleição real</text>\n</svg>\n`;
  return svg;
}
