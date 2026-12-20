import * as T from 'three';
import { ACABADO, ALZAR, ASA, BORDE, PARED, cruce } from '../../../sistemas/Cesteria';
import { fibras } from './fibra';
const { PI, cos, sin, abs, min, max } = Math;
const { smoothstep } = T.MathUtils;
export const R = 1.76;
export const eje = (i: number) => (i - 1.5) * 0.88;
export const nivel = (n: number) => 0.315 + 0.466 * n;
const corte = (a: number) => min(1, max(0, a));
const fin = 2.548;
const punta = R + fin;

export function pared(p: T.Vector3, sector: number, h: number, detalle = 0) {
  const i = Math.floor(sector);
  const a = 2 * (sector - i) - 1;
  const r = R + 0.129 * h + detalle;
  // Redondear las esquinas de cada vuelta sin alterar la separación de las varas.
  const curva = max(0, (abs(a) - 0.78) / 0.22);
  const normal = r - 0.114 * curva * curva;
  const tangente = a * normal;
  switch (i % 4) {
    case 0:
      p.set(-normal, h, -tangente);
      break;
    case 1:
      p.set(tangente, h, -normal);
      break;
    case 2:
      p.set(normal, h, tangente);
      break;
    default:
      p.set(-tangente, h, normal);
  }
}

export function asidero(p: T.Vector3, t: number, giro = 0, radio = 0) {
  const a = PI * t,
    r = 2.017 + radio * cos(giro);
  p.set(-cos(a) * r, 1.926 + sin(a) * (r - 0.158), sin(giro) * radio);
}

/** Las ocho varas de la base son también los dieciséis montantes. El
 * sobrante gira con ellos y se remete sobre el último par de vueltas. */
export function trama(g: T.Group) {
  const { hebra, subir } = fibras(g);
  function formar(paso: number) {
    const alzar = 1.442 * smoothstep(paso, ALZAR, PARED);
    function fondo(i: number, fila: boolean) {
      const suma = paso - i * 4;
      if (fila && suma < 0) return;
      const hasta = eje(suma) - 0.44;
      const total = fila && suma < 4 ? hasta + fin * smoothstep(suma, 3.682, 4) : punta;
      const tinte = fila ? (i % 2 ? '#eea34f' : '#ffc86a') : i % 2 ? '#a65931' : '#bc6430';
      hebra(tinte, fila ? 2 : 0, 0.199, 0.112, 84, (p, t) => {
        const u = (total + punta) * t - punta;
        let v = u;
        let h: number;
        if (abs(v) <= R) {
          h = 0.13 * cruce(i, 0) * (fila ? 1 : -1) * cos((PI * (v - eje(0))) / 0.88);
        } else {
          const lado = fila ? (u < 0 ? 1 : 3) : u < 0 ? 2 : 0;
          const cierre = smoothstep(paso, BORDE + lado, BORDE + lado + 1);
          const s = u < 0 ? -1 : 1;
          const l = abs(u) - R;
          const giro = max(0, l - 1.91);
          const cuello = alzar + cierre * 2.675 * smoothstep(giro, 0, 0.472);
          v = s * (R + cos(alzar) * (l - giro) + cos((cuello + alzar) * 0.5) * giro * 0.561 + cos(cuello) * giro * 0.439);
          h = sin(alzar) * (l - giro) + sin((cuello + alzar) * 0.5) * giro * 0.561 + sin(cuello) * giro * 0.439;
        }
        p.set(fila ? v : eje(i), h, fila ? eje(i) : v);
      });
    }
    for (let i = 0; i < 4; i++) {
      fondo(i, false);
      fondo(i, true);
    }
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      const arco = 4 * corte((paso - PARED - 4 * vuelta) / 4);
      if (arco < 0.001) break;
      const mimbre = vuelta < 2;
      for (const par of [-1, 1])
        for (let i = 0; i < (mimbre ? 3 : 1); i++) {
          const color = mimbre ? ['#bd622b', '#e9813a', '#f99f49'][i] : par > 0 ? '#ffe39a' : '#edb75d';
          hebra(color, 1, mimbre ? 0.045 : 0.121, mimbre ? 0.042 : 0.06, arco * 36, (p, t) => {
            const s = arco * t;
            const a = 4 * PI * s;
            const h = nivel(vuelta) + par * (mimbre ? 0.116 : 0.131) * cos(a) + (mimbre ? (i - 1) * 0.09 : 0);
            pared(p, s, h, par * 0.202 * sin(a));
          });
        }
    }
    if (paso > BORDE) {
      const largo = min(4, paso - BORDE);
      for (const k of [-1, 1])
        hebra(k > 0 ? '#a84927' : '#e67c34', 1, 0.079, 0.081, largo * 42, (p, t) => {
          const s = largo * t;
          pared(p, s, 1.989 + 0.068 * k * cos(8 * PI * s), 0.159 + 0.05 * k * sin(8 * PI * s));
        });
    }
    if (paso >= ASA) {
      hebra('#824222', 2, 0.094, 0.1, 72, (p, t) => asidero(p, t));
      const u = corte((paso - ASA) / (ACABADO - ASA));
      if (u > 0.001) hebra('#fdb754', 2, 0.047, 0.045, u * 300, (p, t) => asidero(p, u * t, 54 * PI * u * t, 0.103));
      for (const lado of [-1, 1]) {
        const cinta = lado < 0 ? corte(u * 20) : corte((u - 0.944) * 18);
        if (cinta > 0.001)
          hebra('#17aca4', 1, 0.036, 0.038, 46 * cinta, (p, t) => {
            const a = t * cinta * 8 * PI;
            p.set(lado * (1.998 + 0.207 * cos(a)), 1.809 + 0.261 * cinta * t, 0.136 * sin(a));
          });
      }
    }
    subir();
  }
  return formar;
}
