import { describe, expect, it } from 'vitest';
import { Group, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { TELMO } from '../src/data/dialogos';
import { alturaPaseo, rutaPuerto, transitable } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { desmontarPiezas } from '../src/puerto/piezas';
import { PARADAS } from '../src/puerto/sitios/triana-plano';
import { BANCO, CAFE, FICUS, MESAS, MUSICA, PARQUE, PUERTA } from '../src/puerto/sitios/san-telmo-plano';
import { palomas } from '../src/puerto/triana/palomas';

describe('El parque de San Telmo', () => {
  it('permite atravesar la antigua salida de Triana y rodear el templete a pie', () => {
    for (const p of PARQUE) {
      expect(PUEBLOS.triana.rincones).toContainEqual(p);
      expect(transitable(p.x, p.z, 'triana')).toBe(true);
      expect(alturaPaseo(p.x, p.z, 'triana')).toBe(0);
      for (const q of PARADAS) {
        if (q === p) continue;
        expect(rutaPuerto(q, p, 'triana').at(-1)).toEqual(p);
      }
    }
    for (const { x, z } of [BANCO, CAFE, MUSICA, PUERTA, ...[...FICUS, ...MESAS].map(([x, z]) => ({ x, z }))]) {
      expect(transitable(x, z, 'triana')).toBe(false);
    }
  });

  it('eleva la vista por encima de las cubiertas y encuadra la espadaña y la veleta', () => {
    for (const a of [320 / 758, 390 / 844, 1, 16 / 9]) {
      const cam = new PerspectiveCamera(37, a, 0.5, 175);
      for (const r of PARQUE) {
        const p = new Vector3(r.x, 0, r.z);
        for (let i = 0; i < 16; i++) {
          seguirPaseo(cam, p.clone(), p, PUEBLOS.triana.plano, (i * Math.PI) / 8, 16, 600, 0.05);
          expect(cam.position.y).toBeGreaterThan(10);
        }
        const d = r.detalle!;
        mirarDetalle(cam, d, 0, DISTANCIA_INICIAL);
        cam.updateMatrixWorld(true);
        const y = d.motivo === 'conchas' ? 8.495 : d.motivo === 'palomas' ? 0.807 : 6.067;
        for (const h of [0, y]) {
          const punto = new Vector3(d.x, h, d.z).project(cam);
          expect(Math.max(Math.abs(punto.x), Math.abs(punto.y))).toBeLessThan(0.966);
        }
      }
    }
  });

  it('las palomas dejan sitio al viajero y regresan al banco por su cuenta', () => {
    const scene = new Group(),
      mover = palomas(scene);
    const p = new Vector3(BANCO.x - 2.18, 0, BANCO.z - 1.103);
    const ave = scene.children[0];
    let altura = 0;
    for (let i = 0; i < 135; i++) {
      mover(1 / 60, i / 60, p, false, false, false);
      altura = Math.max(altura, ave.position.y);
    }
    expect(altura).toBeGreaterThan(1.86);
    expect(ave.position.distanceTo(p)).toBeGreaterThan(3.6);
    expect(ave.position.y).toBeCloseTo(0);
    p.x = 8.33;
    for (let i = 135; i < 540; i++) mover(1 / 60, i / 60, p, false, false, false);
    expect(ave.position.x).toBeCloseTo(BANCO.x - 2.18, 0);
    expect(ave.position.y).toBeCloseTo(0);
    desmontarPiezas(scene);
  });

  it('mantiene las tres aves completas dentro del visor y las detiene en movimiento reducido', () => {
    const escena = new Group(),
      mover = palomas(escena);
    const sitio = PARQUE.find(p => p.nombre === TELMO.palomas.nombre)!;
    const p = new Vector3(sitio.x, 0, sitio.z),
      v = new Vector3();
    expect(escena.children).toHaveLength(3);
    for (const a of [320 / 758, 16 / 9]) {
      const cam = new PerspectiveCamera(37, a, 0.5, 175);
      for (const reverso of [false, true]) {
        mirarDetalle(cam, sitio.detalle!, reverso ? Math.PI : 0, DISTANCIA_INICIAL);
        cam.updateMatrixWorld(true);
        mover(0.05, 0, p, false, true, false);
        let borde = 0,
          minimo = 0;
        for (let i = 0; i < 86; i++) {
          mover(0.05, i * 0.05, p, false, true, reverso);
          escena.updateMatrixWorld(true);
          escena.traverseVisible(o => {
            if (!(o instanceof Mesh)) return;
            const pos = o.geometry.attributes.position;
            for (let j = 0; j < pos.count; j += 6) {
              v.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld);
              minimo = Math.min(minimo, v.y);
              v.project(cam);
              borde = Math.max(borde, Math.abs(v.x), Math.abs(v.y));
            }
          });
        }
        expect(borde).toBeLessThan(0.96);
        expect(minimo).toBeGreaterThan(-0.021);
        mover(0.05, 5, p, true, true, reverso);
        const datos = () => {
          escena.updateMatrixWorld(true);
          const valores: number[] = [];
          escena.traverse(o => valores.push(...o.matrixWorld.elements));
          return valores;
        };
        const fija = datos();
        mover(0.05, 15, p, true, true, reverso);
        expect(datos()).toEqual(fija);
        expect(escena.children[0].position.y > 0).toBe(reverso);
      }
    }
    desmontarPiezas(escena);
  });
});
