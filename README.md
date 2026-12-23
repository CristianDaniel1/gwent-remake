# <img src="apps/web/public/favicon.svg" alt="" width="36" align="absmiddle" /> Gwent Remake

Remake do Gwent do The Witcher 3 em React + TypeScript: partidas contra o computador (três níveis de
dificuldade e regras especiais), campanha, desafio diário, multiplayer com espectadores, torneios
entre amigos, coleção de cartas, conquistas, replays e histórico.

[![Partida disputada contra o computador, 60 a 56, com a carta Olgierd von Everec ampliada e a descrição das habilidades dela](docs/images/board.jpg)](https://gwent-remake.vercel.app)

<table>
  <tr>
    <td width="33%"><img src="docs/images/menu.jpg" alt="Menu inicial" /></td>
    <td width="33%"><img src="docs/images/deck-builder.jpg" alt="Montador de baralho dos Reinos do Norte" /></td>
    <td width="33%"><img src="docs/images/card-details.jpg" alt="Carrossel de detalhes das cartas da mão, com Ciri no centro" /></td>
  </tr>
  <tr>
    <td align="center">Menu</td>
    <td align="center">Montador de baralho</td>
    <td align="center">Detalhes das cartas</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/images/campaign.jpg" alt="Campanha da taverna com 3 de 8 oponentes vencidos e os próximos como cartas viradas para baixo" /></td>
    <td width="33%"><img src="docs/images/daily.jpg" alt="Desafio diário com a comparação dos dois baralhos, tentativas e melhor margem" /></td>
    <td width="33%"><img src="docs/images/replay.jpg" alt="Replay com linha do tempo, marcas das rodadas e a sugestão do bot" /></td>
  </tr>
  <tr>
    <td align="center">Campanha da taverna</td>
    <td align="center">Desafio diário</td>
    <td align="center">Replays</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/images/tournament.jpg" alt="Chaveamento de um torneio de 4 jogadores" /></td>
    <td width="33%"><img src="docs/images/collection.jpg" alt="Coleção de cartas da conta, por facção" /></td>
    <td width="33%"><img src="docs/images/achievements.jpg" alt="Conquistas com progresso e líderes de recompensa" /></td>
  </tr>
  <tr>
    <td align="center">Torneio entre amigos</td>
    <td align="center">Coleção</td>
    <td align="center">Conquistas</td>
  </tr>
</table>

**[Jogar a demo no navegador](https://gwent-remake.vercel.app)**: sem cadastro nem instalação, com as
partidas contra o computador, a campanha e o desafio diário. O que precisa do servidor (contas,
online, torneios, coleção, conquistas e histórico) fica de fora da demo; para ter tudo, veja
[Começando](#começando).

## Recursos

Além do jogo original, o projeto tem:

- **Contra o computador:** três níveis de dificuldade (Fácil, Normal e Difícil, que simula as
  jogadas antes de decidir) e **regras especiais**, como Mãos cheias e Clima persistente.
- **Multiplayer online:** salas por código (com regras especiais), partida rápida, reações rápidas,
  reconexão ao recarregar a página e **espectadores**. O servidor é a autoridade: valida cada jogada e só envia a cada jogador o que
  ele pode ver.
- **Replays:** linha do tempo com as rodadas, velocidade, troca de lado, a sugestão do bot para cada
  jogada e exportação para arquivo.
- **Desafio diário:** a mesma partida para todo mundo no dia, com ranking conferido pelo servidor.
- **Coleção de cartas:** com uma conta, cada vitória contra o computador dá a próxima carta da
  trilha da facção; jogue com qualquer carta ou só com as que você tem, também no online.
- **Conquistas e estatísticas:** metas por facção que dão os líderes que faltam na coleção, e
  vitórias por facção, cartas mais jogadas e médias das partidas.
- **Campanha da taverna:** 8 oponentes com baralhos, regras e estilos de jogo próprios; cada um
  vencido pela primeira vez dá o herói que ele usa.
- **Torneio entre amigos:** chaveamento eliminatório de 4 ou 8 vagas, com as regras e o modo de
  cartas escolhidos pelo anfitrião; cada confronto é uma partida online.
- **Código de baralho:** compartilhe um baralho como um texto curto (`NR-24-…`).
- **Histórico** de partidas no servidor, que reproduz cada partida para conferir o resultado.
- **Teclado, controle de videogame e acessibilidade** (leitores de tela e navegação sem mouse).
- **Celular:** joga com o aparelho em pé ou deitado; em pé, o tabuleiro e as páginas se reorganizam para
  a tela alta. Os botões da partida têm áreas de toque maiores.
- **Três idiomas:** português, inglês e espanhol.
- **Testes automatizados:** unitários, de API e e2e.

## Requisitos

- Node 22+ e pnpm (`npm i -g pnpm`)
- Opcional: Docker Desktop (servidor: contas, multiplayer, torneios, coleção, conquistas, histórico)

## Começando

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

Sem servidor, o jogo funciona inteiro contra o computador e salva tudo no navegador.

### Servidor (opcional)

Com o Docker aberto:

```bash
pnpm db:setup                                # .env + PostgreSQL (porta 5433) + migrações
pnpm --filter @gwent/server db:seed          # opcional: conta "demo" (senha demo-password) com os decks prontos
pnpm dev:all                                 # front (5173) + API (http://localhost:3000/api)
```

Adminer (ver o banco) em http://localhost:8080. `pnpm db:down` para tudo.

**Variáveis de ambiente.** O `pnpm db:setup` cria dois arquivos `.env` a partir dos `.env.example`
(nenhum `.env` vai para o git):

| Arquivo            | Variáveis                                                                                                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env`             | Postgres e Adminer no Docker: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `ADMINER_PORT`                                                                                                |
| `apps/server/.env` | API: `DATABASE_URL` (montada com os valores do `.env` da raiz), `PORT`, `WEB_ORIGIN` (origem liberada no CORS), `AUTH_RATE_LIMIT` (tentativas de login por minuto), `TRUST_PROXY` (proxies na frente do servidor) |

Os valores padrão (`gwent`/`gwent`, porta 5433) servem só para desenvolvimento. Para trocar, copie
`.env.example` para `.env` e edite **antes** do primeiro `pnpm db:setup`. O Postgres só aplica
usuário e senha quando cria o volume; para trocar depois, `docker compose down -v` (apaga o banco
local), apague o `apps/server/.env` e rode `pnpm db:setup` de novo.

## Como jogar

- **Menu → Jogar contra o computador** abre o montador de baralho; **Iniciar jogo** começa.
  Em **Opções da partida** ficam a **dificuldade** — Fácil (às vezes joga uma carta qualquer), Normal
  (equilibrado: avalia cada carta antes de jogar) ou Difícil (simula as jogadas antes de decidir; ~1 s por jogada) — as
  **Cartas** (todas ou só a sua coleção) e as **regras especiais**: Mãos cheias (12 cartas), Sem
  líderes, Inspiração (+1 numa unidade a cada jogada) e Clima persistente.
- **Mouse:** clique numa carta da mão e depois na fileira/alvo destacado. Clique numa carta do
  tabuleiro (ou no cemitério), clique direito em qualquer carta ou tecla **V** para ver em detalhe.
- **Teclado:** ←/→ (ou A/D) andam pela mão, Enter seleciona/joga, ↑/↓ trocam o alvo, Esc cancela,
  **segure P** (1 s) para passar, L usa o líder, **H** mostra todos os atalhos.
- **Controle** (Xbox, PlayStation etc.): direcional move, A confirma, B cancela, **segure X** para
  passar, Y mostra detalhes, LB/RB andam pela mão, LT/RT usam o líder, Back/Start mostram os atalhos.
  Nos menus, o direcional move o foco e A clica.
- **Código do baralho** (no montador) mostra o código do baralho atual para copiar e carrega um
  baralho colando o código de outra pessoa.
- **Desafio diário:** a mesma partida para todos no dia (seed, baralhos e regras saem da data).
  Tente quantas vezes quiser; o navegador guarda as tentativas e a melhor margem.
- **Menu:** a tela inicial tem Jogar contra o computador, Campanha, Desafio diário, Jogar online e
  Configurações. **Jogar online** abre a segunda parte do menu, com as salas online e o que usa a
  conta: Partida online, Torneios, Coleção, Conquistas, Histórico e Conta (Esc ou **Voltar** retorna).
- **Coleção** (Jogar online, com conta): cada facção tem uma trilha fixa de cartas. Cada vitória contra o
  computador com um baralho dela dá a próxima carta, e a primeira vitória do dia no desafio diário
  também dá uma. Em **Opções da partida → Cartas**, escolha **Todas as cartas** ou **Minha coleção**
  (o montador mostra só o que você tem). Nas **Regras da sala**, quem cria a sala online escolhe o
  mesmo; numa sala de coleção os dois precisam de conta.
- **Campanha** (menu): 8 jogadores da taverna, do mais fácil ao mais difícil, cada um com baralho,
  regras e um jeito de jogar (um passa cedo, outro adora espiões, outro clima). Você joga com o
  baralho do montador; cada oponente abre quando o anterior é vencido. Com conta, a primeira vitória
  contra cada um dá o herói que ele usa; sem conta, o progresso fica no navegador e não dá cartas.
- **Conquistas** (Jogar online, com conta): metas medidas sobre as partidas gravadas (contra o computador,
  online e desafio diário), como "vença 5 partidas com Monstros" ou "vença com Scoia'tael sem usar o
  líder". As de facção dão um dos 13 líderes que nenhum baralho pronto tem. A tela final avisa quando
  uma partida desbloqueia uma conquista. A aba **Estatísticas** mostra vitórias por facção, as cartas
  mais jogadas e as médias de rodadas e de cartas por partida.
- `/game?seed=123` repete a mesma partida (útil para reproduzir bugs).
- **Configurações** (menu ou engrenagem): idioma (pt-BR, en, es; navegador em português de Portugal
  usa pt-BR), notificações, sons, volume e música.

### Com o servidor

- **Conta** (Jogar online): crie uma com nome de usuário e senha, ou entre. A conta é opcional: sem ela o
  jogo continua todo liberado. Com ela, **Baralhos no servidor** (no montador) salva e carrega
  baralhos, as partidas terminadas vão para o **Histórico** (o servidor reproduz cada uma para
  conferir o resultado) e, no online, você joga com o nome da conta. Não há recuperação de senha.
  Um perfil criado antes das contas é mantido, com baralhos e histórico, ao criar a conta neste
  navegador.
- **Partida online** (Jogar online): sala com código de 5 letras, entrar pelo código ou partida rápida. Para testar
  sozinho, abra duas abas. Cada jogador só recebe o que pode ver. Em **Regras da sala**, quem cria
  a sala escolhe as regras especiais e o modo de cartas (a partida rápida usa as regras normais); quem entra vê as regras no tabuleiro.
- **Ranking do desafio diário:** com uma conta, cada vitória é enviada; o servidor
  reproduz a partida para conferir e guarda a melhor margem do dia.
- **Reações** (balão no canto esquerdo do tabuleiro): Olá!, Boa jogada!, Obrigado!, Hmm… e Ops!,
  sem texto livre. Aparecem por 2 s sobre o painel do jogador; dá para **silenciar o oponente**.
- **Torneios** (Jogar online, com conta): crie um torneio (nome, 4 ou 8 vagas, regras e modo de cartas) e
  passe o código; os amigos entram pelo código. Ao **Começar**, o chaveamento é sorteado e quem fica
  sem adversário na primeira rodada passa direto. Na página do torneio, **Jogar a partida** abre a
  sala do seu confronto com o baralho atual do montador; a partida começa quando os dois entram. O
  vencedor avança sozinho; um empate é jogado de novo na mesma sala. O anfitrião pode dar W.O., e
  quem entrou na sala pode ganhar por W.O. se o oponente não aparecer em 10 minutos.
- **Assistir:** lista **Partidas ao vivo** no lobby ou **Assistir** com o código. O espectador não vê
  nenhuma mão; os jogadores veem quantas pessoas assistem.

### Replays

Qualquer partida pode ser assistida de novo, jogada por jogada: **Assistir replay** na tela final
(contra o computador, sem servidor) ou ▶ no **Histórico**. Tem linha do tempo com as rodadas,
velocidade, troca de lado, a sugestão do bot para cada jogada e **Exportar replay** (arquivo .json que se
abre em **Histórico → Abrir arquivo de replay**). Atalhos: Espaço/Enter, ←/→, Home/End.

## Scripts

| Comando                               | O que faz                                                            |
| ------------------------------------- | -------------------------------------------------------------------- |
| `pnpm dev` / `pnpm dev:all`           | front / front + servidor em modo desenvolvimento                     |
| `pnpm dev:server`                     | só o servidor em modo desenvolvimento                                |
| `pnpm test` / `pnpm test:watch`       | testes unitários (Vitest)                                            |
| `pnpm e2e` / `pnpm e2e:ui`            | testes e2e (Playwright) / modo interativo                            |
| `pnpm e2e:install` / `e2e:report`     | instalar os navegadores do Playwright / abrir o último relatório     |
| `pnpm verify`                         | formatação, lint, tipos, testes unitários e build (o mesmo que o CI) |
| `pnpm verify:all`                     | `verify` + e2e                                                       |
| `pnpm lint` / `pnpm format`           | ESLint / Prettier (`format:check` só confere)                        |
| `pnpm typecheck` / `pnpm build`       | TypeScript / build de produção                                       |
| `pnpm db:setup` / `db:up` / `db:down` | preparar / subir / parar o Postgres no Docker                        |

Como rodar e escrever testes, depurar falhas e o que o CI faz: [docs/testes.md](docs/testes.md).

## Estrutura

```
apps/web          React 19 (React Compiler) + Vite + Tailwind + Zustand + Motion + TanStack Query
apps/server       NestJS + Prisma 7 + PostgreSQL (Docker) + Socket.IO
packages/engine   regras do jogo e bot (TypeScript puro, determinístico)
packages/shared   schemas Zod compartilhados (baralho, API, socket)
packages/config   tsconfig base
e2e/              testes Playwright (specs, page objects e fixtures)
scripts/          preparação do servidor e leitura dos .env
docs/             guias do frontend, de mecânicas e de testes, e imagens do README
```

### Front (`apps/web/src`)

```
app/              router, providers e tela de erro
pages/            páginas que juntam várias features (ex.: a conta, com coleção e conquistas)
features/<nome>/  cada funcionalidade com suas telas, hooks, stores, queries (api/) e regras (lib/)
shared/           o que não é de nenhuma feature: UI base, cliente HTTP, i18n, rotas, áudio, controle
```

- **Dependências em uma direção:** `app` e `pages` usam features, features usam `shared`, e uma
  feature só importa outra pelo `index.ts` dela. O ESLint confere essas fronteiras.
- **Dados do servidor** ficam no TanStack Query, na feature dona de cada recurso; tudo da conta fica
  sob a chave `['account', id]`, que o logout apaga de uma vez. **Estado da interface** fica em
  stores Zustand.
- **Rotas** vêm de `shared/constants/routes.ts` (`ROUTES`), usado pelo router e pelas navegações.
- **Desempenho:** o React Compiler memoiza componentes e hooks (sem `useMemo`/`useCallback` manuais);
  cada página é carregada sob demanda, os idiomas também (só o ativo e o de reserva), e as animações
  depois da primeira tela. O bot difícil pensa num Web Worker.

## Documentação

- [docs/frontend.md](docs/frontend.md): organização do app web, estado, convenções e testes do frontend.
- [docs/mecanicas.md](docs/mecanicas.md): como adicionar cartas, habilidades, líderes e mutadores.
- [docs/testes.md](docs/testes.md): testes unitários, e2e e CI.

## Contribuindo

Commits seguem [Conventional Commits](https://www.conventionalcommits.org/) (`feat: ...`,
`fix: ...`), conferidos pelo commitlint. Antes de cada commit, ESLint e Prettier rodam nos arquivos
alterados; antes de cada push, `pnpm typecheck && pnpm test`. Código, comentários e testes em inglês.

## Créditos

Baseado em **Gwent Classic**:
[gwent-classic-multiplayer](https://github.com/Wanesia/gwent-classic-multiplayer), fork de
[gwent-classic](https://github.com/asundr/gwent-classic) por Arun Sundaram.
O código original serviu de base: as regras do jogo e o bot (nível Normal) partem da lógica dele, e
os dados das cartas, os baralhos prontos e as traduções foram convertidos dele. Sobre essa base, o
projeto foi reorganizado (TypeScript, regras separadas da interface, servidor próprio) e ganhou os
[recursos](#recursos) listados acima. Detalhes e licença em
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Artes, sons e música pertencem à **CD PROJEKT** e vêm do projeto original
(`apps/web/public/assets/`). Estão aqui só para fins acadêmicos e não comerciais. Este projeto não
tem relação com a CD PROJEKT.
