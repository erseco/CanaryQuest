import assert from 'node:assert/strict';
import process, { argv } from 'node:process';
import { createServer } from 'vite';
import { chromium, firefox, webkit } from 'playwright';

const motor = { chromium, firefox, webkit }[argv[2]];
assert(motor, 'Indica chromium, firefox o webkit');
const servidor = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
const nombres = ['Airam', 'Yaiza', 'Yeray', 'Ithaisa', 'Jonay', 'Guacimara', 'Ayoze', 'Guayarmina', 'Nauzet'];

async function ronda(navegador, base) {
  const errores = [];
  const grupo = [];
  let avisosRTC = 0;
  async function abrir(url) {
    const p = await navegador.newPage({ viewport: { width: 390, height: 720 } });
    p.setDefaultTimeout(65000);
    p.on('pageerror', e => errores.push(e.name));
    p.on('console', m => {
      if (m.text().includes('Error sending binary data through RTCDataChannel')) avisosRTC++;
    });
    let eventos = 0;
    // Observar la señalización sin interceptar WebSockets ni registrar invitaciones.
    p.on('websocket', ws => {
      if (ws.url().startsWith('wss://')) ws.on('framereceived', ({ payload }) => {
        if (typeof payload === 'string' && /^\[\s*"EVENT"/.test(payload)) eventos++;
      });
    });
    await p.goto(url);
    await p.locator('#clave-aula').waitFor();
    assert.equal(eventos, 0);
    grupo.push({ p, eventos: () => eventos });
    return p;
  }
  const guia = await abrir(base);
  await guia.getByText('Crear sala privada').click();
  await guia.locator('.codigo-aula b').waitFor();
  const enlace = await guia.locator('.enlace-aula').inputValue();
  const equipo = (p, n) => p.locator('.equipo-aula').filter({ hasText: nombres[n - 1] }).waitFor();
  for (let n = 2; n <= 9; n++) {
    const p = await abrir(enlace);
    const inicio = Date.now();
    await p.locator('.unirse-aula button').click();
    await Promise.all([equipo(guia, n), equipo(p, n)]);
    console.log('Plaza', n, 'en', Date.now() - inicio, 'ms');
  }
  await Promise.all(grupo.map(async ({ p, eventos }) => {
    await equipo(p, 9);
    assert(eventos() > 0, 'Faltan eventos públicos de Nostr');
    assert.equal(await p.locator('.equipo-aula').innerText(), nombres.join(' · '));
    assert.equal(await p.locator('.personajes button:disabled').count(), 8);
    await p.locator('.compa-aula').nth(7).waitFor({ state: 'attached' });
  }));
  await grupo[8].p.getByText('Señalar el lugar').click();
  await Promise.all(grupo.map(({ p }) => p.locator('.sala-aula [role=status]').filter({ hasText: 'Nauzet señala' }).waitFor()));
  console.log('Nueve participantes con Nostr, personajes exclusivos y señal del noveno');
  await Promise.all(grupo.map(({ p }) => p.evaluate(() => { document.body.dataset.marcha = '1'; })));
  await Promise.all(grupo.map(({ p }) => p.locator('body[data-pasos="100"][data-sello="mogan"]').waitFor({ timeout: 150000 })));
  for (const { p } of grupo) {
    const cambios = await p.evaluate(() => window.carga());
    assert.equal(cambios.length, 8);
    assert(Math.min(...cambios) >= 5, 'Una figura remota no ha girado durante el paseo');
    const cajas = await p.locator('.compa-aula:visible').evaluateAll(elementos =>
      elementos.map(el => el.getBoundingClientRect().toJSON()));
    assert.equal(cajas.length, 8);
    for (const [i, a] of cajas.entries()) {
      assert(a.left >= 0 && a.right <= 390 && a.top >= 0 && a.bottom <= 720, 'Nombre fuera de pantalla');
      assert(cajas.slice(i + 1).every(b => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom),
        'Nombres solapados');
    }
  }
  const durante = avisosRTC;
  await guia.getByText('Cerrar la sala').click();
  await Promise.all(grupo.slice(1).map(({ p }) => p.locator('.sala-aula [role=status]').filter({ hasText: 'cerrado' }).waitFor()));
  console.log('Avisos RTCDataChannel durante la partida', durante, 'al cerrar', avisosRTC - durante);
  assert.deepEqual(errores, []);
  console.log('100 pasos por participante, 72 figuras remotas en movimiento, rótulos, sellos y cierre verificados');
}

try {
  await servidor.listen();
  const base = servidor.resolvedUrls.local[0] + 'tests/grupo/';
  const rondas = motor === webkit ? 2 : 1;
  for (let i = 1; i <= rondas; i++) {
    const navegador = await motor.launch({
      firefoxUserPrefs: { 'media.peerconnection.ice.loopback': true },
      args: motor === chromium ? ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] : [],
    });
    console.log(motor.name(), navegador.version(), 'ronda', i, 'de', rondas);
    try {
      await ronda(navegador, base);
    } catch (error) {
      console.error(error.stack.replace(/#join=[^\s"]+/g, '[invitación]'));
      process.exitCode = 1;
      break;
    } finally {
      await navegador.close();
    }
  }
} finally {
  await servidor.close();
}
