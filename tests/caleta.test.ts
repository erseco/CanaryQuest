import { describe, expect, it } from 'vitest';
import { Group } from 'three';
import { alturaPaseo, rutaPuerto, transitable } from '../src/puerto/paseo';
import { ACERA, pulsoCaleta, VASOS } from '../src/puerto/sitios/caleta-plano';
import { posturaLaja } from '../src/puerto/sitios/laja';
import { pleamar } from '../src/puerto/sitios/pleamar';

describe('Piscinas de La Caleta', () => {
  it('cubre los vértices y las aristas oblicuas de los tres vasos', () => {
    const fallos: number[][] = [];
    VASOS.forEach((v, n) => v.forEach(([x, z], i) => {
      const [x2, z2] = v[(i + 1) % v.length];
      for (let k = 0; k <= 60; k++) {
        const a = x + (x2 - x) * k / 60, b = z + (z2 - z) * k / 60;
        if (transitable(a, b, 'la-caleta')) fallos.push([n, a, b]);
      }
    }));
    expect(fallos).toEqual([]);
  });

  it('deja libre el camino entre el pretil y los vasos a ambas alturas', () => {
    for (const [x, z] of [[6.2, 10.5], [5.6, 15.6], [9.1, 8.5], [-4.1, 17.5], [3, 10]]) {
      expect(transitable(x, z, 'la-caleta')).toBe(true);
    }
  });

  it('une El Horno a la escalinata por el paso de cebra en ambos sentidos', () => {
    const inicio = { x: -17.7, z: 8.5 }, final = { x: -16, z: 3.3 };
    for (const [a, b] of [[inicio, final], [final, inicio]]) {
      const ruta = rutaPuerto(a, b, 'la-caleta');
      expect(ruta.at(-1)).toMatchObject(b);
      let anterior = a, metros = 0;
      for (const p of ruta) {
        metros += Math.hypot(p.x - anterior.x, p.z - anterior.z);
        anterior = p;
      }
      expect(metros).toBeLessThan(7);
    }
    for (const [x, z, y] of ACERA) {
      expect(transitable(x, z, 'la-caleta')).toBe(true);
      expect(Math.abs(alturaPaseo(x, z, 'la-caleta') - y)).toBeLessThan(0.13);
    }
  });

  it('mantiene un recorrido continuo desde la plaza a las piscinas y la cancha', () => {
    const puntos = [[49.2, 5.2], [38, 5.2], [30.32, 11.11], [22.1, 10.52],
      [14.5, 9.18], [14.5, 3.54], [11.6, 4], [17.71, -6.5], [12.2, -6.5]];
    let desde = { x: 6.2, z: 10.5 };
    for (const [x, z] of puntos) {
      expect(transitable(x, z, 'la-caleta')).toBe(true);
      expect(rutaPuerto(desde, { x, z }, 'la-caleta').at(-1)).toMatchObject({ x, z });
      desde = { x, z };
    }
    for (const [x, z] of [[11.36, -4], [12.73, -9], [10.2, 7.4], [-11.2, 13.6], [0.98, 3.68]])
      expect(transitable(x, z, 'la-caleta')).toBe(false);
  });

  it('hace coincidir el descenso con cada huella de las gradas', () => {
    expect(alturaPaseo(1, 10.825, 'la-caleta')).toBeCloseTo(0.4, 2);
    expect(alturaPaseo(1, 10.974, 'la-caleta')).toBeCloseTo(0.25, 2);
    expect(alturaPaseo(-11, 12.73, 'la-caleta')).toBeCloseTo(0.4, 2);
    expect(alturaPaseo(-11, 12.99, 'la-caleta')).toBeCloseTo(0.25, 2);
  });

  it('da dos golpes de ola diferentes, con resaca y sin saltos al repetir', () => {
    expect(pulsoCaleta(2.41)).toBeCloseTo(1);
    expect(pulsoCaleta(6.58)).toBeCloseTo(0.6);
    for (const t of [0, 1, 3.9, 5.38, 8, 11.99, 12]) expect(pulsoCaleta(t)).toBe(0);
    for (let t = -7; t < 13; t += 0.07) expect(pulsoCaleta(t + 12)).toBeCloseTo(pulsoCaleta(t), 9);
  });

  it('las limícolas saltan antes de la cresta y vuelven para descubrir el cangrejo', () => {
    const antes = posturaLaja(1.626), cima = posturaLaja(2.41), despues = posturaLaja(4.709);
    expect(antes.alzar).toBeGreaterThan(antes.volar);
    expect(Math.min(cima.volar, cima.alzar)).toBeGreaterThan(0.9);
    expect(despues.rascar).toBe(1);
    expect(despues.volar + despues.alzar).toBe(0);
    expect(despues.abrir).toBeLessThan(0.05);
    expect(posturaLaja(5).abrir).toBe(1);
    expect(posturaLaja(7).abrir).toBe(0);
    expect(posturaLaja(19, true)).toEqual(posturaLaja(0, true));
    expect(posturaLaja(0, true).abrir).toBeGreaterThan(0.95);
  });

  it('apaga el desborde al reducir el movimiento o alejarse del pretil', () => {
    const escena = new Group();
    const romper = pleamar(escena, [9, 11], [5, 15]);
    const cresta = escena.children[0];
    romper(2.41, false, 4);
    expect(cresta.visible).toBe(true);
    romper(2.41, true, 4);
    expect(cresta.visible).toBe(false);
    romper(2.41, false, 48);
    expect(cresta.visible).toBe(false);
    romper(6.58, false, 4);
    expect(cresta.visible).toBe(true);
    romper(9, false, 4);
    expect(cresta.visible).toBe(false);
  });
});
