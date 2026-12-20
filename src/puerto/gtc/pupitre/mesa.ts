import * as T from 'three';
import {
  PI,
  cos,
  sin,
  grupo,
  hierro,
  acero,
  sombra,
  hondo,
  cobre,
  oro,
  claro,
  verde,
  marfil,
  polvo,
  type Banco,
} from './piezas';
const { min, max } = Math;

/** Latón bruñido, laca azul y cristal ahumado. La parte útil del
 * detector va de -1 a 1 y queda libre de los mandos de la montura. */
export function detector(padre: T.Group, o: Banco) {
  const panel = grupo(padre);
  const { p, disco, aro, bisel, vuelta, tornillo, cubo, unir, perno } = o;
  disco('#040b18', 1.227, -0.36, 0.091, 0.022, -0.073);
  disco(hondo, 1.22, -0.302, 0.174);
  disco(cobre, 1.228, -0.235, 0.116, 0, 0, bisel);
  disco(oro, 1.206, -0.181, 0.116, 0, 0, bisel);
  aro(claro, 1.161, -0.109);
  disco(sombra, 1.15, -0.109, 0.137);
  disco(verde, 1.156, -0.061, 0.077, 0, 0, bisel);
  disco(hondo, 1.082, -0.031, 0.042);
  aro(cobre, 1.066, -0.003);
  aro(oro, 1.049, 0.007);
  disco('#050e23', 1.028, 0.002, 0.017);
  vuelta('#bd8d43', 1.078, 1.101, 0.006, 0.004, 0.022, 100);
  vuelta('#f6cb74', 1.073, 1.127, 0.011, 0.009, 0.024, 20);
  for (let i = 0; i < 8; i++) {
    const a = PI * (0.125 + 0.25 * i);
    tornillo(1.134 * cos(a), 1.134 * sin(a), 0.027, a * 5.172, 1.071);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    const c = cos(a),
      s = sin(a);
    p(hierro, c * 1.168, s * 1.168, 0.046, 0.163, 0.199, 0.087, cubo, 0, 0, a);
    p(oro, c * 1.173, s * 1.173, 0.094, 0.156, 0.171, 0.023, cubo, 0, 0, a);
    disco(cobre, 0.058, 0.111, 0.017, c * 1.164, s * 1.164, perno);
    tornillo(c * 1.164, s * 1.164, 0.127, a + 1.07, 1.26);
  }
  unir(panel);
  const lente = new T.Mesh(new T.CircleGeometry(1.027, 96), new T.MeshBasicMaterial({ color: '#040f26' }));
  lente.position.z = 0.019;
  panel.add(lente);
  const cuadricula = grupo(panel);
  for (let k = -8; k <= 8; k++) {
    const d = k * 0.114;
    const l = 2 * Math.sqrt(1 - d * d);
    const color = k === 0 ? '#26607a' : '#143a57';
    p(color, d, 0, 0.027, 0.004, l, 0.002);
    p(color, 0, d, 0.027, l, 0.004, 0.002);
  }
  for (let j = 1; j < 5; j++) {
    const r = 0.196 * j;
    for (let i = 0; i < 42; i++) {
      const t = (PI * i) / 21;
      p('#37708a', r * cos(t), r * sin(t), 0.033, 0.005, r * 0.067, 0.002, cubo, 0, 0, t);
    }
  }
  unir(cuadricula);
  const marcas = grupo(panel);
  vuelta('#95ccca', 0.928, 1.009, 0.013, 0.042, 0.004, 4);
  vuelta('#5a879c', 0.983, 1.012, 0.009, 0.042, 0.004, 32);
  unir(marcas);
  return { cuadricula, panel };
}

export function soporte(padre: T.Group, o: Banco) {
  const soporte = grupo(padre);
  const { p, cubo, unir } = o;
  p(hondo, 0.5, -0.052, -0.471, 1.299, 0.663, 0.169);
  p(hierro, 0.5, 0, -0.42, 1.26, 0.611, 0.113);
  for (const s of [-1, 1]) {
    p('#7e3c2c', 0.5, s * 0.201, -0.347, 1.291, 0.144, 0.085);
    p('#ef593d', 0.5, s * 0.201, -0.312, 1.291, 0.11, 0.056);
    p('#ffa261', 0.5, s * 0.201 + 0.025, -0.276, 1.291, 0.014, 0.019);
    p(cobre, 0.5, s * 0.089, -0.321, 1.291, 0.025, 0.074);
    for (let j = 0; j < 4; j++) p(acero, 0.23 + j * 0.182, s * 0.201, -0.287, 0.039, 0.167, 0.142, cubo);
  }
  p('#100f1c', 0.5, 0, -0.334, 1.296, 0.094, 0.066);
  unir(soporte);
  return soporte;
}

/** Cielo de bolsillo, con un degradado junto al horizonte. Se ajusta
 * al lienzo y queda detrás de la mesa al pasar de vertical a apaisado. */
export function noche(padre: T.Group) {
  const fondo = grupo(padre, 0, 0, -3.3);
  const g = new T.PlaneGeometry(2, 2, 2, 12);
  const v = g.attributes.position;
  const colores = new T.Float32BufferAttribute(new Float32Array(v.count * 3), 3);
  const inicio = new T.Color('#080e22'),
    medio = new T.Color('#153660'),
    final = new T.Color('#663c55'),
    c = new T.Color();
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i);
    c.copy(inicio)
      .lerp(medio, min(1, max(0, 0.454 - 0.763 * y)))
      .lerp(final, max(0, -2.14 * y - 1.071));
    colores.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute('color', colores);
  fondo.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true })));
  const cielo = grupo(padre, 0, 0, -2.078);
  const s = polvo(840, cielo);
  let seed = 312;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 621; i++) {
    const x = (rnd() - 0.5) * 2.71,
      y = (rnd() - 0.5) * 2.59;
    const d = 0.0033 + 0.021 * rnd() ** 6;
    const col = i % 3 ? '#98cfff' : marfil;
    s.punto(x, y, 0, d, col, 0.49 + 0.384 * rnd());
    if (i % 14 === 0) {
      s.punto(x, y, 0, 0.039, col, 0.61, 0.0031);
      s.punto(x, y, 0, 0.0031, col, 0.61, 0.039);
    }
  }
  s.subir();
  function ajustar(x: number, y: number, ancho: number, alto: number, t: number) {
    fondo.position.set(x, y, -3.3);
    fondo.scale.set(ancho * 0.515, alto * 0.515, 1);
    cielo.position.set(x, y, -2.078);
    cielo.scale.setScalar(max(ancho, alto) * 0.508);
    cielo.rotation.z = 0.057 * sin(t * 0.112);
  }
  return ajustar;
}
