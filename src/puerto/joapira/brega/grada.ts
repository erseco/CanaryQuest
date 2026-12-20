import * as T from 'three';
import { type Brega } from '../../../sistemas/Brega';
import { tallerDePiezas } from '../../piezas';
import { persona } from '../../persona';
import { sombra } from '../../teide/disco/chispas';

const { PI, sin, cos, atan2 } = Math;

export function grada(grupo: T.Group) {
  const arbitra = persona(-0.26, -3.69, false, 'arbitra');
  arbitra.scale.setScalar(0.962);
  const pie = sombra(0.349);
  pie.material.opacity = 0.316;
  pie.position.copy(arbitra.position).y = 0.007;
  grupo.add(arbitra, pie);
  arbitra.traverse(m => {
    m.castShadow = false;
  });
  const { pieza: p, reunir } = tallerDePiezas(),
    ovalo = new T.IcosahedronGeometry(0.5, 1);
  const bandera: T.Group[] = [];
  for (const [k, [j, fila]] of [
    [3, 0],
    [5, 1],
    [6, 1],
    [8, 0],
    [11, 1],
    [13, 1],
    [14, 1],
    [15, 1],
    [17, 0],
    [18, 0],
    [21, 1],
    [22, 1],
    [24, 0],
    [27, 1],
    [29, 0],
    [30, 0],
  ].entries()) {
    const a = -0.471 - j * 0.108 - grupo.rotation.y,
      r = 4.556 + 0.545 * fila,
      h = 0.381 + 0.374 * fila;
    const x = r * sin(a),
      z = r * cos(a);
    const c = ['#fff5ce', '#1884ab', '#ca3857', '#ffd746', '#277975'][k % 5],
      piel = ['#9d573c', '#fcae72', '#d98656'][k % 3];
    const giro = a + PI;
    const colocar = (
      color: string,
      u: number,
      v: number,
      w: number,
      l: number,
      b: number,
      q: number,
      redondo = false,
      rx = 0,
    ) =>
      p(
        color,
        x + u * cos(giro) + w * sin(giro),
        h + v,
        z + w * cos(giro) - u * sin(giro),
        l,
        b,
        q,
        redondo ? ovalo : undefined,
        rx,
        giro,
      );
    colocar('#343055', 0, 0.1, 0.143, 0.353, 0.197, 0.279);
    colocar(c, 0, 0.327, 0, 0.438, 0.52, 0.359, true);
    colocar(piel, 0, 0.692, 0.053, 0.391, 0.418, 0.39, true);
    colocar(k % 3 === 2 ? '#81422e' : '#271d2d', 0, 0.802, -0.027, 0.426, 0.322, 0.385, true);
    for (const s of [-1, 1]) {
      colocar('#272335', s * 0.074, 0.695, 0.226, 0.041, 0.067, 0.041, true);
      colocar('#383d52', s * 0.099, -0.059, 0.315, 0.135, 0.312, 0.127);
      colocar('#fcede2', s * 0.099, -0.221, 0.356, 0.157, 0.082, 0.241);
      colocar(c, s * 0.213, 0.363, 0.067, 0.131, 0.223, 0.171, true);
      colocar(piel, s * 0.204, 0.274, 0.197, 0.089, 0.263, 0.102, false, 1.123);
    }
    if (k === 3 || k === 9 || k === 12) {
      const g = new T.Group();
      g.position.set(x - 0.26, h + 0.32, z + 0.163);
      bandera.push(g);
      grupo.add(g);
    }
  }
  reunir(grupo, false);
  for (const [i, g] of bandera.entries()) {
    const claro = i === 1 ? '#52e0ef' : '#ffb761';
    p('#a76d44', 0, 0.509, 0, 0.041, 1.174, 0.041);
    p(i === 1 ? '#0c728d' : '#c72449', 0.31, 0.84, 0, 0.573, 0.4, 0.037);
    p(claro, 0.31, 0.663, 0, 0.574, 0.069, 0.061);
    p('#fff4dd', 0.31, 0.887, 0, 0.16, 0.16, 0.049, undefined, 0, 0, PI / 4);
    reunir(g, false);
  }
  ovalo.dispose();
  return (j: Brega) => {
    const m = j.reducir ? 0 : j.t;
    arbitra.rotation.y = atan2(j.pareja.x - arbitra.position.x, j.pareja.z - arbitra.position.z);
    arbitra.caminar(0, 0, 0, m);
    arbitra.senalar(1, j.saludo < 1 || j.completa || j.ayuda ? 0.82 : 0.095);
    for (const [i, b] of bandera.entries()) {
      const s = i === 1 ? -1 : 1;
      b.rotation.z = s * 0.277 + sin(m * 4.113 + i) * (j.completa ? 0.442 : 0.132);
      b.rotation.y = 0.447 * cos(m * 3.643 + i * 0.815);
    }
  };
}
