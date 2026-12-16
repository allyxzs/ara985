import assert from "node:assert/strict";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";
import { ENTRADA_DEMO } from "../src/demo.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  const porta = typeof endereco === "object" && endereco ? endereco.port : 0;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    servidor.close();
  }
}

test("health, página e demo", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.agente, "ara985");
    assert.equal(health.porta, 9850);
    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /urna transparente/);
    const demo = await (await fetch(`${base}/api/demo`)).json();
    assert.equal(demo.total_votos, 30);
    assert.equal(demo.integra, true);
  });
});

test("POST /api/apurar apura e rejeita JSON inválido", async () => {
  await comServidor(async (base) => {
    const ok = await fetch(`${base}/api/apurar`, {
      method: "POST",
      body: JSON.stringify(ENTRADA_DEMO),
    });
    assert.equal(ok.status, 200);
    const r = await ok.json();
    assert.equal(r.total_votos, 30);
    const ruim = await fetch(`${base}/api/apurar`, { method: "POST", body: "{quebrado" });
    assert.equal(ruim.status, 400);
    const get = await fetch(`${base}/api/apurar`);
    assert.equal(get.status, 405);
  });
});
