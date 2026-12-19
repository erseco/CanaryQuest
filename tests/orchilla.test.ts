import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { EJE_LINTERNA, HITO, HUECO, MIRADA_INICIAL, MUELLE, TORRE } from '../src/puerto/sitios/orchilla-plano';

const { rincones, plano } = PUEBLOS.orchilla;
const llegada = inicio('orchilla');
const pisa = (x: number, z: number) => transitable(x, z, 'orchilla');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'orchilla');
const luz = () => new T.Vector3(TORRE.x, TORRE.y + EJE_LINTERNA, TORRE.z);

describe('Orchilla', () => {
  it('se puede rodear la torre y bajar al muelle sin pisar las construcciones', () => {
    for (const [x, z] of [[-8.61, 1.84], [-8, -9], [4, -10], [-28.42, -30.46], [48.19, 13.77]])
      expect(pisa(x, z)).toBe(true);
    for (const [x, z] of [[TORRE.x, TORRE.z], [0, -9], [7, -13], [HITO.x, HITO.z],
      [44.33, 1.68], [47.31, 12.43], [48, 16.7]]) expect(pisa(x, z)).toBe(false);
    expect(alto(llegada.x, llegada.z)).toBe(TORRE.y);
    expect(alto(-29, -30)).toBe(HITO.y);
    expect(alto(47.8, 3.14)).toBeCloseTo(1.18);
    expect(alto(47.8, 5.87)).toBeCloseTo(0.82);
    expect(alto(47.8, 8.6)).toBeCloseTo(MUELLE.y);
    expect(alto(48.19, 13.77)).toBeCloseTo(MUELLE.y);
  });

  it('enlaza el faro, el meridiano y el embarcadero en ambos sentidos sin saltos', () => {
    expect(rincones.length).toBeGreaterThanOrEqual(8);
    const lugares = [llegada, ...rincones];
    let salto = 0;
    for (const a of lugares) for (const b of lugares) {
      if (a === b) continue;
      const camino = [a, ...rutaPuerto(a, b, 'orchilla')];
      expect(camino.at(-1)).toEqual(b);
      let antes = alto(a.x, a.z);
      for (let k = 1; k < camino.length; k++) {
        const p = camino[k - 1], q = camino[k];
        const pasos = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 0.114);
        for (let i = 1; i <= pasos; i++) {
          const x = p.x + (q.x - p.x) * i / pasos, z = p.z + (q.z - p.z) * i / pasos;
          if (!pisa(x, z)) throw new Error('Fuera de la pista en ' + x + ', ' + z);
          const y = alto(x, z);
          salto = Math.max(salto, Math.abs(y - antes));
          antes = y;
        }
      }
    }
    expect(salto).toBeLessThan(0.03);
  });

  it('al llegar se ven a la vez el viajero y la veleta', () => {
    const { angulo, distancia } = MIRADA_INICIAL;
    const pos = new T.Vector3(llegada.x, alto(llegada.x, llegada.z), llegada.z);
    for (const [w, h] of [[320, 568], [390, 844], [568, 320], [960, 540], [1440, 900]]) {
      const camara = new T.PerspectiveCamera(37, w / h, 0.5, 175);
      camara.zoom = T.MathUtils.clamp(camara.aspect * 1.49, 0.662, 1);
      camara.updateProjectionMatrix();
      seguirPaseo(camara, pos.clone(), pos, plano, angulo, distancia, h, 0.05);
      camara.updateMatrixWorld(true);
      const veleta = new T.Vector3(TORRE.x, TORRE.y + 12.85, TORRE.z).project(camara);
      expect(Math.abs(veleta.y)).toBeLessThan(0.88);
      expect(Math.abs(veleta.x)).toBeLessThan(0.8);
      expect(pos.clone().project(camara).y).toBeGreaterThan(-0.31);
    }
  });

  it('la segunda vista del globo deja ver la luz a través de la piedra', () => {
    const punto = rincones.find(r => r.detalle?.tema === 'meridiano')!.detalle!;
    const camara = new T.PerspectiveCamera(37, 390 / 844, 0.5, 175);
    mirarDetalle(camara, punto, punto.segunda, DISTANCIA_INICIAL);
    camara.updateMatrixWorld(true);
    const centro = new T.Vector3(HITO.x, HITO.y + HUECO.centro, HITO.z);
    const normal = new T.Vector3(TORRE.x - HITO.x, 0, TORRE.z - HITO.z).normalize();
    const rayo = luz().sub(camara.position);
    for (const cara of [-0.185, 0.185]) {
      const t = (centro.clone().sub(camara.position).dot(normal) + cara) / rayo.dot(normal);
      const cruce = camara.position.clone().lerp(luz(), t);
      expect(cruce.distanceTo(centro.clone().addScaledVector(normal, cara))).toBeLessThan(HUECO.radio);
    }
    expect(Math.abs(luz().project(camara).y)).toBeLessThan(0.45);
  });
});
