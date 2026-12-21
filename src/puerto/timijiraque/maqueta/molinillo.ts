import * as T from 'three';
import { grupo, cal, junco, caoba, tea, nogal } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { tallerDeSal, coral, laton, verde, basalto, type Salero } from './rocas';
import type { Marco } from './camara';
const { cos, sin, PI, sqrt, atan2, min, max } = Math;
const loneta = '#ffecb7',
  marino = '#0b637c',
  bronce = '#ce7237';
const eje = { x: -0.986, y: 2.861 },
  R = 0.311,
  L = 1.233,
  z = -0.846;
export function piston(angulo: number) {
  const x = R * cos(angulo),
    h = R * sin(angulo);
  const v = sqrt(L * L - x * x);
  return { x, h, y: eje.y + h - v, alfa: -atan2(x, v) };
}

function peana(o: Salero, base: T.Group) {
  const { p, azar, canto, cilindro, maceta, aro, bola, unir, roca } = o;
  p(caoba, 0, -0.478, 0, 6.574, 0.334, 5.614, cilindro);
  p(tea, 0, -0.393, 0, 6.637, 0.113, 5.739, cilindro);
  p(laton, 0, -0.281, 0, 6.364, 0.152, 5.419, cilindro);
  p('#154755', 0, -0.202, 0, 6.228, 0.191, 5.286, cilindro);
  p('#0eacbf', 0, -0.117, 0, 6.091, 0.119, 5.213, cilindro);
  for (let i = 0; i < 99; i++) {
    const a = 2.399 * i,
      r = 0.833 + 0.166 * azar();
    const x = 3.009 * cos(a) * r,
      b = 2.589 * sin(a) * r;
    p(i % 3 ? '#a6efdb' : cal, x, -0.036, b, 0.28 * azar() + 0.075, 0.029, 0.056, bola, 0, -a - 0.972);
    if (i % 3 === 0)
      p(roca(), x - 0.214 * cos(a), 0.045, b - 0.257 * sin(a), 0.477, 0.261 + 0.311 * azar(), 0.481, bola, i, i * 3);
  }
  p(basalto, 0, 0.008, 0, 5.289, 0.483, 3.951, maceta);
  for (let n = 0; n < 75; n++) {
    const a = (PI * 2 * n) / 75;
    p(
      roca(),
      2.533 * cos(a),
      0.117,
      1.825 * sin(a),
      0.357 + 0.412 * azar(),
      0.29 + 0.331 * azar(),
      0.516,
      bola,
      a,
      a * 4.046,
    );
  }
  // Vaso receptor y tres tajos. El agua remonta hasta el canal.
  p(nogal, 1.021, 0.39, -0.321, 2.184, 0.433, 1.535, canto);
  p(loneta, 1.021, 0.603, -0.321, 2.162, 0.133, 1.552, canto);
  p('#148ea8', 1.021, 0.679, -0.321, 1.955, 0.071, 1.323, canto);
  p('#6ae9dc', 1.021, 0.714, -0.321, 1.862, 0.027, 1.243, canto);
  for (let i = 0; i < 3; i++) {
    const a = 0.331 + i * 0.659;
    p(cal, a, 0.26, 0.981, 0.621, 0.267, 0.987, canto);
    p(i ? '#ce613a' : '#f29a4a', a, 0.379, 0.981, 0.516, 0.064, 0.874, canto);
    for (let n = 0; n < 15 - i * 7; n++) {
      const r = azar() * 0.223,
        b = 2.376 * n;
      p(
        n % 2 ? cal : '#e1fdff',
        a + cos(b) * r,
        0.542 - r * 0.517,
        0.981 + r * sin(b),
        0.174,
        0.178,
        0.174,
        undefined,
        b,
        b * 4,
        b,
      );
    }
  }
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const x = eje.x + i * 0.448,
        b = j * 0.471;
      p('#846457', x, 0.321, b, 0.383, 0.332, 0.403, canto);
      o.viga(tea, [x, 0.42, b], [eje.x + i * 0.213, eje.y + 0.062, j * 0.308], 0.168);
      p('#6b3027', x, 0.49, b, 0.263, 0.173, 0.263, canto);
    }
    o.viga(nogal, [eje.x - 0.426, 0.547, 0.48 * i], [eje.x + 0.319, 1.857, 0.4 * i], 0.108);
    o.viga(nogal, [eje.x + 0.426, 0.547, 0.48 * i], [eje.x - 0.319, 1.857, 0.4 * i], 0.108);
    p(laton, eje.x, 1.183, 0.508 * i, 0.153, 0.151, 0.117, bola);
    p(tea, eje.x, 2.626, i * 0.336, 0.873, 0.143, 0.293, canto);
  }
  p(caoba, eje.x, 2.853, 0, 0.504, 1.628, 0.504, cilindro, PI / 2);
  p(laton, eje.x, 2.861, 0, 0.211, 1.927, 0.211, cilindro, PI / 2);
  for (const l of [-1, 1]) p(bronce, eje.x, eje.y, l * 0.577, 0.544, 0.131, 0.544, cilindro, PI / 2);
  p(verde, eje.x, 0.621, z, 0.359, 1.194, 0.359, cilindro);
  for (const h of [0.3, 0.64, 1.121]) p(bronce, eje.x, h, z, 0.424, 0.123, 0.424, cilindro);
  p(bronce, -0.339, 0.923, z, 0.243, 1.45, 0.243, cilindro, 0, 0, PI / 2);
  p(laton, 0.312, 0.923, z, 0.307, 0.14, 0.307, cilindro, 0, 0, PI / 2);
  // Pequeña rosa de latón detalla el canto delantero.
  p(nogal, -1.053, 0.326, 1.139, 0.622, 0.302, 0.622, cilindro);
  p(laton, -1.053, 0.496, 1.139, 0.592, 0.592, 0.592, aro, PI / 2);
  for (let l = 0; l < 4; l++) p(cal, -1.053, 0.494, 1.139, l % 2 ? 0.397 : 0.484, 0.031, 0.061, bola, 0, (l * PI) / 4);
  unir(base);
}

function velas(o: Salero, mesa: T.Group) {
  const { p, canto, cilindro, viga, unir, bola } = o;
  const rueda = grupo(mesa, eje.x, eje.y, 0.929);
  p(nogal, 0, 0, 0, 0.461, 0.216, 0.461, cilindro, PI / 2);
  p(laton, 0, 0, 0.166, 0.318, 0.188, 0.318, cilindro, PI / 2);
  p(coral, 0, 0, 0.285, 0.188, 0.186, 0.184, bola);
  for (let i = 0; i < 4; i++) {
    const r = (i * PI) / 2;
    const girar = (x: number, y: number, d: number) => [cos(r) * x - sin(r) * y, sin(r) * x + cos(r) * y, d];
    viga(caoba, girar(0.163, 0, 0), girar(1.598, 0, 0), 0.089, 0.096);
    for (let n = 0; n < 8; n++) {
      const x = 0.452 + n * 0.147,
        ancho = 0.273 + 0.057 * n;
      const [a, b] = girar(x, 0.5 * ancho, 0);
      p(
        n === 0 ? junco : n > 5 ? (i % 2 ? marino : coral) : loneta,
        a,
        b,
        -0.007,
        0.161,
        ancho,
        0.058,
        canto,
        -0.297,
        0,
        r,
      );
    }
    viga(nogal, girar(1.538, 0, 0.036), girar(1.538, 0.721, -0.121), 0.051);
    viga(nogal, girar(0.394, 0.254, -0.046), girar(1.538, 0.721, -0.121), 0.051);
  }
  unir(rueda);
  return rueda;
}

function engranaje(o: Salero, mesa: T.Group) {
  const { p, cilindro, canto, unir } = o;
  const rueda = grupo(mesa, eje.x, eje.y, z + 0.151);
  p(marino, 0, 0, 0, 0.794, 0.121, 0.794, cilindro, PI / 2);
  p(coral, 0, 0, -0.071, 0.67, 0.093, 0.67, cilindro, PI / 2);
  p(nogal, 0, 0, -0.138, 0.231, 0.137, 0.231, cilindro, PI / 2);
  p(laton, R, 0, -0.176, 0.181, 0.258, 0.181, cilindro, PI / 2);
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8;
    p(laton, 0.411 * cos(a), 0.411 * sin(a), 0, 0.136, 0.096, 0.141, canto, 0, 0, a);
  }
  unir(rueda);
  const ejeVertical = grupo(mesa, eje.x, 0, z);
  p('#8dacac', 0, -0.41, 0, 0.123, 0.863, 0.123, cilindro);
  p(verde, 0, 0, 0, 0.304, 0.234, 0.304, canto);
  unir(ejeVertical);
  const biela = grupo(mesa, eje.x, 0, z - 0.131);
  p(tea, 0, 0, 0, 0.123, L, 0.116, canto);
  for (const l of [-1, 1]) {
    p('#884322', 0, (l * L) / 2, 0, 0.211, 0.127, 0.211, cilindro, PI / 2);
    p(laton, 0, (l * L) / 2, -0.067, 0.15, 0.059, 0.15, cilindro, PI / 2);
  }
  unir(biela);
  return (a: number) => {
    const q = piston(a);
    rueda.rotation.z = a;
    ejeVertical.position.y = q.y;
    biela.position.set(eje.x + q.x * 0.5, (eje.y + q.h + q.y) * 0.5, z - 0.131);
    biela.rotation.z = q.alfa;
  };
}

/** El mismo mecanismo en el paseo de Las Puntas y en la miniatura de Nora. */
export function fabricarMolino(mesa: T.Group) {
  const o = tallerDeSal();
  peana(o, mesa);
  const aspas = velas(o, mesa),
    levar = engranaje(o, mesa);
  o.cerrar();
  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5),
    new T.MeshStandardMaterial({ color: '#69edff', emissive: '#0785aa' }),
    15,
  );
  gotas.frustumCulled = false;
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesa.add(gotas);
  const cota = new T.Matrix4();
  let angulo = 0.456,
    fuerza = 0,
    muestra = false;
  function soplar(reducido: boolean) {
    muestra = reducido;
    if (reducido) {
      angulo += PI / 4;
      fuerza = 0;
    } else fuerza = min(6.521, fuerza + 4.864);
  }
  function avanzar(dt: number, reducido: boolean, brisa = 0) {
    if (reducido) {
      fuerza = 0;
      return;
    }
    muestra = false;
    const f = fuerza;
    fuerza = max(0, fuerza - dt * (0.337 + 0.29 * fuerza));
    angulo += dt * (brisa + (f + fuerza) / 2);
  }
  function mover() {
    aspas.rotation.z = angulo;
    levar(angulo);
    gotas.count = 0;
    if (fuerza > 0.033 || muestra) {
      for (let i = 0; i < 15; i++) {
        const u = (angulo * 0.772 + i / 15) % 1,
          r = 0.087 - 0.047 * u;
        const flujo = 0.393 + 0.279 * (1 + sin(angulo - 1.026 * u));
        gotas.setMatrixAt(
          gotas.count++,
          cota
            .makeScale(r, r * 1.382, r)
            .setPosition(0.373 + u * flujo, 0.928 - 0.203 * u * u, z + 0.081 * u * sin(i * 7.921)),
        );
      }
      gotas.instanceMatrix.needsUpdate = true;
    }
  }
  mover();
  return { soplar, avanzar, mover, enMarcha: () => fuerza > 0 };
}
export function molinillo() {
  const escena = new T.Scene(),
    mesa = grupo(escena);
  const fondo = document.createElement('canvas');
  fondo.width = 298;
  fondo.height = 237;
  const c = fondo.getContext('2d')!,
    luz = c.createRadialGradient(149, 103, 7, 149, 103, 192);
  luz.addColorStop(0, '#136c89');
  luz.addColorStop(0.68, '#144759');
  luz.addColorStop(1, '#0e2036');
  c.fillStyle = luz;
  c.fillRect(0, 0, fondo.width, fondo.height);
  const telon = new T.CanvasTexture(fondo);
  telon.colorSpace = T.SRGBColorSpace;
  escena.background = telon;
  const motor = fabricarMolino(mesa);
  const sol = new T.DirectionalLight('#fff0d6', 2.486);
  sol.position.set(-5.824, 8.819, 3.717);
  escena.add(sol, new T.HemisphereLight('#fff6de', '#91c8db', 1.731));
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 85);
  let detalle = false,
    giro = -0.383;
  function presentar(w: number, h: number, m: Marco) {
    const y = detalle ? 2.102 : 1.581;
    const escala = max(1, detalle ? min(m.w / 4.16, m.h / 4.333) : min(m.w / 7.367, m.h / 6.859));
    const x = detalle ? eje.x : 0;
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.position.set(x, y + (detalle ? 3.514 : 8.311), 27);
    camara.lookAt(x, y, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    mesa.rotation.y = giro;
    mesa.position.set(x, 0, 0).sub(new T.Vector3(x, 0, 0).applyQuaternion(mesa.quaternion));
    motor.mover();
  }
  return {
    escena,
    camara,
    presentar,
    soplar: motor.soplar,
    avanzar: motor.avanzar,
    girar: (d: number) => {
      giro += d;
    },
    acercar: () => {
      detalle = !detalle;
      giro = detalle ? PI + 0.323 : -0.383;
    },
    cerca: () => detalle,
    enMarcha: motor.enMarcha,
    cerrar: () => {
      telon.dispose();
      desmontarPiezas(escena);
    },
  };
}
