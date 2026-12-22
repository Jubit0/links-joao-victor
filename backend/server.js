// Servidor da página de links — só módulos nativos do Node, sem dependências.
// Serve o frontend estático e uma API pequena: perfil, registro de cliques
// e estatísticas. O conteúdo vem de config/perfil.json (editável sem mexer
// em código); os cliques vão para data/cliques.jsonl, fora do git.
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const FRONTEND = path.join(RAIZ, 'frontend');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function lerPerfil(caminho) {
  return JSON.parse(fs.readFileSync(caminho, 'utf8'));
}

function idsValidos(perfil) {
  const ids = new Set();
  for (const item of [...(perfil.links || []), ...(perfil.projetos || [])]) {
    if (item && item.id) ids.add(item.id);
  }
  return ids;
}

function responderJson(res, status, dados) {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(corpo),
  });
  res.end(corpo);
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let dados = '';
    req.on('data', (parte) => {
      dados += parte;
      if (dados.length > 10_000) reject(new Error('corpo muito grande'));
    });
    req.on('end', () => resolve(dados));
    req.on('error', reject);
  });
}

function criarServidor(opcoes = {}) {
  const caminhoPerfil =
    opcoes.perfil || process.env.PERFIL_PATH || path.join(RAIZ, 'config', 'perfil.json');
  const caminhoCliques =
    opcoes.cliques || process.env.CLIQUES_PATH || path.join(RAIZ, 'data', 'cliques.jsonl');

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    try {
      // --- API -----------------------------------------------------------
      if (url.pathname === '/api/perfil' && req.method === 'GET') {
        return responderJson(res, 200, lerPerfil(caminhoPerfil));
      }

      if (url.pathname === '/api/cliques' && req.method === 'POST') {
        const { id } = JSON.parse((await lerCorpo(req)) || '{}');
        if (!id || !idsValidos(lerPerfil(caminhoPerfil)).has(id)) {
          return responderJson(res, 400, { erro: 'id desconhecido' });
        }
        fs.mkdirSync(path.dirname(caminhoCliques), { recursive: true });
        // Só id + instante. Sem IP, sem user-agent: a estatística é pra eu
        // saber o que as pessoas abrem, não pra rastrear ninguém.
        fs.appendFileSync(
          caminhoCliques,
          JSON.stringify({ id, em: new Date().toISOString() }) + '\n'
        );
        return responderJson(res, 201, { ok: true });
      }

      if (url.pathname === '/api/estatisticas' && req.method === 'GET') {
        const porId = {};
        let total = 0;
        if (fs.existsSync(caminhoCliques)) {
          for (const linha of fs.readFileSync(caminhoCliques, 'utf8').split('\n')) {
            if (!linha.trim()) continue;
            try {
              const { id } = JSON.parse(linha);
              porId[id] = (porId[id] || 0) + 1;
              total += 1;
            } catch {
              // linha corrompida não derruba a estatística
            }
          }
        }
        return responderJson(res, 200, { total, porId });
      }

      if (url.pathname.startsWith('/api/')) {
        return responderJson(res, 404, { erro: 'rota não encontrada' });
      }

      // --- Frontend estático ---------------------------------------------
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405);
        return res.end();
      }
      const relativo = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
      const arquivo = path.normalize(path.join(FRONTEND, relativo));
      if (!arquivo.startsWith(FRONTEND + path.sep) && arquivo !== FRONTEND) {
        res.writeHead(403);
        return res.end();
      }
      fs.readFile(arquivo, (erro, conteudo) => {
        if (erro) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('Não encontrado');
        }
        res.writeHead(200, {
          'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream',
        });
        res.end(req.method === 'HEAD' ? undefined : conteudo);
      });
    } catch (erro) {
      responderJson(res, 500, { erro: 'erro interno' });
    }
  });
}

if (require.main === module) {
  const porta = Number(process.env.PORT || 3000);
  criarServidor().listen(porta, () => {
    console.log(`Página de links rodando em http://localhost:${porta}`);
  });
}

module.exports = { criarServidor };
