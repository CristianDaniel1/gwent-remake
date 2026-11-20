# ADR 012: Contas de usuário

**Status:** aceito

## Contexto

O perfil do servidor era só um nome: o id ficava no navegador e quem tivesse o id usava o perfil de
outra pessoa. A coleção de cartas, as conquistas e o torneio precisam saber quem é quem. A fila
ranqueada foi descartada, e com ela o rating e as temporadas.

## Decisões

- **Nome de usuário e senha, sem e-mail.** O nome tem de 3 a 20 letras, números ou `_` e é único
  sem diferenciar maiúsculas: o banco guarda a forma minúscula em `username` e a forma digitada
  em `name`, que é o nome mostrado. Sem e-mail não há como recuperar a senha, e a tela de criar
  conta avisa isso.
- **Senhas com argon2id** (`@node-rs/argon2`). Nome desconhecido e senha errada dão a mesma
  resposta ("Invalid username or password") no mesmo tempo, porque o servidor confere a senha
  contra um hash falso quando o nome não existe.
- **Sessão em cookie httpOnly** (`gwent_session`, `SameSite=Lax`, `Secure` em produção, 30 dias).
  O cookie guarda um token aleatório e o banco guarda só o SHA-256 dele (tabela `Session`). Assim,
  um vazamento do banco não dá tokens que funcionem, e scripts da página não leem a sessão.
- **Limite de tentativas** em criar conta e entrar (`@nestjs/throttler`, `AUTH_RATE_LIMIT` por
  minuto, padrão 10). O limite é por endereço. Atrás de um proxy, `TRUST_PROXY` diz quantos proxies
  existem, para o servidor ver o endereço de cada jogador e não o do proxy.
- **Sessões vencidas** de uma conta são apagadas quando ela entra de novo.
- **A conta é opcional.** Sem conta, joga-se tudo como antes, contra o computador, os
  quebra-cabeças, o tutorial, o desafio diário local e as salas online com um nome digitado.
  Baralhos no servidor, histórico e ranking do desafio diário pedem a conta. O modo coleção
  (feature 13) também vai pedir.
- **Perfis antigos.** Ao criar a conta, o navegador manda o id do perfil antigo que tinha guardado
  (`claimProfileId`). Se esse perfil ainda não tem nome de usuário, ele vira a conta, com os
  baralhos e o histórico. Um perfil que já é conta nunca é tomado: nesse caso cria-se uma conta
  nova. Ninguém cria mais perfis sem conta.
- **Dono dos dados.** As rotas `profiles/:profileId/...` passam pelo `ProfileOwnerGuard`: 401 sem
  sessão, 403 para o perfil de outra pessoa. O desafio diário usa a conta da sessão em vez de um
  `profileId` no corpo. O replay de uma partida (`GET /matches/:id`) continua público, para poder
  compartilhar o link.
- **Quem está logado:** `GET /auth/session` responde 200 com `{ profile }` ou `{}`. Um 401 para
  quem não tem conta apareceria como erro no console em todas as páginas.
- **Multiplayer:** um middleware do Socket.IO lê o cookie no handshake. Uma conta joga com o nome
  dela e a partida vai para o histórico, sem confiar em `profileId` vindo do cliente. Ao entrar ou
  sair da conta, o lobby abre uma conexão nova no próximo pedido fora de uma sala. Sair da conta
  também faz o servidor esquecer a conta nos sockets daquela sessão, inclusive em outras abas.
- **Uma conta, um lugar na mesa.** A mesma conta não entra nos dois lados de uma sala nem é
  pareada com ela mesma na partida rápida (erro `SAME_ACCOUNT`). Isso evita gravar uma vitória e
  uma derrota da mesma partida no histórico.

## Consequências

- Esquecer a senha significa perder a conta. Se isso incomodar, um e-mail opcional pode entrar
  depois, sem mudar o resto.
- O front em desenvolvimento usa o proxy do Vite (mesma origem), então o cookie vai junto sem
  configuração. Em produção com domínios diferentes, o CORS já aceita credenciais, mas o cookie
  `SameSite=Lax` exige que o site e a API fiquem no mesmo site.
- Os testes de API usam `request.agent` (que guarda o cookie). O teste do limite de tentativas
  sobe uma aplicação com um limite baixo.
