import { describe, it, expect } from 'vitest';
import { PISCINAS, Remolque, TOTAL_AMARRES, amarresValidos, hacia, ribera } from '../src/sistemas/Remolque';

describe('A remolque en las piscinas de La Maceta', () => {
  it('cumple la indicación de tirar al llegar en diagonal y termina la animación en el mismo turno', () => {
    for (let n = 1; n < TOTAL_AMARRES; n++) {
      const j = new Remolque(n, true);
      if (!j.remolcando) continue;
      for (let k = 0; k < 12 && !j.alcanzable && j.marca === n; k++) j.nadar(j.objetivo);
      if (j.marca !== n) continue;
      expect(j.alcanzable).toBe(true);
      j.tirar();
      expect(j.tiron).toBe(0);
      expect(j.marca).toBe(n + 1);
    }
  });
  it('excluye las dos escaleras y deja sitio para virar alrededor de cada aro', () => {
    expect(ribera(0, -78.15, -1.2).d).toBeLessThan(0);
    expect(ribera(0, -77.7, 0.87).d).toBeLessThan(0);
    for (const p of PISCINAS)
      for (const [x, z] of [p.salida, p.bote, ...p.aros]) {
        expect(ribera(p.vaso, x, z).d).toBeGreaterThan(0.73 * p.escala);
      }
  });
  it('necesita que llegue la barca al aro y deja recoger el cabo con el nadador quieto', () => {
    const j = new Remolque(1);
    j.nadar(j.objetivo);
    for (let i = 0; i < 80; i++) j.avanzar(1 / 60);
    expect(hacia(j.nadador, j.objetivo).d).toBeLessThan(j.radio);
    expect(hacia(j.barco, j.objetivo).d).toBeGreaterThan(j.radio);
    expect(j.marca).toBe(1);
    j.tirar();
    for (let i = 0; i < 120; i++) j.avanzar(1 / 60);
    expect(j.marca).toBe(2);
  });
  it('se puede terminar tocando cada objetivo y tirando, con distintas frecuencias de dibujo', () => {
    for (const fps of [15, 30, 60, 90, 120, 144]) {
      const j = new Remolque();
      for (let i = 0; i < TOTAL_AMARRES; i++) {
        if (j.atracado) j.siguiente();
        const d = hacia(j.nadador, j.objetivo).d;
        j.nadar(j.objetivo);
        for (let n = 0; j.marca === i && n < fps * (0.8 + d / (j.piscina.escala * 1.6)); n++) j.avanzar(1 / fps);
        if (j.marca === i) {
          j.tirar();
          for (let n = 0; n < fps * 2 && j.marca === i; n++) j.avanzar(1 / fps);
        }
        expect(j.marca).toBe(i + 1);
      }
      j.siguiente();
      expect(j.fin).toBe(true);
    }
  });
  it('los turnos esperan y la pausa bloquea el remo, el tirón y la guía', () => {
    const j = new Remolque(4, true);
    j.paso(1, 0);
    const x = j.nadador.x;
    j.avanzar(1, -1, 0);
    expect(j.nadador.x).toBe(x);
    j.ritmo(false);
    j.parar(true);
    const antes = JSON.stringify(j);
    j.guiar();
    j.tirar();
    j.nadar([0, 0]);
    j.avanzar(0.5, 0, -1);
    expect(JSON.stringify(j)).toBe(antes);
    j.parar(false);
    j.avanzar(0.14, -1, 0);
    expect(j.nadador.x).not.toBe(x);
  });
  it('recupera cada amarre, incluso entre charcos y al cambiar de ritmo', () => {
    for (const n of [null, '4', NaN, {}, -1, 0.5, TOTAL_AMARRES]) expect(amarresValidos(n)).toBe(0);
    for (let n = 0; n < TOTAL_AMARRES; n++) {
      const j = new Remolque(n, true);
      expect(j.marca).toBe(n);
      for (let k = 0; k < 110 && !j.fin; k++) {
        if (j.atracado) j.siguiente();
        if (k % 11 === 0) j.ritmo(!j.turnos);
        j.guiar();
        if (!j.turnos) for (let u = 0; u < 8; u++) j.avanzar(0.075);
      }
      expect(j.fin).toBe(true);
    }
  });
  it('mantiene separados casco y nadador al girar contra el borde y permite salir', () => {
    for (let n = 1; n < TOTAL_AMARRES; n++) {
      const j = new Remolque(n);
      for (let k = 0; k < 24 && !j.atracado; k++) {
        j.nadar([-82 + 14 * Math.sin(k * 1.97), 3 + 12 * Math.cos(k * 1.77)]);
        for (let i = 0; i < 8; i++) j.avanzar(0.08);
        const { vaso, escala: e } = j.piscina;
        for (const a of [j.barco, j.nadador]) expect(ribera(vaso, a.x, a.z).d / e).toBeGreaterThan(0.401);
        if (j.remolcando) expect(hacia(j.barco, [j.nadador.x, j.nadador.z]).d / e).toBeGreaterThan(0.55);
      }
      j.ritmo(true);
      for (let i = 0; i < 70 && !j.atracado; i++) j.guiar();
      expect(j.atracado).toBe(true);
    }
  });
});
