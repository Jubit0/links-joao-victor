'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { criarServidor } = require('../backend/server');

let servidor;
let base;
let arquivoCliques;

before(async () => {
  arquivoCliques = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), 'links-test-')),
    'cliques.jsonl'
  );
  servidor = criarServidor({ cliques: arquivoCliques });
  await new Promise((resolve) => servidor.listen(0, resolve));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /api/perfil serve o perfil do config', async () => {
  const resposta = await fetch(`${base}/api/perfil`);
  assert.equal(resposta.status, 200);
  const perfil = await resposta.json();
  assert.equal(perfil.nome, 'João Victor Rolim Fernandes');
  assert.ok(perfil.links.some((l) => l.id === 'github'));
  assert.ok(perfil.links.some((l) => l.id === 'whatsapp'));
  assert.ok(perfil.links.some((l) => l.id === 'linkedin'));
  assert.equal(perfil.projetos.length, 5);
  assert.ok(perfil.sobre.length > 50);
  assert.ok(perfil.stack.length >= 5);
  // Nada pela metade: nenhum link morto ou placeholder.
  for (const item of [...perfil.links, ...perfil.projetos]) {
    assert.match(item.url, /^https:\/\//, `${item.id} sem URL válida`);
  }
});

test('GET / serve o frontend', async () => {
  const resposta = await fetch(`${base}/`);
  assert.equal(resposta.status, 200);
  assert.match(await resposta.text(), /João Victor/);
});

test('POST /api/cliques registra e a estatística reflete', async () => {
  for (const id of ['github', 'github', 'conciliacao-sql']) {
    const resposta = await fetch(`${base}/api/cliques`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    assert.equal(resposta.status, 201);
  }

  const stats = await (await fetch(`${base}/api/estatisticas`)).json();
  assert.equal(stats.total, 3);
  assert.equal(stats.porId.github, 2);
  assert.equal(stats.porId['conciliacao-sql'], 1);

  // O arquivo guarda só id e instante — nada de IP ou user-agent.
  const linhas = fs.readFileSync(arquivoCliques, 'utf8').trim().split('\n');
  assert.equal(linhas.length, 3);
  assert.deepEqual(Object.keys(JSON.parse(linhas[0])).sort(), ['em', 'id']);
});

test('clique com id desconhecido é recusado', async () => {
  const resposta = await fetch(`${base}/api/cliques`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'nao-existe' }),
  });
  assert.equal(resposta.status, 400);
});

test('não serve arquivo fora do frontend', async () => {
  const resposta = await fetch(`${base}/..%2Fconfig%2Fperfil.json`);
  assert.notEqual(resposta.status, 200);
});
