import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { REYES, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS } from '../src/data/islas';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { ALTO, PIE, CUEVA, PATIO, ARCO, EJE, CANCELA, PARADAS, siguienteReyes } from '../src/puerto/sitios/reyes-plano';
import { cota, nivel } from '../src/puerto/reyes/relieve';
import { abrirPaso } from '../src/puerto/reyes/camino';
import { dosBronces } from '../src/puerto/sitios/bronces';
import { desmontarPiezas } from '../src/puerto/piezas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'los-reyes';
describe('El camino de La Dehesa', () => {
  it('admite la llegada desde el faro o desde los pastos sin perder la pista directa', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.y).toBeGreaterThan(SITIOS['el-sabinar'].carta.y);
    expect(PUEBLOS[id].salidas.tierra).toBe('el-sabinar');
    expect(PUEBLOS[id].salidas.desvio?.destino).toBe('orchilla');
    for (const desde of ['el-sabinar', 'orchilla'] as const) {
      const sale = camino(desde, id);
      expect(PUEBLOS[desde].salidas.desvio?.destino).toBe(id);
      expect(inicio(desde)).not.toEqual(sale);
      expect(rutaPuerto(camino(desde), sale, desde).at(-1)).toMatchObject(sale);
      expect(rutaPuerto(sale, camino(desde), desde).at(-1)).toMatchObject(camino(desde));
    }
  });
  it('atraviesa el arco por el vano y sigue el empedrado en los dos sentidos', () => {
    const paradas = [inicio(id), camino(id), camino(id, 'orchilla'), ...PARADAS];
    expect(alturaPaseo(0, ARCO, id)).toBe(PATIO);
    expect(alturaPaseo(0, 25, id)).toBe(PIE);
    expect(alturaPaseo(0.19, -41, id)).toBe(ALTO);
    expect(alturaPaseo(-26, 0.34, id)).toBe(CUEVA);
    expect(transitable(2.2, ARCO, id)).toBe(false);
    expect(transitable(0, ARCO, id)).toBe(true);
    expect(transitable(0, -7, id)).toBe(false);
    for (const a of paradas)
      for (const b of paradas) {
        if (a === b) continue;
        expect(transitable(b.x, b.z, id)).toBe(true);
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let anterior = a;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - anterior.x, fin.z - anterior.z) / 0.15);
          let y = alturaPaseo(anterior.x, anterior.z, id);
          for (let j = 1; j <= n; j++) {
            const x = anterior.x + (j * (fin.x - anterior.x)) / n,
              z = anterior.z + (j * (fin.z - anterior.z)) / n;
            const h = alturaPaseo(x, z, id);
            if (
              !transitable(x, z, id) ||
              Math.abs(h - y) > 0.029 ||
              Math.abs(nivel(x, z) - h) > 0.001 ||
              Math.abs(cota(x, z) - h) > 0.031
            )
              throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('encadena las ocho paradas y vuelve a la puerta al completar la vuelta', () => {
    let destino = siguienteReyes(inicio(id).x, inicio(id).z);
    for (const r of PARADAS) {
      expect(destino.nombre).toBe(r.nombre);
      destino = siguienteReyes(r.x, r.z, r.nombre);
      expect(siguienteReyes(r.x, r.z)).toBe(destino);
    }
    expect(destino).toBe(REYES.fachada);
    const a = camino(id, 'orchilla'),
      b = camino(id, 'el-sabinar');
    expect(siguienteReyes(a.x, a.z)).toBe(REYES.caracol);
    expect(siguienteReyes(b.x, b.z)).toBe(REYES.piedra);
  });
  it('las hojas de madera dejan espacio al pasar y se cierran tras el caminante', () => {
    for (const reducir of [true, false]) {
      expect(abrirPaso(EJE, CANCELA + 4, reducir)).toBe(0);
      expect(abrirPaso(EJE, CANCELA - 4, reducir)).toBe(0);
      expect(abrirPaso(EJE, CANCELA, reducir)).toBe(1);
      let margen = Infinity;
      for (let k = -10; k <= 10; k++)
        for (let j = -80; j <= 80; j++) {
          const x = EJE + k * 0.138,
            z = CANCELA + j * 0.05,
            giro = abrirPaso(x, z, reducir) * 1.59;
          for (const lado of [-1, 1]) {
            const a = EJE + 1.948 * lado,
              u = -lado * Math.cos(giro),
              v = Math.sin(giro);
            const d = Math.min(1.944, Math.max(0, (x - a) * u + (z - CANCELA) * v));
            margen = Math.min(margen, Math.hypot(a + u * d - x, CANCELA + v * d - z));
          }
        }
      expect(margen).toBeGreaterThan(0.55);
    }
  });
  it('distingue los bronces en profundidad y detiene el balanceo al salir', () => {
    let pulsos = 0;
    const escena = new Group();
    const b = dosBronces(
      {
        escena,
        audio: () => {
          pulsos++;
          return undefined;
        },
      },
      [
        [3.466, 8.737, -0.6, 1.163, 293.66],
        [3.466, 8.737, -1.875, 1.006, 392],
      ],
    );
    expect(b.superficies.map(m => m.userData.campana)).toEqual([0, 0, 1, 1]);
    const [delante, detras] = escena.children;
    b.repicar(0);
    b.repicar(0);
    b.actualizar(0.061, true, false);
    expect(pulsos).toBe(1);
    expect(delante.rotation.x).toBeGreaterThan(0.11);
    expect(detras.rotation.x).toBe(0);
    b.repicar(1);
    b.actualizar(0.1, true, false);
    expect(detras.rotation.x).toBeGreaterThan(0.1);
    b.actualizar(0.1, false, false);
    expect(delante.rotation.x).toBe(0);
    expect(detras.rotation.x).toBe(0);
    b.repicar(1);
    b.actualizar(0.1, true, true);
    expect(pulsos).toBe(3);
    expect(detras.rotation.x).toBe(0);
    expect(b.recortables.some(m => m.emissiveIntensity > 0 && m.emissive.getHex() !== 0)).toBe(true);
    b.callar();
    desmontarPiezas(escena);
  });
  it('mantiene visibles la cruz, los dos bronces y los hitos de la senda con el texto abierto', () => {
    const panorama = PANORAMAS.find(p => p.pueblo === id)!;
    for (const [w, h, cab, pie] of [
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [motivo, pagina, x, y, z] of [
        ['fachada', 0, 3.47, 12.28, -1.23],
        ['fachada', 0, -3.4, 2.4, -0.17],
        ['bronces', 1, 3.47, 8.117, -0.592],
        ['bronces', 1, 3.47, 8.983, -1.874],
        ['alero', 0, 3.49, 6.476, -10.567],
        ['bejeques', 1, -2.678, 3.57, 7.536],
        ['arco', 0, 0, 6.274, 9.531],
        ['caracol', 0, -26.61, 5.82, -2.631],
        ['piedra', 0, -3.67, 4.951, -29.17],
        ['cancela', 0, 2.137, 6, -33.4],
      ] as const) {
        const d = PARADAS.find(r => r.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(c, d, pagina * d.segunda, DISTANCIA_INICIAL);
        c.updateMatrixWorld(true);
        const p = new Vector3(x, y, z).project(c),
          py = ((1 - p.y) * h) / 2;
        expect(py, motivo).toBeGreaterThan(cab);
        expect(py, motivo).toBeLessThan(pie);
        expect(Math.abs(p.x), motivo).toBeLessThan(0.963);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
      c.clearViewOffset();
      for (let i = 0; i < 60; i++) {
        mirarPanorama(c, new Vector3(), panorama, i);
        expect(c.position.y).toBeGreaterThan(cota(c.position.x, c.position.z) + 1.4);
      }
    }
  });

  it('conserva la postal del santuario al volver al faro en una partida anterior', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'orchilla');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'orchilla');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});
