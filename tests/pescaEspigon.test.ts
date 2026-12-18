import { describe, expect, it } from 'vitest';
import { BAJO, PescaEspigon, RADIO } from '../src/sistemas/PescaEspigon';

function llegarALaPicada(hz = 60) {
  const lance = new PescaEspigon();
  lance.lanzar();
  for (let i = 0; i < hz * 3; i++) lance.avanzar(1 / hz, false);
  return lance;
}

describe('Pesca con Lidia en el espigón', () => {
  it('un lance lejos del banco vuelve a intentarse sin captura', () => {
    const lance = new PescaEspigon();
    lance.apuntar(BAJO.x - RADIO - 0.1, BAJO.z);
    lance.lanzar();
    lance.apuntar(BAJO.x, BAJO.z);
    for (let i = 0; i < 80; i++) lance.avanzar(1 / 60, true);
    expect(lance.fase).toBe('fuera');
    expect(lance.ondas).toBe(0);
  });

  it('las tres ondas avisan antes de que se pueda cobrar, sin tope para reaccionar', () => {
    const lance = new PescaEspigon();
    lance.lanzar();
    const ondas = new Set<number>();
    for (let i = 0; i < 200; i++) {
      lance.avanzar(0.05, i < 40);
      ondas.add(lance.ondas);
    }
    expect([...ondas]).toEqual([0, 1, 2, 3]);
    expect(lance.fase).toBe('picada');
  });

  it('tirar sin parar suelta el pez', () => {
    const lance = llegarALaPicada();
    for (let i = 0; i < 300; i++) lance.avanzar(1 / 60, true);
    expect(lance.fase).toBe('suelta');
    expect(lance.tension).toBe(1);
    expect(lance.metros).toBeGreaterThan(0);
  });

  it.each([20, 30, 60, 120])('aflojar en las arrancadas permite pescar a %i Hz', hz => {
    const lance = llegarALaPicada(hz);
    for (let i = 0; i < hz * 10; i++) lance.avanzar(1 / hz, !lance.tira);
    expect(lance.fase).toBe('captura');
    expect(lance.fraccion).toBe(0);
    expect(lance.ondas).toBe(3);
  });

  it('permite resolverlo sin apuntar ni mantener pulsado y cambiar de modo a mitad', () => {
    for (const tiempo of [0, 1.21, 2.92, 3.65, 5.2]) {
      const lance = new PescaEspigon();
      lance.apuntar(-99, -99);
      if (tiempo) {
        lance.apuntar(BAJO.x, BAJO.z);
        lance.lanzar();
        for (let i = 0; i < tiempo * 60; i++) lance.avanzar(1 / 60, !lance.tira);
      }
      for (let i = 0; i < 30 && lance.fase !== 'captura'; i++)
        lance.turno(!lance.tira && lance.tension < 0.65);
      expect(lance.fase).toBe('captura');
    }
  });

  it('ignora saltos de reloj por suspensión', () => {
    const lance = llegarALaPicada();
    lance.avanzar(0.01, true);
    const previo = { ...lance };
    for (const dt of [-1, 0, 321, NaN, Infinity]) lance.avanzar(dt, true);
    expect({ ...lance }).toEqual(previo);
  });
});
