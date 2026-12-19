import * as T from 'three';
import { bloque, caraPiedra, type VistaPieza } from '../../sistemas/Mamposteria';
import { tallerDePiezas } from '../piezas';

/** El molde, la piedra y el hueco se generan a partir de un mismo perfil.
 * En la maqueta se dejan unos milímetros de holgura entre dos paños. */
export function molde(i: number, espesor: number, bisel = 0) {
  const contorno = caraPiedra[i].contorno;
  const forma = new T.Shape(contorno.map(([x, y]) => new T.Vector2(x, y)));
  return new T.ExtrudeGeometry(forma, {
    depth: espesor,
    bevelEnabled: bisel > 0,
    bevelSegments: 1,
    bevelSize: bisel,
    bevelThickness: bisel,
  });
}

function recortar(p: VistaPieza[], a: number, b: number, c: number) {
  const salida: VistaPieza[] = [];
  p.forEach(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length];
    const k = x * a + y * b - c,
      t = u * a + v * b - c;
    if (k <= 0) salida.push([x, y]);
    if (k > 0 !== t > 0) {
      const w = k / (k - t);
      salida.push([x + w * (u - x), y + w * (v - y)]);
    }
  });
  return salida;
}

/** Corta la cara visible de una hilada por sus juntas. Así los
 * sillares de las pendientes terminan justo en la caída del tejado. */
function labrar(i: number) {
  const p = caraPiedra[i].contorno;
  const xs = p.map(v => v[0]),
    ys = p.map(v => v[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const filas = i === 4 || i === 5 ? 4 : i === 1 || i === 2 ? 2 : 1;
  const salida: VistaPieza[][] = [];
  for (let j = 0; j < filas; j++) {
    const k = filas === 1 ? 0 : 0.036 * Math.sin(i + 3);
    const y = y0 + ((y1 - y0) * j) / filas;
    const f = recortar(recortar(p, -k, -1, -y), k, 1, y + (y1 - y0) / filas);
    const n = i >= 7 ? 3 : filas === 1 ? 1 : j % 2 ? 2 : 3;
    for (let a = 0; a < n; a++) {
      const x = x0 + ((x1 - x0) * a) / n;
      const ang = i >= 7 || n === 1 ? 0 : 0.103 * Math.sin(j + 1);
      const caja = recortar(recortar(f, -1, -ang, -x), 1, ang, x + (x1 - x0) / n);
      if (caja.length < 3) continue;
      const cx = caja.reduce((s, p) => s + p[0], 0) / caja.length,
        cy = caja.reduce((s, p) => s + p[1], 0) / caja.length;
      const cara: VistaPieza[] = [];
      for (let q = 0; q < caja.length; q++) {
        const [u, v] = caja[q];
        const [dx, dy] = caja[(q + 1) % caja.length];
        const l = Math.hypot(u - dx, v - dy);
        if (l < 0.032) continue;
        const corte = Math.min(0.205, (bloque(i) === 'tosca' ? 0.039 : 0.078) / l);
        for (const t of [corte, 1 - corte]) {
          cara.push([cx + (u + (dx - u) * t - cx) * 0.952, cy + (v + (dy - v) * t - cy) * 0.938]);
        }
      }
      if (cara.length >= 4) salida.push(cara);
    }
  }
  return salida;
}

export function roca(i: number) {
  const raiz = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const tosca = bloque(i) === 'tosca';
  const piedra = molde(i, 0.311, 0.024);
  pieza(tosca ? '#996442' : '#403744', 0, 0, -0.331, 0.948, 0.933, 1, piedra);
  piedra.dispose();
  const gama = tosca ? ['#de9650', '#edae63', '#d78945', '#f7bd78'] : ['#7f7782', '#696272', '#958787', '#89868e', '#686477'];
  labrar(i).forEach((cara, j) => {
    const fondo = 0.079 + 0.019 * Math.cos(i + j * 3.326);
    const forma = new T.Shape(cara.map(([x, y]) => new T.Vector2(x, y)));
    const perfil = new T.ExtrudeGeometry(forma, { depth: fondo, bevelSegments: 1, bevelSize: 0.014, bevelThickness: 0.023 });
    pieza(gama[(j * 3 + i * 2) % gama.length], 0, 0, -0.049, 0.979, 0.964, 1, perfil);
    perfil.dispose();
    for (let k = 0; k < (tosca ? 11 : 4); k++) {
      const a = cara[(k * 7 + 1) % cara.length],
        b = cara[(k * 11 + 3) % cara.length];
      const t = 0.32 + 0.157 * Math.sin(2.45 * k + i + j);
      const u = (a[0] * (1 - t) + b[0] * t) * 0.959,
        v = (a[1] * (1 - t) + b[1] * t) * 0.946;
      const d = 0.047 + 0.021 * Math.sin(j * 4.57 + k * 7.774);
      pieza(
        tosca ? '#aa643b' : k % 2 ? '#b4aaa5' : '#544f5b',
        u,
        v,
        fondo - 0.023,
        d * (tosca ? 1 : 1.923),
        d * 0.733,
        0.024,
        bola,
        0,
        0,
        Math.sin(j + k),
      );
    }
  });
  reunir(raiz);
  return raiz;
}

/** Veta luminosa en todo el perímetro. También se distingue la selección
 * por el grosor de la línea, incluso en los huecos sin apoyo. */
export function encastre(i: number) {
  const g = molde(i, 0.04);
  const marco = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#937852' }));
  marco.position.z = -0.505;
  const cara = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#544038' }));
  cara.position.z = -0.456;
  cara.scale.set(0.949, 0.922, 1);
  cara.receiveShadow = marco.receiveShadow = true;
  const { pieza, reunir } = tallerDePiezas();
  const senal = new T.Group();
  const p = caraPiedra[i].contorno;
  for (let j = 0; j < p.length; j++) {
    const [u, v] = p[j],
      [a, b] = p[(j + 1) % p.length];
    const l = Math.hypot(a - u, b - v),
      n = Math.max(1, Math.floor(l / 0.221));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      pieza(
        '#fff3bc',
        0.878 * (u + (a - u) * t),
        0.857 * (v + (b - v) * t),
        -0.392,
        (0.542 * l) / n,
        0.053,
        0.041,
        undefined,
        0,
        0,
        Math.atan2(b - v, a - u),
      );
    }
  }
  reunir(senal, false);
  const grupo = new T.Group();
  grupo.add(marco, cara, senal);
  return {
    grupo,
    cara,
    marcar(alta: boolean, apoyada: boolean, ayuda: boolean) {
      senal.visible = alta;
      marco.material.color.set(alta ? (ayuda ? '#7bfff1' : '#ffb32f') : apoyada ? '#d7ad71' : '#957954');
      cara.material.color.set(alta ? (ayuda ? '#238574' : '#a45a2c') : apoyada ? '#4c4645' : '#56443f');
    },
  };
}
