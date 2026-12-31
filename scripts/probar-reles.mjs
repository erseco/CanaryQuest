import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import process, { argv } from 'node:process';
import { preview } from 'vite';
import { chromium, firefox, webkit } from 'playwright';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

const [, , motor, destino] = argv;
assert(['chromium', 'firefox', 'webkit'].includes(motor), 'Indica chromium, firefox o webkit');
assert(['pages', 'build'].includes(destino), 'Indica pages o build');
const publicado = destino === 'pages';
const html = await readFile('dist/index.html', 'utf8');
const archivo = html.match(/juego-[\w-]+\.js/)?.[0];
assert(archivo, 'Falta el paquete de juego en dist/index.html');
const base = publicado ? 'https://erseco.github.io/CanaryQuest/' : 'http://127.0.0.1:4173/CanaryQuest/';
const errores = [];

async function abrir(navegador, url = base) {
  // Cada dispositivo tiene su propio almacenamiento, sesión y conexión.
  const p = await navegador.newPage({ viewport: { width: 380, height: 620 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(75000);
  p.on('pageerror', e => errores.push(e.name));
  // Observar los eventos entrantes sin interceptar ni sustituir los relés.
  const reles = new Set();
  p.on('websocket', ws => {
    if (!ws.url().startsWith('wss://')) return;
    ws.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string' && /^\[\s*"EVENT"/.test(payload)) reles.add(new URL(ws.url()).hostname);
    });
  });
  const doc = await p.goto(url, { waitUntil: 'domcontentloaded' });
  assert.equal(doc.status(), 200);
  assert((await doc.text()).includes(archivo), 'La versión publicada no coincide con el build seleccionado');
  if (url !== base) {
    const principal = p.locator('nav button').first();
    assert((await principal.innerText()).includes('Unirme a la partida'));
    assert((await principal.boundingBox()).height >= 60);
  }
  await pulsar(p.locator('.portada-grupo'));
  await p.locator('.sala-aula[open] #clave-aula').waitFor();
  assert.equal(await p.locator('dialog[open]').count(), 1);
  assert.equal(reles.size, 0);
  return { p, reles };
}

// Con WebGL por software el navegador puede detener los fotogramas de la otra ventana.
async function pulsar(boton) {
  await boton.evaluate(b => {
    if (b.disabled || !b.getClientRects().length) throw new Error('El botón no está disponible');
    b.click();
  });
}

const boton = (p, texto) => p.locator('.sala-aula').getByText(texto, { exact: true });
const equipo = (p, texto) => p.locator('.equipo-aula').filter({ hasText: texto }).waitFor();
const aviso = (p, texto) => p.locator('.sala-aula [role=status]').filter({ hasText: texto }).waitFor();

async function jugar(navegador) {
  const { p: guia, reles: origen } = await abrir(navegador);
  await pulsar(boton(guia, 'Crear sala privada'));
  await guia.locator('.codigo-aula b').waitFor();
  const clave = (await guia.locator('.codigo-aula b').innerText()).replace(' ', '');
  const enlace = await guia.locator('.enlace-aula').inputValue();
  assert(enlace === base + '#join=' + clave + '&pueblo=mogan');
  await pulsar(boton(guia, 'Mostrar QR'));
  const imagen = guia.locator('.qr-aula');
  await imagen.waitFor();
  await imagen.evaluate(el => el.decode());
  const png = PNG.sync.read(await imagen.screenshot());
  assert(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data === enlace);
  await pulsar(boton(guia, 'Ocultar QR'));
  console.log('QR y enlace verificados');

  const { p: visita, reles: llegada } = await abrir(navegador, enlace);
  assert((await visita.locator('#clave-aula').inputValue()) === clave);
  assert(!await boton(visita, 'Crear sala privada').isVisible());
  const entrar = visita.locator('.unirse-aula button');
  assert.equal(await entrar.innerText(), 'Unirme a la partida');
  await visita.evaluate(() => {
    window.reintentos = 0;
    const estado = document.querySelector('.sala-aula [role=status]');
    new MutationObserver(() => {
      if (estado.textContent.includes('Intento')) window.reintentos++;
    }).observe(estado, { childList: true });
  });
  async function unirse() {
    await visita.bringToFront();
    const inicio = Date.now();
    await pulsar(entrar);
    for (const p of [guia, visita]) await equipo(p, /^Airam · Yaiza$/);
    const reintentos = await visita.evaluate(() => {
      const n = window.reintentos;
      window.reintentos = 0;
      return n;
    });
    console.log('Entrada en', Date.now() - inicio, 'ms. Reintentos automáticos', reintentos);
  }
  await unirse();
  assert(origen.size && llegada.size, 'Faltan eventos Nostr en uno de los navegadores');
  console.log('Relés con eventos recibidos', origen.size, llegada.size);
  assert(await boton(visita, 'Airam').isDisabled());
  await pulsar(boton(visita, 'Guayarmina'));
  await guia.bringToFront();
  await guia.locator('.compa-aula').filter({ hasText: 'Guayarmina' }).waitFor({ state: 'attached' });
  assert(await boton(guia, 'Guayarmina').isDisabled());
  assert(await boton(guia, 'Yaiza').isEnabled());
  await visita.bringToFront();
  await equipo(visita, 'Guayarmina');
  await pulsar(boton(visita, 'Señalar el lugar'));
  await guia.bringToFront();
  await aviso(guia, 'Guayarmina señala');
  await pulsar(boton(guia, 'Señalar el lugar'));
  await visita.bringToFront();
  await aviso(visita, 'Airam señala');
  await pulsar(boton(visita, 'Yaiza'));
  await equipo(visita, 'Yaiza');
  await equipo(guia, 'Yaiza');
  console.log('Personajes, exclusividad y señales en ambos sentidos verificados');

  const repeticiones = motor === 'webkit' ? 3 : 2;
  for (let i = 0; i < repeticiones; i++) {
    await pulsar(boton(visita, 'Salir de la sala'));
    await guia.bringToFront();
    await equipo(guia, /^Airam$/);
    assert(await boton(guia, 'Yaiza').isEnabled());
    await visita.bringToFront();
    await pulsar(visita.locator('[data-accion="menu"]'));
    await pulsar(visita.locator('[data-accion="aula"]'));
    await visita.locator('#clave-aula').fill(clave.toLowerCase());
    await unirse();
  }
  await guia.bringToFront();
  await pulsar(boton(guia, 'Cerrar la sala'));
  await visita.bringToFront();
  await aviso(visita, 'cerrado');
  assert.deepEqual(errores, []);
  console.log('Sala cerrada tras', repeticiones + 1, 'entradas');
}

let servidor, navegador;
try {
  if (!publicado) servidor = await preview({
    base: '/CanaryQuest/', preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  });
  navegador = await ({ chromium, firefox, webkit })[motor].launch({
    headless: motor === 'webkit',
    args: motor === 'chromium' ? ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader', '--disable-backgrounding-occluded-windows'] : [],
    firefoxUserPrefs: { 'webgl.force-enabled': true, 'media.peerconnection.ice.loopback': true },
  });
  console.log(motor, navegador.version(), destino, archivo);
  await jugar(navegador);
} catch (error) {
  // Los fallos de navegación pueden incluir el enlace privado de la sala.
  console.error(error.stack.replace(/#join=[^\s"]+/g, '[invitación]'));
  process.exitCode = 1;
} finally {
  await navegador?.close();
  await servidor?.close();
}
