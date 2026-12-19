import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { ANDAR, CORRER, TOBILLO, girar, nuevaPisada, pasoViajero } from '../src/puerto/marcha';
import { persona } from '../src/puerto/persona';
import { pasosLibres } from '../src/puerto/zancada';
import { alturaPaseo, sueloParaBotas, transitable } from '../src/puerto/paseo';

describe('Paso del viajero', () => {
  it('apoya al menos una bota sin hundir la suela ni dejar los pies en el aire', () => {
    const viajero = persona(0, 0, false);
    const botas = ['Bota izquierda', 'Bota derecha'].map(n => viajero.getObjectByName(n)!);
    let suelo = Infinity, despegue = 0, alto = 0;
    for (const peso of [0, 0.3, 0.8, 1, 1.2, 1.42]) {
      for (let j = 0; j < 80; j++) {
        viajero.caminar(j * Math.PI / 40, peso * 0.48);
        viajero.updateMatrixWorld(true);
        const alturas = botas.map(b => Math.min(...[-0.09, 0.194].map(z =>
          new Vector3(0, -0.09, z).applyMatrix4(b.matrixWorld).y)));
        suelo = Math.min(suelo, ...alturas);
        despegue = Math.max(despegue, Math.min(...alturas));
        alto = Math.max(alto, ...alturas);
      }
    }
    expect(suelo).toBeGreaterThan(-0.001);
    expect(despegue).toBeLessThan(0.001);
    expect(alto).toBeGreaterThan(0.14);
  });

  it('al empujar contra una pared se detiene el ciclo de los pies', () => {
    const salto = pasoViajero(1.3, 1.42, 0, 0.3);
    expect(salto.fase).toBe(1.3);
    expect(salto.peso).toBeLessThan(0.01);
    expect(pasoViajero(1.3, 0, 5, 0)).toEqual({ fase: 1.3, peso: 0 });
  });

  it('alarga la zancada al correr y conserva la cadencia con distintos ritmos de pantalla', () => {
    function prueba(rapidez: number, hz: number) {
      let s = { fase: 0, peso: 0 };
      for (let i = 0; i < hz; i++) s = pasoViajero(s.fase, s.peso, rapidez / hz, 1 / hz);
      return s;
    }
    const a = prueba(ANDAR, 30), b = prueba(CORRER, 30), c = prueba(CORRER, 120);
    expect(b.peso).toBeGreaterThan(a.peso);
    expect(b.fase / CORRER).toBeLessThan(a.fase / ANDAR);
    expect(Math.abs(b.fase - c.fase)).toBeLessThan(0.1);
  });

  it('gira por el arco corto al cruzar el ángulo de media vuelta', () => {
    expect(girar(3.12, -3.12, 0.05)).toBeGreaterThan(3.12);
    expect(girar(-3.12, 3.12, 0.05)).toBeLessThan(-3.12);
    expect(girar(girar(0, 1.4, 0.03), 1.4, 0.03)).toBeCloseTo(girar(0, 1.4, 0.06));
  });
});

it('imprime la bota adelantada una sola vez por apoyo, también al cambiar de marcha', () => {
  const viajero = persona(0, 0, false);
  let fase = 0, peso = 0;
  let ultimo: string | undefined, pasos = 0;
  for (let i = 0; i < 450; i++) {
    const dt = [1 / 60, 1 / 20, 1 / 30][i % 3];
    const v = i < 100 || i > 380 ? ANDAR : i < 310 ? CORRER : 0;
    const paso = pasoViajero(fase, peso, v * dt, dt);
    const pie = nuevaPisada(fase, paso.fase);
    expect(nuevaPisada(fase, fase)).toBeUndefined();
    if (v === 0) expect(pie).toBeUndefined();
    if (pie) {
      expect(pie).not.toBe(ultimo);
      viajero.caminar(paso.fase, paso.peso * 0.48);
      const apoyo = viajero.getObjectByName(pie)!.getWorldPosition(new Vector3());
      // Al arrancar, la primera zancada todavía no alcanza la amplitud de marcha.
      expect(apoyo.z).toBeGreaterThan(0.1 * Math.min(1, paso.peso));
      expect(Math.sign(apoyo.x)).toBe(pie === 'Bota izquierda' ? -1 : 1);
      expect(apoyo.y).toBeCloseTo(0.09, 2);
      ultimo = pie;
      pasos++;
    }
    fase = paso.fase;
    peso = paso.peso;
  }
  expect(pasos).toBeGreaterThan(50);
});


describe('Pisadas del paseo libre', () => {
  it('mantiene el talón o la punta en la misma piedra hasta que despegan, cuesta arriba y abajo', () => {
    const v = persona(0, 0, false);
    const botas = ['Bota izquierda', 'Bota derecha'].map(n => v.getObjectByName(n)!);
    const punto = new Vector3();
    let arrastre = 0, apoyos = 0, bajo = 1, marca = 0, cuenta = 0;
    for (const pendiente of [0, 0.264, -0.264, 0.577, -0.577, 0.821, -0.821]) {
      const suelo = (_x: number, z: number) => pendiente * z;
      for (const hz of [20, 60]) for (const rapidez of [ANDAR, CORRER]) {
        v.position.set(0, 0, 0);
        const colocar = pasosLibres(v, suelo);
        colocar(0, 0, 0, false);
        const contactos = new Map<string, Vector3>();
        let fase = 0, peso = 0;
        for (let i = 0; i < 2 * hz; i++) {
          const dt = 1 / hz;
          v.position.z += rapidez * dt;
          v.position.y = suelo(0, v.position.z);
          const s = pasoViajero(fase, peso, rapidez * dt, dt);
          const huella = nuevaPisada(fase, s.fase);
          fase = s.fase;
          peso = s.peso;
          colocar(dt, fase, peso, false);
          for (const bota of botas) {
            let distancia = Infinity;
            for (const z of [-0.09, 0.194]) {
              bota.localToWorld(punto.set(0, -TOBILLO, z));
              const y = punto.y - suelo(punto.x, punto.z);
              bajo = Math.min(bajo, y);
              distancia = Math.min(distancia, y);
              const clave = bota.name + z;
              if (Math.abs(y) < 1e-6) {
                const anterior = contactos.get(clave);
                if (anterior) {
                  apoyos++;
                  arrastre = Math.max(arrastre, anterior.distanceTo(punto));
                }
                contactos.set(clave, punto.clone());
              } else contactos.delete(clave);
            }
            if (huella === bota.name) {
              cuenta++;
              marca = Math.max(marca, distancia);
            }
          }
        }
      }
    }
    expect(apoyos).toBeGreaterThan(300);
    expect(cuenta).toBeGreaterThan(200);
    expect(bajo).toBeGreaterThan(-0.00001);
    expect(arrastre).toBeLessThan(0.0001);
    expect(marca).toBeLessThan(0.00001);
  });

  it('recoge las dos botas tras girar o frenar y descarta el apoyo al cambiar de habitación', () => {
    const v = persona(0, 0, false);
    const suelo = (x: number, z: number) => 0.15 * x - 0.11 * z;
    let sondeos = 0;
    const colocar = pasosLibres(v, (x, z) => { sondeos++; return suelo(x, z); });
    const botas = ['Bota izquierda', 'Bota derecha'].map(n => v.getObjectByName(n)!);
    const punto = new Vector3();
    function comprobar() {
      for (const b of botas) for (const x of [-0.0925, 0.0925]) for (const z of [-0.09, 0.194]) {
        b.localToWorld(punto.set(x, -TOBILLO, z));
        expect(punto.y).toBeCloseTo(suelo(punto.x, punto.z), 5);
        expect(Math.hypot(punto.x - v.position.x, punto.z - v.position.z)).toBeLessThan(0.34);
      }
    }
    colocar(0, 0, 0, true);
    comprobar();
    let fase = 0, peso = 0;
    for (const rumbo of [0, Math.PI, -0.6]) {
      for (let i = 0; i < 60; i++) {
        const d = i < 21 ? CORRER / 30 : 0;
        v.rotation.y = girar(v.rotation.y, rumbo, 1 / 30);
        v.position.x += d * Math.sin(rumbo);
        v.position.z += d * Math.cos(rumbo);
        v.position.y = suelo(v.position.x, v.position.z);
        const s = pasoViajero(fase, peso, d, 1 / 30);
        fase = s.fase;
        peso = s.peso;
        colocar(1 / 30, fase, peso, true);
      }
      comprobar();
      const quieto = sondeos;
      colocar(1 / 30, fase, 0, true);
      expect(sondeos).toBe(quieto);
    }
    v.position.set(5, suelo(5, -12), -12);
    colocar(1 / 30, fase, 0, true);
    comprobar();
  });

  it('apoya la parte de la suela que asoma por el borde sin ampliar la zona transitable', () => {
    const suelo = sueloParaBotas('garajonay');
    expect(transitable(-18.295, -11, 'garajonay')).toBe(false);
    expect(suelo(-18.295, -11)).toBeCloseTo(-0.28125);
    // Al doblar la esquina, la explanada está a 10 cm y el borde de la rampa a más de 20.
    expect(suelo(-18.295, -23.9)).toBe(alturaPaseo(-18.295, -24, 'garajonay'));
    for (const z of [-10.3, -18.2, -9, -23.62]) {
      expect(suelo(-18.295, z)).toBeCloseTo(alturaPaseo(-18.5, z, 'garajonay'));
    }
  });
});
