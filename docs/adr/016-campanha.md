# ADR 016: Campanha da taverna

**Status:** aceito

## Contexto

Como os jogadores de Gwent do Witcher 3, a campanha é uma sequência de oponentes com baralhos e
estilos diferentes. Cada um vencido pela primeira vez dá uma carta especial: os 8 heróis que nenhum
baralho pronto, trilha ou conquista dá.

## Decisões

- **Oponentes no engine.** `data/campaign.json` lista os 8 oponentes em ordem: o baralho pronto de
  onde o baralho dele parte, o líder, as cartas extras (o herói da recompensa entre elas), a
  dificuldade, os mutadores, a personalidade e a recompensa. O engine monta o baralho e os testes
  conferem que cada baralho é válido, que as recompensas são exatamente os heróis que faltavam e que
  a dificuldade nunca cai de um oponente para o seguinte.
- **Personalidade = multiplicadores.** O bot por regras dá um peso a cada jogada possível. Uma
  personalidade multiplica o peso de cada tipo de jogada (`unit`, `spy`, `weather`, `special`,
  `leader`, `pass`); 1 mantém o bot normal. Fácil e normal aplicam os multiplicadores direto; o
  difícil os usa nas jogadas dele dentro das simulações. Sem personalidade, nada muda no bot.
- **Ordem.** O primeiro oponente está aberto; cada um abre quando o anterior é vencido. A ordem é
  conferida só no cliente: o servidor não sabe se a partida foi jogada por uma pessoa (ADR 013),
  então conferir a ordem lá não protegeria nada.
- **Mesmo caminho das partidas contra o computador.** A partida da campanha é gravada como qualquer
  partida contra o computador (reproduzida pelo servidor, gravada uma vez só, com a carta da trilha
  na vitória), com o id do oponente (`campaignOpponent`). O servidor confere que p2 usou o baralho
  e os mutadores daquele oponente; se não usou, responde 422.
- **Herói uma vez só.** A primeira vitória grava `CampaignVictory(profileId, opponentId)` e dá o
  herói na mesma transação; a chave impede um segundo herói, mesmo com duas vitórias enviadas ao
  mesmo tempo. A resposta traz `campaignReward`, e a tela final mostra o herói ganho.
- **Sem conta.** A campanha pode ser jogada; o progresso fica no navegador e não há recompensa.
  Com conta, o progresso vem do servidor.
- **Falas.** Nome, apresentação e as falas de vitória e de derrota de cada oponente ficam nos
  arquivos de tradução (`campaign.opponents.<id>`), nos três idiomas.

## Consequências

- Mudar o baralho ou os mutadores de um oponente faz o servidor recusar partidas gravadas no cliente
  antigo durante a atualização (422). Uma nova versão do app resolve; a partida pode ser jogada de
  novo.
- Um novo oponente precisa de uma recompensa nova (uma carta que ninguém dá ainda) ou de nenhuma; o
  teste das recompensas falha se um herói ficar sem fonte ou for dado duas vezes.
