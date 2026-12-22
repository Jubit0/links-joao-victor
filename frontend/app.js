// Busca o perfil na API (/api/perfil) e monta a página. Se a API não
// responder — por exemplo, abrindo o HTML direto do disco ou numa
// hospedagem só estática — usa o fallback abaixo pra página não ficar vazia.
// O fallback não traz o WhatsApp de propósito: o número fica só no
// config/perfil.json do servidor, não espalhado pelo código do front.
'use strict';

const FALLBACK = {
  nome: 'João Victor Rolim Fernandes',
  titulo: 'Dev e Analista de Processos e Dados',
  resumo:
    'Trabalho com processos, dados e automação: SQL intermediário, Power BI, Excel avançado e Python. Cursando ADS na UNIFAP, em Juazeiro do Norte/CE.',
  sobre:
    'Sou de Juazeiro do Norte/CE e trabalho na fronteira entre operação e dados: mapeio processo, cruzo base, automatizo o repetitivo e deixo o número conferível. Experiência com melhoria contínua e planejamento, hoje na área administrativa/faturamento, e cursando Análise e Desenvolvimento de Sistemas na UNIFAP.',
  local: 'Juazeiro do Norte/CE',
  stack: [
    'SQL intermediário',
    'Power BI',
    'Excel avançado',
    'Python',
    'Automação de processos',
    'BPMN · Lean · Kaizen',
    'HTML · CSS · JavaScript',
    'Node.js',
  ],
  links: [
    { id: 'github', rotulo: 'GitHub', descricao: 'Projetos e código', url: 'https://github.com/Jubit0' },
    {
      id: 'linkedin',
      rotulo: 'LinkedIn',
      descricao: 'Trajetória profissional',
      url: 'https://www.linkedin.com/in/joão-victor-devfrontend/',
    },
  ],
  projetos: [
    {
      id: 'conciliacao-sql',
      nome: 'Conciliação realizado × cobrado',
      descricao:
        'Consultas SQL que cruzam atendimentos realizados com cobranças e apontam o que ficou sem faturar, órfãs, divergências e glosas. Dados sintéticos.',
      url: 'https://github.com/Jubit0/conciliacao-sql',
      tags: ['SQL', 'Conciliação'],
    },
    {
      id: 'automacao-python-excel',
      nome: 'Automação Python + Excel',
      descricao:
        'Script que consolida CSVs mensais bagunçados num relatório Excel com aba de descartadas e motivo de cada descarte.',
      url: 'https://github.com/Jubit0/automacao-python-excel',
      tags: ['Python', 'Excel', 'Automação'],
    },
    {
      id: 'dashboard-powerbi',
      nome: 'Dashboard de faturamento em Power BI',
      descricao:
        'O mesmo cenário da conciliação em painel: modelo estrela, medidas DAX comentadas e guia pra montar no Power BI Desktop.',
      url: 'https://github.com/Jubit0/dashboard-powerbi',
      tags: ['Power BI', 'DAX'],
    },
    {
      id: 'minha-vez',
      nome: 'Minha Vez — fila e agendamento em clínicas',
      descricao:
        'Protótipo de fila de atendimento e agendamento pensado pra clínica: paciente acompanha a vez, recepção organiza a chamada. Front e back separados, com testes.',
      url: 'https://github.com/Jubit0/minha-vez',
      tags: ['Node.js', 'JavaScript'],
    },
    {
      id: 'rebeca-rolim-confeitaria',
      nome: 'Rebeca Rolim Confeitaria',
      descricao:
        'Página de links e encomendas que fiz pra confeitaria da Rebeca Rolim: catálogo, contato direto e pedido pelo WhatsApp.',
      url: 'https://github.com/Jubit0/rebeca-rolim-confeitaria',
      tags: ['HTML', 'CSS', 'JavaScript'],
    },
  ],
};

function registrarClique(id) {
  // keepalive pra requisição sobreviver à navegação; falha aqui não pode
  // travar o clique de ninguém.
  fetch('/api/cliques', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
    keepalive: true,
  }).catch(() => {});
}

function cartao(item, titulo, descricao) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = item.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.addEventListener('click', () => registrarClique(item.id));

  const rotulo = document.createElement('span');
  rotulo.className = 'rotulo';
  rotulo.textContent = titulo;
  a.appendChild(rotulo);

  if (descricao) {
    const desc = document.createElement('span');
    desc.className = 'descricao';
    desc.textContent = descricao;
    a.appendChild(desc);
  }

  if (item.tags && item.tags.length) {
    const tags = document.createElement('span');
    tags.className = 'tags';
    for (const tag of item.tags) {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tag;
      tags.appendChild(span);
    }
    a.appendChild(tags);
  }

  li.appendChild(a);
  return li;
}

function montar(perfil) {
  document.getElementById('nome').textContent = perfil.nome;
  document.getElementById('titulo').textContent = perfil.titulo;
  document.getElementById('resumo').textContent = perfil.resumo || '';
  document.getElementById('local').textContent = perfil.local || '';
  document.getElementById('sobre').textContent = perfil.sobre || '';

  const stack = document.getElementById('stack');
  stack.replaceChildren(
    ...(perfil.stack || []).map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    })
  );

  const links = document.getElementById('links');
  links.replaceChildren(...(perfil.links || []).map((l) => cartao(l, l.rotulo, l.descricao)));

  const projetos = document.getElementById('projetos');
  projetos.replaceChildren(...(perfil.projetos || []).map((p) => cartao(p, p.nome, p.descricao)));
}

document.getElementById('ano').textContent = new Date().getFullYear();

fetch('/api/perfil')
  .then((resposta) => {
    if (!resposta.ok) throw new Error('API fora do ar');
    return resposta.json();
  })
  .then(montar)
  .catch(() => montar(FALLBACK));
