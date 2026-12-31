import { env, file, Glob, serve } from 'bun';
import { crearSalas } from '../src/sistemas/Salas';

// El centro publica el juego y las salas bajo un único origen HTTPS.
const port = Number(env.PUERTO_AULA ?? 4174);
const local = 'http://127.0.0.1:' + port;
const origen = env.ORIGEN_AULA ?? local;
if (origen !== local && (new URL(origen).protocol !== 'https:' || new URL(origen).origin !== origen)) {
  throw new Error('ORIGEN_AULA debe ser un origen HTTPS sin ruta ni barra final.');
}
const archivos = new Set(new Glob('**/*').scanSync({ cwd: 'dist', onlyFiles: true }));
const portada = (await file('dist/index.html').text()).replace('</head>', '<meta name="canaryquest-aula"></head>');
const salas = crearSalas();

serve({
  hostname: '127.0.0.1', port,
  fetch(req, servidor) {
    const ruta = new URL(req.url).pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
    if (ruta === '/sala') {
      if (req.headers.get('Origin') !== origen) return new Response(null, { status: 403 });
      if (servidor.pendingWebSockets >= 144) return new Response(null, { status: 503 });
      if (servidor.upgrade(req)) return;
      return new Response(null, { status: 400 });
    }
    if (ruta === '/' || ruta === '/index.html') {
      return new Response(portada, { headers: {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Security-Policy': "frame-ancestors 'self'",
      } });
    }
    const nombre = ruta.slice(1);
    return archivos.has(nombre) ? new Response(file('dist/' + nombre)) : new Response(null, { status: 404 });
  },
  websocket: {
    idleTimeout: 30, maxPayloadLength: 512, backpressureLimit: 8192, closeOnBackpressureLimit: true,
    open(ws) { salas.conectar(ws); },
    message(ws, texto) {
      if (typeof texto === 'string') salas.recibir(ws, texto);
      else ws.close();
    },
    close(ws) { salas.desconectar(ws); },
  },
});
setInterval(() => salas.actualizar(), 100);
console.log('CanaryQuest · Aula en ' + origen);
