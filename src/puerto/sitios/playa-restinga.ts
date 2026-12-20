import * as T from 'three';
import { RESTINGA } from '../../data/dialogos';
import { NIVEL_MAR } from '../oleaje';
import { efectosDeMaqueta } from '../muestras';
import { nuevaPisada, TOBILLO } from '../marcha';
import type { Sitio, Taller } from '../maqueta';
import { BAJADAS, COTA_ARENA, DESCARGA, INCLINACION, LAVAPIES, MADERA, ORILLA, PIE, cotaArena, sobreRejilla } from './restinga-plano';

const claro = '#e5e1d5', metal = '#bac8c9', piedra = '#504b4f';

/** La línea de agua se repliega entre las coladas. El plano de las pisadas
 * solo se curva a partir de la última franja de arena transitable. */
function arenaNegra(t: Taller) {
  const { azar, pieza, formas: { esfera } } = t;
  const grano = document.createElement('canvas');
  grano.width = grano.height = 256;
  const c = grano.getContext('2d')!;
  c.fillStyle = '#d7d4d1';
  c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 12600; k++) {
    c.fillStyle = ['#786e63', '#b6a9a2', '#fdfbf4', '#494550'][k % 4];
    c.fillRect(256 * azar(), 256 * azar(), 0.7 + azar(), 0.7 + azar());
  }
  const map = new T.CanvasTexture(grano);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const arena = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.76 });
  const vertices: number[] = [], colores: number[] = [];
  function punto(i: number, j: number) {
    const x = 2.67 + 0.35 * i, z = PIE - 0.21 + j * 0.212;
    const h = Math.max(0, z - ORILLA);
    const ola = 0.088 * Math.cos(0.7 * x) + 0.029 * Math.sin(x * 4);
    vertices.push(x, cotaArena(z) - h * (0.091 + ola), z);
    const mojado = T.MathUtils.smoothstep(z + ola * 3, 7.72, 9.41);
    const color = new T.Color('#79696c').lerp(new T.Color('#342f3b'), mojado);
    colores.push(color.r, color.g, color.b);
  }
  for (let j = 0; j < 26; j++) for (let i = 0; i < 30; i++) {
    punto(i, j); punto(i, j + 1); punto(i + 1, j + 1);
    punto(i, j); punto(i + 1, j + 1); punto(i + 1, j);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  t.superficie(geo, arena, 0, 0, 0, 1, 1, 1, 2.8);
  geo.dispose();
  for (let i = 0; i < 105; i++) {
    const x = 2.76 + 10.1 * azar(), z = PIE + 3.17 * azar();
    const r = 0.025 + 0.087 * azar();
    if (Math.abs(x - LAVAPIES.x) < 0.77 && z < LAVAPIES.z + 0.84) continue;
    pieza(esfera, i % 4 ? '#494147' : '#817676', x, cotaArena(z), z, r, r * 0.4, r * 0.71);
  }
  // Dos bordes de lava por debajo del paseo.
  for (const [x0, lado] of [[2.69, -1], [12.94, 1]]) for (let i = 0; i < 40; i++) {
    const z = 5.94 + i * 0.114;
    const r = 0.2 + 0.29 * azar();
    const curva = Math.max(0, z - ORILLA - 0.6) * (lado > 0 ? 1.49 : 0.12);
    const x = x0 + lado * (r + 0.07 * azar() - curva);
    pieza(esfera, i % 3 ? '#493e42' : '#5f5252', x, cotaArena(z) - 0.07, z, r, 1.01 * r, 1.38 * r, 0.17, 0.34);
  }
  return arena;
}

function paseo(t: Taller) {
  const { pieza, superficie, formas: { caja, poste } } = t;
  const muro = t.materiales.basalto.clone();
  pieza(caja, piedra, 2.64, -0.46, 4.77, 0.49, 0.86, 2.18);
  pieza(caja, claro, 2.64, 0.014, 4.73, 0.47, 0.082, 2.08);
  muro.color.set('#737078');
  // El paseo de madera salva la plataforma entre la avenida y las bajadas.
  pieza(caja, piedra, 8, -0.46, 3.77, 10.43, 0.79, 0.53);
  for (let i = 0; i < 49; i++)
    pieza(caja, i % 3 ? '#a97951' : '#b2845c', 2.89 + 0.212 * i, -0.038, 3.89, 0.201, 0.087, 0.99);
  for (const [a, b] of [[2.77, 3.11], [5.13, 6.27], [8.62, 10.61], [12.55, 13]]) {
    const x = (a + b) / 2;
    superficie(caja, muro, x, -0.377, 4.77, b - a, 0.77, 1.76, 2.92);
    pieza(caja, claro, x, 0.02, 4.7, b - a, 0.06, 1.75);
    for (const u of [a + 0.054, b - 0.054]) pieza(poste, '#74523d', u, 0.43, 4.29, 0.086, 0.82, 0.086);
    for (const y of [0.35, 0.8]) pieza(caja, '#b98652', x, y, 4.29, b - a, 0.088, 0.078);
  }
  for (const { x, ancho, escalones } of BAJADAS) {
    const largo = PIE - MADERA;
    const giro = Math.atan2(-COTA_ARENA, largo);
    const centro = (MADERA + PIE) / 2;
    if (escalones) {
      for (let i = 0; i < escalones; i++) {
        const y = COTA_ARENA * (i + 0.5) / escalones;
        const z = MADERA + (i + 0.5) * largo / escalones;
        pieza(caja, '#97908b', x, y - 0.21, z, ancho + 0.41, 0.42, largo / escalones + 0.012);
        pieza(caja, claro, x, y - 0.027, z + 0.5 * largo / escalones - 0.043, ancho + 0.4, 0.059, 0.086);
      }
    } else {
      pieza(caja, '#b1aaa1', x, COTA_ARENA / 2 - 0.079, centro, ancho + 0.4, 0.16, Math.hypot(largo, COTA_ARENA) + 0.06, giro);
    }
    for (const l of [-1, 1]) {
      const px = x + (ancho / 2 + 0.132) * l;
      for (const k of [0.08, 0.5, 0.92])
        pieza(poste, metal, px, 0.402 + k * COTA_ARENA, MADERA + k * largo, 0.054, 0.86, 0.054);
      for (const y of [0.44, 0.801])
        pieza(caja, metal, px, y + COTA_ARENA / 2, centro, 0.057, 0.053, 0.92 * Math.hypot(largo, COTA_ARENA), giro);
    }
  }
  return muro;
}

/** Se imprime la suela a partir de la bota que acaba de apoyarse.
 * El talón y la puntera se encogen antes de desaparecer bajo la arena. */
function huellas(t: Taller) {
  const maximo = 24;
  const marcas = new T.InstancedMesh(new T.CircleGeometry(1, 10),
    new T.MeshStandardMaterial({ color: '#251e2f', roughness: 1 }), maximo * 2);
  marcas.count = 0;
  marcas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  t.escena.add(marcas);
  const pisadas: { x: number; z: number; giro: number; edad: number }[] = [];
  const posicion = new T.Vector3(), matriz = new T.Matrix4(), escala = new T.Vector3();
  const angulos = new T.Euler(-Math.PI / 2 + Math.atan(INCLINACION), 0, 0);
  const giro = new T.Quaternion();
  let anterior = 0;
  return (dt: number, fase: number, viajero: T.Group, reducir: boolean) => {
    const pie = nuevaPisada(anterior, fase);
    anterior = fase;
    if (reducir) pisadas.length = 0;
    if (pie && !reducir && viajero.position.z > PIE - 0.4 && viajero.position.z < ORILLA + 0.4
        && viajero.position.x > 2.4 && viajero.position.x < 13.3) {
      const bota = viajero.getObjectByName(pie);
      if (bota) {
        // La punta sigue la dirección del pie apoyado al frenar o cambiar de rumbo.
        // La primera transformación actualiza también la matriz de toda la pierna.
        bota.localToWorld(posicion.set(0, -TOBILLO, 0));
        const { x, z } = posicion;
        if (z > PIE + 0.09 && z < ORILLA + 0.067 && x > 2.95 && x < 12.62 &&
            (z > LAVAPIES.z + 0.62 || Math.abs(x - LAVAPIES.x) > 0.86)) {
          posicion.set(0, -TOBILLO, 0.194).applyMatrix4(bota.matrixWorld);
          pisadas.push({ x, z, giro: Math.atan2(posicion.x - x, posicion.z - z), edad: 0 });
          if (pisadas.length > maximo) pisadas.shift();
        }
      }
    }
    if (!pisadas.length && !marcas.count) return;
    let k = 0;
    for (let j = pisadas.length - 1; j >= 0; j--) {
      const p = pisadas[j];
      p.edad += dt;
      const duracion = p.z > 8.19 ? 3 : 7;
      const peso = 1 - T.MathUtils.smoothstep(p.edad, duracion * 0.64, duracion);
      if (peso === 0) {
        pisadas.splice(j, 1);
        continue;
      }
      angulos.z = p.giro;
      giro.setFromEuler(angulos);
      for (let i = 0; i < 2; i++) {
        const d = i ? 0.128 : -0.045;
        const z = p.z + d * Math.cos(p.giro);
        posicion.set(p.x + d * Math.sin(p.giro), cotaArena(z) + 0.009, z);
        escala.set(peso * (i ? 0.119 : 0.099), peso * (i ? 0.106 : 0.061), 1);
        marcas.setMatrixAt(k++, matriz.compose(posicion, giro, escala));
      }
    }
    marcas.count = k;
    marcas.instanceMatrix.needsUpdate = true;
    marcas.computeBoundingSphere();
  };
}

/** Golpe de la válvula, agua entre las ranuras y últimas gotas contra el metal. */
function aguaEnLaRejilla(c: AudioContext) {
  const hz = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(hz * DESCARGA), hz);
  const x = b.getChannelData(0);
  const { exp, sin, min, PI } = Math;
  const a = 1 - exp(-16290 / hz), g = 1 - exp(-2840 / hz);
  let alto = 0, bajo = 0, semilla = 1995;
  for (let i = 0; i < x.length; i++) {
    const t = i / hz;
    semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
    const r = semilla / 2147483648;
    alto += (r - alto) * a;
    bajo += (r - bajo) * g;
    const abrir = .12 * exp(-28 * t) * sin(2 * PI * t * 412);
    const caudal = min(1, t * 5, (DESCARGA - t) * 2.42);
    const agua = (alto - bajo) * (.141 + .021 * sin(21 * t) + .018 * sin(131 * t)) + bajo * .11;
    x[i] = (abrir + caudal * agua) * min(1, t * 930, (DESCARGA - t) * 90);
  }
  for (let j = 0; j < 47; j++) {
    const inicio = Math.round((.23 + j * .055 + .013 * sin(17 * j)) * hz);
    const f = 810 + 448 * sin(j * 12.31);
    for (let i = 0; i < hz * .067 && i + inicio < x.length; i++) {
      const t = i / hz;
      x[i + inicio] += .057 * exp(-98 * t) * sin(2 * PI * t * f * (1 + 8.6 * t)) * min(1, t * 572);
    }
  }
  return b;
}

/** El pulsador de la rejilla abre una sola descarga hasta salir y volver
 * a pisar. La luz del pulsador da la misma respuesta sin movimiento. */
function lavapies(t: Taller, muro: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja, poste } } = t;
  const { x, z } = LAVAPIES, y = cotaArena(z);
  const base = superficie(caja, muro, x, -0.109, 5.53, 0.42, 0.86, 0.47, 1.53);
  pieza(poste, metal, x, 0.66, 5.51, 0.092, 2.18, 0.092);
  pieza(caja, metal, x, 1.74, 5.74, 0.092, 0.1, 0.55);
  pieza(poste, '#3f696e', x, 1.665, 5.96, 0.24, 0.089, 0.24);
  pieza(caja, metal, x - 0.29, 0.3, 5.66, 0.66, 0.081, 0.11);
  pieza(caja, '#458a91', x - 0.55, 0.26, 5.69, 0.185, 0.082, 0.116, 0.42);
  const aro = new T.TorusGeometry(0.14, 0.035, 5, 14);
  pieza(aro, claro, x, 1.12, 5.61, 1, 1, 1);
  aro.dispose();
  const boton = new T.MeshStandardMaterial({ color: '#2499bf', emissive: '#318a8d' });
  const pulsador = superficie(poste, boton, x, 1.12, 5.61, 0.214, 0.11, 0.214, 1, Math.PI / 2);
  // El pulsador tiene material propio. Permanece visible aunque se recorte el muro.
  pulsador.userData.sinRecorte = true;
  const giro = Math.atan(INCLINACION);
  pieza(caja, '#414646', x, y - 0.006, z, 1.34, 0.044, 1, giro);
  for (let i = -5; i <= 5; i++)
    pieza(caja, metal, x + 0.116 * i, y + 0.022, z, 0.076, 0.021, 0.97, giro);

  const gotas = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: '#b7ebfc' }), 32);
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  gotas.visible = false;
  t.escena.add(gotas);
  const m = new T.Matrix4(), pos = new T.Vector3(), q = new T.Quaternion(), escala = new T.Vector3();
  const vertical = new T.Vector3(0, 1, 0), tangente = new T.Vector3();
  const sonido = efectosDeMaqueta(aguaEnLaRejilla, t.audio);
  let pulsa = false, reloj = 0;
  function mojar(dt: number, px: number, pz: number, reducir: boolean) {
    const dentro = sobreRejilla(px, pz);
    if (dentro && !pulsa) {
      reloj = DESCARGA;
      sonido.sonar('agua');
    }
    pulsa = dentro;
    reloj = Math.max(0, reloj - dt);
    boton.emissiveIntensity = reloj > 0 ? 2 : 0.16;
    gotas.visible = reloj > 0 && !reducir;
    if (!gotas.visible) return;
    for (let i = 0; i < gotas.count; i++) {
      const u = ((DESCARGA - reloj) * 2.89 + i * .618034) % 1;
      const a = i * 2.4;
      if (i < 25) {
        const vx = .364 + .097 * Math.sin(a), vz = .541 + .097 * Math.cos(a);
        pos.set(x - .55 + vx * u, .226 - .688 * u * u, 5.72 + vz * u);
        q.setFromUnitVectors(vertical, tangente.set(vx, -1.376 * u, vz).normalize());
        escala.set(.019, .042 + .023 * u, .019);
      } else {
        pos.set(x - .18 + .38 * u * Math.cos(a), y + .048 + u * (1 - u) * .553, z + .34 * u * Math.sin(a));
        escala.setScalar(.024 - .009 * u);
      }
      gotas.setMatrixAt(i, m.compose(pos, q, escala));
    }
    gotas.instanceMatrix.needsUpdate = true;
    gotas.computeBoundingSphere();
  }
  return { hito: { nombre: RESTINGA.lavapies.nombre, superficies: [base, pulsador] }, mojar, callar: sonido.callar };
}

/** Hacia levante, un toldo sobre ménsulas deja libre la arena. */
function sombra({ pieza, formas: { caja, poste } }: Taller) {
  for (const z of [5.74, 7.91]) {
    pieza(poste, piedra, 12.96, 0.8, z, 0.105, 2.52, 0.105);
    pieza(caja, piedra, 12.17, 1.91, z, 1.79, 0.1, 0.1, 0, 0, 0.15);
    pieza(caja, piedra, 12.57, 1.44, z, 1.15, 0.071, 0.063, 0, 0, -0.81);
  }
  for (let i = 0; i < 7; i++) {
    const z = 5.78 + 0.35 * i;
    const color = i % 2 ? '#90a28a' : '#f6e5bb';
    pieza(caja, color, 12.11, 1.984, z, 1.98, 0.068, 0.352, 0, 0, 0.15);
    pieza(caja, color, 11.14, 1.75, z, 0.043, 0.19, 0.351, 0, 0, -0.134);
  }
}

/** Las boyas acompañan las dos ondas de la superficie del mar. */
function boyas(t: Taller) {
  const linea = new T.InstancedMesh(new T.SphereGeometry(0.115, 8, 6),
    new T.MeshStandardMaterial({ color: '#ffc735', roughness: 0.48 }), 12);
  linea.instanceMatrix.setUsage(T.DynamicDrawUsage);
  t.escena.add(linea);
  const matriz = new T.Matrix4();
  let ultimo = -1;
  return (tiempo: number) => {
    if (tiempo === ultimo) return;
    ultimo = tiempo;
    for (let i = 0; i < linea.count; i++) {
      const x = 2.74 + i * 0.862, z = 10.1 + i * 0.169 + Math.sin(i * 0.293) * 0.31;
      const ola = 0.028 * Math.sin(0.3 * x + 0.26 * z - tiempo * 1.53) + 0.015 * Math.sin(0.48 * z - tiempo * 0.92);
      linea.setMatrixAt(i, matriz.makeTranslation(x, NIVEL_MAR + 0.019 + ola, z));
    }
    linea.instanceMatrix.needsUpdate = true;
    linea.computeBoundingSphere();
  };
}

export function playaRestinga(t: Taller) {
  const arena = arenaNegra(t);
  const muro = paseo(t);
  const { hito, mojar, callar } = lavapies(t, muro);
  const dejar = huellas(t);
  sombra(t);
  const flotar = boyas(t);
  const actualizar: Sitio['actualizar'] = (dt, tiempo, pos, _texto, _hablar, reducir, fase, viajero) => {
    flotar(reducir ? 0 : tiempo);
    dejar(dt, fase, viajero, reducir);
    mojar(dt, pos.x, pos.z, reducir);
  };
  return { arena, muro, hito, actualizar, callar };
}
