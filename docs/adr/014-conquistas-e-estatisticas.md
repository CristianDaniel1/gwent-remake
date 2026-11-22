# ADR 014: Conquistas e estatísticas

**Status:** aceito

## Contexto

A coleção (ADR 013) deixou 13 líderes sem forma de serem ganhos. As conquistas dão esses líderes e,
junto com as estatísticas, mostram ao jogador como ele joga. As partidas gravadas têm seed, baralhos
e ações, então tudo pode ser calculado reproduzindo-as com o engine.

## Decisões

- **Fatos da partida.** O engine resume uma partida terminada, do ponto de vista de um jogador, em
  `MatchFacts`: origem (`bot`, `online`, `daily`), facções, resultado, placar de cada rodada, se o
  líder foi usado, espiões jogados e cartas jogadas. O servidor calcula os fatos uma vez, ao gravar
  a partida, e guarda numa coluna JSON (`Match.facts` e `DailyEntry.facts`). Conquistas e
  estatísticas leem só essa coluna, sem reproduzir o histórico a cada pedido.
- **Conquistas no engine.** Cada conquista é `{ id, faction?, reward?, goal, progress(fatos[]) }`,
  uma função pura sobre os fatos de todas as partidas da conta. Assim "vença uma partida sem usar o
  líder" (meta 1) e "vença 5 partidas com Monstros" (meta 5) usam o mesmo formato, e a tela mostra o
  progresso de graça. São 17: 4 gerais e 13 de facção, cada uma de facção dá um líder dela.
- **Quando se avalia.** Depois de gravar uma partida contra o computador, online ou de desafio
  diário, e ao abrir a página de conquistas. O servidor grava a conquista e dá o líder na mesma
  transação; a chave `(profileId, id)` garante que nem a conquista nem a carta saem duas vezes, mesmo
  com dois pedidos ao mesmo tempo.
- **Partidas antigas contam.** Partidas gravadas antes das conquistas não têm fatos. Na próxima
  avaliação, o servidor as reproduz com o engine (até 200 por pedido) e guarda os fatos. Uma partida
  que não pode mais ser reproduzida fica de fora e o erro vai para o log.
- **Desafio diário.** O ranking guarda só a melhor vitória de cada dia, então cada dia conta como uma
  partida (com os fatos da melhor vitória). Reenviar a mesma vitória não soma partidas.
- **Limite.** Conquistas e estatísticas usam as últimas 500 partidas e os últimos 500 desafios.
  Conquistas já obtidas ficam no banco, então o limite não tira nada de ninguém.
- **Só com conta.** Sem conta, a página convida a criar uma.
- **Aviso.** A resposta de gravar uma partida (e de enviar um desafio) traz as conquistas
  desbloqueadas, e a tela final mostra cada uma com o líder ganho. No online a gravação acontece no
  servidor depois da partida, então o jogador vê as conquistas na página, não na tela final.

## Consequências

- O módulo de conquistas lê as colunas de fatos das tabelas de partidas e de desafio diário
  diretamente, e grava a carta do líder na tabela da coleção na mesma transação da conquista. É um
  acoplamento no banco, aceito para que a recompensa seja dada uma vez só.
- Mudar o formato de `MatchFacts` exige migrar os fatos guardados (ou apagá-los, para que sejam
  recalculados). Fatos que não passam no schema são ignorados.
- Mudar a regra de uma conquista vale para as próximas avaliações; quem já a obteve fica com ela.
