import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { pasosLibres } from '../src/puerto/zancada';
import { persona } from '../src/puerto/persona';
import { pasoViajero } from '../src/puerto/marcha';
import { muestra } from '../src/puerto/sebo/cabos';
import { pisoSebo, rastros } from '../src/puerto/sebo/pisadas';
import { RINCONES } from '../src/puerto/sitios/sebo-plano';

function playa() {
  const escena = new T.Group();
  const paso = rastros({ escena });
  return {
    ...paso,
    huellas: escena.getObjectByName('Pisadas en la arena') as T.InstancedMesh,
    granos: escena.getObjectByName('Jable suelto') as T.InstancedMesh,
  };
}

describe('Botas y jable', () => {
  it.each([24000, 44100, 48000])('las pisadas entran suaves y quedan por debajo del remo y el cabo a %i Hz', sampleRate => {
    const c = {
      sampleRate,
      createBuffer(_canales: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;
    const pico = (onda: Float32Array) => onda.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    for (const suelo of ['tabla', 'jable', 'muelle'] as const) {
      const onda = muestra(c, suelo).getChannelData(0);
      expect(pico(onda.subarray(0, sampleRate * 0.002))).toBeLessThan(0.01);
      expect(pico(onda)).toBeGreaterThan(0.01);
      expect(pico(onda)).toBeLessThan(0.03);
    }
    expect(pico(muestra(c, 'remo').getChannelData(0))).toBeGreaterThan(0.09);
    expect(pico(muestra(c, 'cabo').getChannelData(0))).toBeGreaterThan(0.04);
  });

  it('cuenta los contactos al avanzar y los alterna sin repetir al parar o cambiar de sitio', () => {
    const v = persona(-11.1, -15, false);
    const ir = pasosLibres(v, () => 0);
    let fase = 0,
      peso = 0;
    const pies: boolean[] = [];
    function andar(d: number) {
      v.position.z += d;
      ({ fase, peso } = pasoViajero(fase, peso, d, 1 / 60));
      ir(1 / 60, fase, peso, false, (_x, _z, _rumbo, derecha) => pies.push(derecha));
    }
    andar(0);
    for (let i = 0; i < 180; i++) andar(3.8 / 60);
    expect(pies.length).toBeGreaterThan(11);
    const n = pies.length;
    for (let i = 1; i < n; i++) expect(pies[i]).not.toBe(pies[i - 1]);
    for (let i = 0; i < 70; i++) andar(0);
    andar(13);
    expect(pies).toHaveLength(n);
  });
  it('solo deja marcas en la arena y respeta los azulejos', () => {
    const { huellas, pisar } = playa();
    expect(pisoSebo(-8, 13)).toBe('tabla');
    expect(pisoSebo(-18.86, 13)).toBe('tabla');
    expect(pisoSebo(13, 7.92)).toBe('muelle');
    expect(pisoSebo(-11.64, 4.92)).toBe('jable');
    for (const p of RINCONES) pisar(p.x, p.z, 0, false, 1, false);
    expect(huellas.count).toBe(0);
    pisar(13, 7.92, 0, true, 1, false);
    pisar(-8, 13, 0, false, 1, false);
    expect(huellas.count).toBe(0);
    pisar(-11.1, 4.3, 0.947, true, 1, false);
    expect(huellas.count).toBe(1);
    expect(huellas.material).toMatchObject({ blending: T.MultiplyBlending, premultipliedAlpha: true });
    const m = new T.Matrix4(),
      v = new T.Vector3();
    huellas.getMatrixAt(0, m);
    const pos = huellas.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      expect(v.y + v.z / 8).toBeCloseTo(0.009, 5);
    }
  });
  it('en la orilla se borran antes y con menos movimiento no levantan partículas', () => {
    const p = playa();
    p.pisar(-11, 5.183, 0, false, 1, true);
    p.actualizar(0.05, -11, 5.183, true);
    expect(p.granos.visible).toBe(false);
    expect(p.huellas.visible).toBe(true);
    p.actualizar(3.5, -11, 5.183, true);
    expect(p.huellas.visible).toBe(false);
    p.pisar(-9, -1.15, 0, true, 1, false);
    p.actualizar(0.05, -9, -1.15, false);
    expect(p.granos.count).toBeGreaterThan(0);
    p.actualizar(3.5, -9, -1.15, false);
    expect(p.granos.count).toBe(0);
    expect(p.huellas.visible).toBe(true);
    for (let i = 0; i < 324; i++) p.pisar(-9, -1.15, 0.42, !!(i % 2), 1, false);
    p.actualizar(0.05, -9, -1.15, false);
    expect(p.huellas.count).toBeLessThanOrEqual(32);
    expect(p.granos.count).toBeLessThanOrEqual(18);
    p.actualizar(14, -9, -1.15, false);
    expect(p.huellas.visible).toBe(false);
  });
});
