import { readFileSync, writeFileSync } from "node:fs";
import { apurar, type Entrada } from "./consulta.ts";
import { imprimirResultado, resultadoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 985 — Democracia Digital (praça pública com urna transparente)
Participação cidadã ampliada com tecnologia confiável: consulta
simulada, votação de brinquedo auditável por cadeia de hashes e
representatividade por bairro. SIMULAÇÃO ROTULADA — não é eleição
real, sem rede, nada sai da máquina.

Uso:
  ./bin/ara985 demo                  consulta fictícia da Praça Central (30 votos)
  ./bin/ara985 apurar arquivo.json   apura a consulta do arquivo (JSON)
  ./bin/ara985 grafico [arquivo]     barras SVG da demo (padrão: stdout)
  ./bin/ara985 serve [--porta N]     praça web em 127.0.0.1:9850
  ./bin/ara985 --version             versão
  ./bin/ara985 --help                esta ajuda

Formato (veja exemplo/consulta.json):
  {"titulo":"...","propostas":[{"id":"P1","titulo":"...","tema":"verde"}],
   "bairros":[{"nome":"Centro","populacao":900}],
   "votos":[{"eleitor":"morador-001","bairro":"Centro","proposta":"P1"}]}
`;

function main(args: string[]): number {
  const [comando, ...resto] = args;
  try {
    switch (comando) {
      case undefined:
      case "--help":
      case "-h":
      case "help":
      case "ajuda":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "version":
        console.log(`ara985 ${VERSAO}`);
        return 0;
      case "demo":
        imprimirResultado(resultadoDemo());
        return 0;
      case "apurar": {
        if (!resto[0]) throw new Error("uso: apurar arquivo.json");
        const entrada = JSON.parse(readFileSync(resto[0], "utf-8")) as Entrada;
        imprimirResultado(apurar(entrada));
        return 0;
      }
      case "grafico": {
        const svg = graficoSvg();
        if (resto[0]) writeFileSync(resto[0], svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        let porta = PORTA_PADRAO;
        for (let i = 0; i < resto.length; i++) {
          if (resto[i] === "--porta" && resto[i + 1]) {
            porta = Number(resto[i + 1]);
            if (!Number.isInteger(porta) || porta <= 0)
              throw new Error(`porta inválida: ${resto[i + 1]}`);
            i++;
          } else {
            throw new Error(`argumento desconhecido: ${resto[i]}`);
          }
        }
        servir(porta);
        return 0;
      }
      default:
        throw new Error(`comando desconhecido: ${comando} (tente --help)`);
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
