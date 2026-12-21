import { describe, it, expect } from 'vitest';
import { SaveManager } from '../src/sistemas/SaveManager';
import { CAMPANA_BAJON, leerInmersion } from '../src/sistemas/Campana';
import { CAMPANA as CAMPANA_DEL_CORREO } from '../src/sistemas/Correo';
import { ElBajon } from '../src/sistemas/ElBajon';
import { ALTO, ANCHO, animal, corte, corriente, deslizar, distancia } from '../src/sistemas/Crestas';
import { eco } from '../src/puerto/bajon/sonido';

const avanzar = (j: ElBajon, n: number) => {
  for (let k = 0; k < n; k++) j.avanzar(0.05);
};
const pos = (j: ElBajon) => ({ x: j.x, y: j.y });
describe('Rizo en El Bajón', () => {
  it('permite pilotar, leer los seis ecos y llegar al regalo solo con las flechas y la sonda', () => {
    for (const hz of [30, 60, 144]) {
      const j = new ElBajon();
      const pasos = new Set<string>();
      for (let i = 0; i < 38 * hz && !j.final; i++) {
        if (!j.ocupado) {
          if (j.hallazgo) j.accion();
          else if (!j.amarrado) {
            const x = j.siguiente.x - j.x,
              y = j.siguiente.y - j.y;
            j.mover(Math.abs(x) < 0.353 ? 0 : Math.sign(x), Math.abs(y) < 0.353 ? 0 : Math.sign(y));
          } else if (j.centrado) {
            j.mover(0, 0);
            j.accion();
          } else j.mover(-Math.sign(j.error), 0);
        }
        j.avanzar(1 / hz);
        if (deslizar(j.zona, pos(j))) throw Error('El casco entra en el basalto');
        if (j.registro) pasos.add(JSON.stringify(j.registro));
      }
      expect(j.final).toBe(true);
      expect(pasos.size).toBe(16);
      for (const paso of pasos) {
        const q = JSON.parse(paso);
        const leido = leerInmersion(q);
        expect(leido).toEqual(q);
        const reanudado = new ElBajon(leido);
        expect(reanudado.registro).toEqual(q);
        expect(pos(reanudado)).toEqual(corte(q.zona).ruta[q.paso]);
      }
      expect(j.sonidos.filter(x => ['murion', 'subida', 'banco', 'mancha', 'cola', 'mero'].includes(x))).toEqual([
        'murion',
        'subida',
        'banco',
        'mancha',
        'cola',
        'mero',
      ]);
      expect(j.registro).toBeUndefined();
    }
  });
  it('acepta cada remolino con un toque, frena en el aro y distingue la pared de un pez', () => {
    const j = new ElBajon();
    for (let n = 0; n < 3; n++) {
      for (const q of corte(n).ruta.slice(1)) {
        j.ir(q);
        avanzar(j, 63);
        expect(pos(j)).toEqual(q);
      }
      expect(j.amarrado).toBe(true);
      for (let k = 0; k <= n; k++) {
        j.ir({ x: 2 * j.x - j.objetivo.x, y: 2 * j.y - j.objetivo.y });
        j.accion();
        expect(j.ecos).toBe(k);
        j.ir(j.objetivo);
        avanzar(j, 2);
        expect(j.centrado).toBe(true);
        j.accion();
        j.accion();
        expect(j.ecos).toBe(k + 1);
        avanzar(j, 42);
      }
      expect(j.hallazgo).toBe(true);
      j.accion();
    }
    expect(j.final).toBe(true);
  });
  it('mantiene la orden al pausar y guarda solo las marcas alcanzadas', () => {
    const j = new ElBajon();
    j.ir(j.siguiente);
    avanzar(j, 8);
    const punto = pos(j);
    j.pausar();
    avanzar(j, 31);
    j.accion();
    j.ir(j.muelle);
    j.volver();
    expect(j.registro).toBeUndefined();
    expect(pos(j)).toEqual(punto);
    j.pausar();
    avanzar(j, 40);
    expect(j.paso).toBe(1);
    j.mover(1, 1);
    avanzar(j, 13);
    j.volver();
    expect(pos(j)).toEqual(j.camino[1]);
    expect(j.destino).toBeUndefined();
    expect(j.registro).toEqual({ zona: 0, paso: 1, ecos: 0 });
  });
  it('deja girar el agua sin perder la última marca ni atravesar la esquina de una roca', () => {
    for (let z = 0; z < 3; z++) {
      const j = new ElBajon({ zona: z, paso: 1, ecos: 0 });
      const q = pos(j);
      expect(corriente(z, q.x + 0.91, q.y, 0).y).toBeGreaterThan(corriente(z, q.x - 0.91, q.y, 0).y);
      j.ir({ x: 5.126, y: -3.807 });
      avanzar(j, 86);
      expect(Math.abs(j.x)).toBeLessThanOrEqual(ANCHO + 0.00001);
      expect(Math.abs(j.y)).toBeLessThanOrEqual(ALTO + 0.00001);
      expect(deslizar(z, pos(j))).toBe(false);
      j.volver();
      expect(distancia(q, j)).toBeLessThan(0.00001);
    }
  });
  it('la ayuda y la reducción de movimiento permiten pasar sin carreras ni puntería fina', () => {
    const j = new ElBajon(undefined, true);
    for (let i = 0; i < 30 && !j.final; i++) {
      const a = j.objetivo,
        x = pos(j);
      avanzar(j, 11);
      expect(j.objetivo).toEqual(a);
      expect(pos(j)).toEqual(x);
      j.accion();
    }
    expect(j.final).toBe(true);
    const b = new ElBajon();
    b.alternar();
    b.accion();
    avanzar(b, 7);
    b.reducir(true);
    expect(pos(b)).toEqual(b.camino[0]);
    b.accion();
    expect(pos(b)).toEqual(b.camino[1]);
  });
  it('renueva la sonda sin animar el mar y retira el aviso al pasar por una marca', () => {
    const j = new ElBajon(undefined, true);
    j.alternar();
    j.accion();
    expect(j.aviso).toBe('rumbo');
    const inicial = pos(j);
    j.pausar();
    avanzar(j, 100);
    expect(j.aviso).toBe('rumbo');
    j.pausar();
    avanzar(j, 100);
    expect(j.aviso).toBeUndefined();
    expect(pos(j)).toEqual(inicial);
    j.accion();
    expect(j.sonidos).toEqual(['sonda']);
    expect(j.aviso).toBe('rumbo');
    j.ir(j.siguiente);
    expect(j.aviso).toBeUndefined();
    j.ir(j.siguiente);
    j.accion();
    expect(j.aviso).toBe('fallo');
    avanzar(j, 60);
    expect(j.aviso).toBeUndefined();
  });

  it('continúa el giro del banco desde la última lectura aunque el visor lleve minutos abierto', () => {
    for (const t of [60, 300, 1200]) {
      let anterior = animal(1, 1, t, 12);
      for (let i = 0; i < 180; i++) {
        const a = animal(1, 2, t + i / 60, i / 60);
        if (distancia(a, anterior) > 0.06 || Math.abs(a.giro - anterior.giro) > 0.029)
          throw Error('Salto en el banco');
        anterior = a;
      }
    }
  });

  it('toma el rumbo desde la posición manual, también al cambiar de modo junto a una cresta', () => {
    const j = new ElBajon();
    j.alternar();
    for (let i = 0; i < 4; i++) {
      j.mover(1, 0);
      avanzar(j, 20);
    }
    const antes = pos(j);
    j.mover(0, -1);
    expect(pos(j)).toEqual(antes);
    avanzar(j, 60);
    expect(j.paso).toBe(1);

    const r = new ElBajon();
    r.ir({ x: 4.96, y: 3.64 });
    avanzar(r, 80);
    expect(r.x).toBeGreaterThan(3.9);
    const fin = r.siguiente;
    const origen = pos(r);
    r.alternar();
    r.accion();
    expect(pos(r)).toEqual(origen);
    for (let i = 0; i < 500 && !r.paso; i++) {
      const prev = pos(r);
      r.avanzar(1 / 60);
      if (distancia(prev, r) > 0.075 || deslizar(r.zona, pos(r))) throw Error('Atajo por la roca');
    }
    expect(pos(r)).toEqual(fin);
  });

  it('respeta el margen del visor al bajar entre el basalto y el lateral', () => {
    const j = new ElBajon(undefined, true);
    j.alternar();
    for (let i = 0; i < 3; i++) j.mover(0, 1);
    for (let i = 0; i < 22; i++) j.mover(1, 0);
    for (let i = 0; i < 20; i++) j.mover(0, -1);
    expect(j.x).toBeLessThanOrEqual(ANCHO);
    expect(deslizar(j.zona, pos(j))).toBe(false);
    const y = j.y;
    j.mover(0, 1);
    expect(j.y).toBeGreaterThan(y);
  });

  it('reconoce al chopón que sube y separa el labio, las manchas y la cola', () => {
    const j = new ElBajon({ zona: 1, paso: 3, ecos: 0 }, true);
    const bajo = j.objetivo;
    j.ir(bajo);
    j.accion();
    expect(j.objetivo.y - bajo.y).toBeGreaterThan(1.6);
    const marcas = [0, 1, 2].map(ecos => {
      const r = new ElBajon({ zona: 2, paso: 4, ecos }, true);
      return Math.abs(r.nadador.x - r.objetivo.x);
    });
    expect(marcas[0]).toBeGreaterThan(1);
    expect(marcas[1]).toBeLessThan(0.3);
    expect(marcas[2]).toBeGreaterThan(1);
  });
  it('descarta marcas imposibles y separa la campana de cristal de la del correo y de Fotosub', () => {
    const dato = { zona: 1, paso: 3, ecos: 1 };
    for (const valor of [
      undefined,
      null,
      5,
      {},
      [],
      { ...dato, paso: 2 },
      { ...dato, ecos: -1 },
      { ...dato, ecos: 1.75 },
      { ...dato, paso: 41 },
      { ...dato, zona: 4 },
      { zona: 2, paso: 4, ecos: 3 },
      { zona: 0, paso: 0, ecos: 0 },
    ]) {
      expect(leerInmersion(valor)).toBeUndefined();
    }
    const p = SaveManager.nueva();
    try {
      p.inventario.push(CAMPANA_DEL_CORREO);
      p.bajon = dato;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.bajon).toEqual(dato);
      p.inventario.push(CAMPANA_BAJON);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.bajon).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([CAMPANA_DEL_CORREO, CAMPANA_BAJON]);
      expect(SaveManager.cargar()?.fotosub).toBeUndefined();
    } finally {
      SaveManager.borrar();
    }
  });
  it('sintetiza los doce efectos de la campana sin recortes al inicio o al acabar', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const d = new Float32Array(n);
        return { getChannelData: () => d };
      },
    } as unknown as AudioContext;
    for (const s of [
      'sonda',
      'turbina',
      'amarre',
      'murion',
      'subida',
      'banco',
      'mancha',
      'cola',
      'mero',
      'campana',
      'roca',
      'rumor',
    ] as const) {
      const d = eco(c, s).getChannelData(0);
      expect(d.every(a => Number.isFinite(a) && Math.abs(a) < 0.557)).toBe(true);
      expect(d.some(a => Math.abs(a) > 0.041)).toBe(true);
      expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.001);
    }
  });
});
