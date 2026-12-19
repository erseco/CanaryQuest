import { describe, it, expect } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { CARMEN } from '../src/data/dialogos';
import { crearInterior } from '../src/puerto/interior';
import { montarCarmen } from '../src/puerto/sebo/carmen';
import { PIEZAS_CARMEN, rutaCarmen, sueloCarmen, FILAS, BANCOS } from '../src/puerto/sebo/carmen-plano';
import { alturaPaseo, inicio, rutaPuerto, transitable, umbral, enPuertaInterior, sueloInterior } from '../src/puerto/paseo';

const id = 'caleta-de-sebo';
const pueblo = PUEBLOS[id],
  casa = pueblo.casas.find(c => c.interior === 'carmen')!;

describe('Iglesia del Carmen de Caleta de Sebo', () => {
  it('permite llegar a la puerta desde el ferry y seguir por la plaza sin entrar en el muro', () => {
    const puerta = umbral(casa);
    expect(casa.nombre).toBe(CARMEN.nombre);
    expect(transitable(puerta.x, puerta.z, id)).toBe(true);
    expect(alturaPaseo(puerta.x, puerta.z, id)).toBe(0);
    expect(transitable(puerta.x, puerta.z - 1, id)).toBe(false);
    for (const punto of [inicio(id), pueblo.embarcadero!, ...pueblo.rincones!]) {
      expect(rutaPuerto(punto, puerta, id).at(-1)).toMatchObject(puerta);
    }
  });
  it('rodea las dos filas de bancos desde todos los pasillos y permite volver a la puerta', () => {
    const puerta = { x: 0, z: 2.65 };
    const pasos = [puerta, ...PIEZAS_CARMEN];
    expect(enPuertaInterior(puerta.x, puerta.z)).toBe(true);
    for (const z of FILAS) {
      for (const x of [0, 3.8, -3.8]) pasos.push({ x, z });
      for (const s of [-1, 1]) {
        expect(sueloInterior(BANCOS.x * s, z, casa)).toBe(false);
        expect(rutaCarmen(puerta, { x: BANCOS.x * s, z })).toEqual([]);
        pasos.push({ x: BANCOS.x * s, z: 2.224 }, { x: BANCOS.x * s, z: -3.849 });
      }
    }
    let fallos = 0;
    for (const a of pasos)
      for (const b of pasos) {
        const camino = rutaCarmen(a, b);
        let p = a;
        for (const q of camino) {
          for (let i = 0; i < 101; i++)
            if (!sueloCarmen(p.x + ((q.x - p.x) * i) / 100, p.z + ((q.z - p.z) * i) / 100)) fallos++;
          p = q;
        }
        if (p !== b) fallos++;
      }
    expect(fallos).toBe(0);
  });
  it('deja ver las cuatro piezas, cambia de luz y conserva la maqueta al entrar de nuevo', () => {
    const habitacion = crearInterior(undefined, montarCarmen);
    habitacion.decorar(casa, false);
    const nave = habitacion.nave()!;
    const p = new T.Vector3(0, 0, 2.25),
      camara = new T.PerspectiveCamera(37, 1, 0.5, 175);
    const rayo = new T.Raycaster();
    habitacion.grupo.updateMatrixWorld(true);
    expect(PIEZAS_CARMEN).toHaveLength(CARMEN.piezas.length);
    for (const [w, h] of [
      [320, 568],
      [844, 390],
      [1320, 720],
    ]) {
      nave.mirar(camara, p, 0, 28.5, -1, false, w, h);
      for (const [i, t] of PIEZAS_CARMEN.entries()) {
        const q = new T.Vector3(t.cx, t.cy, t.cz).project(camara);
        expect(Math.abs(q.x)).toBeLessThan(0.972);
        expect(Math.abs(q.y)).toBeLessThan(0.782);
        rayo.setFromCamera(new T.Vector2(q.x, q.y), camara);
        expect(nave.elegir(rayo)).toBe(i);
      }
    }
    for (const l of [1, 2, 0]) {
      nave.cambiar();
      expect(nave.luz()).toBe(l);
      expect(nave.encender(0.016, 1, true)).toBe(l);
    }
    habitacion.decorar(casa, false);
    expect(habitacion.nave()).toBe(nave);
    expect(habitacion.mesa.children).toHaveLength(0);
    expect(habitacion.vecino.children).toHaveLength(0);
    habitacion.decorar(PUEBLOS.mogan.casas[0], true);
    expect(habitacion.nave()).toBeUndefined();
  });
});
