# Como editar a página

Quase tudo que aparece na página mora em **um arquivo só**: `config/perfil.json`.
Não precisa tocar em código pra trocar link, texto ou projeto.

## Campos

| Campo | O que é |
|---|---|
| `nome`, `titulo`, `resumo`, `local` | Cabeçalho da página |
| `sobre` | Parágrafo da seção Sobre |
| `stack` | Lista de ferramentas (vira as etiquetas) |
| `links` | Botões principais: `id`, `rotulo`, `descricao`, `url` |
| `projetos` | Cards de projeto: `id`, `nome`, `descricao`, `url`, `tags` |

## Adicionar um link ou projeto

Copie um item existente dentro de `links` ou `projetos`, troque os valores e
dê um `id` único, curto e sem espaço (ex.: `"instagram"`). O `id` é o que o
registro de cliques usa — se renomear um id que já tem clique, o histórico
dele fica órfão nas estatísticas.

## Foto

Troque `frontend/assets/avatar.jpg` por outra imagem com o mesmo nome
(quadrada fica melhor; a página recorta em círculo).

## Depois de editar

Reinicie o servidor (`npm start`) e recarregue a página. Se o JSON tiver
erro de sintaxe (vírgula faltando, aspas), a API para de responder e a
página cai no conteúdo de reserva embutido no `frontend/app.js` — se a
página mostrar conteúdo velho, confira o JSON primeiro.

## Estatísticas de clique

Com o servidor rodando, abra `/api/estatisticas` no navegador: mostra o
total e a contagem por `id`. Os cliques ficam em `data/cliques.jsonl`
(só id e horário, sem IP nem identificação de quem clicou) e esse arquivo
não vai pro GitHub.
