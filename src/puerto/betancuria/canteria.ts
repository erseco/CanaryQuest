import * as T from 'three';
import type { tallerDePiezas } from '../piezas';
export type Piezas = ReturnType<typeof tallerDePiezas>;

export type Vano = {
  centro: number;
  radio: number;
  arranque: number;
  sillar: number;
  antepecho?: number;
  perfil?: 'conopial' | 'baquetones' | 'oscuro' | 'estrias';
};
const { PI, sin, cos, hypot, atan2, abs } = Math;
const piedra = ['#7c584b', '#a16b52', '#946147', '#774f47', '#866255', '#a58162'];
const ocre = ['#ba835b', '#c78e67', '#d39868', '#ae795d', '#bd815b', '#d9a577'];
const cal = ['#edd3ac', '#e9cfa9', '#f8dfbf', '#ecd2b3'];

const MEDIO = 0.286;

type Par = [number, number];

/** El hueco y el intradós comparten cada punto, también donde el arco
 * conopial cambia de curvatura. De la jamba izquierda a la derecha. */
function curva({ centro: x, radio: r, arranque: h, perfil }: Vano) {
  const puntos: Par[] = [];
  if (perfil === 'conopial') {
    for (let i = -9; i <= 9; i++) {
      const t = abs(i) / 9;
      const a = 1 - t;
      puntos.push([
        x + Math.sign(i) * r * (0.461 * a * a * t + 2.921 * a * t * t + t ** 3),
        h + r * (1.281 * a ** 3 + 1.079 * a * a * t + 1.334 * a * t * t),
      ]);
    }
  } else {
    const n = r > 2 ? 19 : r > 1 ? 13 : 11;
    for (let i = 0; i <= n; i++) puntos.push([x - r * cos((i * PI) / n), h + r * sin((i * PI) / n)]);
  }
  return puntos;
}

/** Cada muro se construye en el plano local XY. La fachada y las dos
 * caras de los arcos comparten grosor, sin tabiques detrás de las puertas. */
export function canteria(taller: Piezas, semilla: number) {
  const { pieza: p, cubo } = taller;
  const columna = new T.CylinderGeometry(0.5, 0.5, 1, 8, 1, true);
  // Solo asoman las dos caras de la piedra. El canto queda empotrado.
  const roca = new T.BufferGeometry();
  const vertices: number[] = [];
  const borde = [
    [-0.5, -0.06],
    [-0.194, -0.472],
    [0.392, -0.461],
    [0.512, 0.264],
    [0.212, 0.489],
    [-0.363, 0.427],
  ];
  for (let i = 0; i < borde.length; i++) {
    const a = borde[i],
      b = borde[(i + 1) % borde.length];
    vertices.push(...a, 0.35, ...b, 0.35, 0.066, 0.059, 0.465, ...b, -0.35, ...a, -0.35, 0.067, 0.046, -0.46);
  }
  roca.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  roca.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((2 * vertices.length) / 3), 2));
  roca.computeVertexNormals();
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const elegir = (colores: string[]) => colores[Math.floor(azar() * colores.length)];
  function relieve(color: string, puntos: Par[], medio: number) {
    const forma = new T.Shape(puntos.map(a => new T.Vector2(...a)));
    const geo = new T.ExtrudeGeometry(forma, { depth: 2 * medio, bevelEnabled: false });
    p(color, 0, 0, -medio, 1, 1, 1, geo);
    geo.dispose();
  }
  function moldura(v: Vano) {
    const { centro, radio, arranque: h, sillar: g, perfil } = v;
    const bajo = v.antepecho ?? 0;
    const paleta = perfil === 'oscuro' ? piedra : ocre;
    const grueso = perfil === 'baquetones' || perfil === 'estrias';
    const conopial = perfil === 'conopial';
    const curvaBase = curva(v);
    // Separar unos milímetros el intradós del enlucido de fondo. En los
    // planos cortos no deben alternar los dos colores a igual profundidad.
    const interior: Par[] = curvaBase.map(([x, y]) => [x - (0.014 * (x - centro)) / radio, y - (0.014 * (y - h)) / radio]);
    const exterior: Par[] = curvaBase.map(([x, y], i) => {
      if (!conopial) return [x + ((x - centro) * g) / radio, y + ((y - h) * g) / radio];
      const [a, b] = curvaBase[Math.max(0, i - 1)],
        [c, d] = curvaBase[Math.min(i + 1, curvaBase.length - 1)];
      const l = hypot(c - a, d - b);
      return [x + (g * (b - d)) / l, y + (i === 9 ? 1.586 * g : (g * (c - a)) / l)];
    });
    for (let i = 0; i < curvaBase.length - 1; i++) {
      const clave = i === (curvaBase.length - 2) / 2;
      relieve(
        clave ? '#e5b381' : paleta[(i * 5 + Math.floor(i * 0.4)) % paleta.length],
        [interior[i], interior[i + 1], exterior[i + 1], exterior[i]],
        MEDIO + (clave ? 0.098 : 0.046) + (i % 3) * 0.008,
      );
      if (grueso || conopial) {
        const [x, y] = exterior[i],
          [u, v] = exterior[i + 1];
        p(
          '#edbc87',
          (x + u) / 2,
          (y + v) / 2,
          0,
          hypot(u - x, v - y) + 0.012,
          0.063,
          0.723,
          cubo,
          0,
          0,
          atan2(v - y, u - x),
        );
      }
    }
    for (const lado of [-1, 1]) {
      const x = centro + lado * (radio + g / 2);
      const n = Math.ceil((h - bajo) / 0.324);
      for (let i = 0; i < n; i++)
        p(
          elegir(paleta),
          x,
          bajo + ((i + 0.5) * (h - bajo)) / n,
          0,
          g + 0.015,
          (h - bajo) / n - 0.006,
          0.688 + azar() * 0.028,
        );
      if (grueso) {
        for (const signo of [-1, 1]) {
          const y = (h + bajo) / 2;
          const n = perfil === 'baquetones' ? 3 : 1;
          for (let k = 0; k < n; k++) {
            const central = k === (n - 1) / 2;
            const ancho = n === 1 ? 0.392 : central ? 0.179 : 0.141;
            p(
              central ? '#bc8b66' : '#e2af7b',
              x + (k - (n - 1) / 2) * 0.142,
              y,
              signo * 0.342,
              ancho,
              h - bajo - 0.456,
              ancho,
              columna,
            );
          }
          p('#bc8257', x, bajo + 0.143, signo * 0.405, g + 0.12, 0.284, 0.264);
          p('#deac7b', x, bajo + 0.326, signo * 0.422, g + 0.148, 0.082, 0.301);
          p('#a97456', x, h - 0.222, signo * 0.389, g + 0.07, 0.142, 0.197);
          p('#efbc84', x, h - 0.12, signo * 0.416, g + 0.111, 0.072, 0.272);
        }
      }
      p(perfil === 'oscuro' ? '#9c745a' : '#d6a072', x, h - 0.058, 0, g + 0.112, 0.146, grueso ? 1.096 : 0.798);
      p(perfil === 'oscuro' ? '#76503e' : '#f1bc8c', x, h + 0.019, 0, g + 0.164, 0.045, grueso ? 1.143 : 0.924);
    }
    if (bajo > 0) p(elegir(paleta), centro, bajo - 0.093, 0, (radio + g) * 2 + 0.128, 0.195, 0.857);
  }
  function pared(inicio: number, fin: number, alto: number, vanos: Vano[], pico = 0) {
    const curvaAlta: Par[] = [];
    const n = Math.round((fin - inicio) / 0.703);
    for (let i = n; i >= 0; i--) {
      const fraccion = i / n;
      const x = inicio + fraccion * (fin - inicio);
      const y = alto + pico * (1 - abs(2 * fraccion - 1)) - 0.151 * (0.5 + 0.5 * cos(x * 2.7)) - 0.104 * azar();
      curvaAlta.push([x, y]);
      if (i < n) {
        const [a, b] = curvaAlta[n - i - 1];
        p(
          elegir(piedra),
          (a + x) / 2,
          (b + y) / 2,
          0,
          hypot(a - x, b - y) + 0.009,
          0.137,
          0.64,
          cubo,
          0,
          0,
          atan2(b - y, a - x),
        );
      }
    }
    const perfil = new T.Shape();
    const base = -0.462;
    perfil.moveTo(inicio, base);
    for (const v of vanos) {
      const linea: T.Path = v.antepecho ? new T.Path() : perfil;
      const bajo = v.antepecho ?? base;
      if (v.antepecho) linea.moveTo(v.centro - v.radio, bajo);
      else linea.lineTo(v.centro - v.radio, bajo);
      for (const punto of curva(v)) linea.lineTo(...punto);
      linea.lineTo(v.centro + v.radio, bajo);
      if (v.antepecho) {
        linea.closePath();
        perfil.holes.push(linea);
      }
    }
    perfil.lineTo(fin, base);
    for (const punto of curvaAlta) perfil.lineTo(...punto);
    perfil.closePath();
    const g = new T.ExtrudeGeometry(perfil, { depth: MEDIO * 2, bevelEnabled: false });
    p(elegir(cal), 0, 0, -MEDIO, 1, 1, 1, g);
    g.dispose();
    // Cal perdida en manchas a ras del suelo y en las esquinas.
    for (let i = 0; i < n * 2; i++) {
      const x = inicio + ((fin - inicio) * (i + 0.5)) / (2 * n);
      const rincon = Math.min(i, n * 2 - i - 1);
      const limite =
        rincon < 2
          ? Math.floor(alto / 0.263) - (rincon ? 4 : 1)
          : Math.floor(2.46 + 1.481 * cos(i * 0.871) + azar() * 1.14);
      for (let j = 0; j < limite; j++) {
        const y = 0.123 + j * 0.258;
        if (
          vanos.some(
            v =>
              abs(x - v.centro) < v.radio + v.sillar + 0.114 &&
              y > (v.antepecho ?? 0) - 0.36 &&
              y < v.arranque + v.radio + v.sillar + 0.42,
          )
        )
          continue;
        if (j > 2 && azar() < 0.415) continue;
        const ancho = 0.246 + azar() * 0.211;
        p(
          elegir(piedra),
          x + (azar() - 0.5) * 0.112,
          y,
          0,
          ancho,
          0.161 + azar() * 0.117,
          0.738,
          roca,
          0,
          0,
          0.302 * (azar() - 0.5),
        );
      }
    }
  }
  return {
    pared,
    moldura,
    liberar() {
      roca.dispose();
      columna.dispose();
    },
  };
}
