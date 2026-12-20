import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { GTC, RINCON_GTC } from './gtc-plano';

const { cos, sin, PI, asin } = Math;
const { smoothstep } = T.MathUtils;
const grado = PI / 180,
  radio = GTC.radio,
  ancho = GTC.semiancho;
const limite = asin(ancho / radio),
  arranque = -6 * grado,
  union = 21 * grado,
  remate = 111 * grado;
const { centro, azimut } = GTC;
const zinc = '#a3afbf',
  acero = '#53637b',
  aluminio = '#d0dbe5',
  claro = '#edeae6',
  indigo = '#283b56',
  rojo = '#be3932',
  mostaza = '#eea238';
const bandas = ['#ccd2db', '#c0cbd9', '#bfc9d0', '#afbfd0', '#d3dae0', '#b1bec8', '#e0e1e2'];

/** Dividir el casquete por planos paralelos al eje de las compuertas.
 * En estas coordenadas, cada carril mantiene x constante y la ranura
 * mide siempre 13 m incluso al pasar por el cenit. */
export function cubierta() {
  const vertices: number[] = [],
    colores: number[] = [],
    normales: number[] = [];
  const tono = new T.Color();
  function franja(a: number, b: number, n: number, inicio: number | undefined, fin: number | undefined, m: number) {
    const punto = (i: number, j: number) => {
      const ang = a + ((b - a) * i) / n;
      const r = radio * cos(ang);
      const borde = -asin(Math.min(1, 3 / Math.max(0.0001, r)));
      const x = radio * sin(ang);
      const beta = T.MathUtils.lerp(inicio ?? borde, fin ?? PI - borde, j / m);
      return new T.Vector3(x, r * sin(beta), r * cos(beta));
    };
    const fila = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => punto(i, j)));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = fila[i][j],
          b = fila[i + 1][j],
          c = fila[i + 1][j + 1],
          d = fila[i][j + 1];
        tono.set(bandas[(j * 31 + i * 11 + Math.floor(i * 0.471)) % bandas.length]);
        const k = 1 + 0.088 * cos(i * 0.734) + 0.043 * sin(j * 6.616);
        for (const v of [a, b, c, a, c, d]) {
          vertices.push(v.x, v.y, v.z);
          normales.push(v.x / radio, v.y / radio, v.z / radio);
          colores.push(tono.r * k, tono.g * k, tono.b * k);
        }
      }
  }
  // Insertar el ángulo exacto donde el plano de apoyo corta a la esfera.
  const extremo = Math.acos(3 / radio);
  for (const s of [-1, 1]) {
    franja(s < 0 ? -PI / 2 : extremo, s < 0 ? -extremo : PI / 2, 7, undefined, undefined, 60);
    franja(s < 0 ? -extremo : limite, s < 0 ? -limite : extremo, 11, undefined, undefined, 60);
  }
  franja(-limite, limite, 12, undefined, arranque, 8);
  franja(-limite, limite, 12, remate, undefined, 27);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  const chapa = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.499, metalness: 0.132, side: T.DoubleSide });
  const casquete = new T.Mesh(geo, chapa);
  casquete.castShadow = casquete.receiveShadow = true;
  return casquete;
}

/** Dos hojas sobre guías concéntricas. La superior abarca 90° y
 * retrocede sobre la cubierta. La pequeña se recoge junto al raíl. */
export function hojas(cupula: T.Group) {
  const { pieza: p, reunir, cubo } = tallerDePiezas();
  const guias = new T.Group();
  function tramo(color: string, x: number, r: number, a: number, b: number, grosor: number, alto: number) {
    const ang = (b + a) / 2;
    p(color, x, r * sin(ang), r * cos(ang), grosor, 2 * r * Math.tan((b - a) * 0.5) + 0.011, alto, cubo, -ang);
  }
  for (const s of [-1, 1]) {
    const x = s * (ancho + 0.071);
    for (let i = 0; i < 42; i++) {
      const a = (-29 + i * 5.5) * grado,
        b = a + 5.5 * grado;
      tramo(i % 4 ? acero : '#738094', x, radio - 0.102, a, b, 0.275, 0.738);
      tramo(i % 3 ? aluminio : claro, x, radio + 0.303, a, b, 0.184, 0.123);
      if (i % 3 === 0) tramo(mostaza, x, radio + 0.372, a, a + 0.092, 0.052, 0.043);
    }
  }
  reunir(guias);
  const hacer = (a: number, b: number, pasos: number) => {
    const hoja = new T.Group();
    const r = radio + 0.143;
    for (let k = 0; k < pasos; k++) {
      const de = a + (k * (b - a)) / pasos,
        hasta = de + (b - a) / pasos;
      tramo(k % 3 ? aluminio : bandas[k % 7], 0, r, de, hasta, 2 * ancho + 0.029, 0.18);
      for (const s of [-1, 1]) {
        tramo(zinc, s * ancho * 0.486, r + 0.105, de, hasta, 0.063, 0.071);
        tramo(claro, s * (ancho - 0.098), r + 0.094, de, hasta, 0.166, 0.14);
      }
      if (k % 2 === 0) tramo(acero, 0, r + 0.107, de, de + 0.009, 2 * ancho - 0.2, 0.031);
    }
    for (const u of [a + 0.011, b - 0.014]) tramo(indigo, 0, r + 0.064, u - 0.014, u + 0.014, ancho * 2, 0.294);
    reunir(hoja, false);
    return hoja;
  };
  const arriba = hacer(union, remate, 20),
    abajo = hacer(arranque, union, 6);
  cupula.add(guias, arriba, abajo);
  return { arriba, abajo, guias };
}

/** Los huecos se apoyan tangentes a la chapa. Un par de anillos con
 * ocho hojas trapezoidales cada uno se abre al aire de la noche. */
function ventilacion(cupula: T.Group) {
  const { pieza: p, reunir } = tallerDePiezas();
  const trapecio = new T.BoxGeometry();
  const v = trapecio.attributes.position;
  for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) * (1 - 0.127 * v.getY(i)));
  trapecio.computeVertexNormals();
  const marco = new T.Group();
  const aletas = new T.InstancedMesh(
    trapecio,
    new T.MeshStandardMaterial({ color: '#b8c5d2', roughness: 0.615, metalness: 0.159 }),
    16,
  );
  aletas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  aletas.receiveShadow = true;
  const bisagras: T.Matrix4[] = [];
  const eje = new T.Object3D();
  for (const s of [-1, 1])
    for (const ang of [0.672, 1.276, 1.869, 2.479])
      for (const alt of [-0.333, 0.058]) {
        const a = ang * s;
        const pieza = (r: number, w: number, h: number, d: number, tono: string) => {
          p(tono, r * cos(alt) * sin(a), r * sin(alt), r * cos(alt) * cos(a), w, h, d, trapecio, -alt, a);
        };
        pieza(radio - 0.024, 1.522, 1.511, 0.154, acero);
        pieza(radio + 0.032, 1.385, 1.388, 0.106, indigo);
        pieza(radio + 0.051, 1.257, 1.236, 0.09, '#132234');
        const r = radio + 0.158;
        eje.rotation.set(-alt, a, 0, 'YXZ');
        eje.position.set(r * cos(alt) * sin(a), r * sin(alt), r * cos(alt) * cos(a));
        eje.translateY(0.624);
        eje.updateMatrix();
        bisagras.push(eje.matrix.clone());
      }
  reunir(marco);
  cupula.add(marco, aletas);
  let previo = -1;
  const giro = new T.Matrix4(),
    local = new T.Matrix4();
  const perfil = new T.Matrix4().makeScale(1.304, 1.258, 0.097);
  perfil.setPosition(0, -0.624, 0);
  const abrir = (u: number) => {
    if (u === previo) return;
    previo = u;
    giro.makeRotationX(-u * 1.231).multiply(perfil);
    for (const [i, b] of bisagras.entries()) aletas.setMatrixAt(i, local.multiplyMatrices(b, giro));
    aletas.instanceMatrix.needsUpdate = true;
    aletas.computeBoundingSphere();
  };
  abrir(0);
  return { abrir, aletas };
}

/** El centro queda perforado. A su alrededor van tres anillos de
 * seis, doce y dieciocho segmentos. El secundario cuelga de la araña. */
function telescopio(cupula: T.Group) {
  const { pieza: p, reunir, cubo } = tallerDePiezas();
  const cuerpo = new T.Group();
  const aro = new T.TorusGeometry(1, 0.048, 5, 36),
    disco = new T.CylinderGeometry(1, 1, 1, 28);
  const hexagono = new T.CylinderGeometry(1, 1, 1, 6).rotateX(PI / 2);
  p('#283442', 0, 0, -1.947, 1.961, 0.413, 1.961, disco, PI / 2);
  p('#356a86', 0, 0, -1.746, 1.898, 0.061, 1.898, disco, PI / 2);
  const espejos = ['#739fc0', '#a4dbe6', '#83c2d7', '#fcdbad', '#c5f3fc', '#88b7d4'];
  const paso = 0.48;
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      if (Math.abs(i + j) > 3 || (!i && !j)) continue;
      const x = (i + j * 0.5) * paso,
        y = (j * paso * Math.sqrt(3)) / 2;
      p(espejos[(i + 2 * j + 12) % 6], x, y, -1.685 + 0.016 * (x * x + y * y), 0.269, 0.269, 0.081, hexagono);
    }
  p('#18243c', 0, 0, -1.684, 0.288, 0.288, 0.102, hexagono);
  for (const z of [-1.483, -0.86, 2.848, 3.257]) p(z > 0 ? '#99acb3' : rojo, 0, 0, z, 1.842, 1.842, 1.361, aro);
  p('#929dae', 0, 0, 3.11, 0.309, 0.474, 0.309, disco, PI / 2);
  p('#162435', 0, 0, 3.357, 0.249, 0.029, 0.249, disco, PI / 2);
  const punto = (a: number, r: number, z: number) => new T.Vector3(sin(a) * r, cos(a) * r, z);
  const v = new T.Vector3(),
    e = new T.Euler(),
    q = new T.Quaternion(),
    k = new T.Vector3(0, 1, 0);
  function riostra(a: T.Vector3, b: T.Vector3, d: number, tono: string) {
    v.subVectors(b, a);
    const l = v.length();
    e.setFromQuaternion(q.setFromUnitVectors(k, v.normalize()), 'ZYX');
    p(tono, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5, d, l, d, cubo, e.x, e.y, e.z);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    if (i % 2) riostra(punto(a, 1.837, 3.182), punto(a, 0.201, 3.171), 0.038, '#a8bcd1');
    for (const s of [-1, 1]) {
      riostra(punto(a, 1.82, -0.93), punto(a + (s * PI) / 8, 1.82, 2.91), 0.067, i % 2 ? '#94aabd' : '#d4e5e9');
      riostra(punto(a, 1.84, 2.881), punto(a + (s * PI) / 8, 1.824, 3.244), 0.038, mostaza);
    }
    riostra(punto(a, 1.953, -2.116), punto(a, 1.891, -0.819), 0.149, acero);
  }
  for (const s of [-1, 1]) {
    p('#ebe6dd', s * 2.176, 0, -0.649, 0.695, 1.521, 2.7, cubo);
    p('#9ab7bf', s * 2.146, 0, -0.179, 0.726, 1.003, 0.726, disco, 0, 0, PI / 2);
  }
  reunir(cuerpo, false);
  // El eje de elevación descansa sobre el yugo, unido al plano de giro.
  const yugo = new T.Group();
  p('#253453', 0, -2.841, 0, 3.682, 0.318, 3.682, disco);
  p('#873231', 0, -2.603, 0, 3.318, 0.201, 3.318, disco);
  for (const s of [-1, 1]) {
    p(rojo, s * 2.637, -1.364, 0, 0.546, 2.774, 1.576);
    p('#8baebd', s * 2.539, -1.294, 0.763, 0.348, 2.51, 0.112);
    p('#e1ded1', s * 2.704, -0.012, 0, 0.874, 0.569, 0.874, disco, 0, 0, PI / 2);
    p(mostaza, s * 2.608, -0.147, 0.859, 0.458, 0.183, 0.081);
    for (const z of [-1, 1]) {
      riostra(new T.Vector3(s * 2.593, -0.352, z * 0.768), new T.Vector3(s * 2.593, -2.61, z * 1.931), 0.251, rojo);
    }
    for (let i = 0; i < 5; i++) p(acero, s * 2.606, -1.131 - i * 0.24, 0.853, 0.563, 0.063, 0.078);
  }
  reunir(yugo, false);
  cupula.add(yugo);
  for (const g of [disco, aro, hexagono]) g.dispose();
  cupula.add(cuerpo);
  return cuerpo;
}

/** Hormigón, sala de control al sur, placas azules y pasarela de
 * servicio. La puerta mira hacia el final de la carretera asfaltada. */
function plataforma(raiz: T.Group) {
  const { pieza: p, reunir, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(1, 1, 1, 44);
  const basamento = new T.Group();
  p('#dededb', 0, 0.024, 0, 5.324, 8.392, 5.324, disco);
  for (const [h, r, grosor] of [
    [0.214, 5.504, 0.417],
    [2.857, 5.347, 0.126],
    [4.156, 5.537, 0.332],
    [4.378, 5.242, 0.119],
  ]) {
    p(h > 4 ? acero : '#bdbfbe', 0, h, 0, r, grosor, r, disco);
  }
  p('#bfcad1', 0, 4.365, 0, 4.972, 0.173, 4.972, disco);
  for (let i = 0; i < 36; i++) {
    const a = (i * PI) / 18;
    const cerca = (tono: string, r: number, y: number, w: number, h: number, d: number) => {
      p(tono, r * sin(a), y, r * cos(a), w, h, d, cubo, 0, a);
    };
    cerca('#ced1d1', 5.312, 2.218, 0.085, 3.686, 0.092);
    cerca(zinc, 5.443, 3.894, 0.256, 0.238, 0.213);
    if (i % 3 === 0) {
      cerca('#b1b8c2', 5.271, 3.461, 1.278, 0.826, 0.269);
      cerca(indigo, 5.394, 3.461, 1.19, 0.695, 0.063);
      for (let j = 0; j < 4; j++) cerca('#7c94a7', 5.438, 3.219 + j * 0.168, 1.139, 0.058, 0.049);
    }
  }
  reunir(basamento);
  raiz.add(basamento);
  disco.dispose();
  const control = new T.Group();
  control.rotation.y = -PI / 2;
  control.position.x = -6.101;
  p('#f3f0e7', 0, 0.518, 0, 8.799, 5.9, 2.805);
  p('#bec4c8', 0, 0.212, 0.088, 8.872, 0.527, 2.765);
  p('#c4ccd0', 0, 3.508, 0, 8.996, 0.15, 2.904);
  p('#8c959f', 0, 3.606, 0, 8.788, 0.051, 2.813);
  // Paños fotovoltaicos sobre bastidores.
  for (const x of [-2.814, 0, 2.814]) {
    for (const s of [-1, 1]) {
      p(zinc, x + s * 1.04, 3.86, -0.812, 0.112, 0.522, 0.08);
      p(zinc, x + s * 1.04, 3.708, 0.774, 0.112, 0.209, 0.08);
    }
    const giro = 0.229;
    p(aluminio, x, 3.994, 0, 2.532, 0.107, 1.91, cubo, giro);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const z = (j - 1.5) * 0.454;
        p(
          (i + j) % 3 ? '#325181' : '#345f90',
          x + (i - 2) * 0.492,
          4.056 - z * sin(giro),
          z * cos(giro) + 0.014,
          0.464,
          0.033,
          0.432,
          cubo,
          giro,
        );
      }
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.836, 0, 0.836]) {
      p('#283e58', 4.399 * s, 1.947, z, 0.079, 1.208, 0.674);
      p('#557587', 4.445 * s, 2.178, z, 0.053, 0.678, 0.571);
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (1.724 + j * 1.004);
      p('#d7d2ca', x, 1.913, 1.394, 1.047, 1.29, 0.155);
      p(indigo, x, 1.913, 1.49, 0.959, 1.17, 0.071);
      p('#47647d', x, 2.07, 1.536, 0.866, 0.722, 0.026);
      p('#a8c0ce', x, 2.413, 1.564, 0.782, 0.037, 0.023);
      p('#b7bab8', x, 1.309, 1.548, 1.017, 0.084, 0.162);
    }
    p(acero, s * 0.428, 1.063, 1.413, 0.822, 2.132, 0.099);
    p('#294158', s * 0.428, 1.063, 1.469, 0.736, 2.083, 0.065);
    p('#60809a', s * 0.432, 1.524, 1.523, 0.614, 0.827, 0.056);
    p(mostaza, s * 0.129, 0.885, 1.571, 0.066, 0.421, 0.058);
    p('#414956', s * 0.955, 2.041, 1.535, 0.074, 0.681, 0.095);
  }
  p(indigo, 0, 2.337, 1.518, 2.164, 0.127, 0.495);
  p('#d4ad71', 0, 2.407, 1.719, 2.208, 0.093, 0.092);
  p('#1c3e60', 0, 2.962, 1.42, 2.142, 0.838, 0.091);
  // Siglas en relieve en la cara del edificio.
  for (const x of [-0.631, 0.616]) {
    p(claro, x - 0.196, 2.96, 1.493, 0.083, 0.526, 0.082);
    for (const s of [-1, 1]) p(claro, x, 2.96 + s * 0.227, 1.493, 0.418, 0.081, 0.082);
  }
  p(claro, -0.455, 2.858, 1.493, 0.084, 0.28, 0.082);
  p(claro, -0.52, 2.959, 1.493, 0.213, 0.076, 0.082);
  p(claro, 0, 3.189, 1.493, 0.432, 0.084, 0.082);
  p(claro, 0, 2.966, 1.493, 0.085, 0.511, 0.083);
  reunir(control);
  raiz.add(control);
}

export function grantecan(escena: T.Group) {
  const base = new T.Group();
  base.position.set(GTC.x, GTC.base, GTC.z);
  plataforma(base);
  const cupula = new T.Group();
  cupula.position.y = centro;
  base.add(cupula);
  escena.add(base);
  const chapa = cubierta();
  cupula.add(chapa);
  const { arriba, abajo } = hojas(cupula);
  const { abrir, aletas } = ventilacion(cupula);
  const instrumento = telescopio(cupula);
  const materiales = new Set<T.MeshStandardMaterial>();
  const superficies: T.Mesh[] = [];
  base.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    superficies.push(o);
    if (o.material instanceof T.MeshStandardMaterial) materiales.add(o.material);
  });
  // Solo las dos hojas de cristal abren la galería. Las siglas, las
  // ventanas y el casquete conservan las dos vistas del exterior.
  const puerta = new T.Mesh(new T.BoxGeometry(0.154, 2.132, 1.65), new T.MeshBasicMaterial({ visible: false }));
  puerta.position.set(-7.676, 1.073, 0);
  puerta.userData.sinRecorte = true;
  base.add(puerta);
  const estructura = (instrumento.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  estructura.emissive.set('#234268');
  let avance = 0,
    primera = true;
  function preparar(u: number) {
    cupula.rotation.y = azimut - 0.496 * (1 - smoothstep(u, 0.036, 0.634));
    arriba.rotation.x = -grado * 80 * smoothstep(u, 0.099, 0.96);
    abajo.rotation.x = grado * 21 * smoothstep(u, 0.284, 0.735);
    instrumento.rotation.x = -grado * (76 - 51 * smoothstep(u, 0.213, 1));
    abrir(smoothstep(u, 0, 0.54));
    estructura.emissiveIntensity = smoothstep(u, 0.1, 0.78) * 0.557;
  }
  preparar(0);
  function actualizar(dt: number, noche: number, reducir: boolean) {
    const objetivo = noche > 0.484 ? 1 : 0;
    if (primera || reducir) avance = objetivo;
    else if (avance === objetivo) return;
    else avance = T.MathUtils.clamp(avance + ((objetivo ? 1 : -1) * dt) / 3.061, 0, 1);
    primera = false;
    preparar(avance);
  }
  return {
    puerta,
    hito: { nombre: RINCON_GTC.nombre, superficies },
    recortables: [...materiales],
    actualizar,
    cupula,
    arriba,
    abajo,
    instrumento,
    aletas,
  };
}
