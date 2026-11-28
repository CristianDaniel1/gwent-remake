# ADR 010: Quebra-cabeças, tutorial e desafio diário

**Status:** aceito; quebra-cabeças e tutorial removidos em 2026-11-28 (só o desafio diário continua)

## Contexto

Três features do roadmap partem de uma mesma ideia: jogar uma posição conhecida em vez de uma
partida sorteada. Os quebra-cabeças e o tutorial começam no meio de uma rodada; o desafio diário é
uma partida comum, mas igual para todos no mesmo dia. Tudo precisa funcionar sem servidor, e o
ranking do desafio não pode confiar no cliente.

## Decisões

- **`scenario()` virou API pública do engine**, com schema Zod (`ScenarioSpecSchema`). Antes ficava
  em `testing/` e importava o `expect` do Vitest pelo `plainDeck`; agora fica em `core/scenario.ts`
  e os testes só reexportam. Ganhou `passed` (o oponente já passou) e `seed`.
- **Quebra-cabeças são conteúdo do engine** (`data/puzzles.json`, como os baralhos prontos),
  validados pelo `PuzzleSchema`. A posição é sempre a **última rodada** (uma gema para cada um): o
  objetivo "vencer a rodada" vira "vencer a partida", e o resultado sai do próprio engine
  (`puzzleOutcome`).
- **O oponente é o bot fácil ou normal**, nunca o difícil: os dois são determinísticos para uma
  fonte aleatória, e a do bot sai da seed do quebra-cabeça (`puzzleBotSeed`), igual no jogo e nos
  testes. O difícil depende do tempo de pensamento no navegador.
- **Verificação por busca exata em vez de rodar o bot difícil:** `solvePuzzle` percorre todas as
  linhas do jogador contra as respostas do bot. O teste garante, para cada quebra-cabeça, que existe
  uma linha vencedora e que passar de cara não resolve. É mais forte que "o bot difícil venceu", que
  pode falhar por acaso ou passar num quebra-cabeça trivial.
- **O tutorial é uma sequência de lições** (`data/tutorial.json`): cada lição é uma posição de
  última rodada mais passos. Um passo só explica (o jogador clica em "Próximo") ou espera uma jogada
  (`ActionPattern`: tipo, carta e fileira). No front, o store do jogo ganhou um `actionFilter`: o
  tabuleiro só oferece a jogada do passo atual (as outras cartas não ficam clicáveis) e o `dispatch`
  também recusa as outras, inclusive pelo teclado. O teste do engine confere que cada passo tem
  exatamente uma jogada possível e que seguir os passos vence.
- **Uma partida local sabe de onde veio** (`origin`: partida comum, quebra-cabeça ou lição). Só a
  partida comum vai para o histórico do servidor e gera replay: as outras não podem ser
  reproduzidas a partir de seed + baralhos.
- **Desafio diário determinístico, sem servidor:** `dailyChallenge(data)` no `shared` gera a seed
  (hash da data em UTC), os dois baralhos prontos e zero ou um mutador. Todo mundo enfrenta o bot
  normal. O progresso do dia fica no navegador.
- **Ranking conferido pelo servidor:** o cliente envia só o perfil e as ações; o servidor refaz o
  desafio a partir da data, reproduz a partida (`MatchReplayer`) e calcula a pontuação (soma das
  margens das rodadas). Só vitórias entram, e só de hoje ou de ontem (uma partida pode terminar
  depois da meia-noite UTC). A melhor pontuação de cada perfil por dia é gravada numa única
  instrução (`INSERT … ON CONFLICT … DO UPDATE … WHERE score < EXCLUDED.score`), sem a corrida de
  "buscar e depois atualizar". O relógio é injetado (`DAILY_CLOCK`) para os testes escolherem o dia.
- **O ranking não expõe ids de perfil** (sem login, o id é a única credencial): quem pede envia o
  próprio id e recebe `isYou` e a própria posição.

## Consequências

- Quebra-cabeças e lições novas são só JSON + textos nos três idiomas; os testes do engine recusam
  posições sem solução, com mais de uma jogada por passo ou fora da última rodada.
- Quem joga o desafio diário de novo enfrenta exatamente a mesma partida (mesma seed e mesmo bot):
  é o que torna a comparação justa, mas também permite decorar a partida.
- O ranking diário depende dos perfis sem login; com contas (feature 1), passa a usar o usuário.
