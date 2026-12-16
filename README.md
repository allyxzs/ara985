<p align="center"><img src="assets/demo.gif" alt="Urna transparente enchendo de cédulas na praça" width="720"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo ARA 985" width="110"></p>

# ARA 985 — Democracia Digital

**Participação cidadã ampliada com tecnologia confiável — urna transparente, mural na praça e auditoria que qualquer pessoa confere.**

Ferramenta local e privada da família ARA (9xx Inteligência & Pesquisa): uma consulta simulada com propostas fictícias, votação de brinquedo auditável por **cadeia de hashes** (trocar, remover ou reordenar um voto quebra a verificação) e **representatividade por bairro** (peso nos votos × peso populacional). A interface é uma **praça pública com urna transparente e mural de propostas** com alfinetes — clique num cartaz para depositar um voto de brinquedo na página.

> ⚠️ **SIMULAÇÃO ROTULADA:** consulta, propostas e votos são fictícios. Não é eleição real, não coleta voto de ninguém e não substitui processo eleitoral oficial.

![Print da praça com urna transparente](assets/print.png)

## O que faz

- Apura votos de brinquedo por proposta, com percentual e vencedora simulada.
- Cada voto vira um elo da cadeia (FNV-1a sobre o hash anterior + eleitor fictício + bairro + proposta); a verificação recomputa elo a elo.
- Representatividade: participação e desvio (pontos percentuais) de cada bairro fictício.
- Valida voto duplicado e proposta/bairro desconhecidos.
- Determinístico, offline, zero dependências (Node 22+ com type stripping).

## Demo (saída real, consulta fictícia da Praça Central)

```text
ARA 985 — Democracia Digital (praça pública com urna transparente)
SIMULAÇÃO ROTULADA: consulta e votos fictícios de brinquedo — não é eleição real nem coleta voto de ninguém.

Consulta simulada da Praça Central — o que priorizar em 2027?
votos de brinquedo apurados: 30 · cadeia íntegra: sim · hash final: d199d0ca

propostas fictícias (mural da praça):
★ P1 Horta comunitária na praça — 10 votos (33.3%) [verde]
  P2 Iluminação e calçadas do Ribeirinho — 9 votos (30.0%) [infraestrutura]
  P3 Biblioteca aberta até às 22h — 7 votos (23.3%) [cultura]
  P4 Feira de produtores no Porto — 4 votos (13.3%) [economia local]

representatividade por bairro fictício:
  Centro: 12 votos · participação 1.33% da população · peso nos votos 40.0% × peso populacional 36.0% (desvio +4.0 p.p.)
  Ribeirinho: 8 votos · participação 1.14% da população · peso nos votos 26.7% × peso populacional 28.0% (desvio -1.3 p.p.)
  Colina: 6 votos · participação 1.20% da população · peso nos votos 20.0% × peso populacional 20.0% (desvio +0.0 p.p.)
  Porto: 4 votos · participação 1.00% da população · peso nos votos 13.3% × peso populacional 16.0% (desvio -2.7 p.p.)

auditoria de brinquedo: cada voto é um elo da cadeia de hashes;
trocar, remover ou reordenar um voto quebra a verificação.
```

![Gráfico da consulta simulada](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (só biblioteca padrão).

```sh
./bin/ara985 demo                    # consulta fictícia, 30 votos de brinquedo
./bin/ara985 apurar exemplo/consulta.json
./bin/ara985 grafico assets/grafico.svg
./bin/ara985 serve                   # http://127.0.0.1:9850
make check                           # testes + gráfico byte a byte + demo + exemplo
```

Formato do arquivo: `{"titulo":"...","propostas":[{"id":"P1","titulo":"...","tema":"verde"}],"bairros":[{"nome":"Centro","populacao":900}],"votos":[{"eleitor":"morador-001","bairro":"Centro","proposta":"P1"}]}`.

## API local

- `GET /api/health` → `{"ok":true,"agente":"ara985","porta":9850,...}`
- `GET /api/demo` → resultado da demo em JSON
- `POST /api/apurar` → mesmo formato do arquivo de exemplo

## Testes

`node --test tests/*.test.ts` cobre apuração, integridade e adulteração da cadeia (troca/remoção/reordenação), representatividade, validações, gráfico determinístico e servidor (health/página/demo/POST). CI em `ubuntu-24.04` roda testes, demo, exemplo e confere o `grafico.svg` byte a byte.

## Privacidade

Roda só em `127.0.0.1:9850`, sem rede externa, sem CDN, sem telemetria. Nada sai da sua máquina.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
