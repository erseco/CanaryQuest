import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { OBRADOR, TEROR } from '../src/data/dialogos';
import { enPuertaInterior, sueloInterior, umbral, transitable, rutaPuerto } from '../src/puerto/paseo';
import { Hornada } from '../src/sistemas/Hornada';
import { desmontarPiezas } from '../src/puerto/piezas';
import { montarObrador, PARADAS_PAN } from '../src/puerto/teror/obrador';

const barrio = PUEBLOS.teror;
const casa = barrio.casas.find(c => c.interior === 'obrador')!;
const puerta = umbral(casa);

describe('En el horno de Maruca', () => {
  it('el camino va de la mesa de Toño a la puerta con la espiga y de vuelta', () => {
    const puesto = barrio.rincones.find(p => p.nombre === TEROR.horno.nombre)!;
    expect(casa.nombre).toBe(OBRADOR.nombre);
    expect(transitable(puerta.x, puerta.z, 'teror')).toBe(true);
    expect(transitable(casa.x, casa.z, 'teror')).toBe(false);
    expect(rutaPuerto(puesto, puerta, 'teror').at(-1)).toMatchObject(puerta);
    expect(rutaPuerto(puerta, puesto, 'teror').at(-1)).toMatchObject({ x: puesto.x, z: puesto.z });
  });

  it('se pueden rodear las mesas y llegar a cada parada por el pasillo sin cruzar los muebles', () => {
    const puntos = [{ x: 0, z: 2.25 }, ...PARADAS_PAN, { x: 0, z: 2.746 }];
    const libre = (x: number, z: number) => sueloInterior(x, z, casa);
    expect(enPuertaInterior(0, 2.25)).toBe(false);
    expect(enPuertaInterior(0, 2.746)).toBe(true);
    for (const a of puntos)
      for (const b of puntos) {
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          expect(libre(a.x * (1 - u), a.z) && libre(0, a.z + (b.z - a.z) * u) && libre(b.x * u, b.z)).toBe(true);
        }
      }
    for (const [x, z] of [
      [-2.638, 0.344],
      [2.657, 0.006],
      [0, -2.61],
      [-2.63, -0.18],
    ])
      expect(libre(x, z)).toBe(false);
  });

  it('la pala deposita el pan, se aparta mientras crece y lo recoge ya dorado', () => {
    for (const fps of [10, 30, 60, 144]) {
      const j = new Hornada();
      j.avanzar(7);
      expect(j.paso).toBe(-1);
      const principio = j.posicion;
      j.hacer(false);
      const pasos = new Set<number>();
      let quieto = 0,
        sinPala = 0;
      for (let i = 0; i < fps * 7; i++) {
        j.avanzar(1 / fps);
        pasos.add(j.paso);
        const p = j.posicion;
        if (!p.enMano) sinPala++;
        if (p.pala !== p.pan) {
          if (p.soltar === 1 && p.altura === 0 && Math.abs(p.pan + 0.572) < 0.001) quieto++;
          else throw Error('Se mueve el pan sin pala');
        }
      }
      expect([...pasos]).toEqual([0, 1, 2, 3]);
      expect(quieto).toBeGreaterThan(2 * fps);
      expect(sinPala).toBeGreaterThan(fps * 0.7);
      expect(j.posicion).toEqual({ ...principio, levar: 1, tostar: 1 });
      j.hacer(false);
      expect(j.posicion).toEqual(principio);
    }
  });

  it('permite ver la entrada, cocción y salida sin esperar ni depender de un reloj', () => {
    const h = new Hornada();
    for (let i = 0; i < 8; i++) {
      h.hacer(true);
      const p = h.posicion;
      h.avanzar(NaN);
      h.avanzar(-2);
      expect(h.paso).toBe(i % 4);
      expect(h.posicion).toEqual(p);
      if (i % 4 === 0) expect(p.tostar).toBe(0);
      if (i % 4 === 1) expect(p.enMano).toBe(false);
      if (i % 4 === 2) expect(p.pala).toBe(p.pan);
      if (i % 4 === 3) expect(p.tostar).toBe(1);
    }
  });

  it('al salir del primer plano la pala se retira del paso y el rodillo sigue las manos', () => {
    const sala = new Group(),
      taller = montarObrador(sala);
    const pala = sala.getObjectByName('pala')!,
      pan = sala.getObjectByName('hogaza')!,
      rodillo = sala.getObjectByName('rodillo')!;
    taller.actualizar(0, 0, false, 0);
    expect(pala.visible).toBe(false);
    const z = rodillo.position.z;
    taller.actualizar(0.1, 0.56, false, 0);
    expect(rodillo.position.z).toBeGreaterThan(z);
    taller.ciclo.hacer(false);
    taller.actualizar(0.3, 0.56, false, 1);
    expect(pala.visible).toBe(true);
    expect(pan.position.z).toBe(pala.position.z);
    const antes = taller.ciclo.posicion;
    taller.actualizar(12, 13, false, -1);
    expect(pala.visible).toBe(false);
    expect(taller.ciclo.posicion).toEqual(antes);
    taller.actualizar(12, 15, true, 1);
    expect(taller.ciclo.posicion).toEqual(antes);
    expect(rodillo.position.z).toBe(z);
    desmontarPiezas(sala);
    expect(sala.children).toHaveLength(0);
  });

  it('reconoce al tocar a la panadera, el arco, el mostrador y el pan sobre la pala', () => {
    const sala = new Group(),
      b = montarObrador(sala);
    const camara = new PerspectiveCamera(37, 1, 0.5, 175),
      pos = new Vector3(0, 0, 2.25),
      ray = new Raycaster();
    for (const [w, h] of [
      [320, 568],
      [844, 390],
      [1120, 620],
    ]) {
      const buscar = (x: number, y: number, z: number) => {
        const u = new Vector3(x, y, z).project(camara);
        expect(Math.abs(u.x)).toBeLessThan(1);
        expect(Math.abs(u.y)).toBeLessThan(1);
        ray.setFromCamera(new Vector2(u.x, u.y), camara);
        return b.elegir(ray);
      };
      for (const giro of [-0.288, 0, 0.288]) {
        b.actualizar(0, 0, true, -1);
        sala.updateMatrixWorld(true);
        b.mirar(camara, pos, giro, 28.5, -1, false, w, h);
        expect(buscar(-2.63, 1.233, -0.18)).toBe(0);
        expect(buscar(0, 1.461, -2.62)).toBe(1);
        expect(buscar(2.139, 1.281, -0.05)).toBe(2);
        b.actualizar(0, 0, true, 1);
        sala.updateMatrixWorld(true);
        b.mirar(camara, pos, giro, 28.5, 1, false, w, h);
        expect(buscar(0, 1.268, -1.69)).toBe(1);
      }
    }
    desmontarPiezas(sala);
  });
});
