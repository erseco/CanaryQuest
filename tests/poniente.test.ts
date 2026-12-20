import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { CALETA } from '../src/data/dialogos';
import { inicio, alturaPaseo, transitable, rutaPuerto } from '../src/puerto/paseo';
import { encajarEnPantalla, mirarDetalle, DISTANCIA_INICIAL } from '../src/puerto/encuadre';
import { ALTO, PUNTA, SUBIDA, corte } from '../src/puerto/caleta/poniente-plano';
import { concha } from '../src/puerto/caleta/conchas';
import { resaca } from '../src/puerto/caleta/lengua';
import { desmontarPiezas } from '../src/puerto/piezas';
const id = 'la-caleta';
const parada = (r: { nombre: string }) => PUEBLOS[id].rincones.find(l => l.nombre === r.nombre)!;
describe('La Caleta desde el paseo de poniente', () => {
  it('permite dar la vuelta desde las jardineras hasta la punta en ambos sentidos', () => {
    const pasos = [
      inicio(id),
      parada(CALETA.solarium),
      parada(CALETA.poniente),
      parada(CALETA.mar),
      parada(CALETA.pasarela),
      parada(CALETA.agua),
    ];
    for (const lista of [pasos, [...pasos].reverse()]) {
      let a = lista[0];
      for (const b of lista.slice(1)) {
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let error = 0;
        for (const p of ruta) {
          const n = Math.ceil(Math.hypot(p.x - a.x, p.z - a.z) / 0.04);
          let y = alturaPaseo(a.x, a.z, id);
          for (let i = 1; i <= n; i++) {
            const x = a.x + ((p.x - a.x) * i) / n,
              z = a.z + ((p.z - a.z) * i) / n;
            const h = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.046) error++;
            y = h;
          }
          a = p;
        }
        expect(error).toBe(0);
      }
    }
  });
  it('separa la plataforma baja de la subida y se detiene antes del primer peldaño mojado', () => {
    for (const camino of [SUBIDA, PUNTA])
      for (let i = 1; i < camino.length; i++) {
        for (let k = 0; k < 30; k++) {
          const [z, l, r, y] = corte(camino[i - 1], camino[i], k / 30),
            x = (l + r) / 2;
          expect(transitable(x, z, id)).toBe(true);
          expect(alturaPaseo(x, z, id)).toBeCloseTo(y, 4);
        }
      }
    expect(alturaPaseo(-9.243, 18.707, id)).toBe(ALTO);
    expect(alturaPaseo(-5.96, 18.707, id)).toBe(0.1);
    for (const [x, z] of [
      [-8.224, 16.2],
      [-7.998, 18.11],
      [-8.093, 22.94],
      [-6.12, 27.522],
      [-5.238, 29.24],
    ])
      expect(transitable(x, z, id)).toBe(false);
  });
  it('mantiene visibles la banda de conchas, el pasamanos y el aro al cambiar de vista', () => {
    for (const [w, h, cab, pie] of [
      [260, 573, 72, 254],
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175),
        m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(camara, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [texto, pagina, x, y, z] of [
        [CALETA.poniente, 0, -16.556, 0.16, 20.86],
        [CALETA.poniente, 1, -14.887, 0.031, 20.56],
        [CALETA.poniente, 1, -15.67, 0.08, 20.899],
        [CALETA.poniente, 1, -14.095, 0.04, 20.698],
        [CALETA.pasarela, 0, -5.05, -0.553, 28.817],
        [CALETA.pasarela, 0, -6.817, 0.854, 26.608],
        [CALETA.pasarela, 1, -7.924, 0.723, 17.716],
        [CALETA.pasarela, 1, -9.243, 1.122, 18.707],
      ] as const) {
        const d = parada(texto).detalle!;
        mirarDetalle(camara, d, d.segunda * pagina, DISTANCIA_INICIAL);
        camara.updateMatrixWorld(true);
        const v = new Vector3(x, y, z).project(camara),
          py = (1 - v.y) * h * 0.5;
        expect(Math.abs(v.x)).toBeLessThan(0.99);
        expect(py).toBeGreaterThan(cab);
        expect(py).toBeLessThan(pie);
      }
    }
  });
  it('calcula las mismas costillas y espiras al cambiar el color de las conchas', () => {
    for (const tipo of ['lapa', 'erizo', 'burgado'] as const) {
      const a = concha(tipo),
        b = concha(tipo, false);
      expect(a.attributes.position.array).toEqual(b.attributes.position.array);
      expect(a.attributes.color.array).not.toEqual(b.attributes.color.array);
      expect(a.attributes.normal.count).toBe(a.attributes.position.count);
      a.dispose();
      b.dispose();
    }
  });
  it('la espuma alcanza la pasarela antes que las piscinas y se detiene al reducir el movimiento', () => {
    const g = new Group(),
      ola = resaca(g);
    const grupo = g.children[0];
    ola(2.092, false, 3);
    expect(grupo.visible).toBe(true);
    expect(grupo.children[1].visible).toBe(true);
    ola(2.092, true, 3);
    expect(grupo.visible).toBe(false);
    ola(2.092, false, 45);
    expect(grupo.visible).toBe(false);
    ola(8, false, 3);
    expect(grupo.visible).toBe(false);
    desmontarPiezas(g);
  });
});
