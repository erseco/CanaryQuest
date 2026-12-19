import { describe, expect, it } from 'vitest';
import { SELENE, DIALOGOS, OBJETIVOS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { Buscador, ASTROS, ID_LENTE, LENTE, ORION, recuperarObservacion, RETICULO } from '../src/sistemas/Buscador';
import { QuestManager } from '../src/sistemas/QuestManager';
import { transitable, inicio, rutaPuerto } from '../src/puerto/paseo';

describe('El buscador de Selene', () => {
  it('muestra el este a la izquierda y la espada al sur del cinturón', () => {
    const { alnilam, alnitak, mintaka, betelgeuse, rigel, nebulosa } = ORION;
    expect(alnitak.x).toBeLessThan(alnilam.x);
    expect(mintaka.x).toBeGreaterThan(alnilam.x);
    expect(betelgeuse.x).toBeLessThan(alnitak.x);
    expect(rigel.x).toBeGreaterThan(mintaka.x);
    expect(betelgeuse.y).toBeGreaterThan(mintaka.y);
    expect(nebulosa.y).toBeLessThan(alnitak.y);
    expect(nebulosa.y).toBeGreaterThan(rigel.y);
  });
  it('separa el enfoque del barrido y exige reconocer cada astro al reanudar', () => {
    let j = new Buscador();
    const { x, y } = j.actual;
    j.apuntar(3, 3);
    for (let n = -9; n <= 9; n++) {
      if (!n) continue;
      j.enfocar(n);
      expect(j.anotar()).toBe(false);
      j = new Buscador(j.guardar());
      expect(j.actual).toMatchObject({ paso: 0, x, y });
      expect(Math.abs(j.actual.foco)).toBeLessThanOrEqual(7);
    }
    j.enfocar(0);
    expect(j.anotar()).toBe(true);
    for (const p of ASTROS) {
      j.enfocar(4);
      expect(j.actual.foco).toBe(0);
      j.apuntar(p.x - RETICULO - 0.01, p.y);
      expect(j.anotar()).toBe(false);
      j = new Buscador(j.guardar());
      expect(j.objetivo).toEqual(p);
      j.apuntar(p.x + 0.213, p.y - 0.247);
      j = new Buscador(j.guardar());
      expect(j.anotar()).toBe(true);
    }
    expect(j.guardar()).toBeUndefined();
    expect(j.fin).toBe(true);
    expect(j.anotar()).toBe(false);
  });
  it('centra también un astro equivocado y no lo anota como si fuera el pedido', () => {
    const j = new Buscador();
    j.guiar();
    j.anotar();
    j.apuntar(0, 0);
    j.tocar(ORION.mintaka.x - 0.162, ORION.mintaka.y + 0.161);
    expect(j.actual).toMatchObject(ORION.mintaka);
    expect(j.anotar()).toBe(false);
    j.tocar(-j.actual.x - 0.1, -j.actual.y);
    expect(j.actual).toMatchObject(ORION.alnilam);
    expect(j.anotar()).toBe(true);
  });
  it('la ayuda permite completar cada observación desde los cuatro extremos sin medir el tiempo', () => {
    for (const x of [-80, 80])
      for (const y of [-80, 80]) {
        const j = new Buscador();
        for (let paso = 0; paso <= ASTROS.length; paso++) {
          j.apuntar(x, y);
          expect(recuperarObservacion(j.guardar())).toEqual(j.actual);
          j.guiar();
          expect(j.actual.paso).toBe(paso);
          expect(j.anotar()).toBe(true);
        }
        expect(j.fin).toBe(true);
      }
  });
  it('ignora campos fuera de la carta o imposibles y separa el progreso de las copias', () => {
    const j = new Buscador(),
      bien = j.guardar()!;
    for (const campo of [
      { x: Infinity },
      { x: NaN },
      { y: null },
      { y: 13 },
      { foco: -8 },
      { foco: 0.5 },
      { paso: 0.5 },
      { paso: -1 },
      { paso: 1 },
      { paso: 5, foco: 0 },
    ]) {
      expect(recuperarObservacion({ ...bien, ...campo })).toBeUndefined();
    }
    j.guiar();
    expect(bien.foco).not.toBe(0);
    expect(recuperarObservacion(null)).toBeUndefined();
  });
  it('permite conseguir la lente antes o después de hablar y entregar una sola vez', () => {
    for (const antes of [true, false]) {
      const qm = new QuestManager({});
      qm.activar(ID_LENTE);
      qm.notificar({ tipo: 'hablar', objetivo: 'astronoma' });
      if (antes) qm.sincronizarInventario([LENTE]);
      else qm.notificar({ tipo: 'recoger', objetivo: LENTE });
      expect(qm.pasoActual(ID_LENTE)?.tipo).toBe('llegar');
      const evento = { tipo: 'llegar', objetivo: 'roque-de-los-muchachos' } as const;
      expect(qm.notificar(evento)).toEqual([ID_LENTE]);
      expect(qm.notificar(evento)).toEqual([]);
    }
    for (const k of [
      'astronoma-encargo',
      'astronoma-con-lente',
      ID_LENTE + '-en-curso',
      ID_LENTE + '-completada',
      ID_LENTE + '-fin',
    ])
      expect(DIALOGOS[k].length).toBeGreaterThan(0);
    expect(OBJETIVOS[ID_LENTE].pasos).toHaveLength(3);
  });
  it('conecta la parada de Selene con el maletín y ambos puntos de entrega', () => {
    const id = 'roque-de-los-muchachos',
      b = PUEBLOS[id],
      persona = b.personaje!;
    const parada = { x: persona.x - 0.75, z: persona.z };
    expect(persona.mision).toBe(ID_LENTE);
    expect(transitable(persona.x, persona.z, id)).toBe(false);
    const estuche = b.rincones.find(r => r.nombre === SELENE.maletin.nombre)!;
    for (const a of [inicio(id), parada, estuche])
      for (const f of [parada, estuche, ...b.rincones.filter(p => p.llegar === id)]) {
        if (a === f) continue;
        expect(rutaPuerto(a, f, id).at(-1)).toEqual(f);
      }
  });
});
