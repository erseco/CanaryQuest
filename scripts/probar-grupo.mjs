import assert from 'node:assert/strict';
import { argv } from 'node:process';
import { createServer } from 'vite';
import { chromium, firefox, webkit } from 'playwright';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

// Relé Nostr en memoria. Playwright intercepta solo la señalización externa.
// Las ofertas, los canales WebRTC y los mensajes de juego son reales.
function rele() {
  const subs = new Map();
  return ws => {
    ws.onClose(() => subs.delete(ws));
    const enviar = (destino, datos) => destino.send(JSON.stringify(datos));
    ws.onMessage(mensaje => {
      const [tipo, id, filtro] = JSON.parse(mensaje);
      if (tipo === 'REQ') {
        subs.set(ws, { id, temas: filtro['#x'] });
        enviar(ws, ['EOSE', id]);
      } else if (tipo === 'CLOSE') subs.delete(ws);
      else if (tipo === 'EVENT') {
        const tema = id.tags.find(([k]) => k === 'x')[1];
        enviar(ws, ['OK', id.id, true, '']);
        for (const [destino, sub] of subs) {
          if (destino.url() === ws.url() && sub.temas.includes(tema)) enviar(destino, ['EVENT', sub.id, id]);
        }
      }
    });
  };
}

const motor = { chromium, firefox, webkit }[argv[2]];
assert(motor, 'Indica chromium, firefox o webkit');
const navegador = await motor.launch({ firefoxUserPrefs: { 'media.peerconnection.ice.loopback': true } });
const servidor = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
const senalizacion = rele();
const errores = [];
async function abrir(url) {
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 720 } });
  pagina.on('pageerror', error => errores.push(error.message));
  pagina.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
  await pagina.routeWebSocket(/^wss:/, senalizacion);
  await pagina.goto(url);
  await pagina.locator('#clave-aula').waitFor();
  return pagina;
}

try {
  await servidor.listen();
  const base = servidor.resolvedUrls.local[0] + 'tests/grupo/';
  const guia = await abrir(base);
  await guia.getByText('Crear sala privada').click();
  await guia.locator('.codigo-aula b').waitFor();
  const codigo = await guia.locator('.codigo-aula b').innerText();
  const enlace = await guia.locator('.enlace-aula').inputValue();
  assert.equal(enlace, base + '#join=' + codigo.replace(' ', '') + '&pueblo=mogan');
  await guia.getByText('Mostrar QR').click();
  const imagen = guia.locator('.qr-aula');
  await imagen.waitFor();
  await imagen.evaluate(el => el.decode());
  await imagen.scrollIntoViewIfNeeded();
  const png = PNG.sync.read(await imagen.screenshot());
  assert.equal(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data, enlace);
  await guia.getByText('Ocultar QR').click();
  console.log('QR y enlace verificados');

  const invitado = await abrir(enlace);
  assert.equal(await invitado.locator('#clave-aula').inputValue(), codigo.replace(' ', ''));
  assert.equal(await invitado.locator('.unirse-aula button').innerText(), 'Unirme a la partida');
  assert.equal(await invitado.getByText('Crear sala privada').isVisible(), false);
  const retrato = (p, nombre) => p.locator('.personajes').getByText(nombre, { exact: true });
  assert.equal(await invitado.locator('.personajes button').count(), 9);
  await retrato(invitado, 'Airam').click();
  await invitado.locator('.unirse-aula button').click();
  const equipo = guia.locator('.equipo-aula');
  await equipo.filter({ hasText: 'Yaiza' }).waitFor();
  await invitado.locator('.equipo-aula').filter({ hasText: 'Yaiza' }).waitFor();
  assert(await retrato(invitado, 'Airam').isDisabled());
  assert(await retrato(guia, 'Yaiza').isDisabled());
  const elegir = nombre => retrato(invitado, nombre).click();
  await invitado.evaluate(() => { document.body.dataset.pausa = '1'; });
  await elegir('Guayarmina');
  await equipo.filter({ hasText: 'Airam · Guayarmina' }).waitFor();
  assert(await retrato(guia, 'Guayarmina').isDisabled());
  assert(await retrato(guia, 'Yaiza').isEnabled());
  await guia.locator('.compa-aula').filter({ hasText: 'Guayarmina' }).waitFor({ state: 'attached' });
  await elegir('Yaiza');
  await equipo.filter({ hasText: 'Airam · Yaiza' }).waitFor();
  await invitado.evaluate(() => { delete document.body.dataset.pausa; });
  await invitado.getByText('Señalar el lugar').click();
  await guia.locator('.sala-aula [role=status]').filter({ hasText: 'Yaiza señala' }).waitFor();
  await invitado.getByText('Salir de la sala').click();
  await equipo.filter({ hasText: /^Airam$/ }).waitFor();
  assert(await retrato(guia, 'Yaiza').isEnabled());
  console.log('Entrada por enlace, señal y salida verificadas');

  await invitado.locator('[data-accion="aula"]').click();
  await invitado.locator('#clave-aula').fill(codigo.toLowerCase());
  await invitado.locator('.unirse-aula button').evaluate(b => {
    b.click();
    // Un cierre anterior puede llegar cuando el panel ya se ha vuelto a abrir.
    document.querySelector('.sala-aula').dispatchEvent(new Event('close'));
  });
  await equipo.filter({ hasText: 'Yaiza' }).waitFor();
  await invitado.locator('.equipo-aula').filter({ hasText: 'Yaiza' }).waitFor();
  const grupo = [guia, invitado];
  for (const nombre of ['Yeray', 'Ithaisa', 'Jonay', 'Guacimara', 'Ayoze', 'Guayarmina', 'Nauzet']) {
    const pagina = await abrir(enlace);
    await pagina.locator('.unirse-aula button').click();
    await pagina.locator('.equipo-aula').filter({ hasText: nombre }).waitFor();
    grupo.push(pagina);
  }
  for (const pagina of grupo) {
    await pagina.locator('[data-accion="aula"]').filter({ hasText: '9/9' }).waitFor({ state: 'attached' });
    assert.equal(await pagina.locator('.personajes button:disabled').count(), 8);
  }
  const decimo = await abrir(enlace);
  await decimo.locator('.unirse-aula button').click();
  await decimo.locator('.sala-aula [role=status]').filter({ hasText: 'Ya hay nueve' }).waitFor();
  await decimo.close();
  console.log('Nueve plazas ocupadas y décimo participante rechazado');
  for (const pagina of grupo) await pagina.getByText('Ir al encuentro').click();
  for (const pagina of grupo) {
    await pagina.locator('body[data-sello="mogan"]').waitFor();
    await pagina.locator('[data-accion="aula"]').click();
  }
  await guia.getByText('Cerrar la sala').click();
  for (const pagina of grupo.slice(1)) {
    await pagina.locator('.sala-aula [role=status]').filter({ hasText: 'cerrado' }).waitFor();
  }
  assert.deepEqual(errores, []);
  console.log('Código, sellos locales y cierre verificados', motor.name(), navegador.version());
} finally {
  await navegador.close();
  await servidor.close();
}
