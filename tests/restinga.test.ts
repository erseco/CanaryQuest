import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { puntoCarta } from '../src/data/islas';
import { PUEBLOS } from '../src/data/pueblos';
import { DISTANCIA_INICIAL, seguirPaseo } from '../src/puerto/encuadre';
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
