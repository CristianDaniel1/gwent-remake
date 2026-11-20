# Roadmap

Features planejadas, em ordem de prioridade sugerida. Cada uma tem objetivo, abordagem, o que muda em
cada parte do monorepo, decisões em aberto e como testar. Ao começar uma, siga o
[checklist de feature](#checklist-para-qualquer-feature) no fim deste arquivo.

Esforço: **P** (até 1 dia), **M** (alguns dias), **G** (uma semana ou mais).

| #   | Feature                                                              | Esforço | Depende de   | Status   |
| --- | -------------------------------------------------------------------- | ------- | ------------ | -------- |
| 1   | [Contas de usuário](#1-contas-de-usuário)                            | G       | —            | ✅ Feito |
| 2   | [Mutadores no online](#2-mutadores-no-online)                        | P       | —            | ✅ Feito |
| 3   | [Estatísticas e conquistas](#3-estatísticas-e-conquistas)            | M       | 1 (opcional) |          |
| 4   | [Quebra-cabeças](#4-quebra-cabeças)                                  | M       | —            | ✅ Feito |
| 5   | [Desafio diário](#5-desafio-diário)                                  | P       | 4 (opcional) | ✅ Feito |
| 6   | [Bot mais forte (ISMCTS)](#6-bot-mais-forte-ismcts)                  | M       | —            | Testado  |
| 7   | [Campanha (taverna)](#7-campanha-taverna)                            | G       | 13           |          |
| 8   | [Código de baralho](#8-código-de-baralho)                            | P       | —            | ✅ Feito |
| 9   | [Emotes no multiplayer](#9-emotes-no-multiplayer)                    | P       | —            | ✅ Feito |
| 10  | [Torneio entre amigos](#10-torneio-entre-amigos)                     | G       | 1            |          |
| 11  | [Tutorial interativo](#11-tutorial-interativo)                       | M       | 4            | ✅ Feito |
| 12  | [Celular e PWA](#12-celular-e-pwa)                                   | M       | —            | ✅ Feito |
| 13  | [Coleção de cartas e modo livre](#13-coleção-de-cartas-e-modo-livre) | G       | 1            |          |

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

**Objetivo:** página de estatísticas (vitórias por facção, cartas mais jogadas, duração média) e
conquistas ("vença sem usar o líder", "ganhe uma rodada com 100+ pontos").

- As partidas salvas têm seed + ações: as estatísticas podem ser **calculadas reproduzindo** as
  partidas com o engine (no server, sob demanda e com cache), sem guardar contadores separados.
- Conquistas: funções puras `(estadoFinal, eventos, lado) => boolean` num registro (como as
  mecânicas), avaliadas pelo `MatchRecorder` ao gravar; tabela `Achievement(userId, id, unlockedAt)`.
- Sem servidor: dá para calcular as locais a partir dos replays guardados no navegador (se a
  feature guardar os últimos N replays localmente).

## 4. Quebra-cabeças

> ✅ **Feito** ([ADR 010](adr/010-quebra-cabecas-tutorial-e-desafio-diario.md)). `scenario()` virou API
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

**Objetivo:** chaveamento (eliminatória) com várias salas.

- Modelo `Tournament` + `TournamentMatch`; o anfitrião cria e compartilha um código; as partidas da
  rodada viram salas normais; o vencedor avança automaticamente (o `MatchRecorder` avisa).
- Depende de contas (feature 1) para saber quem é quem entre as partidas.

## 11. Tutorial interativo

> ✅ **Feito** ([ADR 010](adr/010-quebra-cabecas-tutorial-e-desafio-diario.md)). 3 lições em
> `data/tutorial.json`; cada passo explica ou espera uma jogada (`ActionPattern`), e o tabuleiro só
> oferece essa jogada (`actionFilter` no store do jogo), com a carta destacada.

**Objetivo:** ensinar as regras jogando.

- Uma sequência de quebra-cabeças (feature 4) com textos e destaques na interface ("clique nesta
  carta", "agora na fileira de cerco"). Os passos podem esperar ações específicas do engine.

## 12. Celular e PWA

> ✅ **Feito** ([ADR 011](adr/011-pwa-e-experimento-ismcts.md)). `vite-plugin-pwa` com manifesto (tela cheia,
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

**Objetivo:** como no Gwent original, a conta tem uma coleção e ganha cartas jogando. Antes de cada
partida o jogador escolhe entre jogar com **qualquer carta (modo livre)** ou **só com as cartas que
conseguiu (modo coleção)**. Sem conta, só existe o modo livre.

Proposta (a confirmar antes de implementar):

- **Coleção inicial:** as cartas dos baralhos prontos, para montar um baralho de cada facção desde
  o começo.
- **Como ganhar cartas:**
  - cada vitória contra o computador, conferida pelo servidor ao gravar a partida, dá uma carta
    sorteada que a conta ainda não tem (mais chance de carta rara no Difícil);
  - conquistas (feature 3) dão cartas especiais, heróis e líderes, como as missões do Witcher 3;
  - a primeira vitória do dia no desafio diário dá uma carta.
- **Modo coleção:** o montador mostra só as cartas da conta. Contra o computador, o jogador escolhe
  o modo. Numa sala online, o anfitrião escolhe, os dois precisam de conta, e o servidor confere
  cada baralho contra a coleção do dono.
- **Servidor:** tabela de cartas da conta (`profileId`, `cardId`, `count`) e registro das
  recompensas por partida, para que gravar a mesma partida duas vezes não dê duas cartas.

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
