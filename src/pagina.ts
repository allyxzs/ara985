// Página-objeto: praça pública — prédios ao fundo, urna transparente
// no centro com cédulas empilhadas e mural de propostas com alfinetes.
// Clicar numa proposta deposita um voto de brinquedo só nesta página.
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 985 — Democracia Digital</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif;background:#e9e2cf;color:#33302a}
header{padding:22px 28px 4px}h1{margin:0;font-size:30px}.sub{color:#6b6552;margin:4px 0}
.aviso{display:inline-block;background:#fff3cd;border:1px dashed #a67c00;padding:5px 10px;border-radius:4px;font-size:13px}
.praca{position:relative;height:360px;margin:14px 28px;border:3px solid #4a463c;border-radius:10px;overflow:hidden;background:linear-gradient(#bcd9e8 0 58%,#cbbfa0 58% 100%)}
.predio{position:absolute;bottom:38%;background:#a89a7d;border:2px solid #6b6552}
.predio::after{content:"";position:absolute;inset:10px;background:repeating-linear-gradient(#f6ecd7 0 14px,transparent 14px 28px),repeating-linear-gradient(90deg,#f6ecd7 0 14px,transparent 14px 28px)}
.arvore{position:absolute;bottom:30%;width:70px;height:70px;border-radius:50%;background:#4a7d4f;border:2px solid #33572f}
.arvore::after{content:"";position:absolute;left:30px;top:62px;width:10px;height:44px;background:#6b4a2f}
.urna{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);width:190px;height:210px;border:4px solid #31597f;border-radius:8px;background:rgba(220,238,248,.45);overflow:hidden}
.urna .slot{height:14px;background:#31597f}
.cedulas{position:absolute;left:8px;right:8px;bottom:6px;display:flex;flex-direction:column-reverse;gap:3px}
.cedula{height:16px;border:1px solid #6b6552;border-radius:2px;font-size:11px;padding:1px 5px;background:#fdfaf2;white-space:nowrap;overflow:hidden}
.lacre{position:absolute;left:50%;bottom:calc(8% + 196px);transform:translateX(-50%);background:#b3392e;color:#fff;padding:3px 12px;border-radius:12px;font-size:12px}
main{display:grid;grid-template-columns:1fr 320px;gap:18px;padding:0 28px 30px}
.mural{background:#8a6f4d;border:6px solid #6b4a2f;border-radius:6px;padding:18px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
.cartaz{position:relative;background:#fdfaf2;padding:16px 14px 12px;box-shadow:2px 3px 6px #0004;cursor:pointer;border:0;text-align:left;font-family:inherit}
.cartaz:nth-child(odd){transform:rotate(-1.4deg)}.cartaz:nth-child(even){transform:rotate(1.2deg)}
.cartaz::before{content:"";position:absolute;top:-8px;left:50%;width:16px;height:16px;border-radius:50%;background:#b3392e;border:2px solid #7c241c}
.cartaz b{font-size:16px}.cartaz .n{font-size:26px}
.painel{background:#fdfaf2;border:2px solid #4a463c;border-radius:8px;padding:16px}
button.acao{background:#31597f;color:#fff;border:0;padding:9px 14px;border-radius:6px;cursor:pointer;font-family:inherit}
@media(max-width:760px){main{grid-template-columns:1fr}}
</style></head><body>
<header><h1>🗳️ ARA 985 — Democracia Digital</h1>
<p class="sub">Praça pública da consulta simulada: urna transparente, mural de propostas e auditoria por cadeia de hashes.</p>
<span class="aviso">SIMULAÇÃO ROTULADA — votos de brinquedo, não é eleição real.</span></header>
<section class="praca" aria-label="Praça com urna transparente">
<div class="predio" style="left:4%;width:110px;height:170px"></div>
<div class="predio" style="left:20%;width:80px;height:130px"></div>
<div class="predio" style="right:6%;width:120px;height:185px"></div>
<div class="arvore" style="left:10%"></div><div class="arvore" style="right:14%"></div>
<div class="lacre">lacre de brinquedo · cadeia auditável</div>
<div class="urna"><div class="slot"></div><div class="cedulas" id="cedulas"></div></div>
</section>
<main>
<section><h2>Mural de propostas — clique para votar (brinquedo, só nesta página)</h2>
<div class="mural" id="mural">carregando…</div></section>
<aside class="painel"><h2>Apuração simulada</h2><p id="resumo">carregando…</p>
<p id="bairros"></p>
<button class="acao" id="recarregar">Recarregar demo do servidor</button></aside>
</main>
<script>
let estado=null;
function desenhar(){
  const r=estado;
  document.getElementById('mural').innerHTML=r.propostas.map(p=>
    '<button class="cartaz" data-id="'+p.id+'"><b>'+p.id+' — '+p.titulo+'</b><br><span class="n">'+p.votos+'</span> votos ('+p.pct+'%)<br><small>'+p.tema+'</small></button>').join('');
  document.querySelectorAll('.cartaz').forEach(c=>c.addEventListener('click',()=>{
    const p=r.propostas.find(x=>x.id===c.dataset.id);p.votos++;r.total_votos++;
    r.propostas.forEach(x=>x.pct=Math.round(x.votos/r.total_votos*10000)/100);
    r.propostas.sort((a,b)=>b.votos-a.votos);desenhar();
  }));
  document.getElementById('cedulas').innerHTML=r.cadeia.slice(-9).map(e=>
    '<div class="cedula">'+e.eleitor+' · '+e.proposta+' · #'+e.hash.slice(0,6)+'</div>').join('');
  document.getElementById('resumo').textContent=r.total_votos+' votos de brinquedo · vencedora simulada: '+(r.vencedora||'—')+' · cadeia íntegra: '+(r.integra?'sim':'NÃO')+' · hash final '+r.hash_final;
  document.getElementById('bairros').innerHTML=r.bairros.map(b=>
    b.nome+': desvio '+(b.desvio_pp>=0?'+':'')+b.desvio_pp+' p.p.').join('<br>');
}
async function carregar(){estado=await (await fetch('/api/demo')).json();desenhar();}
document.getElementById('recarregar').addEventListener('click',carregar);
carregar();
</script></body></html>
`;
