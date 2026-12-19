import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;

export function cartulina(w: number, d: number, h: number, radio: number) {
  const x = w / 2,
    z = d / 2,
    r = Math.min(x, z, radio);
  const c = new T.Shape();
  c.moveTo(-x + r, -z);
  c.lineTo(x - r, -z);
  c.quadraticCurveTo(x, -z, x, -z + r);
  c.lineTo(x, z - r);
  c.quadraticCurveTo(x, z, x - r, z);
  c.lineTo(-x + r, z);
  c.quadraticCurveTo(-x, z, -x, z - r);
  c.lineTo(-x, -z + r);
  c.quadraticCurveTo(-x, -z, -x + r, -z);
  c.closePath();
  const b = Math.min(0.019, h * 0.153);
  return new T.ExtrudeGeometry(c, { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 3 })
    .rotateX(-PI / 2)
    .translate(0, -h / 2 + b, 0);
}

function textura(madera: boolean) {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 1280),
    h = (lienzo.height = 928);
  const c = lienzo.getContext('2d')!;
  let semilla = 15;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  if (madera) {
    for (let k = 0; k < 8; k++) {
      const y = k * 116;
      c.fillStyle = ['#a86040', '#ac663f', '#a6603c', '#9e5839'][k % 4];
      c.fillRect(0, y, w, 116);
      c.fillStyle = '#653624';
      c.fillRect(0, y + 114, w, 2);
      c.fillStyle = '#eea95e72';
      c.fillRect(0, y, w, 1.9);
      for (let j = 0; j < 20; j++) {
        const a = azar() * 6.28,
          b = azar() * 101 + 6;
        c.strokeStyle = j % 3 ? '#51251431' : '#f8aa682c';
        c.lineWidth = 1 + azar() * 2;
        c.beginPath();
        for (let x = 0; x <= w; x += 10) c.lineTo(x, y + b + 4.4 * cos(a + (2 * PI * x) / w) + sin(a + (x * 8 * PI) / w));
        c.stroke();
      }
    }
  } else {
    const base = c.createLinearGradient(0, 0, w, 0);
    for (const [k, v] of [
      [0, '#deb379'],
      [0.012, '#fae3b2'],
      [0.145, '#ffecbf'],
      [0.408, '#f8e5be'],
      [0.484, '#d7ad75'],
      [0.5, '#916842'],
      [0.519, '#e1bd87'],
      [0.72, '#fff1c8'],
      [0.991, '#fde8b8'],
      [1, '#e6c685'],
    ] as const)
      base.addColorStop(k, v);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = i % 2 ? '#fefcf06c' : '#896b3929';
      c.fillRect(azar() * w, azar() * h, 0.65 + azar() * 2, 0.4 + azar());
    }
    for (const origen of [0, w / 2]) {
      c.strokeStyle = '#b98544';
      c.lineWidth = 2.3;
      c.beginPath();
      c.roundRect(origen + 17, 18, w / 2 - 34, h - 36, 12);
      c.stroke();
      c.lineWidth = 1;
      c.strokeRect(origen + 26, 26, w / 2 - 52, h - 52);
      for (const x of [origen + 33, origen + w / 2 - 33])
        for (const y of [34, h - 34]) {
          c.fillStyle = '#c68142';
          c.beginPath();
          c.moveTo(x - 16, y);
          c.lineTo(x, y + 7);
          c.lineTo(x + 16, y);
          c.lineTo(x, y - 7);
          c.fill();
        }
    }
    for (let k = 0; k < 17; k++) {
      c.fillStyle = '#71502e9c';
      c.fillRect(636, 26 + k * 53, 7, 23);
    }
    c.strokeStyle = '#a4764533';
    c.lineWidth = 2.2;
    for (let i = 0; i < 16; i++) {
      c.beginPath();
      for (let k = 0; k <= 60; k++) {
        const a = (k * 2 * PI) / 60,
          r = 45 + 18 * i + 27 * sin(4 * a + 0.026 * i) + 17 * cos(3 * a);
        c.lineTo(310 + r * cos(a), 296 + 0.788 * r * sin(a));
      }
      c.stroke();
    }
    c.strokeStyle = '#477f8745';
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      for (let x = 772; x < 1241; x++) c.lineTo(x, 839 - 14 * i + 6 * cos(x / 13 + i * 0.2) + 20 * cos(x / 77));
      c.stroke();
    }
  }
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  if (madera) {
    mapa.wrapS = mapa.wrapT = T.RepeatWrapping;
    mapa.repeat.set(3.1, 3.4);
  }
  return mapa;
}

export function tapas() {
  const grupo = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  const madera = textura(true),
    pagina = textura(false);
  const plano = (w: number, d: number, y: number, map: T.Texture) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, d, w > 20 ? 12 : 1, d > 20 ? 12 : 1),
      new T.MeshStandardMaterial({ map, roughness: 1 }),
    );
    m.rotation.x = -PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    grupo.add(m);
    return m;
  };
  const mesa = plano(68, 62, -0.596, madera);
  plano(9.598, 6.968, 0.003, pagina);
  const verde = '#20695e',
    dorado = '#de9c35',
    carmin = '#b13632';
  const piel = cartulina(10.071, 7.413, 0.16, 0.224);
  const pliego = cartulina(4.793, 6.981, 0.107, 0.089);
  const lomo = new T.CylinderGeometry(0.336, 0.336, 7.312, 16);
  pieza(verde, 0, -0.501, 0, 1, 1, 1, piel);
  pieza('#184b49', 0, -0.341, 0, 1, 1, 1, lomo, PI / 2);
  for (const s of [-1, 1]) {
    const x = 2.399 * s;
    for (let j = 0; j < 4; j++) {
      pieza(['#fbe1aa', '#e3bd83', '#efd5a2', '#f8e3b7'][j], x, -0.361 + j * 0.102, 0, 1, 1, 1, pliego);
    }
    for (const lado of [-1, 1]) {
      pieza(dorado, 4.827 * s, -0.391, 3.557 * lado, 0.362, 0.069, 0.154);
      pieza(dorado, 4.917 * s, -0.397, 3.401 * lado, 0.123, 0.059, 0.349);
    }
  }
  for (const g of [piel, pliego, lomo]) g.dispose();
  const nudo = new T.CylinderGeometry(0.091, 0.091, 0.037, 14);
  pieza(carmin, -2.62, -0.189, 3.812, 0.453, 0.042, 1.24);
  for (const s of [-1, 1]) {
    pieza('#f3b443', -2.62 + s * 0.183, -0.163, 3.824, 0.018, 0.014, 1.163);
    pieza(carmin, -2.62 + s * 0.142, -0.191, 4.368, 0.23, 0.048, 0.284, undefined, 0, s * 0.412);
  }
  pieza(dorado, -2.62, -0.157, 4.115, 1, 1, 1, nudo);
  nudo.dispose();
  reunir(grupo);

  // Lápiz de madera y virutas junto al libro.
  const lapiz = new T.Group(),
    mina = new T.CylinderGeometry(0.146, 0.146, 4.218, 6);
  const punta = new T.ConeGeometry(0.147, 0.612, 7);
  pieza('#d18132', 0, 0, 0, 1, 1, 1, mina);
  pieza('#f8dfaf', 0, 2.411, 0, 1, 1, 1, punta);
  pieza('#393c40', 0, 2.653, 0, 0.27, 0.27, 0.27, punta);
  pieza('#b9a375', 0, -2.061, 0, 1.085, 0.072, 1.085, mina);
  pieza('#cf6454', 0, -2.303, 0, 1.026, 0.059, 1.026, mina);
  reunir(lapiz);
  lapiz.position.set(6.068, -0.423, 0.138);
  lapiz.rotation.set(-PI / 2, 0.334, 0);
  grupo.add(lapiz);
  punta.dispose();
  mina.dispose();
  for (let j = 0; j < 13; j++) {
    const x = -5.821 - 0.748 * cos(j * 1.713),
      z = 0.25 * j + 0.413 * cos(j * 4.183);
    pieza(j % 3 ? '#e5b570' : verde, x, -0.573, z, 0.107, 0.028, 0.27, undefined, 0, j);
  }
  reunir(grupo, true);
  const fondo = new T.Group();
  fondo.add(mesa, lapiz);
  return { grupo, fondo, pagina, madera, lapiz };
}

/** Los segmentos del pliego conservan su longitud al doblarse. En la
 * mitad del gesto el borde libre sigue por detrás del centro de la hoja. */
export function pliego(mapa: T.Texture) {
  const n = 42,
    ancho = 4.794;
  const geo = new T.PlaneGeometry(ancho, 6.968, n, 2).rotateX(-PI / 2);
  const { position, uv } = geo.attributes;
  for (let k = 0; k < uv.count; k++) uv.setX(k, 0.5 + uv.getX(k) * 0.5);
  const hoja = new T.Mesh(geo, new T.MeshStandardMaterial({ map: mapa, side: T.DoubleSide }));
  hoja.castShadow = hoja.receiveShadow = true;
  hoja.visible = false;
  function pasar(fraccion: number) {
    const t = T.MathUtils.smoothstep(fraccion, 0.189, 0.811);
    hoja.visible = t > 0 && t < 1;
    if (!hoja.visible) return;
    let x = 0,
      y = 0.01;
    for (let i = 0; i <= n; i++) {
      for (let k = 0; k < 3; k++) {
        const j = k * (n + 1) + i;
        position.setXY(j, x, y);
      }
      const a = t * PI + (0.746 - (1.621 * (i + 0.5)) / n) * sin(t * PI);
      x += (cos(a) * ancho) / n;
      y += (sin(a) * ancho) / n;
    }
    position.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  return { hoja, pasar };
}
