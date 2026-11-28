# Roadmap

Features planejadas, em ordem de prioridade sugerida. Cada uma tem objetivo, abordagem, o que muda em
cada parte do monorepo, decisões em aberto e como testar. Ao começar uma, siga o
[checklist de feature](#checklist-para-qualquer-feature) no fim deste arquivo.

Esforço: **P** (até 1 dia), **M** (alguns dias), **G** (uma semana ou mais).

| #   | Feature                                                              | Esforço | Depende de   | Status   |
| --- | -------------------------------------------------------------------- | ------- | ------------ | -------- |
| 1   | [Contas de usuário](#1-contas-de-usuário)                            | G       | —            | ✅ Feito |
| 2   | [Mutadores no online](#2-mutadores-no-online)                        | P       | —            | ✅ Feito |
| 3   | [Estatísticas e conquistas](#3-estatísticas-e-conquistas)            | M       | 1, 13        | ✅ Feito |
| 4   | [Quebra-cabeças](#4-quebra-cabeças)                                  | M       | —            | Removido |
| 5   | [Desafio diário](#5-desafio-diário)                                  | P       | 4 (opcional) | ✅ Feito |
| 6   | [Bot mais forte (ISMCTS)](#6-bot-mais-forte-ismcts)                  | M       | —            | Testado  |
| 7   | [Campanha (taverna)](#7-campanha-taverna)                            | G       | 13           | ✅ Feito |
| 8   | [Código de baralho](#8-código-de-baralho)                            | P       | —            | ✅ Feito |
| 9   | [Emotes no multiplayer](#9-emotes-no-multiplayer)                    | P       | —            | ✅ Feito |
| 10  | [Torneio entre amigos](#10-torneio-entre-amigos)                     | G       | 1            | ✅ Feito |
| 11  | [Tutorial interativo](#11-tutorial-interativo)                       | M       | 4            | Removido |
| 12  | [Celular e PWA](#12-celular-e-pwa)                                   | M       | —            | ✅ Feito |
| 13  | [Coleção de cartas e modo livre](#13-coleção-de-cartas-e-modo-livre) | G       | 1            | ✅ Feito |

## O que falta

As features planejadas estão feitas. Falta só o que está em
[Pendências menores](#pendências-menores). Toda carta da coleção tem como ser ganha: os baralhos
prontos, as trilhas de facção, as conquistas (13 líderes) e a campanha (8 heróis).

---

## 1. Contas de usuário

> ✅ **Feito** ([ADR 012](adr/012-contas.md)). Conta com **nome de usuário** (único, sem diferenciar
> maiúsculas) e senha (argon2id). A sessão fica num cookie httpOnly com validade de 30 dias.
> O jogo continua sem conta. Quem tinha um perfil antigo no navegador fica com os baralhos e o
> histórico ao criar a conta. Baralhos, histórico e ranking do desafio diário passaram a exigir a
> conta dona dos dados. No multiplayer, o servidor lê a conta pelo cookie e usa o nome dela.
> **Decidido não fazer:** fila ranqueada, rating e temporadas.

**Objetivo:** conta com login de verdade, base para a coleção de cartas (13), as conquistas (3) e o
torneio (10). Antes existia só um perfil sem login (um nome; o id ficava no navegador), e qualquer
um com o id podia usar o perfil de outro.

---

## 2. Mutadores no online

> ✅ **Feito.** `room:create` aceita `mutators` (validados no servidor, erro `INVALID_MUTATORS`);
> `RoomView` e `LiveRoom` mostram as regras; a fila rápida não usa mutadores; a revanche mantém as
> regras e o histórico grava os mutadores. No lobby: **Regras da sala**.

**Objetivo:** salas com mutadores. Hoje eles só existem contra o computador.

- `EnterRoomSchema` ganha `mutators` (só quem cria a sala escolhe); a `RoomView` mostra os mutadores
  para quem entra (pelo código ou pela lista ao vivo), antes de a partida começar.
- `RoomsService.startGame` passa os mutadores ao `createGame` e ao `MatchRecorder` (o banco já tem a
  coluna).
- Fila rápida: sem mutadores (ou uma fila por combinação, se fizer sentido).
- Testes: unitário no `RoomsService`; e2e criando sala com mutador e conferindo os selos nos dois.

## 3. Estatísticas e conquistas

> ✅ **Feito** ([ADR 014](adr/014-conquistas-e-estatisticas.md)). O engine resume cada partida em
> `MatchFacts` (guardados com a partida) e mede 17 conquistas sobre eles; as 13 de facção dão os
> líderes que faltavam na coleção, uma vez só. Avaliadas ao gravar partidas contra o computador,
> online e de desafio diário; as partidas antigas são reproduzidas na primeira avaliação. Página
> **Conquistas** com a aba **Estatísticas** (vitórias por facção, cartas mais jogadas, médias) e
> aviso na tela final.

**Objetivo:** página de estatísticas (vitórias por facção, cartas mais jogadas, duração média) e
conquistas ("vença sem usar o líder", "ganhe uma rodada com 100+ pontos").

- As partidas salvas têm seed + ações: as estatísticas podem ser **calculadas reproduzindo** as
  partidas com o engine (no server, sob demanda e com cache), sem guardar contadores separados.
- Conquistas: funções puras `(estadoFinal, eventos, lado) => boolean` num registro (como as
  mecânicas), avaliadas pelo `MatchRecorder` ao gravar; tabela `Achievement(userId, id, unlockedAt)`.
- Sem servidor: dá para calcular as locais a partir dos replays guardados no navegador (se a
  feature guardar os últimos N replays localmente).

**Plano (etapa 4C):**

- **Só com conta.** Conquistas e estatísticas ficam na conta; sem conta, a tela convida a criar uma.
- **Engine:** registro de conquistas como funções puras sobre a partida reproduzida (estado final,
  eventos e lado), com testes por `scenario()`. Algumas contam partidas (ex.: "vença 10 com
  Monstros") e são calculadas sobre o histórico, não sobre uma partida só.
- **Recompensa:** cada conquista de líder dá um dos 13 líderes da tabela acima, da facção ligada a
  ela. O servidor dá a carta na mesma transação em que grava a conquista. Uma conquista nunca é
  dada duas vezes (chave única por conta).
- **Servidor:** tabela `Achievement(profileId, id, unlockedAt)`; avaliação ao gravar uma partida
  (contra o computador, online e desafio diário); `GET /profiles/:id/achievements` e
  `GET /profiles/:id/stats` (vitórias por facção, cartas mais jogadas, duração média), calculadas
  sobre o histórico com um limite de partidas.
- **Front:** página **Conquistas** (lista com as obtidas e o progresso das outras) e **Estatísticas**;
  aviso no fim da partida quando uma conquista é obtida (junto do aviso de carta nova).
- **Partidas antigas:** avaliadas sobre o histórico já gravado (as partidas sem fatos são
  reproduzidas na primeira avaliação).
- **Testes:** unitários das conquistas; API com conquista e carta dadas uma vez só; e2e da página.

## 4. Quebra-cabeças

> **Removido em 2026-11-28** (o código saiu do projeto; `scenario()` continua para os testes).
>
> Antes: ✅ **Feito** ([ADR 010](adr/010-quebra-cabecas-tutorial-e-desafio-diario.md)). `scenario()` virou API
> pública com `ScenarioSpecSchema`; 6 quebra-cabeças em `data/puzzles.json`, sempre na última
> rodada, contra o bot fácil ou normal. Em vez de rodar o bot difícil, um solucionador exato
> (`solvePuzzle`) garante nos testes que cada um tem solução e que passar de cara não resolve.

**Objetivo:** situações montadas ("vença esta rodada com as cartas da mão") com solução.

- O engine já aceita qualquer estado: um quebra-cabeça é um `ScenarioSpec` (o mesmo formato de
  `testing/scenario.ts`, que pode virar API pública) + objetivo + dica, em JSON validado por Zod.
- O "oponente" do quebra-cabeça usa o bot normal (ou ações fixas).
- Verificação automática: um teste roda o bot difícil em cada quebra-cabeça para garantir que tem
  solução.

## 5. Desafio diário

> ✅ **Feito** ([ADR 010](adr/010-quebra-cabecas-tutorial-e-desafio-diario.md)). `dailyChallenge(data)` no
> `shared`; progresso do dia no navegador; ranking em `POST /daily/:date/entries` e
> `GET /daily/:date/leaderboard` (o servidor reproduz a partida; pontuação = soma das margens).

**Objetivo:** todo mundo joga a mesma partida no dia (mesma seed, mesmos baralhos, talvez mutadores).

- Seed = hash da data (UTC); baralhos sorteados da lista pronta com essa seed. Tudo determinístico,
  então funciona sem servidor.
- Com servidor: ranking do dia por placar/margem de vitória; o servidor confere reproduzindo a
  partida (o `MatchReplayer` já faz isso).

## 6. Bot mais forte (ISMCTS)

> **Testado e não lançado** ([ADR 011](adr/011-pwa-e-experimento-ismcts.md)). O ISMCTS não ficou acima
> do Difícil: com os tempos do jogo, fez 49 × 59 em 110 partidas. O limite é a simulação com o bot
> por regras. O próximo passo é uma política de simulação melhor, e só depois uma árvore.

**Objetivo:** um nível acima do Difícil.

- Trocar a busca plana por **ISMCTS** (Information Set Monte Carlo Tree Search): uma árvore sobre o
  que o bot sabe, reaproveitando `determinize` e o worker que já existem.
- Política de simulação: o bot normal (como hoje). Medir contra o Difícil com o mesmo método do
  ADR 008 (partidas alternando lados).
- Opcional: tempo de pensamento configurável.

## 7. Campanha (taverna)

> ✅ **Feito** ([ADR 016](adr/016-campanha.md)). 8 oponentes em `data/campaign.json` (baralho pronto +
> herói, dificuldade crescente, mutadores e personalidade), cada um aberto quando o anterior é
> vencido. A personalidade multiplica os pesos do bot por tipo de jogada (`ai/personality.ts`). A
> partida é gravada como as outras contra o computador, com `campaignOpponent`; o servidor confere o
> baralho e as regras do oponente e dá o herói só na primeira vitória. Sem conta, o progresso fica no
> navegador e não há recompensa.

**Objetivo:** sequência de oponentes com baralhos e "personalidades" (pesos diferentes no bot),
desbloqueando cartas como no Witcher 3.

- Oponentes em JSON (baralho, dificuldade, mutadores, falas); progresso salvo no navegador (e na
  conta, se houver).
- "Personalidade" = multiplicadores nos pesos do bot normal (ex.: agressivo passa menos, gosta de
  espiões): exige expor esses pesos como parâmetros no `ai/turn.ts`.
- **Recompensas:** cada oponente vencido pela primeira vez dá uma carta especial dele para a
  coleção (feature 13), como os jogadores de Gwent do Witcher 3. Com conta, o servidor confere a
  partida antes de dar a carta. Sem conta, a campanha pode ser jogada, mas no modo livre e sem
  recompensa.
- **Ordem no plano:** depois do torneio (10), quando coleção e conquistas já existirem.
- **Recompensas definidas:** os 8 heróis da tabela de [O que falta](#o-que-falta), um por oponente
  (8 oponentes, de dificuldade crescente). Vencer de novo um oponente já vencido não dá outra carta.
- A partida da campanha usa o mesmo caminho das outras partidas contra o computador (gravada uma
  vez, conferida pelo servidor), com a origem `campaign` e o id do oponente.

## 8. Código de baralho

> ✅ **Feito.** `encodeDeckCode`/`decodeDeckCode` no `@gwent/shared` (formato
> `PREFIXO-TOTAL-base64url`, com byte de versão e total de cartas como conferência). No montador:
> **Código do baralho** (copiar e colar).

**Objetivo:** compartilhar um baralho como um código curto (ex.: `NR-24-...`).

- Codificar `DeckList` em bytes (facção, líder, pares id/quantidade) + base64url; decodificar com
  validação pelo `DeckSchema`. Função pura no `shared`, com teste de ida e volta.
- Botões "Copiar código" e "Colar código" no montador.

## 9. Emotes no multiplayer

> ✅ **Feito.** Lista fixa `EMOTE_IDS` no `shared`, evento `room:emote` com ack, intervalo mínimo
> por jogador (`emoteCooldownMs`, 2 s) além do rate limit geral; jogadores e espectadores veem o
> balão; **Silenciar oponente** no menu de reações.

**Objetivo:** reações rápidas ("Boa jogada!", "Hmm…", "Obrigado") sem chat livre.

- Evento `room:emote` com um id de uma lista fixa (sem texto livre = sem moderação); rate limit já
  existe. Balão sobre o painel do jogador por 2 s; opção de silenciar o oponente.

## 10. Torneio entre amigos

> ✅ **Feito** ([ADR 015](adr/015-torneio-entre-amigos.md)). Torneio com código, 4 ou 8 vagas, regras e
> modo de cartas do anfitrião. Ao começar, o chaveamento é sorteado com o tamanho da menor potência
> de 2 que cabe os inscritos (passes diretos só na 1ª rodada). Cada confronto é uma sala normal
> aberta por `tournament:play`; o resultado vem da própria sala. Melhor de 1 (final inclusive), empate
> repete na mesma sala, W.O. pelo anfitrião ou reivindicado após 10 min sem o oponente. A página do
> torneio se atualiza por consulta a cada 3 s.

**Objetivo:** chaveamento (eliminatória) com várias salas.

- Modelo `Tournament` + `TournamentMatch`; o anfitrião cria e compartilha um código; as partidas da
  rodada viram salas normais; o vencedor avança automaticamente (o `MatchRecorder` avisa).
- Depende de contas (feature 1) para saber quem é quem entre as partidas.

**Plano (etapa 4D):**

- **Só com conta**, para todos os participantes.
- O anfitrião cria o torneio com nome, número de vagas (4 ou 8), regras (mutadores) e modo de
  cartas (livre ou coleção); os amigos entram pelo código. Com as vagas preenchidas (ou quando o
  anfitrião começa), o chaveamento é sorteado; vagas vazias viram passe direto.
- Cada confronto vira uma sala normal com as regras do torneio. Melhor de 1 (decidir se a final é
  melhor de 3).
- O vencedor avança quando o servidor grava a partida; empate repete a partida.
- **Desistências:** quem não entra na sala do confronto num prazo perde por W.O.; o anfitrião pode
  dar W.O. manualmente.
- **Front:** página do torneio com o chaveamento ao vivo (Socket.IO) e o botão para entrar na
  partida da vez.
- **Testes:** unitários do chaveamento e do avanço; e2e com 4 contas (pode ser marcado como lento).

## 11. Tutorial interativo

> **Removido em 2026-11-28.**
>
> Antes: ✅ **Feito** ([ADR 010](adr/010-quebra-cabecas-tutorial-e-desafio-diario.md)). 3 lições em
> `data/tutorial.json`; cada passo explica ou espera uma jogada (`ActionPattern`), e o tabuleiro só
> oferece essa jogada (`actionFilter` no store do jogo), com a carta destacada.

**Objetivo:** ensinar as regras jogando.

- Uma sequência de quebra-cabeças (feature 4) com textos e destaques na interface ("clique nesta
  carta", "agora na fileira de cerco"). Os passos podem esperar ações específicas do engine.

## 12. Celular e PWA

> **A PWA foi removida em 2026-11-28**; os ajustes de toque no celular continuam.
>
> Antes: ✅ **Feito** ([ADR 011](adr/011-pwa-e-experimento-ismcts.md)). `vite-plugin-pwa` com manifesto (tela cheia,
> paisagem, ícones gerados do favicon) e service worker: código, estilos e ícones ficam em cache na
> instalação (cerca de 1,3 MB); imagens, sons e fontes entram em cache na primeira vez em que são
> usados. Uma versão nova aparece num aviso com **Atualizar**, para não recarregar no meio de uma
> partida. Em telas de toque, os botões pequenos da partida (passar, sair, configurações) ganham uma
> área de toque maior sem mudar o visual, e o botão de atalhos de teclado some.

**Objetivo:** jogar no celular deitado e instalar como app.

- O palco 16:9 já escala; revisar toques (toque longo = detalhes já funciona), tamanhos mínimos de
  toque e a dica de girar a tela.
- PWA: `vite-plugin-pwa` com cache dos assets (cerca de 36 MB: cachear sob demanda, não tudo na
  instalação).

## 13. Coleção de cartas e modo livre

> ✅ **Feito** ([ADR 013](adr/013-colecao-de-cartas.md)). Coleção inicial com as cartas dos baralhos
> prontos. Cada facção tem uma **trilha fixa** de recompensas (em vez de sorteio): cada vitória
> contra o computador com um baralho dela dá a próxima carta, e a tela Coleção mostra qual é e
> quantas vitórias faltam. A primeira vitória do dia no desafio diário também dá uma carta. Modo
> livre ou coleção nas opções da partida e nas regras da sala online. Cada partida é gravada uma
> vez só, para não dar duas cartas. Heróis e líderes fora dos baralhos prontos ficam para as
> conquistas e a campanha.

**Objetivo:** como no Gwent original, a conta tem uma coleção e ganha cartas jogando. Antes de cada
partida o jogador escolhe entre qualquer carta (modo livre) ou só as que conseguiu (modo
coleção). Sem conta, só existe o modo livre.

---

## Pendências menores

- **Nome de visitante online.** Um jogador sem conta pode digitar o nome de uma conta que já existe.
  Proposta: mostrar "(visitante)" ao lado do nome de quem joga sem conta. Falta decidir.
- **Limite de recompensas por dia.** O servidor não sabe se uma vitória contra o computador foi
  jogada por uma pessoa ([ADR 013](adr/013-colecao-de-cartas.md)). Se virar problema, limitar as
  cartas por dia.
- **Conquistas no online.** A partida online é gravada pelo servidor depois do fim; a tela final não
  avisa as conquistas que ela desbloqueou (só a página Conquistas mostra). Dá para mandar um evento
  `room:achievements` para cada jogador.
- **Bot mais forte (6).** Retomar só com uma política de simulação melhor que o bot por regras
  ([ADR 011](adr/011-pwa-e-experimento-ismcts.md)).

---

## Checklist para qualquer feature

1. **Decidir e registrar:** se a feature tiver uma decisão de arquitetura, escreva um ADR em
   `docs/adr/NNN-titulo.md` (contexto, decisões, consequências).
2. **Engine primeiro:** regras novas entram no `packages/engine` como funções puras, pelo registro
   de mecânicas quando possível (`docs/mecanicas.md`), com testes usando `scenario()`.
3. **Contratos:** dados que cruzam front/servidor ganham schema Zod no `packages/shared`.
4. **Servidor:** controller fino → service → repository; migração Prisma com nome descritivo
   (`pnpm --filter @gwent/server db:migrate`); o servidor nunca confia no cliente (reproduz partidas).
5. **Front:** uma pasta em `apps/web/src/features/<feature>` com `index.ts` exportando só o que outras
   features usam; textos nos **três idiomas** (`common.json` de pt-BR, en e es).
6. **Acessibilidade:** controles com nome acessível, funcionando por teclado e pelo controle.
7. **Testes:** unitários para regras e lógica; componente para telas; e2e para o fluxo principal.
   Nomes em inglês descrevendo o comportamento (`docs/testes.md`).
8. **Documentação:** README (como usar), este roadmap (marcar como feito ou atualizar) e o guia de
   mecânicas, se for o caso.
9. **Verificar:** `pnpm verify:all` antes de abrir o PR.
