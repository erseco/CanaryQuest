import * as T from 'three';
import { GOLFO } from '../../data/dialogos';
import { persona } from '../persona';
import { type Taller, type Sitio } from '../maqueta';
import { bordado } from './bordado';

function tender(m: T.MeshStandardMaterial, ancho: number, alto: number) {
  const geo = new T.PlaneGeometry(ancho, alto, 14, 14);
  geo.translate(0, -alto / 2, 0);
  const tela = new T.Mesh(geo, m);
  const p = geo.getAttribute('position') as T.BufferAttribute;
  p.setUsage(T.DynamicDrawUsage);
  tela.castShadow = true;
  tela.receiveShadow = true;
  function ondear(t: number) {
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), f = Math.floor(i / 15) / 14;
      const ola = 0.159 + 0.116 * Math.sin(t * 3.27 - 6.27 * x - f * 3.76) + 0.044 * Math.sin(17.67 * x - t * 1.821);
      p.setY(i, -alto * f * (1 - 0.62 * ola * ola));
      p.setZ(i, alto * f * ola);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { tela, ondear };
}

/** La pieza que sostiene Lola se completa al mismo tiempo que el juego.
 * Al anudar el pañuelo junto al resto de la colada, Lola suelta las manos. */
export function tendedero(t: Taller) {
  const { pieza, formas: { caja, poste }, escena } = t;
  const madera = '#965232';
  pieza(caja, '#666072', -63.826, -0.551, 2.76, 2.419, 1.826, 3.331);
  pieza(caja, '#b79177', -63.826, 0.383, 2.76, 2.422, 0.076, 3.332);
  // Cesta de ropa junto a Lola y jabón sobre la tabla de la pila.
  for (let i = 0; i < 7; i++) {
    pieza(poste, i % 2 ? '#9d592f' : '#c48c4e', -64.318, 0.451 + 0.065 * i, 3.17,
      0.613 + i * 0.023, 0.072, 0.613 + i * 0.023);
    pieza(t.formas.esfera, i % 2 ? '#f5edcd' : '#80b3b0', -64.318 + Math.sin(i * 2.4) * 0.159,
      0.82 + i * 0.022, 3.17 + Math.cos(i * 2.4) * 0.163, 0.341, 0.217, 0.255, i);
  }
  pieza(caja, '#fbda8b', -61.364, 1.112, 3.673, 0.199, 0.097, 0.113, -0.295, 0.297);
  for (const x of [-64.91, -62.769]) {
    pieza(poste, madera, x, 1.42, 1.646, 0.084, 2.026, 0.084);
    pieza(poste, '#e59950', x, 2.403, 1.646, 0.137, 0.092, 0.137);
    pieza(poste, '#625a5e', x, 0.491, 1.646, 0.196, 0.216, 0.196);
  }
  pieza(poste, '#f4d395', -63.84, 2.329, 1.646, 0.021, 2.142, 0.021, 0, 0, Math.PI / 2);
  const ropa = ['#ee9d37', '#fff8d7', '#cf4d36'].map((color, i) => {
    const x = -64.646 + i * 0.462;
    const c = tender(new T.MeshStandardMaterial({ color, side: T.DoubleSide }), 0.445, i % 2 ? 0.763 : 0.624);
    c.tela.position.set(x, 2.33, 1.654);
    escena.add(c.tela);
    for (const lado of [-1, 1]) pieza(caja, madera, x + lado * 0.172, 2.354, 1.658, 0.047, 0.142, 0.045);
    return c;
  });
  const lola = persona(-63.443, 3.287, false, 'bordadora');
  lola.position.y = 0.421;
  lola.rotation.y = 0.445;
  escena.add(lola);
  const muestra = bordado(256);
  const pano = tender(new T.MeshStandardMaterial({ map: muestra.mapa, side: T.DoubleSide }), 0.653, 0.663);
  escena.add(pano.tela);
  const superficies: T.Mesh[] = ropa.map(c => c.tela);
  superficies.push(pano.tela);
  lola.traverse(o => { if (o instanceof T.Mesh) superficies.push(o); });
  let colgado = false;

  function mostrar(puntadas: number[], fin: boolean) {
    muestra.pintar(puntadas, fin);
    colgado = fin;
    if (fin) {
      // Ocupa la última plaza, libre a la derecha del tendedero.
      pano.tela.position.set(-63.133, 2.336, 1.669);
      pano.tela.rotation.set(0, 0, 0);
    }
  }
  const actualizar: NonNullable<Sitio['actualizar']> = (_, tiempo, pos, _dialogo, _npc, reducir) => {
    if (pos.x > -34 && pano.tela.position.x !== 0) return;
    const reloj = reducir ? 0 : tiempo;
    if (colgado) lola.caminar(0, 0, 0, reloj);
    else {
      const y = 0.912 + 0.067 * Math.sin(reloj * 2.261), sx = 0.06 * Math.sin(reloj * 1.42);
      lola.sujetar(y, sx, 0.291, Math.sin(reloj * 0.79));
      lola.localToWorld(pano.tela.position.set(0, y, 0.291));
      pano.tela.rotation.set(0, lola.rotation.y, Math.atan(sx));
    }
    pano.ondear(reloj);
    for (const [i, c] of ropa.entries()) c.ondear(reloj + i);
  };
  return { mostrar, actualizar, hito: { nombre: GOLFO.lavaderos.nombre, superficies } };
}
