# ADR 013: Coleção de cartas e modo livre

**Status:** aceito

## Contexto

Como no Gwent original, a conta passa a ter uma coleção e ganha cartas jogando. Antes de cada
partida, o jogador escolhe entre jogar com qualquer carta (modo livre) ou só com as cartas que
conseguiu (modo coleção). Sem conta, só existe o modo livre.

## Decisões

- **Coleção inicial = os baralhos prontos.** Todas as cartas dos 10 baralhos prontos (com o maior
  número de cópias em que aparecem) e os líderes deles: 132 cópias de 254, com um baralho completo
  de cada facção desde o primeiro dia. O banco guarda só as cartas ganhas (`CollectionCard`); a
  coleção é a inicial (definida no engine) mais as ganhas, sem passar do limite de cópias.
- **Trilhas fixas em vez de sorteio.** Com sorteio, as últimas cartas que faltam saem cada vez
  menos e uma carta específica pode demorar muito. Cada facção tem uma trilha fixa (`rewardTrack`):
  cada vitória com um baralho dela dá a próxima carta da trilha, e a tela **Coleção** mostra a
  próxima carta e quantas vitórias faltam. As trilhas têm 14 a 24 cartas (100 no total).
  - As cartas neutras, especiais e de clima são distribuídas entre as trilhas, cada carta inteira
    numa trilha só. Assim, avançar uma trilha nunca pula uma recompensa de outra.
  - Dentro da trilha, primeiro vem a primeira cópia de cada carta, das mais fracas para as mais
    fortes (especiais e clima contam como força 5), depois as segundas cópias, e assim por diante.
  - Heróis e líderes que não estão nos baralhos prontos (8 heróis e 13 líderes) ficam fora das
    trilhas. Eles virão das conquistas (feature 3) e da campanha (feature 7).
- **Quando se ganha uma carta.** A vitória é sempre conferida pelo servidor reproduzindo a partida:
  - vitória contra o computador gravada no histórico (com qualquer baralho e dificuldade);
  - primeira vitória do dia no desafio diário (as outras vitórias do dia não dão carta). A partida
    do desafio deixou de ir para o histórico, para não dar duas cartas pela mesma vitória.
- **A mesma partida não é gravada duas vezes.** O histórico guarda uma impressão digital (SHA-256
  de seed, baralhos, mutadores e ações) única por conta. Mandar de novo a mesma partida responde
  409 e não dá outra carta.
- **Modo coleção.**
  - Contra o computador, é uma configuração (Opções da partida → Cartas). O montador mostra só as
    cópias que a conta tem, avisa quando o baralho tem cartas que ela não tem e oferece tirá-las.
  - Online, quem cria a sala escolhe o modo nas regras da sala. Numa sala de coleção, os dois
    precisam de conta (`ACCOUNT_REQUIRED`) e o servidor confere cada baralho contra a coleção do
    dono antes de sentar o jogador (`CARDS_NOT_OWNED`). A partida rápida é sempre livre.
  - O modo livre também dá recompensas: a coleção cresce com qualquer baralho.

## Consequências

- O servidor não sabe se uma partida contra o computador foi jogada por uma pessoa: alguém pode
  gerar partidas com o engine e mandá-las. Entre amigos isso é aceitável. Se virar problema, dá
  para limitar as recompensas por dia sem mudar o resto.
- Mudar a coleção inicial ou a ordem das trilhas muda o que cada conta tem, porque a coleção é
  calculada. Quem já ganhou uma carta não a perde, porque as cartas ganhas ficam no banco.
