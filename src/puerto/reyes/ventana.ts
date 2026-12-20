import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { TallerIglesia } from '../taller-iglesia';
const { PI, cos, sin } = Math;

export function altar(o: TallerIglesia, flores: T.Group) {
  const { p, palo, reunir, poste, cubo, bola, elipse } = o;
  const caoba = '#733923',
    miel = '#c97733',
    oro = '#e8a345';
  const lino = '#fff5dc',
    d = -13.831;
  p(caoba, 0, 0.652, d, 1.602, 0.877, 0.563);
  p('#ece1ce', 0, 0.731, d, 1.579, 0.806, 0.578);
  p(lino, 0, 1.093, d, 2.088, 0.131, 0.781);
  for (const l of [-1, 1]) {
    p('#eee6db', l * 1.029, 0.884, d, 0.05, 0.488, 0.795);
    p(oro, l * 0.775, 0.814, d + 0.302, 0.041, 0.457, 0.053);
    p(oro, l * 1.03, 0.719, d, 0.063, 0.029, 0.803);
  }
  for (let i = 0; i < 34; i++) p('#f9efce', (i - 16.5) * 0.061, 0.984, d + 0.371, 0.071, 0.088, 0.059, bola);
  p(oro, 0, 0.805, d + 0.304, 0.046, 0.376, 0.039);
  p(oro, 0, 0.864, d + 0.304, 0.179, 0.047, 0.048);

  // Atril a la derecha y una pareja de velas junto a las flores.
  const x = 1.727,
    z = -13.322;
  p(caoba, x, 0.279, z, 0.573, 0.147, 0.467);
  p(miel, x, 0.396, z, 0.397, 0.088, 0.312);
  p(caoba, x, 1.027, z, 0.182, 1.217, 0.161, poste);
  p('#935030', x, 1.282, z + 0.067, 0.417, 0.529, 0.065);
  p(oro, x, 1.264, z + 0.097, 0.037, 0.338, 0.036);
  p(oro, x, 1.33, z + 0.097, 0.187, 0.041, 0.039);
  p(caoba, x, 1.607, z, 0.616, 0.089, 0.492, cubo, 0.336);
  p('#ebdaac', x, 1.673, z, 0.503, 0.046, 0.441, cubo, 0.336);
  p('#fff4d2', x, 1.695, z, 0.486, 0.023, 0.425, cubo, 0.336);
  const mechas: T.Vector3[] = [];
  for (const l of [-1, 1]) {
    const x = l * 1.368,
      z = -14.578;
    for (const [h, r, g] of [
      [0.263, 0.328, 0.121],
      [0.347, 0.227, 0.072],
      [0.991, 0.084, 1.359],
      [1.334, 0.149, 0.174],
      [1.667, 0.299, 0.089],
    ]) {
      p(oro, x, h, z, r, g, r, poste);
    }
    p(lino, x, 1.944, z, 0.114, 0.523, 0.114, poste);
    mechas.push(new T.Vector3(x, 2.211, z));
    p('#fff9dc', 0.827 * l, 1.314, d, 0.079, 0.304, 0.079, poste);
    p(miel, 0.827 * l, 1.187, d, 0.129, 0.072, 0.126, poste);
    mechas.push(new T.Vector3(0.827 * l, 1.473, d));
  }
  const mimbre = new T.TorusGeometry(0.472, 0.028, 5, 16);
  const paleta = ['#ffeeda', '#d53843', '#fa9653', '#f9efb2', '#ea5361', '#fffddd', '#cf2e4a', '#f7a337'];
  for (const l of [-1, 1])
    for (let f = 0; f < 2; f++) {
      const x = (f ? 1.413 : 0.399) * l,
        z = f ? -13.932 : -13.148;
      p(f ? '#a64c27' : '#995633', x, 0.387, z, 0.514, 0.353, 0.437, o.vaso, PI);
      if (!f) {
        for (let i = 0; i < 7; i++) {
          const s = 0.463 + i * 0.019;
          p(i % 2 ? '#f0aa51' : '#e89640', x, 0.243 + i * 0.045, z, s, s * 0.902, 0.917, mimbre, PI / 2);
        }
        for (let i = 0; i < 14; i++) {
          const a = (PI * i) / 7;
          palo(
            '#d99557',
            [x + 0.218 * cos(a), 0.214, z + 0.193 * sin(a)],
            [x + 0.276 * cos(a), 0.559, z + 0.242 * sin(a)],
            0.021,
          );
        }
        p('#edaa5b', x, 0.521, z, 0.544, 0.778, 0.751, o.arco);
      }
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          r = 0.089 + (0.241 * ((i * 7) % 13)) / 13;
        const b = x + r * cos(a),
          q = z + r * 0.812 * sin(a),
          h = 0.759 + 0.142 * sin(i * 3.761) + 0.271 * f;
        palo('#556539', [x, 0.462, z], [b, h, q], 0.019);
        p(i % 2 ? '#658042' : '#508147', b, h - 0.059, q, 0.122, 0.243, 0.091, elipse, 0.736 * sin(a), 0, -0.911 * cos(a));
        for (let j = 0; j < 5; j++) {
          const k = (j * 2 * PI) / 5;
          p(
            paleta[(i + 2 + 2 * l) % 8],
            b + 0.058 * cos(k),
            h + 0.057 * sin(k),
            q,
            0.088,
            0.098,
            0.066,
            bola,
            0.116,
            a,
            -k,
          );
        }
        p('#ffbd2b', b, h, q + 0.038, 0.061, 0.061, 0.045, bola);
      }
    }
  mimbre.dispose();
  reunir(flores, false);
  return mechas;
}

/** La ventana de la izquierda se proyecta en seis paños. En la matriz
 * local, X es la altura del cristal sobre la piedra del presbiterio. */
function rayo() {
  const pos: number[] = [],
    tri: number[] = [];
  for (const a of [-13.447, -12.864])
    for (const [y, b] of [
      [1.958, 2.369],
      [2.445, 2.971],
      [3.048, 3.588],
    ]) {
      const i = pos.length / 3,
        h = y - 0.2,
        g = b - 0.2;
      pos.push(h, 0, a, h, 0, a + 0.468, g, 0, a + 0.468, g, 0, a);
      tri.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(tri);
  const m = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.36, blending: T.AdditiveBlending, depthWrite: false }),
  );
  m.matrixAutoUpdate = false;
  return m;
}
export function tarde(sala: T.Group, ventana: T.Group, mechas: T.Vector3[]) {
  const lamparas: T.BufferGeometry[] = [];
  for (const l of [-1, 1])
    for (const z of [-9.721, -5.616, -1.856, 1.956])
      for (const u of [-1, 1])
        lamparas.push(new T.IcosahedronGeometry(0.111, 1).translate(l * 2.216, 2.563, z + u * 0.184));
  const luz = new T.Mesh(mergeGeometries(lamparas), new T.MeshBasicMaterial({ color: '#fffede' }));
  for (const g of lamparas) g.dispose();
  const sol = rayo(),
    cristal = new T.Mesh(new T.BoxGeometry(0.016, 1.813, 1.209), new T.MeshBasicMaterial());
  cristal.position.set(-2.688, 2.777, -12.919);
  ventana.add(cristal);
  const cerca = new T.PointLight(0xffbb78, 1.8, 7.77, 1.723);
  cerca.position.set(0.123, 2.824, -13.172);
  const lejos = new T.PointLight(0xffcd86, 1.88, 11.43, 1.786);
  lejos.position.set(-0.682, 2.561, -3.681);
  const forma = new T.IcosahedronGeometry(0.5, 1);
  const naranja = new T.MeshBasicMaterial({ color: '#ff9d27' }),
    blanco = new T.MeshBasicMaterial({ color: '#fffcd1' });
  const velas = mechas.map(p => {
    const g = new T.Group();
    g.position.copy(p);
    const llama = new T.Mesh(forma, naranja),
      centro = new T.Mesh(forma, blanco);
    llama.position.y = 0.077;
    llama.scale.set(0.088, 0.171, 0.075);
    centro.position.set(0, 0.067, 0.028);
    centro.scale.set(0.061, 0.127, 0.057);
    g.add(llama, centro);
    sala.add(g);
    return g;
  });
  sala.add(luz, cerca, lejos, sol);
  let tono = 0,
    destino = 0;
  function encender(dt: number, t: number, reducir: boolean) {
    tono = reducir ? destino : T.MathUtils.damp(tono, destino, 4.264, dt);
    const tarde = Math.min(tono, 1),
      noche = Math.max(0, tono - 1);
    const c = cristal.material.color;
    c.setRGB(0.966 - 0.882 * noche, 1 - 0.392 * tarde - 0.511 * noche, 0.885 - 0.641 * tarde + 0.066 * noche);
    sol.material.color.setRGB(1, 0.857 - 0.447 * tarde, 0.566 - 0.452 * tarde);
    sol.material.opacity = (0.365 + 0.077 * tarde) * (1 - noche);
    sol.visible = sol.material.opacity > 0.006;
    sol.matrix.set(0.391 + 1.013 * tarde, 0, 0, -2.491, 0, 1, 0, 0.207, 0.036 + 0.201 * tarde, 0, 1, 0, 0, 0, 0, 1);
    sol.matrixWorldNeedsUpdate = true;
    const brillo = reducir ? 0 : 0.051 * sin(t * 7.193) + 0.033 * sin(t * 9.163);
    cerca.intensity = (1.61 + 2.134 * tarde + 7.13 * noche) * (1 + brillo * noche);
    lejos.intensity = 1.28 + 1.66 * tarde + 3.256 * noche;
    for (const [i, v] of velas.entries()) {
      const fase = reducir ? 0 : t * 8.15 + i * 1.151;
      v.rotation.z = 0.194 * sin(0.729 * fase);
      v.scale.y = 1 + 0.101 * sin(fase) + 0.064 * sin(fase * 2.341);
    }
    return tono;
  }
  return {
    encender,
    luz: () => destino,
    cambiar: () => {
      destino = (destino + 1) % 3;
    },
  };
}
