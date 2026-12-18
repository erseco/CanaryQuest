import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS } from '../src/data/islas';
import { CUADERNO, GUINEA, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, camino, juntoALaMesa, puebloDeTerminal, rutaPuerto, sueloInterior, transitable, umbral } from '../src/puerto/paseo';
import { CASA, LAGARTARIO } from '../src/puerto/sitios/guinea-plano';
import { lagartoGigante } from '../src/puerto/guinea/lagarto';
import { desmontarPiezas } from '../src/puerto/piezas';
import { seguirPaseo } from '../src/puerto/encuadre';

const id = 'guinea';
const sitio = PUEBLOS[id];
const casa = sitio.casas[0];

describe('De Las Puntas al Ecomuseo de Guinea', () => {
  it('el marcador de la isla y la carta abren el poblado al sur de Las Puntas', () => {
    expect(puebloDeTerminal(sitio.poi)).toBe(id);
    expect(ISLAS[sitio.isla].zonas?.find(z => z.mapa === sitio.poi)?.etiqueta).toBe(GUINEA.nombre);
    expect(SITIOS[id].isla).toBe('el-hierro');
    expect(VISITAS[id].nombre).toBe(GUINEA.nombre);
    expect(SITIOS[id].carta.y).toBeGreaterThan(SITIOS.frontera.carta.y);
    expect(PUEBLOS.frontera.salidas.tierra).toBe(id);
    expect(sitio.salidas.tierra).toBe('frontera');
    const parada = camino('frontera');
    expect(rutaPuerto(inicio('frontera'), parada, 'frontera').at(-1)).toEqual(parada);
  });

  it('cada rincón tiene camino desde la guagua y la entrada del ecomuseo', () => {
    for (const destino of [...sitio.rincones, umbral(casa)]) {
      expect(transitable(destino.x, destino.z, id)).toBe(true);
      for (const origen of [inicio(id), camino(id)]) {
        const ruta = rutaPuerto(origen, destino, id);
        expect(ruta.at(-1)).toEqual(destino);
        expect(rutaPuerto(destino, origen, id).at(-1)).toEqual(origen);
        let a = origen;
        for (const b of ruta) {
          const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 10);
          let altura = alturaPaseo(a.x, a.z, id);
          for (let i = 1; i <= n; i++) {
            const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
            if (!transitable(x, z, id)) throw new Error('El sendero cruza un muro');
            const nueva = alturaPaseo(x, z, id);
            if (Math.abs(nueva - altura) > 0.051) throw new Error('Desnivel en el sendero');
            altura = nueva;
          }
          a = b;
        }
      }
    }
  });

  it('respeta la explanada, la ladera del tubo, los patios y el cristal del centro de recuperación', () => {
    expect(alturaPaseo(1, 11, id)).toBeCloseTo(0.15);
    expect(alturaPaseo(-22.67, 2.71, id)).toBeCloseTo(0.747);
    expect(alturaPaseo(10.151, -4.64, id)).toBeCloseTo(1.711);
    expect(alturaPaseo(-37.324, -2.228, id)).toBeCloseTo(1.377);
    for (const [x, z] of [[4.1, 4], [6.15, 10.67], [CASA.x, CASA.z], [-17.11, -3.064], [-20.148, 7.457],
      [LAGARTARIO.x, -5.154], [LAGARTARIO.x, LAGARTARIO.z], [-30.964, 15.388]])
      expect(transitable(x, z, id)).toBe(false);
  });

  it('queda sitio para examinar el peine entre la mesa y el catre', () => {
    expect(casa.interior).toBe('colmo');
    expect(CUADERNO.recuerdos[casa.objeto!]).toContain('centeno');
    expect(sueloInterior(-2.861, -1.097, casa)).toBe(false);
    expect(sueloInterior(2.39, 0.192, casa)).toBe(false);
    for (let z = 2.7; z > 0; z -= 0.12) expect(sueloInterior(0, z, casa)).toBe(true);
    expect(sueloInterior(0.82, 0.2, casa)).toBe(true);
    expect(juntoALaMesa(0.82, 0.2, casa)).toBe(true);
  });

  it('el lagarto mantiene las patas al nivel de la roca al mover la cola y la cabeza', () => {
    const { grupo, animar } = lagartoGigante();
    const caja = new T.Box3();
    for (let i = 0; i < 24; i++) {
      animar(i / 4, i * Math.PI / 6, Math.sin(i * 0.47) ** 2, Math.cos(i * 0.8));
      caja.setFromObject(grupo, true);
      expect(caja.min.y).toBeGreaterThanOrEqual(0);
      expect(caja.min.y).toBeLessThan(0.004);
      expect(caja.max.x - caja.min.x).toBeGreaterThan(2);
    }
    desmontarPiezas(grupo);
  });

  it('la cámara se eleva sobre el risco al alejarse de espaldas a Tibataje', () => {
    const camara = new T.PerspectiveCamera(37, 320 / 568, 0.5, 175);
    for (const x of [-9, 0, 10]) {
      const viajero = new T.Vector3(x, alturaPaseo(x, -3.6, id), -3.6);
      for (const d of [16, 25.5, 42, 58]) {
        seguirPaseo(camara, viajero.clone(), viajero, sitio.plano, Math.PI, d, 568, 0.05, 0.43);
        camara.updateMatrixWorld();
        const { y, z } = camara.position;
        expect(y).toBeGreaterThan(Math.max(0, -z - 10) * 0.81 + Math.max(0, -z - 25) * 1.74 + 1.73);
        expect(Math.abs(viajero.clone().project(camara).y)).toBeLessThan(0.7);
      }
    }
  });
});
