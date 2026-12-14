const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.resolve(__dirname);
const port = Number(process.env.PORT) || 3001;
const host = process.env.HOST || '127.0.0.1';

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const pageRoutes = {
  '/home': '/index.html',
  '/about': '/about.html',
  '/programs': '/programs.html',
  '/approach': '/approach.html',
  '/governance': '/governance.html',
  '/rights': '/rights.html',
  '/health': '/health.html',
  '/advocacy': '/advocacy.html',
  '/membership': '/membership.html',
  '/partners': '/partners.html',
  '/contact': '/contact.html',
  '/photo-credits': '/photo-credits.html',
};

function sendText(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    sendText(response, 405, 'Method not allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  } catch {
    sendText(response, 400, 'Bad request');
    return;
  }

  if (pathname === '/') pathname = '/index.html';
  else if (pageRoutes[pathname]) pathname = pageRoutes[pathname];

  const filePath = path.resolve(root, `.${pathname}`);
  const isInsideRoot = process.platform === 'win32'
    ? filePath.toLowerCase().startsWith(`${root.toLowerCase()}${path.sep}`)
    : filePath.startsWith(`${root}${path.sep}`);

  if (!isInsideRoot) {
    sendText(response, 404, 'Not found');
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const contentType = contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    response.writeHead(200, {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : file);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      sendText(response, 404, 'Not found');
      return;
    }

    console.error(`Failed to serve ${pathname}:`, error);
    sendText(response, 500, 'Internal server error');
  }
});

server.listen(port, host, () => {
  console.log(`KASGD website available at http://${host}:${port}`);
});

server.on('error', (error) => {
  console.error('Unable to start the website server:', error);
  process.exitCode = 1;
});
