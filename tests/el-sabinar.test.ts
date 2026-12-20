import { describe, it, expect } from 'vitest';
import { Box3, Group, PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { SABINAR, VISITAS } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { ISLAS, proyectarLugar } from '../src/data/islas';
import geografia from '../src/data/geografia.json';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { ALTO, PIE, LOMA, CERCO, PARADAS, siguienteSabina } from '../src/puerto/sitios/sabinar-plano';
import { suelo } from '../src/puerto/sabinar/dehesa';
import { pasosBisbita, caminero } from '../src/puerto/sabinar/bisbita';
import { desmontarPiezas } from '../src/puerto/piezas';
import { soplo } from '../src/puerto/sabinar/aire';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'el-sabinar';
describe('Del faro de Orchilla a La Dehesa', () => {
  it('sitúa El Sabinar al norte del faro y abre el camino de ida y vuelta', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS[id].carta.y).toBeLessThan(proyectarLugar(geografia['el-hierro'].orchilla).y);
    expect(PUEBLOS.orchilla.salidas.tierra).toBe(id);
    expect(PUEBLOS[id].salidas.tierra).toBe('orchilla');
    const salida = camino('orchilla', id);
    for (const a of [inicio('orchilla'), ...PUEBLOS.orchilla.rincones]) {
      expect(rutaPuerto(a, salida, 'orchilla').at(-1)).toMatchObject(salida);
      expect(rutaPuerto(salida, a, 'orchilla').at(-1)).toMatchObject({ x: a.x, z: a.z });
    }
  });
  it('conecta los puntos del camino sin entrar en el recinto ni hundir los pies', () => {
    const paradas = [inicio(id), camino(id), ...PARADAS];
    expect(alturaPaseo(7.5, 26.83, id)).toBe(PIE);
    expect(alturaPaseo(-21.41, -10.51, id)).toBe(LOMA);
    expect(alturaPaseo(6.7, 1, id)).toBe(ALTO);
    for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) expect(transitable(i, j, id)).toBe(false);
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
              Math.abs(h - y) > 0.025 ||
              Math.max(Math.abs(x), Math.abs(z)) < CERCO ||
              Math.abs(suelo(x, z) - h) > 0.001
            )
              throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('el atajo encadena las siete vistas y regresa al árbol', () => {
    let destino = siguienteSabina(inicio(id).x, inicio(id).z);
    for (const r of PARADAS) {
      expect(destino.nombre).toBe(r.nombre);
      destino = siguienteSabina(r.x, r.z, r.nombre);
      expect(siguienteSabina(r.x, r.z)).toBe(destino);
    }
    expect(destino).toBe(SABINAR.sabina);
    expect(siguienteSabina(7.819, 28.41)).toBe(destino);
  });
  it('mantiene en cuadro la copa, los pies del caminero y el tocón también en vertical', () => {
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
        ['sabina', 0, 0.12, 6.11, 0.282],
        ['sabina', 0, -2.63, 2.218, 2.998],
        ['cuerda', 1, 1.591, 2.175, -0.882],
        ['tocon', 1, 0.137, 2.099, -1.603],
        ['pastos', 1, -7.42, 3.391, -14.47],
        ['mar', 0, -36, 2.693, -7.45],
        ['ave', 1, 12.41, 2.04, 4.785],
        ['ave', 1, 12.41, 2.71, 4.785],
        ['abrigo', 0, 18.436, 7.598, -5.274],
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
        expect(c.position.y).toBeGreaterThan(suelo(c.position.x, c.position.z) + 1.4);
      }
    }
  });

  it('el bisbita se aparta al llegar y vuelve a picotear al detenerse el viajero', () => {
    const a = pasosBisbita(2.552, 1),
      b = pasosBisbita(2.552, 0);
    expect(a.z).toBeLessThan(b.z);
    expect(a.pico).toBe(0);
    expect(b.pico).toBe(1);
    expect(b.x - pasosBisbita(6.29, 0).x).toBeGreaterThan(1.7);
    expect(pasosBisbita(8.15, 0).canto).toBeGreaterThan(0.9);
    expect(pasosBisbita(10.16, 0)).toEqual(pasosBisbita(0, 0));
  });
  it('el pico y las patas permanecen sobre el suelo, también con movimiento reducido', () => {
    const escena = new Group();
    const animar = caminero({ t: { escena }, marcar: () => {} } as unknown as Parameters<typeof caminero>[0]);
    const caja = new Box3();
    for (let i = 0; i < 309; i++) {
      animar(1 / 30, 12.23, 7.435, false);
      escena.updateMatrixWorld(true);
      caja.setFromObject(escena, true);
      if (caja.min.y < ALTO - 0.0001 || caja.min.y > ALTO + 0.007 || caja.min.z < 4.064 || caja.max.z > 5.56)
        throw Error(JSON.stringify({ i, caja }));
    }
    const quieto = animar(1, 7, 0, true);
    expect(animar(0.15, 12, 7, true)).toEqual(quieto);
    desmontarPiezas(escena);
  });
  it('la ráfaga y las dos notas empiezan y terminan en silencio', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_canales: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;

    for (const ave of [false, true]) {
      const datos = soplo(c, ave).getChannelData(0);
      expect(Math.abs(datos[0])).toBeLessThan(0.00001);
      expect(Math.abs(datos[datos.length - 1])).toBeLessThan(0.0001);
      expect(datos.every(v => Number.isFinite(v) && Math.abs(v) < 0.5)).toBe(true);
      expect(datos.some(v => Math.abs(v) > 0.016)).toBe(true);
      if (ave) expect(datos.subarray(3400, 4400).every(v => Math.abs(v) < 0.00001)).toBe(true);
    }
  });
  it('conserva la postal de la sabina al volver al faro en una partida anterior', () => {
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
