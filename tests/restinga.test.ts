import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { puntoCarta } from '../src/data/islas';
import { PUEBLOS } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, seguirPaseo } from '../src/puerto/encuadre';
import { alturaPaseo, inicio, rutaPuerto, tocarPaseo, transitable } from '../src/puerto/paseo';
import { CORONA, EJE } from '../src/puerto/sitios/restinga-plano';
import { cotaRestinga } from '../src/puerto/sitios/malpaisRestinga';

const puerto = PUEBLOS['la-restinga'];

describe('La Restinga vista desde el dique', () => {
  it('sitúa la marca de la carta en el puerto, junto a la estación LRES del IGN', () => {
    const p = puntoCarta(-(17 + 58 / 60 + 44.83551 / 3600), 27 + 38 / 60 + 26.44761 / 3600);
    const marca = SITIOS['la-restinga'].carta;
    expect(Math.hypot(marca.x - p.x, marca.y - p.y)).toBeLessThan(0.01);
  });

  it('abre la bahía al sur y deja el borde del cono por encima de la depresión central', () => {
    expect(cotaRestinga(0, 14)).toBeLessThan(-0.84);
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(-5, -54));
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(27, -38));
    expect(cotaRestinga(-6, -59)).toBeGreaterThan(cotaRestinga(-6, -22) + 10);
  });

  it('enmarca al viajero y el labio del cráter tanto en vertical como en apaisado', () => {
    const dique = puerto.rincones.find(p => p.x === -21 && p.z === 28)!;
    const pos = new Vector3(dique.x, 0, dique.z);
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
      const camara = new PerspectiveCamera(37, w / h, 0.5, 175);
      seguirPaseo(camara, pos.clone(), pos, puerto.plano, dique.vista!, DISTANCIA_INICIAL, h, 0.05);
      camara.updateMatrixWorld();
      const pico = new Vector3(-6, cotaRestinga(-6, -59), -59).project(camara);
      expect(Math.abs(pico.x)).toBeLessThan(0.25);
      expect(pico.y).toBeLessThan(0.94);
      expect(pico.y).toBeGreaterThan(0.4);
      expect(pos.clone().project(camara).y).toBeGreaterThan(-0.45);
    }
  });
});

describe('Paseo del espaldón', () => {
  const id = 'la-restinga';
  it('sube por cualquiera de los dos pies y mantiene el camino de servicio', () => {
    const arriba = { x: 6, z: EJE };
    expect(alturaPaseo(arriba.x, arriba.z, id)).toBeCloseTo(CORONA);
    for (const x of [-19, 31]) {
      expect(alturaPaseo(x, EJE, id)).toBeCloseTo(CORONA / 2);
      expect(alturaPaseo(x, 28, id)).toBe(0);
      expect(transitable(x, 29.2, id)).toBe(false);
    }
    for (const x of [-23, 35]) {
      const ruta = rutaPuerto({ x, z: 28 }, arriba, id);
      expect(ruta.at(-1)).toEqual(arriba);
      expect(ruta.some(p => p.z >= 29.9 && Math.abs(p.x - x) <= 1.1)).toBe(true);
    }
    for (const p of puerto.rincones) expect(rutaPuerto(inicio(id), p, id).at(-1)).toEqual(p);
  });

  it('atraviesa un peldaño oculto al pulsar en la calzada que se ve detrás', () => {
    const origen = new Vector3(-19, 5, 38), fin = new Vector3(-19, 0, 28);
    const dir = fin.clone().sub(origen).normalize();
    const escalon = tocarPaseo(origen, dir, id, 100);
    expect(escalon?.z).toBeCloseTo(30.44);
    const calzada = tocarPaseo(origen, dir, id, 100, (_x, y) => y > 1);
    expect(calzada?.z).toBeCloseTo(28);
  });
});
