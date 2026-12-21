import { cantera } from '../timijiraque/cantera';
import type * as T from 'three';
import { EJE, MAR, local } from '../sitios/bonanza-plano';
import { BONANZA } from '../../data/dialogos';

const { sin, cos, max, min, sqrt, exp, abs } = Math;
type Par = [number, number];
// Perfil de trabajo en la cara del mar. Las dos ventanas atraviesan la
// piedra. El talón desaparece bajo la ola y la cabeza sobresale del cuello.
const perfiles: Par[][] = [
  [
    [-13, -15],
    [-7, 1],
    [4, 6],
    [12, 18],
    [9, 27],
    [14, 34],
    [11, 50],
    [15, 64],
    [19, 79],
    [31, 93],
    [37, 94],
    [34, 105],
    [39, 113],
    [51, 116],
    [57, 126],
    [73, 123],
    [80, 118],
    [85, 106],
    [81, 92],
    [82, 83],
    [89, 84],
    [97, 99],
    [105, 98],
    [110, 92],
    [122, 91],
    [128, 82],
    [144, 76],
    [151, 67],
    [162, 63],
    [178, 47],
    [181, 39],
    [188, 32],
    [190, 18],
    [197, 10],
    [198, 4],
    [214, -12],
  ],
  [
    [48, 17],
    [53, 25],
    [52, 30],
    [61, 37],
    [63, 46],
    [70, 55],
    [72, 61],
    [77, 63],
    [81, 57],
    [81, 43],
    [85, 31],
    [83, 22],
    [80, 18],
    [68, 16],
    [57, 14],
  ],
  [
    [157, 7],
    [161, 14],
    [162, 21],
    [166, 25],
    [170, 17],
    [172, 8],
  ],
];
// Distancia con signo. Permite redondear las dos bocas sin rellenar
// siquiera la segunda, que solo deja pasar un hilo de luz.
function distancia(x: number, y: number) {
  let cerca = 1e6,
    dentro = false;
  for (const p of perfiles) {
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [a, b] = p[j],
        [c, d] = p[i],
        u = c - a,
        v = d - b;
      if (b > y !== d > y && x < a + ((y - b) * u) / v) dentro = !dentro;
      const t = max(0, min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v)));
      cerca = min(cerca, (x - a - u * t) ** 2 + (y - b - v * t) ** 2);
    }
  }
  return (dentro ? 1 : -1) * sqrt(cerca);
}
type Nodo = { x: number; y: number; d: number };
const mezcla = (p: Nodo, q: Nodo): Nodo => {
  const k = p.d / (p.d - q.d);
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, d: 0 };
};
const calor = ['#514447', '#584a47', '#60504b', '#57494a', '#53454a', '#685650', '#4b4145'];
function corte(p: Nodo, k: number) {
  const { x, y, d } = p;
  const redondo = sqrt(min(1, d / 17.6)),
    bajo = exp(-((y - 3) ** 2) * 0.0011);
  const vientre = 0.678 + 0.537 * bajo + 0.793 * redondo + 0.331 * exp(-((x - 125) ** 2) * 0.00057);
  const ancho = 1 + 0.192 * cos(x * 0.181 - y * 0.055) + 0.089 * cos(0.517 * x) + 0.081 * sin(0.35 * y + k * x * 0.15);
  const eje = 0.43 * sin(x * 0.049 + y * 0.018) + 0.178 * cos(y * 0.087 - x * 0.119) - 0.197 * sin(y * 0.037);
  const arista = abs(k) === 1 ? 0.438 + 0.555 * redondo : 1;
  return local(
    (x - 100) * 0.0728 + 0.087 * k * sin(0.133 * y + 0.041 * x),
    0.0734 * y + 0.081 * sin(0.08 * x + 0.095 * y) * k,
    eje + k * arista * vientre * ancho,
  );
}
export function roque(o: Parameters<typeof cantera>[0]) {
  const c = cantera(o),
    { azar } = o.t;
  function paño(l: Nodo[], signo: number) {
    const v = l.map(p => corte(p, signo)),
      x = l[0].x,
      y = l[0].y;
    const junta = 0.168 * x - 0.046 * y + 0.25 * sin(0.29 * y - 0.06 * x);
    const luz = 0.94 + 0.112 * cos(junta) + azar() * 0.065;
    const banda = sin(0.097 * y + 0.011 * x + 0.19 * sin(0.099 * x) + signo);
    const mat =
      y < 8
        ? '#312d38'
        : y > 110
          ? '#78635b'
          : banda > 0.914
            ? '#835947'
            : banda < -0.938
              ? '#433d42'
              : calor[Math.floor((1 + sin(junta)) * 3.497)];
    c.cara(mat, v[0], v[1], v[2], v[3], luz);
  }
  // Recortar cada triángulo y cerrar los bordes con dos biseles y
  // una garganta más oscura. En el reverso cambia el relieve.
  function triangulo(a: Nodo, b: Nodo, d: Nodo) {
    if (max(a.d, b.d, d.d) < 0) return;
    const f: Nodo[] = [],
      filo: Nodo[] = [];
    for (const [p, q] of [
      [a, b],
      [b, d],
      [d, a],
    ]) {
      if (p.d >= 0) f.push(p);
      if (p.d >= 0 !== q.d >= 0) {
        const v = mezcla(p, q);
        f.push(v);
        filo.push(v);
      }
    }
    if (f.length < 3) return;
    paño(f, 1);
    paño(f, -1);
    if (filo.length !== 2) return;
    const [p, q] = filo,
      lado = [-1, -0.289, 0.292, 1];
    const interior = (p.x > 44 && p.x < 88 && p.y < 65) || (p.x > 154 && p.x < 174 && p.y < 26);
    for (let i = 0; i < 3; i++) {
      const a = lado[i],
        b = lado[i + 1];
      const tinte = interior
        ? i === 1
          ? '#2d2731'
          : '#40343b'
        : p.y < 9
          ? '#38303a'
          : p.y > 112
            ? '#806c61'
            : c.elige(calor);
      c.cara(tinte, corte(p, a), corte(q, a), corte(q, b), corte(p, b), 0.84 + 0.24 * azar());
    }
  }
  let anterior: Nodo[] = [];
  for (let j = 0; j <= 42; j++) {
    const fila: Nodo[] = [];
    for (let i = 0; i <= 58; i++) {
      const x = -15 + (i + (j % 2) * 0.5 + azar() * 0.384) * 4.06,
        y = -21 + (j + azar() * 0.361) * 3.746;
      const q = { x, y, d: distancia(x, y) };
      fila.push(q);
      if (!i || !j) continue;
      const a = anterior[i - 1],
        b = anterior[i],
        r = fila[i - 1];
      if (j % 2) {
        triangulo(a, b, r);
        triangulo(b, r, q);
      } else {
        triangulo(a, b, q);
        triangulo(a, q, r);
      }
    }
    anterior = fila;
  }
  const m = c.cerrar(BONANZA.arco.nombre);
  m.name = 'Dique de la Bonanza';
  return m;
}


// Pie de la roca centrado para las otras orillas y las miniaturas.
export function piedra(g: T.Group) {
  let semilla = 241;
  const m = roque({
    t: { escena: g, azar: () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296 },
    marcar: (_n, m) => m,
    recortables: [],
  });
  m.geometry.translate(-EJE.x, -MAR, -EJE.z).rotateY(-EJE.angulo);
  return m;
}
