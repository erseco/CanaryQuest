import { describe, it, expect } from 'vitest';
import {
  DIBUJOS,
  DIBUJO,
  ID_JULAN,
  LAGARTO_JULAN,
  empezarTizon,
  intento,
  iluminado,
  metaTizon,
  opciones,
  rumbo,
  deshacerTizon,
  moverLuz,
  sugerenciaTizon,
  saltoTizon,
  completadoTizon,
  recuperarTrazado,
  paginaPendiente,
  origenDibujo,
  type Trazado,
} from '../src/sistemas/Tizon';
import { QuestManager } from '../src/sistemas/QuestManager';
import { DIALOGOS, OBJETIVOS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';

function luzPara(t: Trazado, i: number) {
  return intento(t, i) === 'sombra' ? moverLuz(t) : t;
}
function trazar(t: Trazado): Trazado {
  for (let k = 0; k < 32 && !completadoTizon(t); k++) {
    const destino = sugerenciaTizon(t);
    t = destino === -1 ? deshacerTizon(t) : saltoTizon(luzPara(t, destino), destino);
  }
  return t;
}

describe('Los pasos de Tizón sobre la mesa de luz', () => {
  for (const [pagina, m] of DIBUJOS.entries()) {
    it('permite jugar la hoja ' + (pagina + 1) + ' en las cuatro orientaciones por teclado o toque', () => {
      for (const [a, b] of m.surcos) {
        for (const [u, v] of [
          [a, b],
          [b, a],
        ])
          for (let luz = 0; luz < 4; luz++) {
            const t = { pagina, luz, viaje: [u] };
            expect(metaTizon(t, rumbo(m, u, v))).toBe(v);
            expect(iluminado(m, [u, v], luz)).not.toBe(iluminado(m, [u, v], moverLuz(t).luz));
            expect(moverLuz(moverLuz(t), -1)).toEqual(t);
            const listo = luzPara(t, v);
            expect(saltoTizon(moverLuz(listo), v)).toEqual(moverLuz(listo));
            const salto = saltoTizon(listo, v);
            expect(intento(salto, u)).toBe('usado');
            expect(deshacerTizon(salto)).toEqual(listo);
          }
      }
    });
    it('recupera todos los caminos parciales de la hoja ' + (pagina + 1) + ' sin sugerir nuevos bloqueos', () => {
      const estado = { estado: 'activa' as const, paso: 1, progreso: pagina };
      let parciales = 0,
        soluciones = 0;
      function visitar(t: Trazado): boolean {
        if (completadoTizon(t)) {
          soluciones++;
          expect(recuperarTrazado(t, estado)).toBeUndefined();
          return true;
        }
        parciales++;
        const copia = recuperarTrazado(t, estado);
        expect(copia).toEqual(t);
        expect(copia?.viaje).not.toBe(t.viaje);
        const siguientes = opciones(m, t.viaje);
        const buenas = siguientes.filter(i => visitar(saltoTizon(luzPara(t, i), i)));
        const pista = sugerenciaTizon(t);
        if (buenas.length) expect(buenas).toContain(pista);
        else expect(pista).toBe(-1);
        expect(completadoTizon(trazar(t))).toBe(true);
        return buenas.length > 0;
      }
      expect(visitar(empezarTizon(pagina))).toBe(true);
      expect(parciales).toBeGreaterThan(2);
      expect(soluciones).toBeGreaterThanOrEqual(pagina ? 2 : 1);
    });
  }
  it('descarta viajes imposibles, trazos repetidos y dibujos de otra fase', () => {
    const base = empezarTizon(0),
      estado = { estado: 'activa' as const, paso: 1, progreso: 0 };
    for (const cambio of [
      { viaje: [1] },
      { viaje: [0, 1, 0] },
      { viaje: [0, 2] },
      { viaje: [0, '1'] },
      { viaje: [] },
      { viaje: null },
      { luz: 4 },
      { luz: -1 },
      { luz: 0.5 },
      { pagina: 1 },
      { pagina: '0' },
    ])
      expect(recuperarTrazado({ ...base, ...cambio }, estado)).toBeUndefined();
    expect(recuperarTrazado(base, { ...estado, paso: 2 })).toBeUndefined();
    expect(recuperarTrazado(base, undefined)).toBeUndefined();
    expect(intento(base, 3)).toBe('lejos');
  });
  it('cuenta un dibujo por página y una sola entrega de los tres en la terraza', () => {
    const qm = new QuestManager({});
    qm.activar(ID_JULAN);
    qm.notificar({ tipo: 'hablar', objetivo: LAGARTO_JULAN });
    for (let p = 0; p < 3; p++) {
      expect(paginaPendiente(qm.exportar()[ID_JULAN])).toBe(p);
      const evento = { tipo: 'recoger' as const, objetivo: DIBUJO, origen: origenDibujo(p) };
      expect(qm.registrar(evento).cambio).toBe(true);
      expect(qm.registrar(evento).cambio).toBe(false);
    }
    expect(qm.pasoActual(ID_JULAN)?.tipo).toBe('llegar');
    expect(paginaPendiente(qm.exportar()[ID_JULAN])).toBe(3);
    const vista = PUEBLOS['el-julan'].rincones.find(r => r.poi === 'el-julan')!;
    const llegar = { tipo: 'llegar' as const, objetivo: vista.poi! };
    expect(qm.notificar(llegar)).toEqual([ID_JULAN]);
    expect(qm.notificar(llegar)).toEqual([]);
    expect(qm.estaCompletada(ID_JULAN)).toBe(true);
    for (const clave of ['lagarto-encargo', ID_JULAN + '-en-curso', ID_JULAN + '-completada', ID_JULAN + '-fin'])
      expect(DIALOGOS[clave].length).toBeGreaterThan(0);
    expect(OBJETIVOS[ID_JULAN].pasos).toHaveLength(3);
  });
});
