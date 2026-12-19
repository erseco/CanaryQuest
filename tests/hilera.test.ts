import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { pasosDeGuia } from '../src/puerto/hilera/guia';
import { persona } from '../src/puerto/persona';
import { Hilera, PARADAS } from '../src/sistemas/Hilera';
import { huella, RECORRIDO, suelo } from '../src/puerto/hilera/camino';
import { pisada } from '../src/puerto/hilera/paso';
import { transitable } from '../src/puerto/paseo';

describe('la hilera de Orchilla', () => {
  it('detiene las figuras si la carga pierde el equilibrio y continúa sin hacerlas retroceder', () => {
    const j = new Hilera(RECORRIDO);
    j.salir();
    for (let k = 0; k < 100; k++) j.avanzar(1 / 20);
    const d = j.d;
    expect(d).toBeGreaterThan(0);
    expect(j.retenido).toBe(true);
    j.avanzar(0.1);
    expect(j.d).toBe(d);
    j.mover(j.centro);
    for (let k = 0; k < 30; k++) j.avanzar(1 / 60);
    expect(j.d).toBeGreaterThan(d);
    expect(j.retenido).toBe(false);
  });

  it('ofrece todo el trayecto con la pesa, en los dos ritmos y sin saltar paradas', () => {
    for (const fps of [20, 30, 60, 120]) for (const calma of [false, true]) {
      const j = new Hilera(RECORRIDO, 0, calma);
      for (let tramo = 0; tramo < 3; tramo++) {
        j.salir();
        for (let k = 0; k < 40 * fps && j.enMarcha; k++) {
          j.mover(Math.round(j.centro * 10) / 10);
          if (calma) j.paso();
          else j.avanzar(1 / fps);
        }
        expect(j.tramo).toBe(tramo + 1);
        expect(j.d).toBe(RECORRIDO * PARADAS[j.tramo]);
        if (!j.fin) expect(new Hilera(RECORRIDO, j.tramo).d).toBe(j.d);
      }
      expect(j.fin).toBe(true);
    }
  });

  it('solo avanza bajo orden en calma y respeta el descanso al alternar modos', () => {
    const j = new Hilera(RECORRIDO, 1, true);
    j.salir();
    const d = j.d;
    j.mover(1);
    j.paso();
    j.avanzar(2);
    expect(j.d).toBe(d);
    j.pausa();
    j.ritmo(false);
    j.avanzar(1);
    j.ayudar();
    expect(j.d).toBe(d);
    j.pausa();
    j.ayudar();
    for (let i = 0; i < 80; i++) j.avanzar(1 / 60);
    expect(j.d).toBeGreaterThan(d);
    j.ritmo(true);
    for (let i = 0; i < 30; i++) j.ayudar();
    expect(j.fin).toBe(true);
    expect(j.d).toBe(RECORRIDO);
  });

  it('la fila sigue la pista y el pie no resbala al cambiar la pendiente', () => {
    let apoyos = 0, error = 0, minimos = 4;
    for (const [inicio, fase] of [[0, 0.197], [-3.466, 0.491]]) {
      for (let d = inicio; d <= inicio + RECORRIDO; d += 0.047) {
        const centro = huella(d);
        if (!transitable(centro.x, centro.z, 'orchilla')) throw Error('Fuera de la pista');
        let enSuelo = 0;
        for (const lado of [1, -1]) for (const frente of [true, false]) {
          const p = pisada(d, fase, lado, frente);
          if (!p.enSuelo) continue;
          if (!transitable(p.x, p.z, 'orchilla')) throw Error('Huella en la lava');
          enSuelo++;
          const q = pisada(d + 0.022, fase, lado, frente);
          if (!q.enSuelo) continue;
          apoyos++;
          error = Math.max(error, Math.abs(p.y - suelo(p.x, p.z)), Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z));
        }
        minimos = Math.min(minimos, enSuelo);
      }
    }
    expect(apoyos).toBeGreaterThan(6000);
    expect(minimos).toBeGreaterThanOrEqual(2);
    expect(error).toBeLessThan(1e-8);
  });
});

it('fija las suelas de quien guía la hilera en curvas y rampas, y las reúne en las paradas', () => {
  const modelo = persona(0, 0, false), andar = pasosDeGuia(modelo);
  const j = new Hilera(RECORRIDO);
  const pies = ['Bota izquierda', 'Bota derecha'].map(nombre => ({
    bota: modelo.getObjectByName(nombre)!, marca: new Vector3(), apoyado: false,
  }));
  let arrastre = 0, minimo = 0, alAire = 0, altos = 0, pasos = 0;
  const punto = new Vector3();
  for (let k = 0; k < 3; k++) {
    j.tramo = k;
    for (let i = 0; i <= 700; i++) {
      j.d = RECORRIDO * (PARADAS[k] + i / 700 * (PARADAS[k + 1] - PARADAS[k]));
      j.enMarcha = i !== 0 && i !== 700;
      j.velocidad = j.enMarcha ? 1.52 : 0;
      andar(j, j.d * 0.65);
      modelo.updateMatrixWorld(true);
      let apoyos = 0;
      for (const pie of pies) {
        let separacion = Infinity;
        for (const x of [-0.0925, 0.0925]) for (const z of [-0.09, 0.194]) {
          punto.set(x, -0.09, z).applyMatrix4(pie.bota.matrixWorld);
          separacion = Math.min(separacion, punto.y - suelo(punto.x, punto.z));
        }
        minimo = Math.min(minimo, separacion);
        if (separacion > 1e-8) { pie.apoyado = false; continue; }
        punto.set(0, -0.09, 0).applyMatrix4(pie.bota.matrixWorld);
        if (pie.apoyado) arrastre = Math.max(arrastre, pie.marca.distanceTo(punto));
        else { pie.marca.copy(punto); pasos++; }
        pie.apoyado = true;
        apoyos++;
      }
      if (!apoyos) alAire++;
      if (!j.enMarcha && apoyos === 2) altos++;
    }
  }
  expect(pasos).toBeGreaterThan(150);
  expect(minimo).toBeGreaterThan(-0.0001);
  expect(arrastre).toBeLessThan(0.001);
  expect(alAire).toBe(0);
  expect(altos).toBe(6);
});
