import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { MASPALOMAS } from '../src/data/dialogos';
import { NIVEL_MAR } from '../src/puerto/oleaje';
import { mirarDetalle } from '../src/puerto/encuadre';
import { desmontarPiezas } from '../src/puerto/piezas';
import { arena } from '../src/puerto/sitios/dunas-plano';
import { alevin, CICLO, contactos, GARZAS, pescar, POSTURAS, suelo } from '../src/puerto/maspalomas/pesca';
import { montarCharca } from '../src/puerto/maspalomas/charca';

const rincon = PUEBLOS.dunas.rincones.find(o => o.nombre === MASPALOMAS.charca.nombre)!;
const observacion = () => ({ ...rincon.detalle!, vuelo: { pose: 0, pausa: false, lento: false } });
function muestra() {
  const escena = new T.Group();
  const aves = montarCharca(escena);
  const pos = new T.Vector3(rincon.x, 0, rincon.z);
  const ficha = observacion();
  const mover = (n: number, reducir = false) => {
    for (let i = 0; i < n; i++) aves.actualizar(0.05, pos, reducir, ficha, 0, true);
  };
  const limpiar = () => {
    aves.callar();
    escena.traverse(o => {
      if (o instanceof T.InstancedMesh) o.dispose();
    });
    desmontarPiezas(escena);
  };
  return { escena, aves, mover, ficha, limpiar };
}

describe('La Charca de Maspalomas', () => {
  it('las tres aves dejan un pie en el fondo, sacan los dedos y pescan sin enterrar el pico', () => {
    for (const g of GARZAS) {
      let soporte = 0,
        menor = Infinity,
        mayor = -Infinity,
        profundidad = 0,
        separacion = Infinity;
      for (let i = 0; i < 1160; i++) {
        const q = pescar(g, i / 100, NIVEL_MAR);
        const { izquierda: a, derecha: b, punta } = q;
        soporte = Math.max(soporte, Math.min(Math.abs(a.y - a.fondo), Math.abs(b.y - b.fondo)));
        menor = Math.min(menor, a.y - a.fondo, b.y - b.fondo);
        mayor = Math.max(mayor, a.y, b.y);
        profundidad = Math.min(profundidad, punta.y);
        separacion = Math.min(separacion, punta.y + NIVEL_MAR - suelo(g, punta.x, 0));
      }
      expect(soporte).toBeLessThan(1e-6);
      expect(menor).toBeGreaterThan(-1e-6);
      expect(mayor).toBeGreaterThan(0.088);
      expect(profundidad).toBeLessThan(-0.05);
      expect(separacion).toBeGreaterThan(0.043);
      expect(pescar(g, CICLO, NIVEL_MAR)).toEqual(pescar(g, 0, NIVEL_MAR));
    }
  });
  it('las ondas nacen al cruzar el agua en cada orilla, incluidas las dos del pico', () => {
    for (const g of GARZAS) {
      const ondas = contactos(g, NIVEL_MAR);
      expect(ondas.filter(o => o.motivo === 'punta').map(o => o.entra)).toEqual([true, false]);
      expect(ondas.filter(o => o.entra)).toHaveLength(9);
      let ultimo = 0;
      for (const o of ondas) {
        expect(o.t).toBeGreaterThan(ultimo);
        ultimo = o.t;
        const q = pescar(g, o.t, NIVEL_MAR);
        const p = o.motivo === 'pez' ? alevin(o.t) : q[o.motivo];
        expect(Math.abs(p.y)).toBeLessThan(0.0002);
        expect(arena(o.x, o.z)).toBeLessThan(NIVEL_MAR);
      }
    }
  });
  it('el pez escapa por delante de la punta y salta hacia el agua abierta', () => {
    let altura = 0,
      distancia = Infinity;
    for (let i = 0; i <= 200; i++) {
      const t = 5 + i * 0.006,
        p = alevin(t),
        { punta } = pescar(GARZAS[0], t, NIVEL_MAR);
      altura = Math.max(altura, p.y);
      distancia = Math.min(distancia, Math.hypot(punta.x - p.x, punta.y - p.y, p.z));
    }
    expect(altura).toBeGreaterThan(0.117);
    expect(distancia).toBeGreaterThan(0.09);
    expect(alevin(6.11).y).toBeLessThan(-0.12);
  });
  it('se toca el agua sin interceptar el paseo, la arena seca ni la playa', () => {
    const { mover, escena, aves, limpiar } = muestra();
    mover(20);
    escena.updateMatrixWorld(true);
    const zona = aves.superficies[0];
    const tocar = (x: number, z: number) =>
      new T.Raycaster(new T.Vector3(x, 9, z), new T.Vector3(0, -1, 0)).intersectObject(zona).length > 0;
    for (const g of GARZAS) expect(tocar(g.x, g.z)).toBe(true);
    for (const [x, z] of [
      [-25.6, 17],
      [-31, 25.54],
      [-34.82, 13.21],
      [-31, 31],
      [rincon.x, rincon.z],
    ])
      expect(tocar(x, z)).toBe(false);
    limpiar();
  });
  it('cámara lenta, pausa y paso a paso conservan la misma garceta y el mapa original', () => {
    const { mover, aves, ficha, limpiar } = muestra();
    const partes = aves.superficies.filter(o => o instanceof T.InstancedMesh);
    const muestraDePose = () => partes.map(m => Array.from(m.instanceMatrix.array));
    ficha.vuelo.lento = true;
    mover(83);
    expect(ficha.vuelo.pose).toBe(0);
    ficha.vuelo.lento = false;
    // 83 fotogramas lentos y 30 normales suman 2,4711 segundos.
    mover(30);
    expect(ficha.vuelo.pose).toBe(0);
    mover(1);
    expect(ficha.vuelo.pose).toBe(1);
    ficha.vuelo.pausa = true;
    const gesto = muestraDePose();
    mover(200);
    expect(muestraDePose()).toEqual(gesto);
    ficha.vuelo.pausa = false;
    mover(52);
    expect(ficha.vuelo.pose).toBe(2);
    const siluetas = new Set<string>();
    for (let i = 0; i < POSTURAS.length; i++) {
      ficha.vuelo.pose = i;
      mover(1, true);
      expect(ficha.acercamiento).toBe(1);
      const anterior = muestraDePose();
      siluetas.add(anterior.flat().join());
      mover(30, true);
      expect(muestraDePose()).toEqual(anterior);
    }
    expect(siluetas.size).toBe(4);
    expect(rincon.detalle!.vuelo).toBeUndefined();
    limpiar();
  });
  it('mantiene la cabeza, los dedos y el salto en cuadro también al acercar el zoom', () => {
    const g = GARZAS[0],
      s = Math.sin(g.giro),
      c = Math.cos(g.giro);
    const ficha = { ...observacion(), acercamiento: 1 };
    let margen = 0;
    for (const aspecto of [300 / 753, 390 / 844, 1, 1.42, 844 / 390]) {
      const cam = new T.PerspectiveCamera(37, aspecto, 0.5, 175);
      for (let j = 0; j < 40; j++) {
        mirarDetalle(cam, ficha, (j * Math.PI) / 20, 16);
        cam.updateMatrixWorld(true);
        for (const t of [...POSTURAS, 5.91, 5.97]) {
          const q = pescar(g, t, NIVEL_MAR),
            a = alevin(t);
          function comprobar(x: number, y: number, z: number) {
            const v = new T.Vector3(g.x + c * x + s * z, NIVEL_MAR + y, g.z - s * x + c * z).project(cam);
            margen = Math.max(margen, Math.abs(v.x), Math.abs(v.y));
          }
          comprobar(q.cabeza.x, q.cabeza.y + 0.085, 0);
          comprobar(q.x - 0.356, q.y, 0);
          comprobar(q.derecha.x, Math.max(0, q.derecha.y), q.derecha.z);
          if (a.y > -0.015) comprobar(a.x, a.y, a.z);
        }
      }
    }
    expect(margen).toBeLessThan(0.928);
  });
});
