import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { alpispa, POSTURAS, VUELTA } from '../src/sistemas/Alpispa';
import { pilarVivo } from '../src/puerto/teror/alpispa';
import { mirarDetalle } from '../src/puerto/encuadre';
import { PARADAS } from '../src/puerto/sitios/teror-plano';
import { alturaPaseo, transitable, rutaPuerto } from '../src/puerto/paseo';

const detalle = () => ({
  ...PARADAS.find(r => r.detalle?.motivo === 'alpispa')!.detalle!,
  vuelo: { pose: 0, lento: false, pausa: false },
});

describe('En la plaza Teresa de Bolívar', () => {
  it('permite atajar entre la torre y Herrería sin atravesar fuentes, bancos ni muros', () => {
    const pasos = [
      [10.874, 1.34],
      [11.28, -5.62],
      [15.049, -5.728],
      [17.705, -8.024],
      [20.319, -4.241],
      [20.459, 1.846],
      [20.814, 4.479],
    ];
    for (const [i, [x, z]] of pasos.entries()) {
      expect(alturaPaseo(x, z, 'teror')).toBe(0);
      expect(transitable(x, z, 'teror')).toBe(true);
      if (!i) continue;
      const [a, b] = pasos[i - 1];
      expect(rutaPuerto({ x: a, z: b }, { x, z }, 'teror').at(-1)).toEqual({ x, z });
    }
    for (const [x, z] of [
      [17.704, -4.191],
      [17.704, -11.684],
      [14.211, -9.736],
      [21.197, -9.736],
      [12.396, 1],
      [12.396, -9.07],
      [17.734, 2.833],
    ])
      expect(transitable(x, z, 'teror')).toBe(false);
  });
  it('salta, alcanza el insecto con el pico y vuelve al mismo punto', () => {
    expect(POSTURAS.map(t => alpispa(t).pose)).toEqual([0, 1, 2, 3]);
    expect(alpispa(POSTURAS[1]).salto).toBeGreaterThan(0.9);
    const volando = alpispa(POSTURAS[2] - 0.001);
    expect(volando.vuelo).toBeGreaterThan(0.99);
    expect(volando.mosquita.visible).toBe(true);
    const pico = volando.pico,
      mosca = volando.mosquita;
    expect(Math.hypot(pico.x - mosca.x, pico.y - mosca.y, pico.z - mosca.z)).toBeLessThan(0.001);
    expect(alpispa(POSTURAS[2] + 0.01).mosquita.visible).toBe(false);
    expect(alpispa(VUELTA)).toEqual(alpispa(0));
    expect(alpispa(0).cola).not.toBeCloseTo(alpispa(0.075).cola);
  });
  it('conserva los seis apoyos sobre el mismo borde y no arrastra el pie que sostiene el peso', () => {
    let peor = 0,
      minimo = 1,
      lejos = 0;
    const cuenta = [0, 0];
    let antes = alpispa(0);
    for (let i = 1; i <= 2000; i++) {
      const q = alpispa(i / 200);
      for (const [n, p] of [q.izq, q.der].entries()) {
        const previo = n === 0 ? antes.izq : antes.der;
        const apoyo = q.y + p.y;
        minimo = Math.min(minimo, apoyo);
        if (apoyo < 0.000001) lejos = Math.max(lejos, Math.abs(q.x + p.x * Math.cos(q.giro)));
        if (q.t > 6.12 && q.t < 8.241) {
          if (apoyo < 0.000001 && antes.y + previo.y < 0.000001)
            peor = Math.max(peor, Math.abs(q.x - p.x - (antes.x - previo.x)));
          if (apoyo > 0.000001 && antes.y + previo.y < 0.000001) cuenta[n]++;
        }
      }
      antes = q;
    }
    expect(cuenta).toEqual([3, 3]);
    expect(peor).toBeLessThan(0.0001);
    expect(minimo).toBeGreaterThan(-0.0001);
    expect(lejos).toBeLessThan(0.43);
  });

  it('enfoca el pico, la cola y la mosquita durante el vuelo incluso con el máximo acercamiento', () => {
    let borde = 0;
    for (const aspecto of [0.389, 0.53, 1, 1.87, 2.4]) {
      const camara = new PerspectiveCamera(37, aspecto, 0.5, 175);
      const d = detalle();
      for (let i = 0; i < 201; i++) {
        const q = alpispa(i / 20);
        d.x = 17.704 + q.x;
        d.y = 0.863 + q.y;
        mirarDetalle(camara, d, d.segunda, 16);
        camara.updateMatrixWorld();
        const cola = { x: q.x - 0.326 * Math.cos(q.giro), y: q.y - 0.071, z: 0.326 * Math.sin(q.giro) };
        for (const a of [cola, q.pico, ...(q.mosquita.visible ? [q.mosquita] : [])]) {
          const p = new Vector3(17.704 + a.x, 0.807 + a.y, -3.019 + a.z).project(camara);
          borde = Math.max(borde, Math.abs(p.x), Math.abs(p.y), Math.abs(p.z));
        }
      }
    }
    expect(borde).toBeLessThan(0.95);
  });
  it('avanza igual al variar la frecuencia, respeta la pausa y deja elegir cuatro posturas fijas', () => {
    const escena = new Group();
    const fuente = pilarVivo({ escena }, [], 17.704, -4.191);
    const v = new Vector3(19.921, 0, -3.12);
    const ave = escena.getObjectByName('alpispa-del-pilar')!;
    const alturas: number[] = [];
    for (const fps of [20, 30, 60, 90, 120]) {
      const d = detalle();
      fuente.actualizar(0, 0, v, d, false, 0, false);
      for (let i = 0; i <= fps * 4.5; i++) fuente.actualizar(1 / fps, i / fps, v, d, false, 0, true);
      expect(d.vuelo.pose).toBe(2);
      alturas.push(ave.position.y);
      const parada = ave.position.clone();
      d.vuelo.pausa = true;
      for (let i = 0; i < fps; i++) fuente.actualizar(1 / fps, i / fps, v, d, false, 0, true);
      expect(ave.position).toEqual(parada);
      d.vuelo.pausa = false;
      d.vuelo.lento = true;
      for (let i = 0; i < fps; i++) fuente.actualizar(1 / fps, i / fps, v, d, false, 0, true);
      expect(d.vuelo.pose).toBe(2);
      d.vuelo.lento = false;
      for (const [pose, t] of POSTURAS.entries()) {
        d.vuelo.pose = pose;
        fuente.actualizar(0.05, 1, v, d, true, 0, true);
        const esperado = alpispa(t);
        expect(ave.position.x).toBeCloseTo(esperado.x, 6);
        expect(ave.position.y).toBeCloseTo(esperado.y, 6);
        fuente.actualizar(0.04, 19, v, d, true, 0, true);
        expect(ave.position.y).toBeCloseTo(esperado.y, 6);
      }
    }
    expect(Math.max(...alturas) - Math.min(...alturas)).toBeLessThan(0.0001);
    fuente.actualizar(0.02, 5, new Vector3(-38, -3, 6), undefined, false, 0, false);
    expect(ave.parent?.visible).toBe(false);
    expect(escena.children.every(g => !g.visible)).toBe(true);
  });
});
