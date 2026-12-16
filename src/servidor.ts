import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { apurar, type Entrada } from "./consulta.ts";
import { resultadoDemo } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 9850;

function json(res: ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(valor));
}

export function criarServidor() {
  return createServer((req: IncomingMessage, res: ServerResponse) => {
    const rota = (req.url ?? "/").split("?")[0];
    if (rota === "/") {
      if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(PAGINA_HTML);
    }
    if (rota === "/api/health") {
      if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
      return json(res, 200, {
        ok: true, agente: "ara985", nome: "Democracia Digital",
        porta: PORTA_PADRAO, simulacao: true,
      });
    }
    if (rota === "/api/demo") {
      if (req.method !== "GET") return json(res, 405, { erro: "método não permitido" });
      return json(res, 200, resultadoDemo());
    }
    if (rota === "/api/apurar") {
      if (req.method !== "POST") return json(res, 405, { erro: "use POST" });
      let corpo = "";
      req.on("data", (parte) => {
        corpo += parte;
        if (corpo.length > 65536) req.destroy();
      });
      req.on("end", () => {
        try {
          const entrada = JSON.parse(corpo) as Entrada;
          json(res, 200, apurar(entrada));
        } catch (e) {
          json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
      return;
    }
    return json(res, 404, { erro: "rota desconhecida" });
  });
}

export function servir(porta: number): void {
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`ARA 985 — praça pública em http://127.0.0.1:${porta} (só nesta máquina)`);
    console.log("SIMULAÇÃO ROTULADA: consulta de brinquedo, não é eleição real.");
  });
}
