import { describe, it, expect } from 'vitest';
import { AGUJA, OBJETIVOS } from '../src/data/dialogos';
import { MISIONES } from '../src/data/misiones';
import { PUEBLOS } from '../src/data/pueblos';
import type { IslaId } from '../src/data/islas';
import { BRUJULA, INICIO } from '../src/puerto/sitios/teide-plano';
import { rutaPuerto } from '../src/puerto/paseo';
import { LUCES, cuantasLuces, sieteLuces, orientacion, giroAguja, TEIDE_ID } from '../src/sistemas/AgujaTeide';

describe('La brújula de La Rambleta', () => {
  it('permite llegar a la mesa aun sin símbolos y no inicia ningún encargo', () => {
    const p = { simbolos: [], misiones: {} };
    expect(rutaPuerto(INICIO, BRUJULA, 'teide').at(-1)).toEqual(BRUJULA);
    expect(orientacion(p).siguiente).toBe(0);
    expect(p.misiones).toEqual({});
  });
  it('las siete figuras llevan a misiones existentes y cada paso tiene una indicación', () => {
    const faltan = Object.values(MISIONES)
      .filter(m => m.recompensa.startsWith('simbolo-') && m.id !== TEIDE_ID)
      .map(m => m.id)
      .sort();
    expect(LUCES.map(l => l.mision).sort()).toEqual(faltan);
    expect(new Set(LUCES.map(l => l.isla)).size).toBe(7);
    for (const l of LUCES) {
      expect(PUEBLOS[l.lugar].isla).toBe(l.isla);
      expect(MISIONES[l.mision].recompensa).toBe('simbolo-' + l.isla);
      expect(AGUJA.piezas[l.isla]).toBeTruthy();
      const obj = OBJETIVOS[l.mision];
      expect(obj.pasos).toHaveLength(MISIONES[l.mision].pasos.length);
      expect(obj.pasos.every(t => !!t.trim())).toBe(true);
      expect(obj.completada.trim()).toBeTruthy();
    }
  });
  it('admite cualquier orden y no confunde la luz de Tenerife ni los duplicados con otra isla', () => {
    const todas = LUCES.map(l => l.isla);
    for (let mascara = 0; mascara < 128; mascara++) {
      const grupo = todas.filter((_, i) => mascara & (1 << i)).reverse();
      const simbolos: IslaId[] = [...grupo, 'tenerife', ...grupo];
      expect(cuantasLuces(simbolos)).toBe(grupo.length);
      expect(sieteLuces(simbolos)).toBe(mascara === 127);
      expect(orientacion({ simbolos, misiones: {} }).siguiente).toBe(todas.findIndex(l => !grupo.includes(l)));
    }
  });
  it('da prioridad al encargo empezado y cambia de los Jameos al mirador cuando ya se tiene el reflejo', () => {
    const id = 'agua-de-los-jameos';
    for (let paso = 0; paso < 4; paso++) {
      const m = { estado: 'activa' as const, paso, progreso: 0 };
      const p = { misiones: { [id]: m }, simbolos: [] };
      const { piezas, siguiente } = orientacion(p);
      expect(piezas[siguiente].destino).toBe(paso === 3 ? 'timanfaya' : 'jameos');
      expect(piezas[siguiente].paso).toBe(paso);
      expect(m.paso).toBe(paso);
      expect(orientacion({ ...p, simbolos: ['lanzarote'] }).siguiente).toBe(0);
    }
  });
  it('se puede escoger cualquier talla por el arco corto aunque se dé más de una vuelta', () => {
    let a = 0;
    for (let i = 0; i < 130; i++) {
      const n = (5 * i + 2) % LUCES.length;
      const b = giroAguja(a, n);
      expect(Math.abs(a - b)).toBeLessThan(Math.PI);
      expect(Math.cos(b + (2 * n * Math.PI) / LUCES.length)).toBeCloseTo(1);
      a = b;
    }
  });
});
