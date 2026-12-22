# Arquitetura e decisões

```
config/perfil.json   conteúdo da página (a única coisa que muda no dia a dia)
backend/server.js    servidor Node, só módulos nativos
frontend/            HTML + CSS + JS separados, sem framework
tests/               node:test contra o servidor real, em porta efêmera
data/cliques.jsonl   cliques registrados (fora do git)
```

## Como funciona

O servidor entrega o frontend estático e três rotas de API:

- `GET /api/perfil` — devolve o `config/perfil.json`
- `POST /api/cliques` — registra `{ id, em }` no arquivo de cliques;
  id que não existe no config é recusado com 400
- `GET /api/estatisticas` — total e contagem por id

O frontend busca `/api/perfil` e monta a página. Se a API não responder
(HTML aberto do disco, hospedagem só estática), ele usa um conteúdo de
reserva embutido no `app.js` pra página não ficar vazia.

## Decisões

- **Zero dependências.** Uma página de links não precisa de Express nem de
  build. `node backend/server.js` e acabou — nada pra instalar, nada pra
  quebrar em atualização de pacote.
- **Conteúdo separado do código.** Trocar link é editar JSON, não caçar
  HTML. Foi o que mais doía na versão antiga: cada ajuste era mexer no
  `index.html` na mão.
- **Clique sem rastreio.** Registro só id e horário. Quero saber o que as
  pessoas abrem, não quem abriu. Sem IP, sem user-agent, sem cookie.
- **Fallback sem o WhatsApp.** O número fica só no `config/perfil.json`,
  não duplicado no JavaScript do front. Se a API cair, a página mostra
  GitHub, LinkedIn e os projetos — o botão de WhatsApp volta quando o
  servidor volta. Troca consciente: um pouco menos de redundância por não
  espalhar dado pessoal pelo código.
- **Tema escuro combinando com o banner do LinkedIn** (grafite com verde,
  roxo e laranja em doses pequenas), fonte do sistema, sem imagem de fundo
  pesada — a versão antiga carregava um PNG de quase 8 MB pra enfeitar
  uma página de três botões.

## Limitações honestas

- Estatística em arquivo local: funciona num servidor só. Se um dia rodar
  em mais de uma instância ou em hospedagem serverless, o `cliques.jsonl`
  precisa virar banco de verdade.
- Sem painel administrativo: editar é abrir o JSON. Pra uma página pessoal
  isso é suficiente; um CMS seria exagero.
- O fallback do front pode ficar desatualizado se eu editar só o config.
  Ele é rede de segurança, não fonte da verdade.
