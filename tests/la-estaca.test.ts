import { describe, it, expect } from 'vitest';
import { Group, PerspectiveCamera, Sprite, Vector3 } from 'three';
import { separarCarteles } from '../src/puerto/carteles';
import { destinosDesde } from '../src/sistemas/viajes';
import { ESTACA } from '../src/data/dialogos';
import { PUEBLOS } from '../src/data/pueblos';
import { avesDelPuerto } from '../src/puerto/gaviotas';
import { destello } from '../src/puerto/estaca/balizas';
import { PANORAMAS } from '../src/data/panoramas';
import { inicio, camino, alturaPaseo, rutaPuerto, transitable, puebloDeTerminal, muelle } from '../src/puerto/paseo';
import { DISTANCIA_INICIAL, mirarDetalle, mirarPanorama, encajarEnPantalla } from '../src/puerto/encuadre';
import { ALTO, COTA_PLAYA, EMBARQUE, PARADAS, POSTE, siguienteEstaca } from '../src/puerto/sitios/estaca-plano';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'la-estaca';
describe('Puerto de La Estaca', () => {
  it('desembarca junto al ferry y conserva la vuelta a Tenerife y las dos salidas a pie', () => {
    const origen = PUEBLOS[id].poi;
    expect(origen).toBe('eh-la-estaca');
    expect(puebloDeTerminal(origen)).toBe(id);
    expect(PUEBLOS[id].salidas.mar).toBe('ferry');
    expect(muelle(id)).toEqual(EMBARQUE);
    expect(destinosDesde(origen).map(d => puebloDeTerminal(d.terminal.id))).toContain('los-cristianos');
    expect(destinosDesde('tf-los-cristianos').map(d => d.terminal.id)).toContain(origen);
    expect(PUEBLOS[id].salidas.tierra).toBe('valverde');
    expect(PUEBLOS.valverde.salidas.tierra).toBe(id);
    expect(PUEBLOS[id].salidas.desvio?.destino).toBe('la-caleta');
    expect(PUEBLOS['la-caleta'].salidas.desvio?.destino).toBe(id);
    expect(PUEBLOS['la-caleta'].salidas.tierra).toBe('el-tamaduste');
    for (const [site, desde] of [
      ['la-caleta', id],
      ['valverde', id],
      ['la-caleta', 'el-tamaduste'],
    ] as const) {
      const a = inicio(site),
        b = camino(site, desde);
      expect(rutaPuerto(a, b, site).at(-1)).toMatchObject(b);
      expect(rutaPuerto(b, a, site).at(-1)).toMatchObject(a);
    }
    expect(camino(id, 'la-caleta').x).toBeGreaterThan(camino(id, 'valverde').x);
  });
  it('distingue la subida, las tablas, las escaleras y el agua', () => {
    expect(alturaPaseo(-16, -19, id)).toBe(ALTO);
    expect(alturaPaseo(-9.6915, -19, id)).toBeCloseTo(ALTO / 2, 4);
    expect(alturaPaseo(1, -2.8, id)).toBe(-0.274);
    expect(alturaPaseo(-18, 15.87, id)).toBe(COTA_PLAYA);
    for (const [x, z] of [
      [11, 6],
      [1, -0.28],
      [-13.65, 13.07],
      [13.425, 18.35],
      [5.72, -2.84],
      [-23.2, 23.36],
      [-11.89, 0.32],
      [16.07, 16.67],
    ])
      expect(transitable(x, z, id)).toBe(false);
    expect(rutaPuerto(PARADAS[2], PARADAS[8], id).some(p => p.z < -14)).toBe(true);
  });
  it('mantiene todos los trayectos dentro de las losas sin saltos de altura', () => {
    const paradas = [inicio(id), camino(id), camino(id, 'la-caleta'), muelle(id), ...PARADAS];
    for (const a of paradas)
      for (const b of paradas) {
        if (a === b) continue;
        expect(transitable(b.x, b.z, id)).toBe(true);
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toMatchObject({ x: b.x, z: b.z });
        let anterior = a;
        for (const fin of ruta) {
          const n = Math.ceil(Math.hypot(fin.x - anterior.x, fin.z - anterior.z) / 0.095);
          let y = alturaPaseo(anterior.x, anterior.z, id);
          for (let j = 1; j <= n; j++) {
            const x = anterior.x + (j * (fin.x - anterior.x)) / n,
              z = anterior.z + (j * (fin.z - anterior.z)) / n;
            const h = alturaPaseo(x, z, id);
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.041) throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });

  it('elige la primera parada según la llegada y avanza incluso con el relato abierto', () => {
    expect(siguienteEstaca(EMBARQUE.x, EMBARQUE.z)).toBe(ESTACA.dique);
    expect(siguienteEstaca(inicio(id).x, inicio(id).z)).toBe(ESTACA.terminal);
    expect(siguienteEstaca(camino(id).x, camino(id).z)).toBe(ESTACA.subida);
    for (const [i, r] of PARADAS.entries()) {
      const proxima = PARADAS[(i + 1) % PARADAS.length];
      expect(siguienteEstaca(r.x, r.z).nombre).toBe(proxima.nombre);
      expect(siguienteEstaca(0, 0, r.nombre).nombre).toBe(proxima.nombre);
    }
  });
  it('mantiene visible la salida más cercana al superponerse los rótulos', () => {
    const c = new PerspectiveCamera(37, 1, 0.5, 175),
      a = new Sprite(),
      b = new Sprite();
    c.updateMatrixWorld(true);
    a.scale.set(5, 1, 1);
    a.position.set(0, 2, -10);
    b.scale.copy(a.scale);
    b.position.set(4, 2, -10);
    separarCarteles(c, a.position, a, b);
    expect(a.scale.x).toBe(5);
    expect(b.scale.x).toBe(1);
    expect(b.material.opacity).toBe(1);
    b.position.x = 0.12;
    separarCarteles(c, b.position, a, b);
    expect(b.material.opacity).toBe(1);
    expect(a.material.opacity).toBe(0);
  });
  it('ilumina las dos bocanas con compases distintos', () => {
    for (const pesquera of [true, false]) {
      const periodo = pesquera ? 7 : 5;
      for (let i = 0; i < 5; i++) {
        const t = i * periodo;
        expect(destello(t + 0.23, pesquera)).toBe(1);
        expect(destello(t + 0.84, pesquera)).toBe(0);
        expect(destello(t + 1.68, pesquera)).toBe(pesquera ? 1 : 0);
        expect(destello(t + periodo - 0.05, pesquera)).toBe(0);
      }
    }
  });
  it('sigue el vuelo de la gaviota que se posa al final del pantalán y congela la postura', () => {
    const grupo = new Group(),
      mover = avesDelPuerto(grupo, id, 0);
    const ave = grupo.children[0],
      pie = new Vector3(POSTE.x, POSTE.y + 0.22, POSTE.z);
    const c = new PerspectiveCamera(37, 0.45, 0.5, 175);
    const d = { ...PARADAS[7].detalle!, vuelo: { pose: 0, pausa: false, lento: false } };
    const posiciones = new Set<number>();
    let vuelve = false;
    for (let i = 0; i < 595; i++) {
      mover(1 / 30, i / 30, 4.52, -2.817, false, c, d);
      posiciones.add(d.vuelo.pose);
      if (i > 90 && ave.position.distanceTo(pie) < 0.002) vuelve = true;
      // Se puede pausar con el giro de página a medias, girar
      // manualmente y reanudar sin perder el ave.
      mirarDetalle(c, d, [0, 0.719, 1.571, Math.PI, -1.571][i % 5], DISTANCIA_INICIAL);
      c.updateMatrixWorld(true);
      const p = ave.position.clone().project(c);
      if (!ave.visible || Math.hypot(p.x, p.y) > 0.001 || Math.abs(p.z) > 1) throw Error(String(i));
    }
    expect([...posiciones]).toEqual([0, 1, 2, 3]);
    expect(vuelve).toBe(true);
    d.vuelo.pausa = true;
    const antes = ave.position.clone(),
      ala = ave.getObjectByName('Izquierda')!.quaternion.clone();
    mover(1, 21, 4.52, -2.817, false, c, d);
    expect(ave.position.equals(antes)).toBe(true);
    expect(ave.getObjectByName('Izquierda')!.quaternion.equals(ala)).toBe(true);
    const pasos = new Set<number>();
    for (let i = 0; i < 4; i++) {
      d.vuelo.pose = i;
      mover(0.1, 22, 4.52, -2.817, true, c, d);
      pasos.add(ave.position.y);
      const v = ave.position.clone();
      mover(0.3, 25, 4.52, -2.817, true, c, d);
      expect(ave.position.equals(v)).toBe(true);
    }
    expect(pasos.size).toBe(4);
  });
  it('mantiene las balizas, la fecha y las plataformas por encima del diálogo', () => {
    const panorama = PANORAMAS.find(p => p.pueblo === id)!;
    for (const [w, h, cab, pie] of [
      [320, 240, 50, 126],
      [360, 280, 50, 141],
      [400, 280, 50, 141],
      [320, 568, 58, 292],
      [480, 320, 49, 134],
      [1280, 720, 75, 463],
      [3840, 2160, 106, 1870],
    ]) {
      const c = new PerspectiveCamera(37, w / h, 0.5, 175);
      const m = Math.min(0.38 * h, 0.384 * w);
      encajarEnPantalla(c, w, h, cab, pie, h / 2 - m, h / 2 + m);
      for (const [motivo, pagina, x, y, z] of [
        ['luces', 0, 14.234, 2.826, 7.288],
        ['luces', 0, 7.923, 2.756, 5.12],
        ['luces', 1, -8.628, 1.07, 41.097],
        ['luces', 1, 20.265, 4.027, 41.46],
        ['dique', 1, 16.153, 0.932, 16.67],
        ['dique', 1, 16.342, 0.884, 17.812],
        ['mundi', 0, 17.817, 1.711, -19.23],
        ['varadero', 1, -13.65, -0.44, 13.07],
        ['balsas', 0, -13.284, -0.714, 23.726],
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
        expect(c.position.y).toBeGreaterThan(ALTO + 0.16);
      }
    }
  });

  it('conserva la postal del puerto al volver a La Caleta en una partida anterior', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'la-caleta');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'la-caleta');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});
