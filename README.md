# Links — João Victor

Minha página pessoal de links e projetos. Começou como um linktree simples
em HTML puro — três botões e uma imagem de fundo de quase 8 MB — e eu
reescrevi do zero quando ela virou a porta de entrada do meu portfólio:
agora tem backend próprio, conteúdo editável sem mexer em código e
registro de cliques pra eu saber o que as pessoas realmente abrem.

Sou dev e analista de processos e dados, de Juazeiro do Norte/CE. Trabalho
com SQL, Power BI, Excel e Python, e curso ADS na UNIFAP. A página reflete
isso: links de contato, sobre, stack e os projetos que mostram o trabalho
— conciliação em SQL, automação em Python, dashboard em Power BI, um
protótipo de fila pra clínicas e a página da confeitaria da Rebeca Rolim.

## Como rodar

Precisa só do Node 18+. Não tem dependência pra instalar.

```bash
npm start        # sobe em http://localhost:3000
npm test         # testes do servidor (node:test, porta efêmera)
```

Porta diferente: `PORT=8080 npm start`.

## Como funciona

- `config/perfil.json` — todo o conteúdo da página: nome, sobre, stack,
  links e projetos. Editar a página é editar esse arquivo.
- `backend/server.js` — servidor Node só com módulos nativos. Serve o
  frontend e a API: `GET /api/perfil`, `POST /api/cliques`,
  `GET /api/estatisticas`.
- `frontend/` — HTML, CSS e JS separados, sem framework. Busca o perfil
  na API; se ela não responder, usa um conteúdo de reserva embutido.
- `data/cliques.jsonl` — cliques registrados (id + horário, sem IP nem
  identificação), fora do git.

Detalhe em [`docs/como-editar.md`](docs/como-editar.md) e as decisões em
[`docs/arquitetura-e-decisoes.md`](docs/arquitetura-e-decisoes.md).

## Decisões que valem registrar

- **Zero dependências** de propósito: página de links não justifica
  framework nem etapa de build, e assim não quebra com atualização de
  pacote.
- **O fundo pesado saiu.** A versão antiga carregava um PNG de ~8 MB.
  Hoje é cor sólida escura, combinando com meu banner do LinkedIn, e a
  página abre instantânea no 4G.
- **Clique registrado sem rastrear ninguém**: só o id do link e o
  horário. Estatística pra mim, não vigilância pra quem visita.
- **Fallback incompleto de propósito**: se a API cair, a página mostra
  GitHub, LinkedIn e projetos, mas não o WhatsApp — o número fica só no
  config do servidor, não duplicado no código do front.

## Limitações

- Cliques em arquivo local servem pra um servidor só; escalar pediria
  banco de dados.
- Não tem painel de edição — é JSON na mão. Pra página pessoal, basta.
- O conteúdo de reserva do frontend pode atrasar em relação ao config se
  eu esquecer de atualizar os dois.
