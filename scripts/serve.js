import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
export function serve(port = 0) {
  const server = createServer(async (request, response) => {
    const path = request.url.split('?')[0];
    const file = path === '/' ? '/index.html' : path;
    if (!/^\/(index\.html|(?:demo|src)\/[a-z-]+\.(js|css))$/.test(file)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(new URL('..' + file, import.meta.url));
      response.writeHead(200, { 'Content-Type': types[extname(file)] + '; charset=utf-8' });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

if (import.meta.main) {
  const server = await serve(Number(process.env.PORT || 4173));
  console.log('PaletteKit running at http://127.0.0.1:' + server.address().port);
}
