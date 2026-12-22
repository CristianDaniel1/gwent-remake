# Frontend

O app web fica em `apps/web`: React 19 com React Compiler, Vite, TypeScript, Tailwind 4, React
Router, TanStack Query, Zustand, i18next e Motion. As regras do jogo não ficam aqui: o app usa o
engine (`packages/engine`) e os contratos da API (`packages/shared`), sempre pelo `index.ts` deles.

```bash
pnpm dev          # só o app: partidas contra o computador, campanha e desafio diário
pnpm dev:all      # app + servidor (contas, online, torneios; precisa de `pnpm db:setup`)
pnpm dev:demo     # a versão de demonstração, que nunca procura o servidor
```

## Organização

```text
apps/web/src/
├── app/          composição: providers, rotas, query client e tela de erro
├── pages/        páginas que juntam várias features (a da conta)
├── features/     uma pasta por área do jogo
├── shared/       o que é usado por várias features: ui, hooks, lib, i18n, áudio, API
├── styles/       tokens do tema e classes do Tailwind
└── test/         helpers dos testes
```

Dentro de uma feature, cada pasta tem um papel, e só existe quando é necessária:

| Pasta         | Conteúdo                                                           |
| ------------- | ------------------------------------------------------------------ |
| `api/`        | queries e mutations do TanStack Query                              |
| `components/` | componentes da feature                                             |
| `hooks/`      | hooks ligados à feature                                            |
| `store/`      | estado do cliente (Zustand)                                        |
| `lib/`        | funções puras, onde fica a maior parte da lógica e dos testes      |
| `interfaces/` | tipos usados por mais de um arquivo                                |
| `constants/`  | valores escalares: tempos, limites, chaves, classes compartilhadas |
| `data/`       | tabelas e listas estáticas                                         |

### Quem pode importar quem

```text
app e pages → features → shared
```

- Uma feature só importa outra pelo `index.ts` dela, que exporta apenas o que as outras precisam.
- `shared` não importa features. O ESLint falha se uma dessas regras for quebrada.
- Entre features as dependências vão num sentido só. `settings` e `account` são a base, depois vêm
  `collection`, `deck-builder`, `game` e `online`; as demais usam essas. Não crie um ciclo: o ESLint
  não acusa.

## Onde fica cada estado

| Estado                                 | Onde           | Exemplo                              |
| -------------------------------------- | -------------- | ------------------------------------ |
| Dados do servidor                      | TanStack Query | coleção, histórico, torneios         |
| Estado do cliente dividido entre telas | Zustand        | partida, baralhos, configurações     |
| Estado de um componente                | `useState`     | aba aberta, texto digitado           |
| O que precisa sobreviver ao link       | URL            | seção do menu, seed (`/game?seed=7`) |

Não copie dados do servidor para uma store, nem use efeito para calcular o que dá para derivar no
render.

**Salvos no navegador:** `gwent:settings`, `gwent:decks`, `gwent:campaign` e `gwent:daily`
(localStorage) e `gwent:online-token`, o assento na sala (sessionStorage). O que é lido de volta
passa por uma validação, e um valor inválido vira o padrão em vez de quebrar o app.

## Fluxos que vale conhecer

### Partida

1. A página chama `useLocalMatch`, que inicia a partida, joga os turnos do bot e toca os sons.
2. Toda jogada passa por `dispatch`, na `game.store`: o engine valida e devolve o novo estado e os
   eventos.
3. `lib/move-plan.ts` decide o que mostrar (carta em destaque, cartas queimando ou voando) e
   `store/schedulers.ts` encadeia os tempos. Com movimento reduzido, a jogada é aplicada na hora.
4. `Board` desenha qualquer partida: local, online, replay ou assistida. As duas últimas são só
   leitura.

No online, a jogada vai para o servidor e o tabuleiro espera a resposta. O bot difícil pensa num Web
Worker; se ele cair, o cálculo passa para a thread principal, e em último caso o bot faz a primeira
jogada legal.

### Baralhos

Há dois conjuntos: os livres e os limitados à coleção da conta. O campo `pool` da `decks.store` diz
qual está **sendo editado**, não qual vai para a partida. No lobby e nos torneios, use `usePlayDeck`,
que decide pelo modo de cartas e pela conta. A campanha usa o da coleção quando há conta.

### Conta e servidor

- `AccountGate` resolve os estados de uma página que exige conta: carregando, offline, erro e sem
  login. O conteúdo só é montado com o perfil disponível.
- `useProfileQuery` busca um recurso da conta e `useAccountRequest` faz os outros pedidos. Os dois
  encerram a sessão no navegador quando o servidor responde 401.
- Os dados da conta ficam sob a mesma chave de cache, então sair da conta apaga tudo de uma vez.
- Um servidor que estava respondendo só conta como offline depois de falhar três vezes seguidas.
- Numa tela que se atualiza sozinha, teste `data` antes do erro: uma atualização que falha não deve
  apagar o que já estava visível.
- O token do assento só é apagado quando o servidor recusa a sessão. Numa falha de rede ele fica,
  para o jogador conseguir voltar à partida.

### Teclado e controle

O jogo inteiro funciona por teclado e por controle. `useGamepad` move o foco entre os elementos ou,
no tabuleiro e nos carrosséis, envia as teclas equivalentes. Por isso todo elemento interativo
precisa ser um `button`, link ou campo de verdade, e todo diálogo precisa de `role="dialog"`.

## Interface

- **Medidas:** as telas usam `cqw`, que acompanha a largura do palco (`Stage`), e não a da janela. A
  variante `upright:` vale para telas em pé, como a de um celular.
- **Componentes prontos**, em `shared/ui`: `PageLayout`, `PageHeader`, `Modal`, `Carousel`, `Tabs`,
  `ChoiceGroup`, `FilterBar`, `ErrorMessage`, `EmptyState` e `LoadingState`, entre outros. Procure
  ali antes de criar um novo.
- **Classes condicionais** com `cn()`; cores e tamanhos de texto vêm do tema, em `styles/index.css`.
- **Animações** com `m` do Motion (não `motion`), porque os recursos dele são carregados depois da
  primeira tela. Respeite o movimento reduzido.
- **Textos** nunca ficam no código: vão nos três idiomas de `shared/i18n/locales`. O pt-BR é a
  referência que dá tipo às chaves. Para uma chave montada em tempo de execução, use `translateKey`.

## Convenções

- **Memoização:** o React Compiler cuida dela; não use `useMemo` e `useCallback` por padrão.
- **Efeitos:** só para sincronizar com algo externo (timers, eventos, socket). Para ler o valor atual
  dentro de um efeito sem reexecutá-lo, use `useEffectEvent`.
- **Ambiente:** só `shared/config/env.ts` lê `import.meta.env`; o resto importa `IS_DEV`, `IS_DEMO` ou
  `BASE_URL`.
- **Erros:** registre com `reportError('área: ação', error)` e avise o jogador na tela.
- **Comentários:** prefira um nome melhor. JSDoc em funções é bem-vindo.
- **Dados externos** (API, arquivo, storage) são validados com Zod ou uma função equivalente.

### Criar uma página

1. Crie a página na feature e exporte no `index.ts` dela.
2. Adicione o endereço em `shared/constants/routes.ts` e a rota, com `lazy`, em `app/router.tsx`.
3. Monte com `PageLayout` e `PageHeader`; se exigir conta, envolva o conteúdo em `AccountGate`.
4. Adicione os textos nos três idiomas.
5. Escreva o teste da página e inclua-a em `e2e/specs/accessibility.spec.ts`.

## Testes

Esta seção trata do que é próprio do frontend. Comandos, e2e, nomes e CI estão em
[testes.md](testes.md).

### O que testar em cada nível

| O que mudou                              | Teste                                      |
| ---------------------------------------- | ------------------------------------------ |
| Função pura em `lib/`                    | unitário, direto                           |
| Store ou hook com tempo, rede ou estado  | unitário, com `renderHook` ou `getState()` |
| Tela ou componente com interação         | componente, pelo que o jogador vê          |
| Jornada que cruza páginas, ou tempo real | e2e                                        |

Um bug corrigido ganha um teste que falharia sem a correção.

### Helpers

| Arquivo em `src/test/` | Para quê                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `render.tsx`           | `renderWithProviders` e `renderHookWithProviders`, com os mesmos providers do app   |
| `account.ts`           | `mockOnline`, `mockSignedIn`, `mockSignedOut`, `unauthorized` e `TEST_PROFILE`      |
| `msw.ts`               | `apiServer`, para simular respostas da API (por padrão, o servidor está fora do ar) |
| `decks.ts`             | `TEST_DECKS` e `premadeDeck`                                                        |
| `match.ts`             | `playBotMatch`, que joga uma partida inteira e devolve o estado final e as jogadas  |
| `setup.ts`             | roda antes de tudo: idioma pt-BR, MSW e a limpeza depois de cada teste              |

```tsx
describe('HistoryPage', () => {
  it('goes back to the sign-in form when the session is over (401)', async () => {
    mockSignedIn();
    apiServer.use(http.get('*/api/profiles/:id/matches', unauthorized));
    renderWithProviders(<HistoryPage />);
    expect(await screen.findByLabelText('Nome de usuário')).toBeInTheDocument();
  });
});
```

### Regras

- **Teste o comportamento:** procure por papel e nome (`getByRole`, `getByLabelText`), não por classe
  ou estrutura.
- **Interação:** `const user = userEvent.setup()` no começo do teste. `fireEvent` só para o que o
  `user-event` não cobre, como arrastar ou mover um slider.
- **Rede:** simule a resposta com MSW, não a função que faz o pedido. A resposta precisa seguir o
  schema da API: tipar o mock (`const STATS: PlayerStats`) evita um teste que passa pelo motivo
  errado.
- **Tempo:** use `vi.useFakeTimers()` e as constantes do código (`SPOTLIGHT_MS`), nunca uma espera
  real.
- **Limpeza:** o `setup.ts` já restaura configurações, storage, globais e spies depois de cada teste.
  As outras stores ficam por conta do arquivo que as altera, num `afterEach` ou `beforeEach`, nunca
  no fim do teste, que não roda se ele falhar.
- **Versão de demonstração:** `IS_DEMO` é lida na importação, então simule o módulo
  `@/shared/config/env` com `vi.mock` (exemplo em `MenuPage.test.tsx`).

### Rodar e depurar

```bash
pnpm --filter @gwent/web test                            # só o frontend
pnpm exec vitest run apps/web/src/features/online        # uma pasta
pnpm --filter @gwent/web test --sequence.shuffle.tests   # ordem aleatória, para achar testes que dependem de outro
```

Se um teste falhar só na suíte completa, rode o arquivo sozinho. Se ele passar, as causas mais comuns
são a máquina sobrecarregada (as buscas `findBy` esperam 1 segundo) ou estado que vazou de outro
teste, que a ordem aleatória ajuda a achar.
