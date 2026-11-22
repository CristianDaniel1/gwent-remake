# ADR 015: Torneio entre amigos

**Status:** aceito

## Contexto

Amigos querem disputar um chaveamento eliminatório usando as salas online que já existem, com as
mesmas regras (mutadores e modo de cartas) em todas as partidas. Todos os participantes precisam
de conta, para saber quem é quem entre uma partida e outra.

## Decisões

- **Banco.** `Tournament` (código, anfitrião, vagas, regras, status, campeão), `TournamentPlayer`
  (contas inscritas) e `TournamentMatch` (rodada, posição, jogador de cima e de baixo, vencedor,
  como foi decidida, quando ficou pronta e quando cada jogador entrou na sala). O código do torneio
  usa o mesmo alfabeto do código de sala.
- **Chaveamento.** As vagas (4 ou 8) são o máximo de inscritos. Ao começar, o tamanho do chaveamento
  é a menor potência de 2 que cabe os inscritos. Assim só a primeira rodada tem passes diretos, e
  nenhuma partida fica sem jogadores. Os jogadores são embaralhados no servidor; o chaveamento
  inteiro (todas as rodadas) é criado de uma vez, e os passes diretos já são decididos.
- **Regras puras.** `buildBracket` e `decideMatch` (em `helpers/bracket.ts`) não tocam no banco: o
  vencedor vai para a partida `(rodada + 1, posição / 2)`, do lado de cima se veio de uma posição
  par. A partida seguinte fica pronta quando conhece os dois jogadores, e decidir a final define o
  campeão. O repositório aplica a mudança numa transação com o torneio travado (`FOR UPDATE`), para
  que dois resultados ao mesmo tempo não se sobrescrevam.
- **Cada confronto é uma sala normal.** O cliente manda `tournament:play` com o id da partida. O
  torneio confere que a conta joga aquela partida e que ela está pronta; o jogador de cima senta
  em p1 e o de baixo em p2. O primeiro a chegar cria a sala; a partida começa quando o segundo
  entra. Numa sala de coleção, o baralho é conferido como nas outras salas.
- **Resultado.** O servidor é dono do estado da sala, então o resultado vem do próprio fim da
  partida, sem reproduzir nada: a sala avisa o torneio (`TournamentReporter`) com o vencedor. A
  partida também vai para o histórico de cada jogador, como qualquer partida online.
- **Melhor de 1, empate repete.** Todos os confrontos, final incluída, são de uma partida. Num empate
  o torneio não muda e a revanche da mesma sala vale como a nova partida. Depois de uma partida com
  vencedor, a sala não aceita revanche: a tela final leva de volta ao torneio.
- **Desistências.** O anfitrião pode dar W.O. em qualquer partida pronta. Um jogador que entrou na
  sala pode ganhar por W.O. se o oponente não entrou até 10 minutos depois de a partida ficar pronta
  (conferido pelo servidor na hora do pedido, sem temporizador).
- **Página ao vivo por consulta periódica.** A página do torneio busca o chaveamento a cada 3 s
  enquanto ele não termina, em vez de um canal Socket.IO próprio. O estado fica no banco, as
  mudanças são raras e a consulta é barata; não há assinaturas para gerenciar no servidor.

## Consequências

- Se o servidor reiniciar no meio de uma partida, a sala some (as salas ficam em memória), mas o
  torneio continua no banco: os jogadores entram de novo e jogam a partida outra vez.
- Um jogador que sai da sala fecha a sala para o outro; a partida continua pronta e pode ser jogada
  de novo.
- Um torneio que ninguém começa fica aberto para sempre. Se isso incomodar, dá para apagar torneios
  abertos antigos com uma tarefa agendada.
