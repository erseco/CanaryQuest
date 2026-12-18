import { describe, expect, it } from 'vitest';
import { Camion, CESTOS, contarCestos, META, PISTA } from '../src/sistemas/Camion';

function esperar(j: Camion, hasta: () => boolean) {
  for (let i = 0; i < 500 && !hasta(); i++) j.avanzar(1 / 50);
  expect(hasta()).toBe(true);
}

describe('El camión de lata', () => {
  it('hay que empujar, dirigir y parar sin perder la carga', () => {
    const j = new Camion();
    j.avanzar(1);
    expect(j.s).toBe(0);
    j.girar(1);
    j.avanzar(0.06);
    expect(j.lateral).toBeGreaterThan(0);
    expect(j.lateral).toBeLessThan(1);
    j.frenar();
    const antes = j.s;
    esperar(j, () => j.estado === 'parado');
    expect(j.s).toBeGreaterThan(antes);
    j.empujar();
    esperar(j, () => j.espera);
    expect(j.distancia).toBeGreaterThan(2);
    expect(j.paradas).toBe(1);
    expect(j.carga).toBe(0);
    j.accion();
    esperar(j, () => j.estado === 'carga');
    expect(j.s).toBe(CESTOS[0].s);
    expect(j.carga).toBe(1);
    expect(j.elevacion).toBeLessThan(0.1);
    esperar(j, () => j.elevacion === 1);
    expect(j.estado).toBe('carga');
  });

  it('la bocina solo abre el cruce en curso y la pérdida de foco detiene el vehículo', () => {
    expect(new Camion().bocina()).toBe(false);
    const j = new Camion(1);
    j.empujar();
    esperar(j, () => j.espera);
    expect(j.paso.tipo).toBe('cruce');
    expect(j.bocina()).toBe(true);
    expect(j.bocina()).toBe(false);
    expect(j.apartando).toBe(true);
    const antes = j.s;
    j.pausar();
    esperar(j, () => !j.apartando);
    expect(j.estado).toBe('parado');
    expect(j.s).toBe(antes);
    j.empujar();
    esperar(j, () => j.paso.tipo === 'piedra');
    expect(j.cedido).toBe(0);
  });

  it('conserva el giro pedido al rebasar una piedra y permite cambiar de idea', () => {
    for (const corregir of [true, false]) {
      const j = new Camion(1);
      j.empujar();
      j.bocina();
      esperar(j, () => j.paso.tipo === 'piedra' && j.distancia < 0.9);
      j.girar(1);
      expect(j.palanca).toBe(-1);
      esperar(j, () => j.paso.tipo === 'cesto');
      expect(j.lateral).toBe(-1);
      if (corregir) j.girar(-1);
      esperar(j, () => j.s > 32);
      expect(j.palanca).toBe(corregir ? -1 : 1);
      expect(j.paradas).toBe(0);
    }
  });

  it('permite jugar por turnos y desde cualquiera de los tres cestos con un botón', () => {
    for (const tranquilo of [false, true]) for (let n = 0; n <= 3; n++)
      for (const dt of [0.008, 1 / 60, 0.045, 0.1]) {
        const j = new Camion(n, tranquilo);
        expect(j.s).toBe(n ? CESTOS[n - 1].s : 0);
        const acciones: number[] = [];
        for (let i = 0; i < 10000 && j.estado !== 'fin'; i++) {
          if (j.espera || j.estado === 'listo' || j.estado === 'carga') {
            if (j.espera) acciones.push(j.indice);
            j.accion();
          }
          j.avanzar(dt);
        }
        expect(j.estado).toBe('fin');
        expect(j.s).toBe(META);
        expect(j.carga).toBe(CESTOS.length);
        if (tranquilo) {
          expect(j.paradas).toBe(0);
          expect(acciones).toHaveLength(PISTA.filter(p => p.tipo !== 'meta' && p.s > (n ? CESTOS[n - 1].s : 0)).length);
        }
      }
  });

  it('acepta confirmar el mismo lado al activar Sin prisa dentro de una curva', () => {
    for (const fps of [20, 30, 60, 120]) {
      const j = new Camion(1);
      j.empujar();
      j.bocina();
      esperar(j, () => j.s >= 27.4);
      expect(j.ladoCorrecto).toBe(true);
      j.tranquilo = true;
      j.avanzar(1 / fps);
      expect(j.espera).toBe(true);
      j.girar(1);
      expect(j.palanca).toBe(-1);
      j.accion();
      for (let i = 0; i < fps * 3; i++) j.avanzar(1 / fps);
      expect(j.s).toBeGreaterThan(30);
      expect(j.paso.tipo).toBe('cesto');
    }
  });

  it('mantiene la espera sin volver a contar el frenazo al cambiar de ventana', () => {
    const j = new Camion();
    j.empujar();
    esperar(j, () => j.espera);
    const s = j.s;
    for (let k = 0; k < 4; k++) {
      j.pausar();
      j.avanzar(1 / 60);
      expect(j.espera).toBe(true);
      expect(j.s).toBe(s);
    }
    j.accion();
    esperar(j, () => j.carga === 1);
    expect(j.paradas).toBe(1);
  });

  it('todas las curvas se pueden anticipar sin frenazos', () => {
    const j = new Camion();
    let ultimo = -1;
    for (let i = 0; i < 3000 && j.estado !== 'fin'; i++) {
      if (j.estado === 'listo' || j.estado === 'carga') j.empujar();
      if (ultimo !== j.indice && j.distancia < 6.9) {
        ultimo = j.indice;
        if (j.paso.lado) j.girar(j.paso.lado);
        if (j.paso.tipo === 'cruce') j.bocina();
      }
      j.avanzar(0.021);
    }
    expect(j.s).toBe(META);
    expect(j.paradas).toBe(0);
    j.frenar();
    j.accion();
    j.girar(1);
    expect(j.estado).toBe('fin');
    for (const n of [4, -1, 0.2, '1', null, [], Infinity]) expect(contarCestos(n)).toBe(0);
  });
});
