import * as T from 'three';
import { CUELLO, PERFILES, nivel } from '../../../sistemas/VozBarro';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin, min, max } = Math;
const CORTE = 0.856;
const claros = ['#ffa958', '#91f3d9', '#d9beff'];
const colores = ['#c8512e', '#116966', '#5a417a'];
const arcilla = ['#cb6744', '#ca7552', '#bc5d42'];
const crema = '#ffe09c',
  oro = '#f9b04a';
const dorso = '#813524';

export function radio(i: number, y: number) {
  const perfil = PERFILES[i];
  for (let n = 1; n < perfil.length; n++) {
    const [a, y0] = perfil[n - 1],
      [b, y1] = perfil[n];
    if (y <= y1) return a + max(0, (y - y0) / (y1 - y0)) * (b - a);
  }
  return perfil.at(-1)![0];
}

/** Réplicas a torno, con la pared recortada al afinar. Todos los aros y
 * motivos se desplazan con el barro, incluidos los bordes del corte. */
export function loza(i: number, abierta: boolean) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const grupo = new T.Group();
  const puntos = PERFILES[i],
    [boca, base] = puntos.at(-1)!;
  const corte = abierta ? CORTE : 0,
    alto = base + CUELLO[i];
  const interior = puntos.map(([x, y]) => new T.Vector2(x, y));
  const borde = interior.map(q => new T.Vector2(q.x + 0.052, q.y));
  const perfil = [
    new T.Vector2(0, -0.077),
    new T.Vector2(puntos[0][0] + 0.015, -0.077),
    ...borde,
    new T.Vector2(boca + 0.043, alto - 0.117),
    new T.Vector2(boca + 0.094, alto - 0.083),
    new T.Vector2(boca + 0.093, alto - 0.022),
    new T.Vector2(boca + 0.055, alto + 0.012),
    new T.Vector2(boca, alto + 0.006),
    new T.Vector2(boca, alto - 0.037),
    ...interior.slice().reverse(),
    new T.Vector2(0, 0),
  ];
  function vuelta(color: string, curva: T.Vector2[], n = 40) {
    const g = new T.LatheGeometry(curva, n, corte, 2 * PI - 2 * corte);
    p(color, 0, 0, 0, 1, 1, 1, g);
    g.dispose();
  }
  vuelta(arcilla[i], perfil);
  vuelta(dorso, [
    new T.Vector2(boca - 0.003, alto - 0.042),
    ...interior
      .slice()
      .reverse()
      .map(q => new T.Vector2(q.x - 0.003, q.y)),
    new T.Vector2(0, 0.001),
  ]);
  if (abierta)
    for (const lado of [-1, 1]) {
      const forma = new T.Shape(perfil.map(q => new T.Vector2(q.x * lado, q.y)));
      const s = new T.ShapeGeometry(forma);
      p('#ffc47a', 0, 0, 0, 1, 1, 1, s, 0, lado * (CORTE - PI / 2));
      s.dispose();
    }
  const fondo = colores[i];
  const banda = (color: string, y: number, d: number, r = 0.061) => {
    const fila = [y - d / 2, ...puntos.map(v => v[1]).filter(h => h > y - d / 2 && h < y + d / 2), y + d / 2];
    vuelta(
      color,
      fila.map(h => new T.Vector2(radio(i, h) + r, h)),
    );
  };
  const medio = [0.516, 0.478, 0.406][i];
  banda(fondo, medio, 0.265);
  for (const s of [-1, 1]) {
    banda(oro, medio + 0.146 * s, 0.023);
    banda(crema, medio + 0.101 * s, 0.017, 0.066);
  }
  banda(fondo, alto - 0.172, 0.089, 0.057);
  banda(oro, alto - 0.128, 0.018, 0.056);
  banda(crema, 0.095, 0.044);
  if (i === 2) banda(colores[2], 0.668, 0.058);
  const diamante = new T.OctahedronGeometry(0.5);
  for (let j = 0; j < 20; j++) {
    const a = (PI * j) / 10;
    if (min(a, 2 * PI - a) < corte + 0.102 && abierta) continue;
    const r = radio(i, medio) + 0.069;
    p(j % 2 ? claros[i] : crema, r * sin(a), medio, r * cos(a), 0.145, j % 2 ? 0.089 : 0.192, 0.047, diamante, 0, a);
    if (!(j % 2)) p(fondo, (r + 0.023) * sin(a), medio, (r + 0.023) * cos(a), 0.05, 0.076, 0.022, diamante, 0, a);
  }
  const asa = new T.TorusGeometry(0.196, 0.048, 7, 23);
  for (const lado of [-1, 1]) {
    const h = base - 0.293;
    p(
      i === 1 ? '#8f4329' : arcilla[i],
      lado * (radio(i, h) - 0.005),
      h + 0.052,
      0,
      0.892,
      1.324,
      0.943,
      asa,
      0,
      0.092,
      0.44 * lado,
    );
  }
  for (const [a, y, d] of [
    [alto - 0.042, alto - 0.032, 0.043],
    [alto - 0.096, alto - 0.086, 0.036],
  ]) {
    const r = boca + (a > alto - 0.06 ? 0.087 : 0.079);
    vuelta(a > alto - 0.06 ? crema : fondo, [
      new T.Vector2(r + 0.004, y - d / 2),
      new T.Vector2(r + 0.021, y),
      new T.Vector2(r + 0.013, y + d / 2),
    ]);
  }
  const pie = new T.CylinderGeometry(0.5, 0.46, 1, 25);
  p(dorso, 0, -0.055, 0, 2 * puntos[0][0] + 0.051, 0.071, 2 * puntos[0][0] + 0.051, pie);
  p(fondo, 0, -0.041, 0, 2 * puntos[0][0] + 0.063, 0.028, 2 * puntos[0][0] + 0.063, pie);
  pie.dispose();
  reunir(grupo);
  const cuerpo = grupo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  cuerpo.material.roughness = 0.641;
  diamante.dispose();
  asa.dispose();
  cubo.dispose();
  bola.dispose();
  return { grupo, alto };
}

/** La superficie superior respeta la sección de la vasija. La cara del
 * corte cambia de perfil sin crear geometrías en cada fotograma. */
export function relleno(i: number, grupo: T.Group) {
  const material = new T.MeshStandardMaterial({ color: '#f9ba5a', roughness: 1 });
  const filas = PERFILES[i].length - 1;
  const frente = new T.PlaneGeometry(1, 1, 1, filas);
  const posiciones = frente.attributes.position;
  const pared = new T.Mesh(frente, material);
  pared.frustumCulled = false;
  const aro: T.Vector2[] = [];
  for (let n = 0; n <= 36; n++) {
    const a = CORTE + (n * (2 * PI - 2 * CORTE)) / 36;
    aro.push(new T.Vector2(sin(a), -cos(a)));
  }
  const copa = new T.Mesh(new T.ShapeGeometry(new T.Shape(aro)), new T.MeshStandardMaterial({ color: '#ffdc8c', roughness: 1 }));
  copa.rotation.x = -PI / 2;
  grupo.add(pared, copa);
  let ultimo = -1,
    y = 0;
  return function llenar(fraccion: number) {
    if (fraccion === ultimo) return y;
    ultimo = fraccion;
    y = nivel(i, fraccion);
    pared.visible = copa.visible = fraccion > 0;
    for (let j = 0; j <= filas; j++) {
      const altura = min(PERFILES[i][filas - j][1], y),
        r = radio(i, altura) - 0.001;
      for (let k = 0; k < 2; k++) posiciones.setXYZ(2 * j + k, (k * 2 - 1) * r * sin(CORTE), altura, r * cos(CORTE));
    }
    posiciones.needsUpdate = true;
    frente.computeVertexNormals();
    const r = radio(i, y) - 0.001;
    copa.position.y = y;
    copa.scale.setScalar(r);
    return y;
  };
}
