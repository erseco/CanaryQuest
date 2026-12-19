import { describe, expect, it } from 'vitest';
import { grazna, vueloCuervo, MURO, VUELTA, POSTURAS } from '../src/sistemas/VueloCuervo';
import { cuervo } from '../src/puerto/timanfaya/cuervo';
import { Vector3 } from 'three';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('El cuervo del islote', () => {
  it('traza una vuelta continua por fuera del pretil y vuelve a la piedra', () => {
    for (const t of [-1, 0, VUELTA, VUELTA + 1]) expect(vueloCuervo(t)).toMatchObject(MURO);
    let anterior = vueloCuervo(-1),
      vmax = 0,
      vy = 0,
      minZ = Infinity;
    for (let i = 0; i < 2048; i++) {
      const v = vueloCuervo(-1 + i / 120);
      minZ = Math.min(minZ, v.z);
      vy = Math.max(vy, v.y);
      vmax = Math.max(vmax, 120 * Math.hypot(v.x - anterior.x, v.z - anterior.z, v.y - anterior.y));
      anterior = v;
    }
    expect(minZ).toBe(MURO.z);
    expect(vy).toBeGreaterThan(MURO.y + 4);
    expect(vmax).toBeLessThan(8);
  });
  it('se ve la batida, el planeo con las alas abiertas y la frenada', () => {
    const [salida, vuelo, giro, llegada] = POSTURAS.map(vueloCuervo);
    expect(salida.esfuerzo).toBeGreaterThan(0.9);
    expect(vuelo.apertura).toBe(1);
    expect(vuelo.esfuerzo).toBeLessThan(0.1);
    expect(giro.alabeo).toBeGreaterThan(0.21);
    expect(llegada.freno).toBeGreaterThan(0.56);
    expect(vueloCuervo(VUELTA + 1).apertura).toBe(0);
  });
  it('los dedos del pie se recogen por encima de la piedra al despegar y al volver', () => {
    const c = cuervo(),
      punto = new Vector3();
    c.ave.scale.setScalar(1.386);
    let minimo = 1;
    for (const inicio of [-0.47, VUELTA - 0.33]) {
      for (let i = 0; i < 120; i++) {
        const t = inicio + i / 120,
          v = vueloCuervo(t);
        c.ave.position.set(v.x, v.y, v.z);
        c.ave.rotation.set(-0.073 * v.apertura, v.angulo, v.alabeo, 'YXZ');
        c.animar(t, { ...v, voz: 0, mirar: 0 });
        c.ave.updateMatrixWorld(true);
        for (const m of c.superficies) {
          const a = m.geometry.attributes.position;
          for (let k = 0; k < a.count; k++) {
            punto.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld);
            if (Math.abs(punto.z - MURO.z) < 0.336) minimo = Math.min(minimo, punto.y - MURO.y);
          }
        }
      }
    }
    desmontarPiezas(c.ave);
    expect(minimo).toBeGreaterThan(-0.009);
    expect(minimo).toBeLessThan(0.014);
  });
  it('separa el doble graznido con una pausa y acompaña la voz con el pico', () => {
    const c = cuervo();
    const giro = [0, 0.18, 0.65, 0.926, 1.3].map(t => {
      c.animar(t, { ...vueloCuervo(-1), mirar: 0, voz: grazna(t) });
      return c.mandibula.rotation.x;
    });
    expect(giro[0] + giro[2] + giro[4]).toBe(0);
    expect(giro[1]).toBeGreaterThan(giro[3]);
    expect(giro[3]).toBeGreaterThan(0.41);
    desmontarPiezas(c.ave);
  });
});
