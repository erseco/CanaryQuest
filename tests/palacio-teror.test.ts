import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { TEROR } from '../src/data/dialogos';
import { mirarDetalle } from '../src/puerto/encuadre';
import { PARADAS } from '../src/puerto/sitios/teror-plano';
import { ecoDelPatio } from '../src/puerto/teror/patio';
import { alturaPaseo, rutaPuerto, transitable } from '../src/puerto/paseo';
import { Repique } from '../src/sistemas/Repique';

const parada = (m: keyof typeof TEROR) => PARADAS.find(r => r.nombre === TEROR[m].nombre)!;
const altura = (x: number, z: number) => alturaPaseo(x, z, 'teror');
const pisar = (x: number, z: number) => transitable(x, z, 'teror');

describe('De la Alameda al patio del Palacio Episcopal', () => {
  it('permite seguir el mosaico sin saltos al pasar del empedrado al jardín', () => {
    const z = -21.47;
    for (let i = 0; i < 8; i++) {
      const x = 15.048 + ((i + 0.5) * 2.508) / 8;
      expect(altura(x, z)).toBeCloseTo((i + 0.5) * 0.1, 6);
    }
    expect(altura(15.048, z)).toBe(0);
    expect(altura(17.556, z)).toBeCloseTo(0.8);
    for (let i = 0; i <= 300; i++) {
      const x = 14.32 + 0.05 * i;
      expect(pisar(x, z)).toBe(true);
      expect(Math.abs(altura(x, z) - altura(x - 0.05, z))).toBeLessThan(0.017);
      if (x >= 17.556) expect(altura(x, z)).toBeCloseTo(0.8);
    }
  });
  it('deja libre el atajo de la finca entre sus dos tapias y baja a la altura de la Alameda', () => {
    for (let i = 0; i <= 100; i++) {
      const x = -4.117 + (11.019 * i) / 100;
      expect(pisar(x, -26.91)).toBe(true);
      expect(altura(x, -26.91)).toBeCloseTo(2.5 - i * 0.025, 5);
    }
    for (const z of [-30.47, -30, -29.47, -27]) {
      expect(pisar(-5.43, z)).toBe(true);
      expect(altura(-5.43, z)).toBe(2.5);
    }
    expect(pisar(1.33, -29.553)).toBe(false);
    expect(pisar(1.33, -24.39)).toBe(false);
  });
  it('rodea naranjos, parterres, columnas y peanas y puede entrar y salir por el portón', () => {
    for (const [x, z] of [
      [15.63, -23.584],
      [14.817, -16.683],
      [14.817, -26.257],
      [17.31, -22.92],
      [22.63, -18.96],
      [27.65, -23.95],
      [26.695, -16.92],
      [23.897, -26.018],
      [25.3, -27.66],
      [30.172, -21.47],
    ])
      expect(pisar(x, z)).toBe(false);
    for (const m of ['alameda', 'episcopal', 'esfera', 'cruzSiglo'] as const) {
      const a = parada(m);
      expect(pisar(a.x, a.z)).toBe(true);
      for (const b of [parada('bronce'), parada('finca'), parada('teresa')]) {
        for (const [desde, hasta] of [
          [a, b],
          [b, a],
        ]) {
          const { x, z } = hasta;
          expect(rutaPuerto(desde, { x, z }, 'teror').at(-1)).toEqual({ x, z });
        }
      }
    }
  });
  it('encuadra el círculo de latón y la talla también en vertical', () => {
    for (const aspecto of [0.381, 0.52, 0.725, 1, 1.9, 2.1]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const m of ['esfera', 'cruzSiglo'] as const) {
        const d = parada(m).detalle!;
        mirarDetalle(c, d, d.segunda!, 16);
        c.updateMatrixWorld();
        const puntos =
          m === 'esfera'
            ? Array.from(
                { length: 48 },
                (_, i) =>
                  new Vector3(
                    30.58,
                    2.62 + 1.236 * Math.cos((i * Math.PI) / 24),
                    -21.47 + 1.236 * Math.sin((i * Math.PI) / 24),
                  ),
              )
            : [new Vector3(25.296, 3.789, -27.92), new Vector3(24.436, 3.077, -27.919), new Vector3(26.156, 3.077, -27.919)];
        for (const p of puntos) {
          p.project(c);
          expect(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z))).toBeLessThan(0.96);
        }
      }
    }
  });
  it('hace visible un golpe por nota y en reposo apaga las dos luces', () => {
    const eco = ecoDelPatio(new Group(), 30.724, 2.62);
    const sonido = new Repique([
      { voz: 0, espera: 0 },
      { voz: 1, espera: 200 },
      { voz: 1, espera: 350 },
    ]);
    expect(eco.aguja.visible).toBe(false);
    sonido.escuchar();
    const intensidad = () => eco.materiales.map(m => m.emissiveIntensity);
    const paso = (dt: number) => {
      sonido.avanzar(dt, () => {});
      const indice = sonido.indice,
        nota = sonido.notas[indice];
      eco.actualizar(dt, nota ? { indice, voz: nota.voz } : undefined, false);
      return intensidad();
    };
    expect(paso(0.05)[0]).toBeGreaterThan(0);
    expect(eco.aguja.visible).toBe(true);
    expect(eco.aguja.rotation.x).toBeGreaterThan(2.6);
    paso(0.1);
    expect(paso(0.05)[0]).toBe(0);
    expect(eco.aguja.rotation.x).toBeLessThan(0.45);
    const antes = paso(0.3);
    expect(paso(0.05)[1]).toBeGreaterThan(antes[1]);
    paso(0.65);
    expect(paso(0.05)).toEqual([0, 0]);
    expect(eco.aguja.visible).toBe(false);
    expect(sonido.guardar().map(n => n.espera)).toEqual([0, 200, 350]);
  });
  it('prescinde de la oscilación y del pulso si se reduce el movimiento', () => {
    const eco = ecoDelPatio(new Group(), 30.724, 2.62);
    for (const voz of [0, 1] as const) {
      const n = { voz, indice: voz };
      eco.actualizar(0.03, n, true);
      const v = eco.materiales[voz].emissiveIntensity;
      expect(v).toBeGreaterThan(0);
      expect(eco.materiales[1 - voz].emissiveIntensity).toBe(0);
      eco.actualizar(0.33, n, true);
      expect(eco.aguja.rotation.x).toEqual(voz ? 0 : Math.PI);
      expect(eco.materiales[voz].emissiveIntensity).toBe(v);
    }
    eco.actualizar(0.02, undefined, true);
    expect(eco.aguja.visible).toBe(false);
  });
});
