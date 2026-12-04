import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./game', import.meta.url));
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

createServer(async (req, res) => {
  let path: string;
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    path = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (!path.startsWith(root + sep) || !types[extname(path)]) {
    res.writeHead(404).end();
    return;
  }
  try {
    if (!(await stat(path)).isFile()) throw new Error('Not a file');
  } catch {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(path)] });
  createReadStream(path).on('error', () => res.destroy()).pipe(res);
}).listen(Number(process.env.PORT ?? 8080), '127.0.0.1', function () {
  const address = this.address();
  if (address && typeof address !== 'string') console.log('Farledger · http://127.0.0.1:' + address.port);
});
