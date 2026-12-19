import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { MISIONES } from '../src/data/misiones';
import { pistaQueso, ID_QUESO } from '../src/sistemas/Queso';
import { DIALOGOS } from '../src/data/dialogos';
import { SITIOS } from '../src/atlas/carta';
import { alturaPaseo, inicio, rutaPuerto, transitable, umbral } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'betancuria');
const { rincones, rastro, rastroDe, plano, poi } = PUEBLOS.betancuria;

describe('Betancuria', () => {
  it('se pisan la plaza, las calles, el puente y el convento; no la iglesia, la torre ni el cauce', () => {
    expect(pisa(-3, 6)).toBe(true); // plaza de Santa María
    expect(pisa(17, 5)).toBe(true); // puente
    expect(pisa(4, -53)).toBe(true); // nave sin techo del convento
    expect(pisa(0, -2)).toBe(false); // iglesia
    expect(pisa(-5, 1.65)).toBe(false); // torre
    expect(pisa(17, 0)).toBe(false); // lecho del barranco
    expect(pisa(1, -50)).toBe(false); // muro sur del convento, fuera de la puerta
    expect(plano.sinMar).toBe(true);
  });

  it('del pueblo se sube al convento, valle arriba, y se cruza al museo', () => {
    const [convento, museo, ermita] = ['Convento de San Buenaventura', 'Museo Arqueológico', 'Ermita de San Diego'].map(n =>
      rincones.find(r => r.nombre === n)!,
    );
    for (const r of [...rincones, rastro!]) expect(rutaPuerto(inicio('betancuria'), r, 'betancuria').at(-1)).toEqual(r);
    expect(alturaPaseo(convento.x, convento.z, 'betancuria')).toBeGreaterThan(alturaPaseo(-3, 6, 'betancuria'));
    expect(rutaPuerto(museo, ermita, 'betancuria').at(-1)).toEqual(ermita);
  });

  it('el circuito vuelve por el puente de madera y no deja bajar al cauce por las barandas', () => {
    for (const z of [5.25, 14.8]) {
      const o = { x: 10.5, z };
      const e = { x: 23, z };
      expect(rutaPuerto(o, e, 'betancuria')).toEqual([e]);
      expect(rutaPuerto(e, o, 'betancuria')).toEqual([o]);
      for (const d of [-1, 1]) expect(pisa(17, z + d * 1.17)).toBe(false);
    }
    for (const x of [12, 13.5, 15, 17]) {
      const cota = Math.min(1, (x - 12) / 3) * 0.248;
      for (const a of [x, 34 - x]) expect(alturaPaseo(a, 14.8, 'betancuria')).toBeCloseTo(cota, 6);
    }
    expect(pisa(17, 10.5)).toBe(false);
    expect(pisa(22.91, 10.02)).toBe(true);
    for (const [x, z] of [
      [-8, 1.6],
      [6, 1.6],
      [-10.6, 8],
      [23.2, -0.38],
      [8.44, -15],
    ]) {
      expect(pisa(x, z)).toBe(false);
    }
  });

  it('enlaza las dos orillas, el obrador, cada visita y el camino del malpaís en ambos sentidos', () => {
    const puntos = [inicio('betancuria'), umbral(PUEBLOS.betancuria.casas[0]), ...rincones, rastro!];
    let salto = 0;
    for (const desde of puntos)
      for (const hasta of puntos) {
        const ruta = rutaPuerto(desde, hasta, 'betancuria');
        expect(ruta.at(-1)).toEqual(hasta);
        let a = desde;
        for (const b of ruta) {
          const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 12);
          let y = alturaPaseo(a.x, a.z, 'betancuria');
          for (let k = 1; k <= n; k++) {
            const x = a.x + (b.x - a.x) * (k / n),
              z = a.z + (b.z - a.z) * (k / n);
            if (!pisa(x, z)) throw new Error(`La ruta pisa fuera del camino en ${x}, ${z}`);
            const siguiente = alturaPaseo(x, z, 'betancuria');
            salto = Math.max(salto, Math.abs(siguiente - y));
            y = siguiente;
          }
          a = b;
        }
      }
    expect(salto).toBeLessThan(0.008);
  });

  it('la misión del queso sigue: llegar a la iglesia cuenta y el rastro lleva al mapa de tiles', () => {
    const pasos = MISIONES['queso-majorero'].pasos;
    const iglesia = rincones.find(r => r.llegar)!;
    expect(pasos).toContainEqual({ tipo: 'llegar', poi: iglesia.llegar });
    expect(iglesia.llegar).toBe(poi);
    expect(rastroDe).toEqual({ mision: 'queso-majorero', mapa: 'betancuria' });
    expect(SITIOS.betancuria.isla).toBe('fuerteventura');
  });

  it('la portada principal y la torre se miran desde el mismo lado de la plaza', () => {
    const puerta = rincones.find(r => r.llegar === poi)!;
    const campanas = rincones.find(r => r.detalle?.tema === 'campanario')!;
    expect(puerta.detalle?.tema).toBe('santa-maria');
    expect(campanas.detalle!.x).toBeLessThan(puerta.x);
    expect(campanas.detalle!.z).toBeGreaterThan(puerta.detalle!.z);
    for (const x of [4, 8.4]) {
      expect(pisa(x, 1.22)).toBe(false);
      expect(pisa(x, 2.52)).toBe(true);
    }
    expect(pisa(-5.14, 3.54)).toBe(true);
  });

  it('Néstor es el mismo testigo que en el malpaís y no adelanta el encargo de Rosa', () => {
    const n = PUEBLOS.betancuria.personaje!;
    expect(n.npc).toBe('testigo-dunas');
    const parada = { x: n.x - 0.75, z: n.z };
    expect(pisa(n.x, n.z)).toBe(false);
    for (const r of [...rincones, rastro!, umbral(PUEBLOS.betancuria.casas[0])]) {
      expect(rutaPuerto(r, parada, 'betancuria').at(-1)).toEqual(parada);
      expect(rutaPuerto(parada, r, 'betancuria').at(-1)).toEqual(r);
    }
    const pasos = MISIONES[ID_QUESO].pasos;
    expect(pistaQueso(n.npc, null, false)).toBe('cabrero-rosa');
    expect(pasos.map(p => pistaQueso(n.npc, p, false))).toEqual([
      'cabrero-rosa',
      undefined,
      'cabrero-falta-puerta',
      'cabrero-rastro',
      'cabrero-regreso',
    ]);
    expect(pistaQueso(n.npc, null, true)).toBe('cabrero-fin');
    for (const p of pasos)
      for (const npc of [n.npc, 'quesera']) {
        const clave = pistaQueso(npc, p, false);
        if (p.tipo === 'hablar' && p.npc === npc) expect(clave).toBeUndefined();
        if (clave) expect(DIALOGOS[clave]?.length).toBeGreaterThan(0);
      }
  });

  it('los textos de los rincones son breves', () => {
    for (const r of [...rincones, rastro!]) expect(r.texto.length).toBeLessThanOrEqual(140);
  });
});
