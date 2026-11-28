import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';
import { losa } from './terreno';

/** Hacia dónde mira una fachada; el norte es −z. */
type Frente = 'e' | 'o';
const NORMAL: Record<Frente, [number, number]> = { e: [1, 0], o: [-1, 0] };

/**
 * Triana (Las Palmas de Gran Canaria): la calle comercial al otro lado del barranco de Guiniguada,
 * trazada como un paseo de fachadas con toldos y balcones, cerrado al norte por el teatro Pérez
 * Galdós. El trazado es deliberadamente mínimo: una sola calle enlosada y dos hileras de comercios.
 * La zona pisable está en `PUEBLOS.triana.plano.suelos`.
 */
export function trazarTriana(t: Taller): Sitio {
  const { pieza, superficie, ventanas } = t;
  const { caja, piramide } = t.formas;
  const { cal } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const suelos = PUEBLOS.triana.plano.suelos!;

  const paleta = ['#e2b45c', '#d98b5f', '#9dbaa8', '#c96f55', '#e8cd88', '#a9bad0', '#e3a69c', '#f3eee3', '#b06a8a', '#6fa3c0'];
  const postigos = ['#3e6b4d', '#6b4632', '#3f5f7a', '#7a2f2a'];
  let cuenta = 0;

  // --- Firme: losas de la calle Mayor de Triana, con la raya del centro ---
  for (const s of suelos) losa(t, s, '#8b8580', 0.02);
  for (let z = -13; z < 14; z += 2.4) pieza(caja, '#e9e4d6', 0, 0.005, z, 0.12, 0.02, 1.3);

  /** Piezas sobre una fachada: u corre a lo largo de ella, n hacia fuera, y desde el suelo. */
  function fachada(x: number, z: number, fondo: number, base: number, frente: Frente) {
    const [nx] = NORMAL[frente];
    const donde = (u: number, n: number): [number, number] => [x + nx * (fondo + n), z - nx * u];
    return {
      pieza(color: string, u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        pieza(caja, color, px, base + y, pz, nx ? b : a, alto, nx ? a : b);
      },
      luz(u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        ventanas.push([px, base + y, pz, nx ? b : a, alto, nx ? a : b]);
      },
    };
  }

  /** Comercio de una calle: fachada pintada, escaparate con toldo y balcones en la planta alta. */
  function comercio(x: number, z: number, w: number, d: number, h: number, frente: Frente) {
    const i = cuenta++;
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    const color = paleta[i % paleta.length],
      tinte = postigos[i % postigos.length];
    pieza(caja, color, x, h / 2, z, sx, h, sz);
    pieza(caja, '#e9dfc8', x, 0.25, z, sx + 0.05, 0.5, sz + 0.05);
    pieza(caja, '#efe6d6', x, h + 0.04, z, sx + 0.12, 0.1, sz + 0.12);
    const f = fachada(x, z, d / 2, 0, frente);
    // Toldo de rayas sobre el escaparate.
    for (let k = -2; k <= 2; k++)
      f.pieza(k % 2 ? '#c8553f' : '#f4e2b5', -w * 0.22 + k * 0.34, 2.55, 0.5, 0.34, 0.06, 1.05);
    // Escaparate (cristal que se enciende de noche) y su puerta.
    f.pieza(tinte, -w * 0.22, 1.2, 0.04, 1.6, 1.7, 0.08);
    f.luz(-w * 0.22, 1.32, 0.09, 1.3, 1.45, 0.05);
    f.pieza(tinte, w * 0.22, 0.9, 0.04, 0.85, 1.8, 0.08);
    f.pieza('#c9a85a', w * 0.22, 0.95, 0.09, 0.05, 0.05, 0.05);
    // Balcones de la planta alta, de tea.
    const filas = Math.max(1, Math.floor((h - 1.8) / 2.1));
    for (let k = 0; k < filas; k++) {
      const y = 2.6 + k * 2.1;
      f.pieza('#efe6d6', -w * 0.22, y, 0.03, 0.72, 1.05, 0.06);
      f.luz(-w * 0.22, y + 0.05, 0.07, 0.5, 0.8, 0.04);
      f.pieza('#5b3a24', -w * 0.22, y - 0.12, 0.35, 1.0, 0.08, 0.7);
    }
  }

  // Dos hileras de comercios, una por acera.
  const tramos: [number, number][] = [
    [-9, -5.4],
    [-5, -1.4],
    [-1, 2.6],
    [3, 6.6],
    [7, 10.6],
    [11, 13.4],
  ];
  for (const [desde, hasta] of tramos) {
    const w = hasta - desde;
    const h = [4.2, 4.8, 4.0, 5.2, 4.4, 4.6][cuenta % 6];
    comercio(-6.0, (desde + hasta) / 2, w, 3.6, h, 'e');
    comercio(6.0, (desde + hasta) / 2, w, 3.6, [4.4, 4.0, 5.0, 4.2, 4.8, 4.2][cuenta % 6], 'o');
  }

  // --- Teatro Pérez Galdós, al norte de la calle ---
  {
    const tx = 0,
      tz = -12;
    superficie(caja, tenido(cal, '#efe0c8'), tx, 2.6, tz, 8.4, 5.2, 4.0, 2.4);
    pieza(caja, '#e9dfc8', tx, 0.25, tz - 2.1, 8.6, 0.5, 4.2);
    pieza(caja, '#d8c9a8', tx, 5.25, tz, 8.7, 0.2, 4.3);
    pieza(piramide, '#e9dfc8', tx, 6.1, tz, 4.4, 1.1, 4.4, 0, Math.PI / 4);
    for (const dx of [-2.6, -0.85, 0.85, 2.6]) pieza(caja, '#e9dfc8', tx + dx, 1.5, tz + 2.0, 0.4, 3.0, 0.4);
    pieza(caja, '#e9dfc8', tx, 3.1, tz + 2.05, 6.4, 0.25, 0.3);
    pieza(caja, '#2c2927', tx, 1.3, tz + 2.3, 1.2, 2.4, 0.06);
    ventanas.push([tx, 3.3, tz + 2.15, 0.6, 0.5, 0.04]);
  }

  // Un paseo de interior no tiene barcos: los de la maqueta quedan fondeados lejos de la vista.
  return {
    amarres: [
      [0, 0, -400],
      [1, 0, -400],
      [2, 0, -400],
    ],
    enSeco: [],
  };
}
