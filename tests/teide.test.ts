import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { mirarDetalle } from '../src/puerto/encuadre';
import { PUEBLOS } from '../src/data/pueblos';
import { SITIOS } from '../src/atlas/carta';
import { alturaPaseo, transitable, rutaPuerto, puebloDeTerminal } from '../src/puerto/paseo';
import {
  INICIO,
  CENTRAL,
  BRUJULA,
  PARADAS,
  MIRADOR,
  OESTE,
  SUELOS,
  siguienteTeide,
  senda,
} from '../src/puerto/sitios/teide-plano';
import { cable, trayecto, vagon, POSTALES, TORRES, EXTREMOS, ALTURA } from '../src/sistemas/Cabinas';

describe('El Teide · La Rambleta', () => {
  const lugar = 'teide';
  it('distingue la estación de la visita a Las Cañadas', () => {
    expect(puebloDeTerminal('teide')).toBe(lugar);
    expect(puebloDeTerminal('canadas')).toBe('canadas');
    expect(SITIOS[lugar].isla).toBe('tenerife');
    expect(PUEBLOS[lugar].rincones).toEqual([...PARADAS, BRUJULA]);
    expect(transitable(-3, 1, lugar)).toBe(false);
    expect(transitable(-12, -34, lugar)).toBe(false);
    expect(transitable(-68, -21, lugar)).toBe(false);
  });
  it('se puede ir a cualquier mirador por el camino y volver', () => {
    const puntos = [INICIO, BRUJULA, ...PARADAS];
    for (const p of puntos) {
      expect(transitable(p.x, p.z, lugar)).toBe(true);
      for (const q of puntos) if (p !== q) expect(rutaPuerto(p, q, lugar).at(-1)).toEqual(q);
    }
    expect(alturaPaseo(MIRADOR.x, MIRADOR.z, lugar)).toBe(MIRADOR.y);
    expect(alturaPaseo(OESTE.x, OESTE.z, lugar)).toBe(OESTE.y);
    expect(siguienteTeide()).toBe(PARADAS[0]);
    for (const [i, p] of PARADAS.entries()) expect(siguienteTeide(p.nombre)).toBe(PARADAS[(i + 1) % PARADAS.length]);
  });
  it('ambas botas se apoyan a la cota del paseo en cada rellano y pendiente', () => {
    for (const {
      r: [x0, z0, x1, z1],
    } of SUELOS) {
      for (let i = 0; i <= 16; i++)
        for (let j = 0; j <= 8; j++) {
          const x = x0 + ((x1 - x0) * i) / 16,
            z = z0 + ((z1 - z0) * j) / 8;
          expect(senda(x, z).d).toBeCloseTo(0);
          expect(senda(x, z).y).toBeCloseTo(alturaPaseo(x, z, lugar));
        }
    }
  });
  it('las dos cabinas van en sentidos opuestos y frenan al llegar', () => {
    const z0 = EXTREMOS[0],
      z1 = EXTREMOS.at(-1)!;
    expect(trayecto(0)).toBe(0);
    expect(trayecto(1)).toBe(0);
    expect(trayecto(20)).toBe(1);
    expect(trayecto(21)).toBe(1);
    expect(trayecto(42)).toBe(0);
    let desvios = 0;
    for (let n = 0; n < 42 * 240; n++) {
      const u = trayecto(n / 240),
        a = vagon(u),
        b = vagon(u, true);
      if (
        u < 0 ||
        u > 1 ||
        Math.abs(a.z + b.z - z0 - z1) > 1e-8 ||
        Math.abs(a.balanceo) > 0.035 ||
        Math.abs(a.y - cable(a.z)) > 1e-6
      )
        desvios++;
    }
    expect(desvios).toBe(0);
  });
  it('la cámara sigue la cabina por la boca abierta y salva la última torre', () => {
    const camara = new PerspectiveCamera(37, 320 / 568, 0.1, 200);
    const cabina = { pausa: false, punto: 0, siguiendo: true };
    const x = CENTRAL.x + 2.013;
    let choques = 0;
    for (let i = 0; i <= 640; i++) {
      const { z, y } = vagon(i / 640);
      const punto = { ...PARADAS[0].detalle!, x, z, y: y - 2.773, cabina };
      for (let j = -4; j <= 4; j++) {
        mirarDetalle(camara, punto, Math.asin(j / 4), 16);
        camara.updateMatrixWorld();
        const ojo = camara.position;
        // Intersección de la visual con el vano de los dos andenes.
        if (z < 3.066 || z > EXTREMOS.at(-1)! - 1.927) {
          const boca = z < 3.066 ? 3.066 : EXTREMOS.at(-1)! - 1.927;
          const t = (boca - z) / (ojo.z - z);
          if (t < 0 || t > 1 || Math.abs((ojo.x - x) * t) > 1.38) choques++;
        }
        if (TORRES.some(t => Math.abs(ojo.z - t) < 0.53 && Math.abs(ojo.x - CENTRAL.x) < 2.79)) choques++;
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            const p = new Vector3(x + sx * 1.24, y - 4.02, z + sz * 1.61).project(camara);
            if (Math.abs(p.x) > 0.964 || Math.abs(p.y) > 0.94 || Math.abs(p.z) > 1) choques++;
          }
      }
    }
    expect(choques).toBe(0);
  });
  it('el cable se apoya en cuatro torres y se comba entre ellas', () => {
    expect(TORRES).toHaveLength(4);
    expect(POSTALES).toHaveLength(4);
    for (const [i, z] of EXTREMOS.entries()) {
      expect(cable(z)).toBeCloseTo(ALTURA - 0.431 * (z - EXTREMOS[0]));
      if (i > 0) {
        const a = EXTREMOS[i - 1];
        expect(cable((a + z) * 0.5)).toBeLessThan((cable(a) + cable(z)) * 0.5);
      }
    }
  });
});
