import type * as T from 'three';
import { grupo, PI, cos, sin, polvo } from './piezas';
const { max, min, sqrt, pow } = Math;

/** Tres volúmenes de luz inventados para el visor. Se pueden rodear
 * para descubrir el centro del cúmulo, el gas que atraviesa el anillo
 * y la pequeña compañera que pasa por detrás de la espiral. */
export function observar(padre: T.Group, turno: number) {
  const cielo = grupo(padre, 0, 0, 1.293);
  const polvoFino = polvo(4900, cielo);
  const nubes = polvo(1820, cielo, true);
  let semilla = 85231 + 3467 * turno;
  function azar() {
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    return semilla / 4294967296;
  }
  const normal = () => azar() + azar() + azar() - 1.5;
  const poner = polvoFino.punto,
    gas = nubes.punto;
  const dorados = ['#ffc07c', '#fff0d4', '#ffdfa0', '#ffffda', '#f89957'];
  const frios = ['#75acef', '#98dbff', '#90bafa', '#bae5ff', '#5a95ff'];
  const elegir = (a: string[]) => a[Math.floor(azar() * a.length)];
  if (turno === 0) {
    // M13. Centro comprimido y halo de estrellas resueltas.
    for (let i = 0; i < 4040; i++) {
      const t = azar() * 2 * PI;
      const r = 0.882 * pow(azar(), 1.72);
      const z = 2 * azar() - 1;
      const h = r * sqrt(1 - z * z);
      const x = h * sin(t),
        y = h * cos(t);
      const color = elegir(azar() < 0.477 ? dorados : frios);
      const d = 0.016 + 0.026 * azar() ** 2;
      poner(x, y, z * r, d, color, (0.52 + azar() * 0.51) * (0.26 + min(0.74, r * 3.24)));
      if (i % 11 === 0) gas(x, y, z * r, d * 5.61, color, 0.014 + 0.035 * r);
      if (i % 49 === 0 && r > 0.253) {
        poner(x, y, z * r, 0.081, color, 1.35);
        poner(x, y, z * r, 0.015, color, 0.965, 0.183);
        poner(x, y, z * r, 0.183, color, 0.965, 0.015);
      }
    }
    for (let i = 0; i < 62; i++) gas(0, 0, 0, 0.11 + azar() * 1.23, i % 2 ? '#ff9b35' : '#4998ff', 0.028);
  } else if (turno === 1) {
    // M57. Gas azul alargado a lo largo de la línea de visión,
    // con filamentos rojos y amarillos en torno al ecuador.
    for (let i = 0; i < 425; i++) {
      const t = azar() * 2 * PI,
        u = 2 * azar() - 1;
      const r = (0.342 + 0.061 * normal()) * sqrt(1 - u * u);
      gas(
        r * cos(t),
        r * sin(t) * 0.811,
        u * 0.804,
        0.121 + azar() * 0.194,
        u * u > 0.625 ? '#153fd3' : '#108dca',
        0.046 + azar() * 0.027,
      );
    }
    for (let i = 0; i < 1280; i++) {
      const t = azar() * 2 * PI;
      const variacion = 0.03 * cos(7 * t) + 0.014 * sin(20 * t) + 0.017 * sin(35 * t);
      const u = normal();
      const f = 0.546 + 0.132 * u + variacion;
      const x = f * cos(t),
        y = f * sin(t) * 0.828;
      const color = u > 0.33 ? '#ef3414' : u > -0.091 ? '#f68c2c' : u > -0.424 ? '#36bf9e' : '#167dd8';
      const z = normal() * 0.317 + 0.062 * sin(4 * t);
      gas(x, y, z, 0.071 + azar() * 0.149, color, 0.067 + azar() * 0.101);
      if (i % 2 === 0) poner(x, y, z, 0.013 + azar() * 0.026, color, 0.402);
    }
    for (let i = 0; i < 94; i++) {
      const t = i * 0.093;
      for (let j = 0; j < 20; j++) {
        const d = 0.429 + azar() * 0.304,
          r = d + 0.032 * sin(t * 16);
        const a = t + normal() * 0.029;
        poner(r * cos(a), r * sin(a) * 0.828, 0.19 * sin(t * 6), 0.015, d < 0.515 ? '#72ffd7' : '#ffc17a', 0.43);
      }
    }
    poner(0, 0, 0, 0.132, '#f8feff', 1.64);
    gas(0, 0, 0, 0.201, '#9ccfff', 0.44);
  } else {
    // M51. Disco, dos brazos con nudos rosados y dos núcleos dorados.
    for (let i = 0; i < 1100; i++) {
      const a = azar() * 2 * PI,
        r = 0.61 * azar() ** 1.19;
      const x = r * cos(a) - 0.115,
        y = r * sin(a) - 0.119;
      gas(x, y, 0.072 * normal(), 0.053 + 0.116 * azar(), r < 0.221 ? '#fca75f' : '#556ff7', 0.047);
    }
    for (let i = 0; i < 3520; i++) {
      const u = azar();
      const a = (i % 2) * PI + 0.797 + 5.721 * u + normal() * 0.147;
      const r = 0.097 + 0.576 * u + normal() * (0.051 + u * 0.072);
      const x = r * cos(a) - 0.115,
        y = r * sin(a) - 0.119,
        z = 0.075 * normal() + 0.052 * sin(a);
      const color = azar() < 0.155 ? elegir(dorados) : elegir(frios);
      poner(x, y, z, 0.017 + azar() * 0.031, color, 0.405 + azar() * 0.473);
      if (i % 7 === 0) gas(x, y, z, 0.131, color, 0.079);
      if (i % 67 === 0) {
        gas(x, y, z, 0.101, '#ff3159', 0.562);
        poner(x, y, z, 0.056, '#ff8197', 1.431);
      }
    }
    for (let i = 0; i < 140; i++) {
      const t = i / 139;
      poner(
        0.464 + 0.089 * sin(PI * t) + normal() * 0.058,
        0.091 + 0.407 * t + normal() * 0.048,
        -0.16 * t,
        0.041,
        elegir(frios),
        0.844,
      );
    }
    for (let i = 0; i < 900; i++) {
      const s = i % 2;
      const a = azar() * 2 * PI;
      const r = (s ? 0.158 : 0.21) * azar() ** 1.658;
      const x = (s ? 0.442 : -0.115) + r * cos(a),
        y = (s ? 0.497 : -0.119) + r * sin(a);
      poner(x, y, normal() * 0.098 - 0.218 * s, 0.036, elegir(dorados), 0.452);
      if (i % 13 < 2) gas(x, y, -0.21 * s, 0.267, '#ee9446', 0.074);
    }
  }
  polvoFino.subir();
  nubes.subir();
  function mostrar(t: number, a: number, b: number) {
    cielo.visible = t > 0;
    if (!cielo.visible) return;
    const luz = min(1, max(0, t));
    polvoFino.brillo.value = luz;
    nubes.brillo.value = luz;
    cielo.rotation.set(b, a, turno === 1 ? 0.478 : turno === 2 ? -0.163 : 0, 'YXZ');
    cielo.scale.setScalar(0.838 + 0.162 * luz);
  }
  return { cielo, mostrar };
}
