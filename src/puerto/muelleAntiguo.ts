import * as T from 'three';
import { arcoPluma, EJE_PLUMA, FLETES, PISO } from '../sistemas/Pescante';
import { tallerDePiezas } from './piezas';

/** Mar pequeño, con facetas más claras en los bajos y una banda de
 * reflejos al poniente. La malla también se mece junto al muelle. */
export function aguaDeLaPunta(escena: T.Scene, juntoAlMuelle = true) {
  const geo = new T.PlaneGeometry(90, 62, 92, 82);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, 10.1);
  const pos = geo.attributes.position;
  const colores: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    // La cámara ortográfica del correíllo también ve el primer plano
    // en pantallas altas. Estirar solo la periferia mantiene la densidad
    // de la malla junto al casco sin multiplicar el coste del oleaje.
    if (!juntoAlMuelle) {
      const px = pos.getX(i), pz = pos.getZ(i);
      if (Math.abs(px) > 32) pos.setX(i, px + Math.sign(px) * (Math.abs(px) - 32) ** 2);
      if (pz > 24) pos.setZ(i, pz + 0.52 * (pz - 24) ** 2);
    }
    const x = pos.getX(i), z = pos.getZ(i);
    const onda = Math.cos(1.23 * z + 0.62 * x) * 0.36 + Math.sin(0.52 * z - 2.4 * x) * 0.15;
    const cerca = T.MathUtils.clamp((z + 10) / 10 + onda * 0.31, 0, 1);
    const color = new T.Color('#195f87').lerp(new T.Color('#1aa39c'), cerca);
    color.lerp(new T.Color('#ffe3a3'), Math.max(0, 1 - Math.abs(x + 3.8) * 0.19) * (1 - cerca) * (0.32 + onda * 0.39));
    color.multiplyScalar(0.81 + 0.25 * onda);
    colores.push(color.r, color.g, color.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  const lamina = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.51 }));
  lamina.receiveShadow = true;
  escena.add(lamina);
  const puntos: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(pos.getX(i)) < 22 && pos.getZ(i) < 22) puntos.push(i);
  }
  const reflejos = new T.Group();
  const { pieza, bola, reunir } = tallerDePiezas();
  for (let i = 0; i < 145; i++) {
    const x = 14 * Math.sin(i * 3.69), z = -0.5 + 15 * Math.cos(i * 4.12);
    pieza(z < -6 && Math.abs(x + 3.8) < 4 ? '#ffebaa' : '#9eeadb', x, 0.062, z,
      0.62 + 0.4 * Math.cos(5.1 * i), 0.033, 0.137, bola, 0, 0.16 * Math.sin(i));
  }
  for (let i = 0; juntoAlMuelle && i < 52; i++) {
    const u = i * 0.618;
    const x = i < 20 ? 0.036 + Math.sin(u) * 0.25 : (i - 20) * 0.34;
    const z = i < 20 ? 3 - i * 0.45 : 3.11 + 0.18 * Math.sin(u);
    pieza(i % 3 ? '#dafce8' : '#8be9d2', x, 0.034, z, 0.74, 0.17, 0.68, bola);
  }
  reunir(reflejos, false);
  escena.add(reflejos);
  let anterior = -1;
  return (t: number) => {
    if (t === anterior) return;
    anterior = t;
    for (const i of puntos) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, 0.091 * Math.sin(t * 2.3 + z * 1.94 + x * 0.29) + 0.048 * Math.sin(t * 3.37 - z - 0.57 * x));
    }
    pos.needsUpdate = true;
    reflejos.position.set(Math.sin(1.22 * t) * 0.139, Math.sin(2.3 * t) * 0.025, Math.sin(1.9 * t) * 0.12);
  };
}

/** El antiguo almacén al fondo, con la puerta hacia el embarcadero.
 * La ordenación de la maniobra y las señales del piso son del juego. */
export function muelleAntiguo(escena: T.Scene) {
  const base = new T.Group(), pais = new T.Group();
  escena.add(base, pais);
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const oscuro = '#403c41', piedra = '#6e6058', madera = '#8b512e', hueso = '#ffdb99';
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const aro = new T.TorusGeometry(0.5, 0.073, 6, 24);
  // Capas de risco bajo la bruma y el sol de última hora.
  for (let i = 0; i < 49; i++) {
    const x = -24 + i;
    const y = 1.25 + 0.86 * Math.cos(i * 0.87) + 1.97 * Math.sin(i * 0.29) + 0.045 * x * x;
    if (Math.abs(x + 3.86) < 3.49) continue;
    pieza(i % 3 ? '#7c717b' : '#917d7e', x, -0.83, -21.74, 4.2, Math.max(2.62, 3.7 * y), 3.45, bola, -0.16, i);
    pieza(i % 2 ? '#6d595d' : '#574e5a', x, -0.51, -19.48, 3.26, 2.4 + (i % 5) * 0.74, 3.41, bola, 0.2, i);
  }
  for (let i = 0; i < 22; i++) {
    const x = i % 2 ? 2.6 : -11.9;
    pieza('#ffdcad', x + Math.cos(2.67 * i) * 2.38, 4.2 + 0.43 * Math.sin(i * 0.71), -19.14, 2.66, 0.79, 0.45, bola);
  }
  reunir(pais, false);
  const sol = new T.Mesh(new T.CircleGeometry(1.07, 32), new T.MeshBasicMaterial({ color: '#fff3af' }));
  sol.position.set(-3.92, 1.93, -23.04);
  escena.add(sol);

  // Correíllo fondeado frente a la punta, con dos palos y chimenea.
  const buque = new T.Group();
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.31, curvatura = Math.pow(Math.abs(i) / 7, 3);
    pieza('#363640', x, 0.172 + 0.13 * curvatura, 0, 0.329, 0.63, 1.12 - 0.99 * curvatura);
    pieza('#b54c2f', x, 0.046, 0, 0.331, 0.15, 1.14 - 0.99 * curvatura);
    pieza(hueso, x, 0.48 + 0.13 * curvatura, 0, 0.328, 0.075, 1.132 - 0.99 * curvatura);
  }
  pieza('#fbe5bd', 0, 0.67, 0, 2.18, 0.45, 0.92);
  for (let i = -4; i <= 4; i++) pieza('#334554', i * 0.227, 0.73, 0.468, 0.134, 0.16, 0.037);
  pieza('#eca13c', 0.36, 1.2, 0, 0.42, 0.76, 0.42, cilindro, 0, 0, -0.1);
  pieza('#373342', 0.39, 1.58, 0, 0.45, 0.2, 0.45, cilindro, 0, 0, -0.1);
  for (const x of [-1.4, 1.4]) {
    pieza(madera, x, 1.43, 0, 0.063, 1.95, 0.063);
    pieza(madera, x * 1.35, 1.08, 0, 0.038, 1.65, 0.038, cubo, 0, 0, Math.sign(x) * 0.687);
  }
  reunir(buque, false);
  buque.position.set(-5.32, 0, -12.64);
  buque.rotation.y = -0.21;
  escena.add(buque);

  // Piedra escalonada vista por debajo de las tablas del pretil.
  pieza(oscuro, 7.72, 0.01, -2.28, 15.18, 1.55, 10.44);
  for (let i = 0; i < 16; i++) {
    pieza(i % 2 ? '#745b49' : '#604f48', 0.47 + i * 0.93, 0.29, 2.84, 0.912, 0.95, 0.59);
    pieza(i % 3 ? '#b77b49' : '#a5673e', 7.63, PISO - 0.216, 2.77 - i * 0.67, 15.05, 0.19, 0.65);
  }
  for (let i = 0; i < 8; i++) {
    const x = 0.4 + i * 1.9;
    pieza(madera, x, 0.513, 3.02, 0.24, 1.49, 0.24, cilindro);
    pieza('#ddb978', x, 0.98, 3.02, 0.256, 0.108, 0.256, cilindro);
    pieza(oscuro, x, 0.68, 3.14, 0.27, 0.28, 0.052);
  }
  pieza('#edae63', 0.19, 0.97, -2.28, 0.19, 0.14, 10.65);
  pieza('#804525', 7.65, 0.804, 3.091, 15.23, 0.2, 0.15);
  for (const { destino: x } of FLETES) {
    const z = arcoPluma(x);
    pieza('#613d2d', x, PISO - 0.106, z, 1.27, 0.028, 1.165);
    for (let i = -2; i <= 2; i++) pieza('#e6a054', x + i * 0.237, PISO - 0.052, z, 0.219, 0.1, 1.128);
    for (const u of [-0.56, 0.56]) pieza(hueso, x + u, PISO, z, 0.04, 0.03, 1.15);
  }
  for (let i = 0; i < 12; i++) {
    const x = 0.56 + i * 1.19;
    pieza(piedra, x, 0.32, EJE_PLUMA - 0.29, 1.19, 1.29, 1.63);
  }
  // Puerta y huecos de mampostería. Herrajes de la hoja de madera.
  pieza('#4b4243', 7.01, 2.59, -6.94, 10.77, 5.34, 3.18);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 8; j++) {
    const x = 1.95 + i * 0.724 + (j % 2) * 0.29;
    pieza(['#5f5050', '#786258', '#51494c', '#625253'][(i + 2 * j) % 4],
      x, 1.13 + j * 0.544, -5.34, 0.688, 0.51, 0.13, cubo, 0, 0, 0.028 * Math.cos(i * 3));
  }
  pieza('#bc9871', 7.12, 5.29, -6.74, 11.08, 0.27, 3.32);
  for (const x of [3.18, 5.84, 8.53, 11.33]) {
    pieza('#9d8771', x, 4.43, -5.19, 1.35, 1.44, 0.18);
    pieza('#493930', x, 4.44, -5.07, 1.03, 1.13, 0.096);
    for (const i of [-1, 1]) for (const j of [-1, 1])
      pieza('#e9b869', x + i * 0.227, 4.45 + j * 0.25, -5.012, 0.34, 0.382, 0.046);
    for (const i of [-1, 1]) pieza('#174854', x + i * 0.701, 4.41, -5, 0.294, 1.08, 0.15);
  }
  pieza('#b08d61', 3.72, 3.18, -5.14, 3.08, 0.25, 0.36);
  pieza('#261f25', 3.72, 2.01, -5.17, 2.57, 2.18, 0.24);
  for (let j = 0; j < 7; j++) pieza('#225c60', 4.31 + j * 0.198, 2, -4.97, 0.181, 2.1, 0.199);
  for (const y of [1.32, 2.64]) pieza('#754f37', 4.89, y, -4.864, 1.41, 0.13, 0.123);
  for (const x of [5.08, 5.94, 6.85]) {
    pieza(madera, x, 1.479, 1.77, 0.82, 1.14, 0.82, cilindro);
    for (const y of [1.12, 1.76]) pieza(oscuro, x, y, 1.77, 0.86, 0.081, 0.86, cilindro);
    pieza('#da9255', x, 2.06, 1.77, 0.69, 0.039, 0.69, cilindro);
  }
  for (let i = 0; i < 4; i++) pieza('#e7c992', 1.02, 1.047 + i * 0.079, 2.43, 0.63, 0.63, 0.79, aro, Math.PI / 2);
  reunir(base);
  cilindro.dispose();
  aro.dispose();
  const mar = aguaDeLaPunta(escena);
  return (t: number) => {
    mar(t);
    buque.position.y = 0.064 * Math.sin(t * 2);
    buque.rotation.z = 0.02 * Math.sin(t * 1.7);
  };
}
