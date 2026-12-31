import assert from 'node:assert/strict';
import { argv } from 'node:process';
import { createServer } from 'vite';
import { chromium, firefox, webkit } from 'playwright';

const motor = { chromium, firefox, webkit }[argv[2]];
assert(motor, 'Indica chromium, firefox o webkit');
const servidor = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
const navegador = await motor.launch({
  headless: motor !== firefox,
  args: motor === chromium ? ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [],
  firefoxUserPrefs: { 'webgl.force-enabled': true },
});
try {
  await servidor.listen();
  const p = await navegador.newPage({ viewport: { width: 390, height: 720 }, hasTouch: true });
  const errores = [];
  p.on('pageerror', e => { errores.push(e.message); console.error(e); });
  p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  await p.goto(servidor.resolvedUrls.local[0] + 'tests/lava/');
  const paso = dt => p.evaluate(t => window.paso(t), dt);
  const estado = () => p.locator('.lava').getAttribute('data-estado');
  const sala = () => p.locator('.lava').getAttribute('data-camara');
  const armas = p.locator('.arsenal button');
  const comenzar = p.locator('.empezar');
  await comenzar.waitFor();
  assert.equal(await estado(), 'inicio');
  await armas.nth(1).tap();
  await comenzar.tap();
  assert.equal(await armas.nth(1).getAttribute('aria-pressed'), 'true');
  await p.touchscreen.tap(118, 380);
  await paso(.75);
  await p.locator('.esquivar').tap();
  await paso(.1);
  assert(await p.locator('.esquivar').isDisabled());
  await p.locator('.pausa').tap();
  await paso(35);
  assert.equal(await estado(), 'pausa');
  await comenzar.tap();
  await paso(45);
  assert.equal(await estado(), 'derrota');
  await comenzar.tap();
  await p.keyboard.press('1');
  await p.setViewportSize({ width: 720, height: 405 });
  await paso(0);
  assert.equal(await estado(), 'juego');
  console.log('Toque, pica, esquiva, pausa, derrota y reinicio verificados');

  // Mantener el ataque y rodear a los arietes y al jefe con las flechas.
  const flechas = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
  for (let n = 1; n <= 3; n++) {
    assert.equal(await sala(), String(n));
    if (n === 2) await p.keyboard.press('3');
    assert.equal(await armas.nth(n === 1 ? 0 : 2).getAttribute('aria-pressed'), 'true');
    await p.keyboard.down('Space');
    for (let i = 0; i < 55; i++) {
      const x = n === 1 ? 0 : Math.round(Math.cos(i)), z = n === 1 ? 0 : -Math.round(Math.sin(i));
      const dir = flechas.filter((_, k) => [x, -x, z, -z][k] > 0);
      for (const key of dir) await p.keyboard.down(key);
      await paso(1);
      for (const key of dir) await p.keyboard.up(key);
      if (await estado() !== 'juego' || await p.locator('.cruzar button').isVisible()) break;
    }
    await p.keyboard.up('Space');
    if (n < 3) {
      assert(await p.locator('.cruzar button').isVisible(), 'Cámara ' + n + ' · ' + await estado());
      await p.locator('.cruzar button').click();
      await paso(2.6);
    }
    console.log('Cámara', n, await estado());
  }
  assert.equal(await estado(), 'victoria');
  await p.keyboard.press('Escape');
  await p.locator('.lava').waitFor({ state: 'detached' });
  assert(await p.locator('#abrir').evaluate(b => b === document.activeElement));
  assert.deepEqual(errores, []);
  console.log('Victoria y vuelta al paseo', motor.name(), navegador.version());
} finally {
  await navegador.close();
  await servidor.close();
}
