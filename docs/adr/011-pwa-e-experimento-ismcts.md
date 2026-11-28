# ADR 011: PWA, toque no celular e o experimento com ISMCTS

**Status:** aceito; a PWA (manifesto, service worker e aviso de atualização) foi removida em 2026-11-28

## Contexto

O roadmap pedia jogar no celular e instalar o jogo como app (feature 12), e um bot acima do
Difícil usando ISMCTS (feature 6). O Difícil ([ADR 008](008-dificuldade-do-bot.md)) é uma busca
plana: compara só a próxima jogada, simulando o resto da partida com o bot por regras.

## Decisões

### PWA

- **`vite-plugin-pwa`** gera o manifesto (tela cheia, paisagem, ícones gerados a partir do
  `favicon.svg`) e o service worker. A configuração fica em `apps/web/pwa/pwa.config.ts`.
- **Cache em duas partes.** Código, estilos, HTML e ícones (cerca de 1,3 MB) ficam em cache na
  instalação. Imagens, sons e fontes (cerca de 36 MB) entram em cache na primeira vez em que são
  usados (`CacheFirst`, com limite de itens e de idade). Instalar não baixa 36 MB de uma vez.
- **Atualização com aviso** (`registerType: 'prompt'`): uma versão nova aparece num aviso com
  **Atualizar** e **Depois**, em vez de recarregar sozinha no meio de uma partida.
- **`/api` e `/socket.io` nunca recebem o HTML do app** (`navigateFallbackDenylist`).

### Toque no celular

- Num celular deitado (863×360), o palco 16:9 cabe inteiro, mas "Passar" tem 34×14 px e os ícones
  de sair e de configurações têm 13×13 px.
- Em telas de toque (`pointer: coarse`), esses botões ganham uma área de toque maior por um
  pseudo-elemento (`.touch-target`), sem mudar o visual, e passam do mínimo de 24 px da WCAG 2.2.
- O botão de atalhos de teclado some nessas telas.

### ISMCTS: testado e não lançado

A implementação tinha uma árvore com as jogadas dos dois jogadores. Cada iteração usava um mundo
sorteado e identificava as jogadas pelo que elas fazem (carta, fileira e alvo), para que a jogada
do oponente caísse no mesmo nó em mundos diferentes. O UCB contava a disponibilidade de cada
jogada. As simulações usavam o bot por regras.

Ela foi medida contra o Difícil em partidas alternando lados, com baralhos prontos e líderes
sorteados:

| Partidas                          | Configuração                | Resultado           |
| --------------------------------- | --------------------------- | ------------------- |
| ISMCTS × Difícil, 40              | 600 iterações × 32 amostras | 20 × 20             |
| ISMCTS × Difícil, 40 por variante | 200 iterações × 8 amostras  | 19–25 × 15–21       |
| ISMCTS × Difícil, 110             | 2 s × 1,2 s por jogada      | 49 × 59 (2 empates) |
| Difícil × Difícil, 110            | 2 s × 1,2 s por jogada      | 63 × 47             |

As variantes testaram a constante de exploração (0,9 e 0,4) e um viés para a jogada do bot por
regras. Nenhuma ficou claramente acima do Difícil, e com os tempos do jogo o ISMCTS perdeu. O
nível novo não foi lançado e o código saiu.

## Consequências

- A busca plana do Difícil compara todas as jogadas nos mesmos mundos sorteados, o que reduz o
  ruído. Na árvore, cada jogada vê mundos diferentes, e a informação escondida (a mão do oponente)
  pesa mais que olhar mais jogadas à frente.
- O limite atual é a política de simulação (o bot por regras). Mais tempo ajuda pouco: no Difícil
  contra ele mesmo, 2 s ganharam 57% contra 1,2 s, dentro da margem de ruído para 110 partidas.
  Para um bot mais forte, o próximo passo é uma simulação melhor, não uma árvore maior.
- Não há service worker no modo de desenvolvimento: o e2e continua rodando no `vite dev` sem
  cache. A PWA só aparece no build (`pnpm --filter @gwent/web build` e `preview`).
