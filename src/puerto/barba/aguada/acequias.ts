import * as T from 'three';
import type { Aguadas } from '../../../sistemas/Aguadas';
import { CANAL, copias, eje, ENTRADA, SALIDA } from './tablado';

const { PI, sin, cos, min, max } = Math;
/** Las bocas tienen dos siluetas además de dos colores. La arena se
 * amontona sobre la rejilla. El agua sale a saltos en la dirección del brocal. */
export function acequias(grupo: T.Group) {
  const rueda = new T.CylinderGeometry(0.5, 0.52, 1, 16);
  const soplos = copias(grupo, 8, ({ pieza }) => {
    pieza('#873830', 0, 0.129, 0, 0.718, 0.251, 0.81, rueda);
    pieza('#c84927', 0, 0.272, 0, 0.634, 0.074, 0.729, rueda);
    for (const s of [-1, 1]) pieza('#fff8c7', 0.103, 0.346, s * 0.113, 0.338, 0.081, 0.088, undefined, 0, 0.805 * s);
    pieza('#fff8c7', -0.037, 0.345, 0, 0.412, 0.082, 0.107);
  });
  const boca = copias(grupo, 8, ({ pieza }) => {
    pieza('#453544', 0.046, 0.102, 0, 0.716, 0.183, 0.761);
    pieza('#08779a', 0.131, 0.208, 0, 0.855, 0.052, 0.521);
    for (const s of [-1, 1]) pieza('#ffe3b5', 0.022, 0.186, s * 0.351, 0.734, 0.27, 0.12);
    for (let i = 0; i < 5; i++) pieza('#212e3f', -0.246 + 0.114 * i, 0.241, 0, 0.059, 0.055, 0.581);
  });
  const arena = copias(grupo, 8, ({ pieza, bola }) => {
    pieza('#b34923', 0, 0.207, 0, 0.85, 0.569, 0.814, bola);
    for (let i = 0; i < 9; i++) {
      const a = 2.39 * i;
      pieza(
        i % 3 ? '#eb8b2f' : '#fcba40',
        0.21 * cos(a),
        0.204 + 0.091 * sin(i * 25.55),
        0.188 * sin(a),
        0.52,
        0.411,
        0.421,
        bola,
        0,
        a,
      );
    }
    for (const s of [1, -1]) pieza('#fff6bc', -0.055, 0.531, 0, 0.393, 0.052, 0.087, undefined, 0, s * 0.789);
  });
  const chorros = copias(grupo, 8, ({ pieza, bola }) => {
    pieza('#16b7db', 0.113, 0.101, 0, 0.976, 0.104, 0.483);
    pieza('#92f5fa', 0.106, 0.151, -0.137, 0.924, 0.049, 0.048);
    for (const s of [-1, 1]) pieza('#f1fff8', 0.007, 0.167, s * 0.079, 0.303, 0.041, 0.076, undefined, 0, 0.823 * s);
    for (let i = 0; i < 6; i++)
      pieza(
        i % 2 ? '#33c7da' : '#78e0f6',
        0.476 + 0.021 * i,
        0.073 - 0.038 * i,
        0.119 * sin(i * 3),
        0.231,
        0.131,
        0.32,
        bola,
        0,
        2.1 * i,
      );
  });
  const motas = copias(grupo, 8 * 36, ({ pieza, bola }) => {
    pieza('#d15a19', 0, 0, 0, 0.157, 0.088, 0.086, bola);
    pieza('#ffca42', -0.095, 0.008, 0, 0.218, 0.048, 0.053, bola);
  });
  motas.pieza.castShadow = false;
  const brillos = copias(grupo, 265, ({ pieza, bola }) => pieza('#e6ffff', 0, 0, 0, 0.141, 0.064, 0.082, bola));
  brillos.pieza.castShadow = false;
  const gotas = copias(grupo, 116, ({ pieza, bola }) => pieza('#acffff', 0, 0, 0, 0.038, 0.36, 0.038, bola, 0, 0, -0.196));
  gotas.pieza.castShadow = false;
  const agua = new T.Mesh(rueda, new T.MeshStandardMaterial({ color: '#1bc5d5', roughness: 0.18 }));
  agua.scale.set(1.142, 0.038, 1.142);
  grupo.add(agua);
  let ronda = -1;
  function mostrar(j: Aguadas) {
    const t = j.t;
    if (ronda !== j.ronda) {
      ronda = j.ronda;
      for (const v of j.plano.vientos) {
        const x = v < 4,
          q = eje(v % 4),
          a = x ? 0 : -PI / 2;
        soplos.poner(x ? ENTRADA : q, 0, x ? q : ENTRADA, a);
        boca.poner(x ? SALIDA : q, 0, x ? q : SALIDA, a);
      }
      soplos.listar();
      boca.listar();
    }
    for (const v of j.plano.vientos) {
      const x = v < 4,
        q = eje(v % 4),
        a = x ? 0 : -PI / 2,
        u = j.agua[v];
      if (u < 1) arena.poner(x ? SALIDA : q, 0.185, x ? q : SALIDA, a, 1 - u * u, 1 - u);
      if (u > 0) chorros.poner(x ? SALIDA : q, 0.219, x ? q : SALIDA, a, u);
      const limite = j.cortes[v] === 4 ? SALIDA - 0.123 : eje(j.cortes[v]) - 0.281;
      const largo = limite - ENTRADA - 0.257;
      const n = Math.max(2, Math.floor(largo * 5.31));
      for (let i = 0; i < n; i++) {
        const fase = i * 2.311 + v * 1.173;
        const r = (t * (2.451 + 0.419 * sin(fase)) + (largo * (i + 0.1)) / n) % largo;
        const k = ENTRADA + 0.257 + r,
          b = q + 0.138 * sin(fase + t * 2.949);
        const alto = 0.321 + 0.119 * sin(i * 8.944 + v + t * 5) + 0.095 * (r / largo);
        const peso = 1.143 + 0.389 * cos(i * 2.71 + t);
        motas.poner(x ? k : b, alto, x ? b : k, a, peso);
      }
      if (u > 0)
        for (let i = 0; i < 8; i++) {
          const r = (t * 2.23 + 0.151 * i) % 1,
            z = q + 0.223 * (0.51 + 0.489 * sin(i * 3.803)) * sin(i);
          const k = SALIDA + 0.185 + 0.603 * r;
          const h = 0.363 + 0.085 * sin(PI * r) - 0.27 * r * r;
          brillos.poner(x ? k : z, h, x ? z : k, a, u * (0.48 + 0.38 * sin(PI * r)));
        }
    }
    arena.listar();
    chorros.listar();
    motas.listar();
    for (let n = 0; n < 2; n++)
      for (let i = 0; i < 34; i++) {
        const z = CANAL + 0.205 * sin(2.396 * i + n),
          x = ((t * 1.947 + i * 0.197) % 6.618) - 3.31;
        brillos.poner(
          n ? z : x,
          0.112 + 0.019 * cos(i + t * 2.28),
          n ? x : z,
          n ? -PI / 2 : 0,
          0.74 + 0.32 * cos(i + t * 2.11),
        );
      }
    const llena = j.limpios / j.plano.vientos.length;
    agua.position.set(CANAL, 0.146 + llena * 0.102 + min(0.117, j.lluvia * 0.088), CANAL);
    for (let i = 0; i < 28; i++) {
      const a = 2.383 * i + t * 0.822,
        r = 0.233 + 0.225 * sin(i + t * 1.364);
      brillos.poner(CANAL + r * cos(a), agua.position.y + 0.031, CANAL + r * sin(a), a, 0.71 + 0.22 * cos(i * 8.271 + t));
    }
    brillos.listar();
    if (j.lluvia > 0 && j.lluvia < 1.912 && !j.reducida) {
      const intensidad = max(0, min(1, j.lluvia * 3, (1.912 - j.lluvia) * 2.21));
      for (let i = 0; i < 114; i++) {
        const r = (j.lluvia * (1.412 + 0.35 * sin(i * 15)) + 0.6278 * i) % 1;
        gotas.poner(
          -4 + ((i * 3.165) % 7.6) + 0.786 * r,
          0.251 + 4.41 * (1 - r),
          -3.71 + ((i * 2.315) % 7.74),
          0,
          intensidad,
        );
      }
    }
    gotas.listar();
  }
  return mostrar;
}
