import { describe, expect, it } from 'vitest';
import { Group } from 'three';
import { GOLFO } from '../src/data/dialogos';
import { PUEBLOS, type CasaPuerto, type Pueblo } from '../src/data/pueblos';
import { SaveManager } from '../src/sistemas/SaveManager';
import { crearBizcocho, crearChispa } from '../src/puerto/chispa';
import { desmontarPiezas } from '../src/puerto/piezas';
import {
  alturaPaseo,
  alturaInterior,
  inicio,
  camino,
  rutaPuerto,
  transitable,
  sueloInterior,
  umbral,
} from '../src/puerto/paseo';
import { RINCONES_FONDA } from '../src/puerto/pozo/fonda-plano';

type Paso = { x: number; z: number };
const distancia = (a: Paso, b: Paso) => Math.hypot(a.x - b.x, a.z - b.z);
function juntos(id: Pueblo, fps = 60) {
  const partida = SaveManager.nueva(),
    viajero = new Group();
  partida.chispa = partida.bizcocho = true;
  const perro = crearChispa(id, partida),
    gato = crearBizcocho(id, partida);
  const pos = viajero.position,
    can = perro.grupo.position,
    misi = gato.grupo.position;
  let t = 0;
  function andar({ x, z }: Paso, casa?: CasaPuerto, n = 1, visible = true) {
    viajero.visible = visible;
    pos.set(x, casa ? alturaInterior(z, casa) : alturaPaseo(x, z, id), z);
    const paso = 1 / fps;
    for (let i = 0; i < n; i++) {
      t += paso;
      perro.actualizar(viajero, casa, t, paso, fps === 30);
      gato.actualizar(viajero, casa, t, paso, fps === 30, perro.grupo);
    }
    for (const a of [can, misi]) {
      if (!visible) break;
      const libre = casa ? sueloInterior(a.x, a.z, casa) : transitable(a.x, a.z, id);
      const altura = casa ? alturaInterior(a.z, casa) : alturaPaseo(a.x, a.z, id);
      if (!libre || Math.abs(altura - a.y) > 0.001) throw Error(JSON.stringify({ id, x, z, a, altura }));
    }
    return Math.min(distancia(pos, can), distancia(pos, misi), distancia(can, misi));
  }
  function volver(p: Paso, casa?: CasaPuerto) {
    andar(p, casa, 1, false);
    const d = andar(p, casa);
    return Math.min(d, andar(p, casa, Math.ceil(fps * 0.7)));
  }
  function cerrar() {
    desmontarPiezas(perro.grupo);
    desmontarPiezas(gato.grupo);
  }
  return { pos, can, misi, andar, volver, cerrar };
}
describe('De paseo con Chispa y Bizcocho', () => {
  it('busca sitio para los dos al cerrar una visita o salir por la puerta', () => {
    for (const id of ['frontera', 'la-restinga', 'la-caleta', 'pozo-de-la-salud', 'agaete', 'ajuy'] as const) {
      const s = juntos(id);
      try {
        const p = PUEBLOS[id];
        for (const a of [inicio(id), camino(id), ...p.rincones, ...p.casas.map(umbral)]) {
          if (!a || !transitable(a.x, a.z, id)) continue;
          expect(s.volver(a)).toBeGreaterThan(0.56);
          const u = s.misi.clone();
          s.andar(a, undefined, 24);
          expect(distancia(s.misi, u)).toBeLessThan(0.02);
        }
      } finally {
        s.cerrar();
      }
    }
  });
  it('da sitio al gato aunque el perro ocupe la punta de la pasarela', () => {
    for (const fps of [18, 30, 60, 144]) {
      const s = juntos('la-caleta', fps);
      try {
        let minima = 1;
        for (const z of [25.86, 26.15, 26.426, 26.91, 27.1]) {
          for (const x of [-6.47, -6.37, -6.047, -5.9, -5.65]) {
            if (!transitable(x, z, 'la-caleta')) continue;
            const p = { x, z };
            s.andar(p, undefined, 1, false);
            for (let i = 0; i < fps; i++) minima = Math.min(minima, s.andar(p));
          }
        }
        expect(minima).toBeGreaterThan(0.61);
      } finally {
        s.cerrar();
      }
    }
  });
  it('se cruza con los dos en el paso estrecho de las piscinas sin pararlos ni lanzarlos al agua', () => {
    const p = PUEBLOS.frontera.rincones;
    const merendero = p.find(r => r.nombre === GOLFO.merendero)!;
    const columnas = p.find(r => r.nombre === GOLFO.abanico.nombre)!;
    const maceta = p.find(r => r.nombre === GOLFO.maceta)!;
    for (const fps of [18, 30, 45, 60, 90, 120, 144]) {
      const s = juntos('frontera', fps);
      try {
        let minima = 1,
          rapidez = 0;
        for (const velocidad of [4.637, 6.712]) {
          s.volver(maceta);
          for (const a of [columnas, merendero, columnas, maceta]) {
            const ruta = rutaPuerto(s.pos, a, 'frontera');
            expect(ruta.at(-1)).toEqual(a);
            for (const d of ruta) {
              const inicio = s.pos.clone(),
                n = Math.ceil((distancia(inicio, d) * fps) / velocidad);
              for (let i = 1; i <= n; i++) {
                const antes = s.misi.clone();
                minima = Math.min(
                  minima,
                  s.andar({ x: inicio.x + ((d.x - inicio.x) * i) / n, z: inicio.z + ((d.z - inicio.z) * i) / n }),
                );
                rapidez = Math.max(rapidez, distancia(antes, s.misi) * fps);
              }
            }
            expect(s.andar(a, undefined, fps)).toBeGreaterThan(0.52);
          }
        }
        expect(minima).toBeGreaterThan(0.485);
        expect(rapidez).toBeLessThan(11.001);
      } finally {
        s.cerrar();
      }
    }
  });
  it('reaparece al lado del viajero tras cada vista de la fonda y al salir a la plaza', () => {
    const s = juntos('pozo-de-la-salud');
    const casa = PUEBLOS['pozo-de-la-salud'].casas.find(c => c.interior === 'fonda')!;
    try {
      for (const lugar of [{ x: 0, z: 2.25 }, ...RINCONES_FONDA]) {
        expect(s.volver(lugar, casa)).toBeGreaterThan(0.54);
      }
      expect(s.volver(umbral(casa))).toBeGreaterThan(0.56);
    } finally {
      s.cerrar();
    }
  });
});
