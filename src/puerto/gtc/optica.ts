import * as T from 'three';
import type { TallerGtc, Punto } from './piezas';
import { grupo, PI, sin, cos, rojo, granate, bermellon, senal, blanco, niebla, acero, humo, hondo, tinta } from './piezas';

export const PRIMARIO = -5.49,
  SECUNDARIO = PRIMARIO + 14.7;
const paso = 1.644,
  radio = 0.926;
const altura = (x: number, y: number) => PRIMARIO + (x * x + y * y) / 66;

/** Coordenadas axiales de las tres coronas. Se exagera la junta para
 * poder contar los segmentos desde la barandilla. Las caras se inclinan
 * según la tangente local a la superficie del primario. */
export function segmentos() {
  const centros: Punto[] = [];
  for (let j = -3; j <= 3; j++)
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i + j) > 3 || (!i && !j)) continue;
      const x = (i + j * 0.5) * paso,
        y = (j * paso * Math.sqrt(3)) / 2;
      centros.push([x, y, altura(x, y)]);
    }
  return centros;
}

function espejo() {
  const v: number[] = [],
    triangulos: number[] = [];
  for (const [x, y, z] of segmentos()) {
    const ini = v.length / 3;
    v.push(x, y, z);
    for (let j = 0; j < 6; j++) {
      const a = (PI * j) / 3,
        dx = radio * sin(a),
        dy = -radio * cos(a);
      v.push(x + dx, y + dy, z + (x * dx + y * dy) / 33);
      triangulos.push(ini, ini + 1 + j, ini + 1 + ((j + 1) % 6));
    }
  }
  const geo = new T.BufferGeometry(),
    colores = new T.Float32BufferAttribute(new Float32Array(v.length), 3);
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.setAttribute('color', colores);
  geo.setIndex(triangulos);
  const superficie = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }));
  const brillo = new T.Color('#fff6de'),
    sombra = new T.Color(),
    reflejo = new T.Color(),
    tinte = new T.Color(),
    calida = new T.Color('#ffdfa0'),
    fria = new T.Color('#75c8ef'),
    cobre = new T.Color('#ad6b42'),
    profundo = new T.Color('#213c79');
  let previo = -1;
  function brillar(t: number) {
    if (t === previo) return;
    previo = t;
    const oscuro = Math.min(t, 1);
    sombra.lerpColors(cobre, profundo, oscuro);
    reflejo.lerpColors(calida, fria, oscuro);
    for (let i = 0; i < colores.count; i++) {
      const x = v[i * 3],
        y = v[i * 3 + 1];
      const u = (x - 0.569 * y + 2.611 * t) * 0.978;
      const placa = 0.37 + 0.23 * sin(Math.floor(i / 7) * 4.656) + 0.171 * cos(y * 0.832);
      const franja = 0.46 * Math.exp(-0.51 * (u - 1.42) ** 2) + 0.21 * Math.exp(-0.716 * (u + 4.183) ** 2);
      tinte.lerpColors(sombra, reflejo, Math.min(1, placa + franja));
      if (Math.abs(u - 1.984) < 0.713) tinte.lerp(brillo, 0.177);
      colores.setXYZ(i, tinte.r, tinte.g, tinte.b);
    }
    colores.needsUpdate = true;
  }
  brillar(0);
  return { superficie, brillar };
}

export function conjunto(o: TallerGtc, tubo: T.Group) {
  const { p, disco, aro, poste, cubo, unir, viga } = o;
  const primario = grupo(tubo),
    secundario = grupo(tubo),
    terciario = grupo(tubo);
  const { superficie, brillar } = espejo();
  primario.add(superficie);
  // Celda del espejo y sus registros circulares.
  p(hondo, 0, 0, PRIMARIO - 0.637, 5.92, 1.083, 5.92, disco, PI / 2);
  p(tinta, 0, 0, PRIMARIO - 0.044, 5.937, 0.074, 5.937, disco, PI / 2);
  for (const [z, r, color] of [
    [-6.871, 6.016, granate],
    [-5.709, 6.014, rojo],
    [-4.948, 5.978, bermellon],
  ] as const)
    p(color, 0, 0, z, r, r, r, aro);
  const polar = (a: number, r: number, z: number): Punto => [r * cos(a), r * sin(a), z];
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    viga(i % 2 ? granate : bermellon, polar(a, 5.991, -6.858), polar(a, 5.991, -4.961), 0.116);
    if (i % 2 === 0) {
      const x = 5.998 * cos(a),
        y = 5.998 * sin(a);
      p(niebla, x, y, -6.274, 0.407, 0.195, 0.407, disco, 0, 0, a - PI / 2);
      p(hondo, 6.111 * cos(a), 6.111 * sin(a), -6.274, 0.272, 0.154, 0.272, disco, 0, 0, a - PI / 2);
    }
  }
  for (const s of [-1, 1]) {
    p(blanco, 6.343 * s, 0, 0, 1.072, 2.185, 3.719);
    p(humo, 6.752 * s, 0, 0, 1.333, 0.479, 1.333, disco, 0, 0, PI / 2);
    p(tinta, 6.897 * s, 0, 0, 0.842, 0.381, 0.842, disco, 0, 0, PI / 2);
    for (const k of [-1, 1]) viga(rojo, [5.983 * s, 0, -1.473], [5.276 * s, 2.713 * k, -4.938], 0.388);
  }
  unir(primario);
  // Celosía abierta. El secundario se sostiene en cuatro pares de riostras.
  for (const [z, r, col] of [
    [-4.285, 6.005, acero],
    [-0.273, 6.263, niebla],
    [0.168, 6.251, acero],
    [8.778, 5.719, niebla],
    [9.481, 5.713, humo],
  ] as const)
    p(col, 0, 0, z, r, r, r, aro);
  for (let i = 0; i < 12; i++) {
    const a = (PI * (i + 0.5)) / 6;
    for (const s of [-1, 1]) {
      viga(i % 2 ? rojo : granate, polar(a, 5.925, -4.899), polar(a + (s * PI) / 12, 6.25, -0.155), 0.271);
      viga(s > 0 ? acero : niebla, polar(a + (s * PI) / 12, 6.249, 0.14), polar(a, 5.725, 8.811), 0.146, poste);
      viga(acero, polar(a, 5.716, 9.481), polar(a + (s * PI) / 12, 5.725, 8.781), 0.089, poste);
    }
    p(blanco, ...polar(a, 5.721, 8.841), 0.386, 0.386, 0.397, disco, PI / 2);
  }
  for (let i = 0; i < 4; i++) {
    const a = (PI * (i + 0.5)) / 2;
    for (const s of [-1, 1]) viga(humo, polar(a + s * 0.024, 5.658, 9.417), polar(a + s * 0.138, 0.716, 9.459), 0.059);
  }
  for (const [z, r, h, col] of [
    [SECUNDARIO, 0.538, 0.061, '#ffe9a8'],
    [9.372, 0.702, 0.196, tinta],
    [9.583, 0.932, 0.269, niebla],
    [9.937, 0.763, 0.496, humo],
    [10.262, 0.423, 0.197, senal],
  ] as const)
    p(col, 0, 0, z, r, h, r, disco, PI / 2);
  unir(secundario);
  // Torre hueca en el centro. El espejo elíptico a 45° orienta el
  // haz hacia el foco Nasmyth derecho, que comparte el eje de elevación.
  for (const z of [-5.438, -3.994, -2.631, -1.336, -0.687]) p(hondo, 0, 0, z, 0.891, 0.891, 0.891, o.borde);
  for (let i = 0; i < 6; i++) {
    const a = (PI * i) / 3;
    viga(humo, polar(a, 0.801, -5.572), polar(a, 0.819, -0.669), 0.089, poste);
    viga(acero, polar(a, 0.801, -5.572), polar(a + PI / 3, 0.819, -0.675), 0.067, poste);
  }
  p(humo, 0, 0, 0, 0.808, 0.133, 0.576, disco, PI / 2, PI / 4);
  p('#ffe4a3', 0.055, 0, 0.055, 0.756, 0.039, 0.536, disco, PI / 2, PI / 4);
  p(senal, -0.466, 0, 0.455, 0.14, 0.121, 0.121, cubo);
  unir(terciario);
  return { primario, secundario, terciario, brillar };
}

/** Rayos de demostración en coordenadas del tubo. Los puntos recorren
 * cada tramo por longitud. Las trayectorias están separadas para poder
 * seguirlas a simple vista desde la galería. */
export function luzDeEstrella(o: TallerGtc, tubo: T.Group) {
  const guia = grupo(tubo);
  const rutas: T.Vector3[][] = [];
  for (let i = 0; i < 3; i++) {
    const a = PI * (0.5 + (2 * i) / 3);
    const x = paso * Math.sqrt(3) * cos(a),
      y = paso * Math.sqrt(3) * sin(a);
    const p = [
      new T.Vector3(x, y, 11.876),
      new T.Vector3(x, y, altura(x, y)),
      new T.Vector3(0.13 * x, 0.13 * y, SECUNDARIO - 0.032),
      new T.Vector3(0.056 * x + 0.054, 0.062 * y, 0.055 - 0.056 * x),
      new T.Vector3(6.768, 0.017 * y, 0.024 * x),
    ];
    rutas.push(p);
    for (let k = 1; k < p.length; k++) o.viga('#fac158', p[k - 1].toArray(), p[k].toArray(), 0.041, o.poste);
  }
  const lineas = o.unir(guia);
  const tenue = new T.MeshBasicMaterial({ color: '#ffbd53', transparent: true, opacity: 0.457, depthWrite: false });
  const trazo = new T.Mesh(lineas.geometry, tenue);
  guia.remove(lineas);
  const luz = new T.InstancedMesh(new T.IcosahedronGeometry(0.106, 1), new T.MeshBasicMaterial({ color: '#ffef9d' }), 12);
  luz.instanceMatrix.setUsage(T.DynamicDrawUsage);
  luz.frustumCulled = false;
  guia.add(trazo, luz);
  const punto = new T.Vector3(),
    m = new T.Matrix4();
  const longitudes = rutas.map(ps => ps.slice(1).map((p, i) => p.distanceTo(ps[i])));
  const totales = longitudes.map(v => v.reduce((a, b) => a + b));
  let previo = -1;
  function actualizar(t: number, reducir: boolean, ver: boolean) {
    guia.visible = ver;
    if (!ver) return;
    const reloj = reducir ? 1.417 : t;
    if (previo === reloj) return;
    previo = reloj;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        let d = ((reloj * 0.259 + j * 0.25) % 1) * totales[i];
        const l = longitudes[i];
        let k = 0;
        while (k < l.length - 1 && d > l[k]) d -= l[k++];
        punto.lerpVectors(rutas[i][k], rutas[i][k + 1], d / l[k]);
        luz.setMatrixAt(i * 4 + j, m.makeTranslation(punto.x, punto.y, punto.z));
      }
    luz.instanceMatrix.needsUpdate = true;
  }
  return { actualizar, guia };
}
