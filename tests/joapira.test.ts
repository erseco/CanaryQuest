import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { SITIOS } from '../src/atlas/carta';
import { ISLAS } from '../src/data/islas';
import { PUEBLOS } from '../src/data/pueblos';
import { VISITAS } from '../src/data/dialogos';
import { alturaPaseo, camino, inicio, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { CIMA, GIRO, PARADAS, SUBIDA, TORRE } from '../src/puerto/sitios/joapira-plano';
import { bronce } from '../src/puerto/joapira/torre';
import { vueloJoapira } from '../src/puerto/sitios/joapira';
import { desmontarPiezas } from '../src/puerto/piezas';
import { vencejo } from '../src/puerto/vencejo';
import { DISTANCIA_INICIAL, mirarDetalle } from '../src/puerto/encuadre';
import { SaveManager } from '../src/sistemas/SaveManager';
import { descubrir, postalActiva, recuperarViajero } from '../src/sistemas/Viajero';

const id = 'joapira';
describe('Del Hotel Puntagrande al campanario de Joapira', () => {
  it('permite continuar desde Guinea en ambos sentidos y desde la carta de El Hierro', () => {
    expect(puebloDeTerminal(PUEBLOS[id].poi)).toBe(id);
    expect(ISLAS['el-hierro'].zonas?.find(z => z.mapa === id)?.etiqueta).toBe(VISITAS[id].nombre);
    expect(SITIOS.joapira.carta.y).toBeGreaterThan(SITIOS.guinea.carta.y);
    expect(PUEBLOS.guinea.salidas.desvio?.destino).toBe(id);
    expect(PUEBLOS[id].salidas.tierra).toBe('guinea');
    const origen = camino('guinea', 'frontera'),
      destino = camino('guinea', id);
    expect(origen).not.toEqual(destino);
    expect(rutaPuerto(origen, destino, 'guinea').at(-1)).toEqual(destino);
    expect(rutaPuerto(destino, origen, 'guinea').at(-1)).toEqual(origen);
  });
  it('forma un anillo alrededor de la iglesia y no corta por el campanario al ir al mirador', () => {
    const paradas = [inicio(id), camino(id), ...PARADAS];
    expect(transitable(TORRE.x, TORRE.z, id)).toBe(false);
    expect(transitable(-6, 3, id)).toBe(false);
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
            if (!transitable(x, z, id) || Math.abs(h - y) > 0.08) throw Error(JSON.stringify({ x, z, h, y }));
            y = h;
          }
          anterior = fin;
        }
      }
  });
  it('sube al oeste, gira al norte y sale a la plataforma junto al bronce', () => {
    for (const [
      i,
      {
        r: [a, b, c, d],
      },
    ] of SUBIDA.entries()) {
      const x = (a + c) * 0.5,
        z = (b + d) * 0.5;
      expect(alturaPaseo(x, z, id)).toBeCloseTo((GIRO + (i ? CIMA : 0)) * 0.5);
      expect(alturaPaseo(i ? x : a, i ? b : z, id)).toBeCloseTo(i ? CIMA : GIRO);
    }
    expect(alturaPaseo(-22, -35, id)).toBe(CIMA);
  });
  it('encuadra el año, el pilón y cada cuerpo de la torre', () => {
    for (const relacion of [0.379, 0.422, 0.561, 1, 1.78, 2.13]) {
      const camara = new PerspectiveCamera(37, relacion, 0.5, 175);
      for (const [motivo, pagina, x, y, z] of [
        ['portada', 0, -6, 8.85, 11.12],
        ['portada', 1, -6, 3.966, 11.125],
        ['manantial', 0, -25.4, 18.42, -31.42],
        ['manantial', 1, 7.28, 2.77, -0.79],
        ['esquinas', 0, TORRE.x, CIMA, TORRE.z],
        ['esquinas', 0, TORRE.x, 18.89, TORRE.z],
        ['esquinas', 1, TORRE.x, 15.51, TORRE.z],
      ] as const) {
        const d = PARADAS.find(p => p.detalle?.motivo === motivo)!.detalle!;
        mirarDetalle(camara, d, pagina * d.segunda, DISTANCIA_INICIAL);
        camara.updateMatrixWorld();
        const p = new Vector3(x, y, z).project(camara);
        expect(Math.max(Math.abs(p.x), Math.abs(p.y)), motivo).toBeLessThan(0.914);
        expect(Math.abs(p.z)).toBeLessThan(1);
      }
    }
  });
  it('repica sin audio, vuelve al centro al salir y con movimiento reducido solo se ilumina', () => {
    const escena = new Group(),
      torre = bronce({ escena });
    torre.actualizar(0.46, true, false);
    expect(Math.abs(torre.cuerpo.parent!.rotation.z)).toBeGreaterThan(0.42);
    torre.actualizar(0.04, false, false);
    expect(torre.cuerpo.parent!.rotation.z).toBe(0);
    torre.actualizar(0.05, true, true);
    expect(torre.metal.emissiveIntensity).toBeGreaterThan(0.3);
    expect(torre.cuerpo.parent!.rotation.z).toBe(0);
    torre.callar();
    expect(torre.metal.emissiveIntensity).toBe(0);
    desmontarPiezas(escena);
  });
  it('los vencejos remontan desde la plaza, salvan la torre y vuelan separados', () => {
    const ruta = vueloJoapira(),
      aves = [vencejo(), vencejo()];
    let alto = -Infinity,
      bajo = Infinity,
      libre = Infinity,
      hueco = Infinity;
    for (let i = 0; i < 1200; i++) {
      for (const [k, a] of aves.entries()) {
        ruta.colocar(a, i / 30, k);
        const { x, y, z } = a.cuerpo.position;
        alto = Math.max(alto, y);
        bajo = Math.min(bajo, y);
        libre = Math.min(libre, Math.hypot(x - TORRE.x, z - TORRE.z));
      }
      hueco = Math.min(hueco, aves[0].cuerpo.position.distanceTo(aves[1].cuerpo.position));
    }
    expect(alto).toBeGreaterThan(CIMA + 5);
    expect(bajo).toBeLessThan(3.41);
    expect(libre).toBeGreaterThan(3.4);
    expect(hueco).toBeGreaterThan(2);
    for (const ave of aves) desmontarPiezas(ave.cuerpo);
  });
  it('añade la postal a una partida del ecomuseo y la conserva al volver a la costa', () => {
    const p = SaveManager.nueva();
    descubrir(p, 'guinea');
    expect(descubrir(p, id)).toBe(true);
    p.postal = id;
    descubrir(p, 'frontera');
    recuperarViajero(p);
    expect(descubrir(p, id)).toBe(false);
    expect(postalActiva(p)).toBe(id);
  });
});
