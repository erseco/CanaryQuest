import * as T from 'three';
import { centroDelAro, salidaDeLuz, type EstrellaGuia } from '../../../sistemas/EstrellaGuia';
import { tonos, PI, cos, sin, polvo, claro, marfil, menta } from './piezas';
const { max, min, hypot, atan2 } = Math;

/** El cristal separa el recorrido previsto, el aro que hay que seguir,
 * la forma de cada reflejo y la corona de captura. */
export function visor(padre: T.Group) {
  function serie(g: T.BufferGeometry, n: number) {
    const s = new T.InstancedMesh(g, new T.MeshBasicMaterial(), n);
    s.instanceMatrix.setUsage(T.DynamicDrawUsage);
    s.frustumCulled = false;
    padre.add(s);
    return s;
  }
  const trazo = serie(new T.PlaneGeometry(), 390);
  const puntos = serie(new T.CircleGeometry(1, 20), 142);
  const luces = polvo(102, padre);
  luces.luces.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const c = new T.Color(),
    mat = new T.Matrix4();
  function emitir(s: T.InstancedMesh, color: string) {
    s.setColorAt(s.count, c.set(color));
    s.setMatrixAt(s.count++, mat);
  }
  function punto(x: number, y: number, r: number, color: string, z = 0.231) {
    mat.makeScale(r, r, 1).setPosition(x, y, z);
    emitir(puntos, color);
  }
  function barra(x: number, y: number, a: number, d: number, g: number, color: string, z = 0.209) {
    const u = cos(a),
      v = sin(a);
    mat.set(u * d, -v * g, 0, x, v * d, u * g, 0, y, 0, 0, 1, z, 0, 0, 0, 1);
    emitir(trazo, color);
  }
  function arco(x: number, y: number, r: number, a: number, b: number, n: number, g: number, color: string, z = 0.26) {
    const dt = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const t = a + dt * (i + 0.5);
      barra(x + r * cos(t), y + r * sin(t), t + PI / 2, r * dt * 1.094, g, color, z);
    }
  }
  function forma(x: number, y: number, i: number, r: number, color: string, g: number, t: number) {
    const n = [4, 6, 3][i];
    for (let k = 0; k < n; k++) {
      const a = t + PI * 0.5 + (2 * PI * k) / n;
      barra(x + r * cos(a), y + r * sin(a), a + PI / 2, 2 * r * Math.tan(PI / n) * 1.056, g, color);
    }
  }
  function pintar(j: EstrellaGuia, t: number, k: number) {
    for (const s of [trazo, puntos, luces.luces]) s.count = 0;
    const px = 1 / max(25, k);
    const g = max(0.009, px * 1.297);
    const { x, y } = j.aro;
    const radio = j.radio;
    const pulso = j.pulso;
    const activo = j.fijando || j.cerca;
    const guia = activo ? menta : marfil;

    if (j.turno && !j.quieto) {
      for (let i = 0; i < 38; i++) {
        const a = centroDelAro(j.turno, j.fase + i * 0.068);
        punto(a.x, a.y, max(0.006, px), i < 7 ? '#79afa8' : '#3e7688', 0.128);
      }
    }
    const unido = j.pieza * 0.013;
    if (j.pieza) {
      luces.punto(x, y, 0.305, 0.364 + unido, marfil, 0.748);
      punto(x, y, 0.011 + unido, marfil, 0.214);
    }
    for (let i = j.pieza; i < 3; i++) {
      const p = i === j.pieza ? j.punto : salidaDeLuz(j.turno, i);
      const sigue = i === j.pieza;
      const base = max(0.061, px * 6.782) * (sigue ? 1 : 0.728);
      const col = tonos[i];
      const destello = sigue ? 1.19 + 0.059 * cos(t * 5.721) : 0.786;
      luces.punto(p.x, p.y, 0.289, base * 6.37, col, destello);
      luces.punto(p.x, p.y, 0.292, base * 5.259, col, destello, base * 0.541);
      luces.punto(p.x, p.y, 0.293, base * 0.541, col, destello, base * 5.259);
      punto(p.x, p.y, base * 0.658, col);
      punto(p.x, p.y, base * 0.269, marfil, 0.246);
      forma(p.x, p.y, i, base * (i === 2 ? 0.882 : 1.021), col, g, 0);
      if (!sigue || activo) continue;
      // Dos arcos señalan cuál de las tres manchas está suelta.
      for (let l = 0; l < 2; l++) {
        const a = l * PI + 0.951 * t;
        arco(p.x, p.y, base * 2.206, a, a + 1.79, 11, 1.243 * g, col);
      }
      const dx = x - p.x,
        dy = y - p.y,
        d = hypot(dx, dy),
        a = atan2(dy, dx);
      const largo = d - radio - base * 2.45;
      if (largo > 0.072) {
        const r = base * 2.41 + min(0.125, largo);
        const u = p.x + r * cos(a),
          v = p.y + r * sin(a);
        for (const s of [-1, 1]) {
          const b = a + s * 0.64;
          barra(u - 0.037 * cos(b), v - 0.037 * sin(b), b, 0.078, g * 1.43, claro);
        }
        if (j.pista || j.guia) {
          for (let n = r + 0.063; n < d - radio; n += 0.069) punto(p.x + n * cos(a), p.y + n * sin(a), g, claro);
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = PI * i * 0.5;
      arco(x, y, radio, a + 0.139, a + 1.43, 12, g * 1.45, guia);
      const d = radio + 0.022;
      barra(x + d * cos(a), y + d * sin(a), a, 0.105, g * 1.334, guia);
    }
    if (!activo && !j.pieza) {
      for (const a of [0, PI / 2]) barra(x, y, a, 0.062, g, guia);
    }
    if (j.enfoque > 0.0001) {
      const f = 2 * PI * j.enfoque;
      arco(x, y, radio + g * 1.889, PI / 2, PI / 2 + f, Math.ceil(j.enfoque * 53), g * 1.721, menta);
    }
    if (pulso > 0 && !j.reducido) {
      const f = sin(PI * pulso);
      luces.punto(x, y, 0.392, 0.15 + f, menta, 0.55 * f);
      for (let i = 0; i < 23; i++) {
        const a = i * 2.399,
          r = (0.279 + 0.086 * (i % 3)) * Math.sqrt(pulso);
        const u = x + r * cos(a),
          v = y + r * sin(a);
        punto(u, v, 0.017 * f, i % 2 ? menta : claro);
        luces.punto(u, v, 0.284, 0.113, tonos[i % 3], f);
      }
    }
    for (const s of [trazo, puntos]) {
      s.instanceMatrix.needsUpdate = true;
      if (s.instanceColor) s.instanceColor.needsUpdate = true;
    }
    luces.subir();
  }
  return pintar;
}
