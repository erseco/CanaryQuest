import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS } from '../src/data/islas';
import { PUEBLOS } from '../src/data/pueblos';
import { VISITAS } from '../src/data/dialogos';
import {
  alturaPaseo,
  camino,
  inicio,
  muelle,
  puebloDeTerminal,
  rutaPuerto,
  tocarPaseo,
  transitable,
} from '../src/puerto/paseo';
import { MAREA_BAJA, ESCALAS, PARADAS, perfilSenda, siguienteCala } from '../src/puerto/sitios/barba-plano';
import { DISTANCIA_INICIAL, mirarDetalle } from '../src/puerto/encuadre';
import { huellaCosta, NIVEL_MAR } from '../src/puerto/oleaje';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'pedro-barba',
  origen = 'caleta-de-sebo';

describe('Por la costa hasta Pedro Barba', () => {
  it('permite continuar a pie desde el barco de Órzola y regresar al mismo puerto', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['la-graciosa'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    const puerto = ISLAS['la-graciosa'].terminales[0].mapa;
    // El norte está arriba en la carta.
    expect(SITIOS[id].carta.y).toBeLessThan(puerto.y);
    expect(SITIOS[id].carta.x).toBeGreaterThan(puerto.x);
    expect(PUEBLOS[id].salidas.tierra).toBe(origen);
    expect(PUEBLOS[origen].salidas).toEqual({ mar: 'ferry', tierra: id });
    const pie = camino(origen, id),
      barco = muelle(origen);
    expect(rutaPuerto(pie, barco, origen).at(-1)).toEqual(barco);
    expect(rutaPuerto(barco, pie, origen).at(-1)).toEqual(pie);
  });
  it('encadena diez paradas desde la casa solitaria y se puede empezar por la playa', () => {
    expect(siguienteCala(camino(id).x)).toBe(PARADAS[0]);
    expect(siguienteCala(inicio(id).x).detalle?.motivo).toBe('playa');
    const vistas = new Set();
    for (const [i, p] of PARADAS.entries()) {
      vistas.add(p.detalle?.motivo);
      expect(siguienteCala(p.x, p.nombre)).toBe(PARADAS[(i + 1) % PARADAS.length]);
    }
    expect(vistas.size).toBe(10);
  });
  it('sigue la hilera de piedras sin atajar por el mar ni saltar de cota en la cuesta', () => {
    const paradas = [camino(id), ...PARADAS, inicio(id), camino(id)];
    for (let i = 1; i < paradas.length; i++) {
      let a = paradas[i - 1];
      const b = paradas[i],
        pasos = rutaPuerto(a, b, id);
      expect(pasos.at(-1)).toMatchObject({ x: b.x, z: b.z });
      for (const fin of pasos) {
        const n = Math.ceil(Math.hypot(fin.x - a.x, fin.z - a.z) / 0.103);
        let h = alturaPaseo(a.x, a.z, id);
        for (let j = 1; j <= n; j++) {
          const x = a.x + ((fin.x - a.x) * j) / n,
            z = a.z + ((fin.z - a.z) * j) / n;
          const y = alturaPaseo(x, z, id);
          if (!transitable(x, z, id) || Math.abs(y - h) > 0.063) throw Error(JSON.stringify({ x, z, y, h }));
          h = y;
        }
        a = fin;
      }
    }
    for (const x of [-100, -84, -68, -63, -57, -54, -40, -38, -31, -22]) {
      const { y, z } = perfilSenda(x);
      expect(transitable(x, z, id)).toBe(true);
      expect(alturaPaseo(x, z, id)).toBeCloseTo(y);
    }
    expect(alturaPaseo(-38, -4.7, id)).toBeCloseTo(3.54);
  });
  it('desciende sólo hasta el borde seco de las dos escaleras y rodea la piscina', () => {
    for (const z of ESCALAS) {
      expect(alturaPaseo(11.39, z, id)).toBeCloseTo(-0.33);
      expect(alturaPaseo(10.67, z, id)).toBeGreaterThan(NIVEL_MAR);
      expect(transitable(9.56, z, id)).toBe(false);
      const p = tocarPaseo({ x: 11.39, y: 4, z }, { x: 0, y: -1, z: 0 }, id, 14);
      expect(p?.distancia).toBeCloseTo(4.33);
    }
    expect(transitable(17.18, 7.23, id)).toBe(false);
    expect(transitable(22.586, 12.147, id)).toBe(true);
    expect(alturaPaseo(2.4, 5, id)).toBeCloseTo(-0.66);
    expect(alturaPaseo(-54, 2, id)).toBeCloseTo(-0.52002);
  });
  it('sitúa las dos líneas de espuma en la inclinación real de la arena', () => {
    const playa = new Mesh(new PlaneGeometry(14, 31), new MeshStandardMaterial());
    playa.rotation.x = -Math.PI * 0.5 + Math.atan(0.132);
    const mundo = new Group();
    mundo.add(playa);
    const textura = huellaCosta(mundo, [], 32, MAREA_BAJA);
    const medida = (h: number, k: number) => {
      const fila = Math.floor(256 - (16 * h) / 0.132);
      return textura.image.data![2 * (512 * fila + 256) + k];
    };
    expect(medida(NIVEL_MAR, 0)).toBeGreaterThan(230);
    expect(medida(NIVEL_MAR, 1)).toBeLessThan(30);
    expect(medida(MAREA_BAJA, 0)).toBeLessThan(30);
    expect(medida(MAREA_BAJA, 1)).toBeGreaterThan(230);
    textura.dispose();
    playa.geometry.dispose();
    playa.material.dispose();
  });
  it('encuadra el brocal, el aljibe y los extremos del mural en vertical y apaisado', () => {
    for (const aspecto of [0.379, 0.422, 0.561, 1, 1.78, 2.13]) {
      const c = new PerspectiveCamera(37, aspecto, 0.5, 175);
      for (const [n, x, y, z] of [
        [1, -77.74, -1.15, 0.77],
        [4, -20.89, 1.341, -9.17],
        [6, 0.215, 1.83, -16.31],
        [6, 3.257, 1.83, -16.31],
        [8, 10.719, -0.65, 3.56],
      ]) {
        mirarDetalle(c, PARADAS[n].detalle!, Math.PI, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const q = new Vector3(x, y, z).project(c);
        expect(Math.abs(q.x)).toBeLessThan(0.94);
        expect(Math.abs(q.y)).toBeLessThan(0.94);
        expect(Math.abs(q.z)).toBeLessThan(1);
      }
    }
  });
  it('sella una sola postal y conserva la selección al regresar a Caleta de Sebo', () => {
    const p = SaveManager.nueva();
    descubrir(p, origen);
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, origen);
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});
