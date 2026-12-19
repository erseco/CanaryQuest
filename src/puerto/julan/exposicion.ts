import * as T from 'three';
import { JULAN } from '../../data/dialogos';
import { fichaJulan, TERCIO, type PlantaJulan } from '../../sistemas/Exposicion';
import type { CasaPuerto } from '../../data/pueblos';
import { plantaInterior } from '../paseo';
import { tallerDePiezas } from '../piezas';
import { vitrina } from './vitrinas';

const ocre = '#bb6840',
  laton = '#e0aa53',
  borde = '#542f2a',
  turquesa = '#23635e',
  oscuro = '#333137';
const { cos, sin, PI } = Math;

function rotulo(grupo: T.Group, texto: string, x: number, y: number, z: number, ancho: number, alto: number) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 768;
  lienzo.height = 111;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#ffedb9';
  c.font = 'bold 83px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 384, 57, 750);
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  const cartel = new T.Mesh(
    new T.PlaneGeometry(ancho, alto),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  cartel.position.set(x, y, z);
  grupo.add(cartel);
}

function planta(abajo: boolean) {
  const grupo = new T.Group(),
    escalera = new T.Group();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 25);
  const piedra = abajo ? ['#554644', '#584848', '#514341', '#4e403f'] : ['#bcb09d', '#c8b49f', '#c6b7a5', '#c6ac8b'];
  const pared = abajo ? '#283735' : '#f1cc96';
  const tarima = abajo ? '#453e42' : '#a66c43';
  p(tarima, 0, -0.164, 0.106, 8.48, 0.312, 6.189);
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 8; j++) {
      p(piedra[(i * 27 + j * 19 + i * j) % 4], (i - 5) * 0.732, -0.011, (j - 3.5) * 0.731 + 0.139, 0.721, 0.024, 0.72);
    }
  p(borde, 0, -0.074, 3.126, 8.472, 0.186, 0.166);
  p(pared, 0, 1.701, -2.698, 8.422, 3.401, 0.326);
  p(abajo ? oscuro : '#926145', 0, 3.45, -2.68, 8.606, 0.213, 0.477);
  p(abajo ? '#5c4542' : '#764433', 0, 0.213, -2.477, 8.347, 0.436, 0.136);
  for (const l of [-1, 1]) {
    p(pared, l * 4.143, 0.586, 0.172, 0.266, 1.223, 5.785);
    p(borde, l * 4.143, 1.238, 0.172, 0.33, 0.13, 5.866);
    for (const z of [-2.496, -0.769, 0.997, 2.914]) {
      const h = z < 0 ? 3.37 : 1.393;
      p(borde, l * 4.103, h * 0.5, z, 0.242, h, 0.221);
      p(ocre, l * 4.103, 1.256, z, 0.279, 0.229, 0.264);
    }
    for (let j = 0; j < 7; j++) {
      const x = l * (0.3 + j * 0.492);
      p(abajo ? '#9a7242' : '#c47032', x, 0.01, 2.846, 0.31, 0.015, 0.089);
    }
  }
  // Alfombra de salida y guía de latón hasta el torno.
  p(turquesa, 0, 0.026, 2.496, 1.693, 0.036, 0.868);
  for (const l of [-1, 1]) {
    p(laton, 0.72 * l, 0.051, 2.491, 0.035, 0.015, 0.831);
    p('#ffdda2', l * 0.097, 0.056, 2.622, 0.073, 0.021, 0.312, cubo, 0, l * 0.78);
  }
  p('#ffdda2', 0, 0.056, 2.437, 0.072, 0.022, 0.344);
  p(laton, 0.108, 0.023, 0.936, 0.034, 0.023, 2.287);
  p(laton, 0.46, 0.023, -0.212, 0.747, 0.023, 0.037);
  for (const x of [-3.942, -1.558, 1.02, 3.781]) p(borde, x, 1.648, -2.492, 0.166, 3.412, 0.218);
  for (const y of [0.387, 2.766]) p(abajo ? laton : ocre, 0, y, -2.406, 8.073, 0.092, 0.129);
  const tinta = abajo ? '#653c36' : '#21544e';
  p(tinta, -0.017, 2.149, -2.356, 3.558, 0.728, 0.107);
  p(laton, -0.017, 1.874, -2.269, 3.212, 0.027, 0.057);
  rotulo(grupo, JULAN.salas[abajo ? 1 : 0].titulo, -0.017, 2.192, -2.28, 3.301, 0.461);
  if (!abajo) {
    // Ventanales altos como los de la fachada. Panel del pinar sobre la costa.
    for (let i = 0; i < 9; i++) {
      const x = -3.298 + i * 0.822;
      p('#6c422c', x, 3.083, -2.442, 0.794, 0.467, 0.112);
      p(i % 3 ? '#97c2ba' : '#a1cac4', x, 3.078, -2.377, 0.712, 0.378, 0.037);
      p('#f3d9a1', x, 2.943, -2.346, 0.706, 0.109, 0.032);
    }
    p('#73452d', 2.642, 1.533, -2.449, 2.031, 2.019, 0.138);
    p('#68b3b0', 2.642, 1.518, -2.365, 1.857, 1.873, 0.056);
    p('#255984', 2.642, 0.873, -2.319, 1.841, 0.52, 0.039);
    for (let i = 0; i < 18; i++) {
      const h = 0.448 + 0.46 * sin(i * 0.228) + i * 0.019;
      p(i % 2 ? '#b28242' : '#a1693b', 1.814 + 0.096 * i, 0.627 + h / 2, -2.263, 0.132, h, 0.096);
      if (i % 4 === 0) {
        p('#785034', 1.826 + 0.096 * i, 0.727 + h, -2.206, 0.037, 0.397, 0.034);
        p('#3e6946', 1.814 + 0.096 * i, 0.962 + h, -2.196, 0.248, 0.356, 0.16, bola);
      }
    }
    p('#ffe4a0', 2.021, 2.136, -2.274, 0.367, 0.393, 0.096, bola);
    // Dos recipientes de barro sobre plintos.
    for (const [x, h] of [
      [-0.729, 0.323],
      [0.307, 0.406],
    ]) {
      p('#6b4737', x, 0.477, -2.274, 0.587, 0.968, 0.51);
      p(laton, x, 0.964, -2.229, 0.633, 0.052, 0.542);
      p('#aa532d', x, 1.071, -2.26, 0.471, h, 0.449, bola);
      p('#c67445', x, 1.102 + h * 0.255, -2.25, 0.354, 0.143, 0.345, disco);
      p('#4e2a25', x, 1.179 + h * 0.255, -2.25, 0.283, 0.015, 0.281, disco);
    }
  } else {
    // Lamas en la planta baja. Tres marcos de muestras y un banco de dibujo.
    for (let k = 0; k < 3; k++) {
      const x = 1.952 + k * 0.665;
      p('#2c2327', x, 1.596, -2.424, 0.64, 2.009, 0.143);
      for (let i = 0; i < 12; i++)
        p(i % 3 ? '#925432' : '#aa7132', x, 0.737 + 0.156 * i, -2.318, 0.584, 0.144, 0.082, cubo, 0.433);
    }
    for (let i = 0; i < 3; i++) {
      const x = -0.929 + i * 0.806;
      p(ocre, x, 1.108, -2.391, 0.708, 0.991, 0.141);
      p('#efd0a0', x, 1.094, -2.302, 0.615, 0.902, 0.066);
      for (let j = 0; j < 3; j++) {
        p('#51383a', x + (j - 1) * 0.142, 1.183, -2.246, 0.037, 0.493, 0.045, cubo, 0, 0, 0.71 * sin(i * 3 + j));
        p('#99604d', x, 0.858 - 0.067 * j, -2.242, 0.286 - j * 0.053, 0.032, 0.029);
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = -3.438 + i * 1.711;
      p('#443938', x, 3.129, -2.324, 0.537, 0.231, 0.352);
      p('#f8c46f', x, 3.044, -2.121, 0.427, 0.128, 0.108);
    }
  }
  reunir(grupo);
  // Los primeros escalones y su pasamanos son una única superficie que se toca.
  p(oscuro, -2.858, 0.209, -0.829, 1.866, 0.438, 3.231);
  for (let j = 0; j < 9; j++) {
    const h = abajo ? 0.129 + j * 0.226 : 1.396 - 0.15 * j;
    const z = abajo ? 0.714 - j * 0.342 : -2.038 + j * 0.342;
    p(j % 2 ? '#946040' : '#a7754a', -2.835, h * 0.5, z, 1.776, h, 0.341);
    p(laton, -2.833, h + 0.016, z + 0.131, 1.778, 0.039, 0.065);
    if (j % 2 === 0) p(borde, -1.904, h + 0.401, z, 0.069, 0.839, 0.07);
  }
  p(borde, -1.908, abajo ? 1.833 : 1.62, -0.651, 0.144, 0.122, abajo ? 3.435 : 3.156, cubo, abajo ? 0.584 : 0.408);
  p(turquesa, -2.805, 0.041, 1.064, 1.62, 0.059, 0.391);
  for (const l of [-1, 1])
    p('#ffe3a2', -2.805 + l * 0.131, 0.089, 1.075, 0.071, 0.031, 0.367, cubo, 0, l * (abajo ? -0.93 : 0.93));
  reunir(escalera);
  disco.dispose();
  return { grupo, escalera };
}

/** La sala conserva el ángulo de cada torno al cambiar de planta. En
 * movimiento reducido se actualiza la pose completa en la misma llamada. */
export function montarExposicion(casa: CasaPuerto, sala: T.Group, mesa: T.Group, escaleras: T.Group) {
  const m = plantaInterior(casa);
  const niveles = ([false, true] as const).map(abajo => {
    const nivel = planta(abajo),
      vitrinaSala = vitrina(abajo);
    sala.add(nivel.grupo);
    escaleras.add(nivel.escalera);
    vitrinaSala.raiz.position.set(m.x, 0.917, m.z);
    mesa.add(vitrinaSala.raiz);
    return { ...nivel, ...vitrinaSala, pasos: 0 };
  });
  const { pieza: p, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 36);
  p(borde, m.x, 0.082, m.z, 1.926, 0.164, 1.926, disco);
  p(ocre, m.x, 0.418, m.z, 1.672, 0.62, 1.672, disco);
  p(laton, m.x, 0.694, m.z, 1.881, 0.102, 1.881, disco);
  p(oscuro, m.x, 0.766, m.z, 2.411, 0.075, 2.411, disco);
  for (let i = 0; i < 20; i++) {
    const a = (PI * i) / 10;
    p(i % 2 ? borde : '#8e4f35', m.x + 0.843 * sin(a), 0.419, m.z + 0.843 * cos(a), 0.123, 0.565, 0.062, undefined, 0, a);
  }
  reunir(mesa);
  // Lámpara de brazo sobre el banco inferior y rueda de latón bajo el disco.
  const brazo = new T.Group(),
    eje = new T.Group();
  eje.position.set(1.059, 0, 0.39);
  brazo.position.set(-1.059, 0, -0.39);
  niveles[1].grupo.add(eje);
  eje.add(brazo);
  p(oscuro, 1.059, 0.597, 0.39, 0.066, 1.215, 0.065);
  p(laton, 1.32, 1.316, 0.381, 0.597, 0.054, 0.062, undefined, 0, 0, 0.49);
  p('#db8e35', 1.609, 1.447, 0.391, 0.224, 0.299, 0.267, disco, 0, 0, 1.194);
  p('#fff4ab', 1.72, 1.395, 0.391, 0.177, 0.063, 0.193, disco, 0, 0, 1.194);
  reunir(brazo);
  disco.dispose();
  const lampara = new T.PointLight('#ffce80', 0.639, 2.12);
  lampara.position.set(1.751, 1.396, 0.389);
  brazo.add(lampara);

  const frente = new T.Vector3(m.x, 1.121, m.z + 0.69);
  let piso: PlantaJulan = 0;
  function situar(destino: PlantaJulan) {
    piso = destino;
    for (const [i, n] of niveles.entries()) {
      n.grupo.visible = n.escalera.visible = n.raiz.visible = i === piso;
      n.torno.rotation.y = -n.pasos * TERCIO;
      n.escenas.forEach((g, j) => {
        g.rotation.y = j * TERCIO;
      });
    }
  }
  situar(0);
  function ficha() {
    return JULAN.salas[piso].muestras[fichaJulan(niveles[piso].pasos)];
  }
  return {
    situar,
    ficha,
    piso: () => piso,
    centro: (camara: T.PerspectiveCamera) => (1 + frente.clone().project(camara).x) / 2,
    girar(sentido: number) {
      niveles[piso].pasos += sentido;
      return ficha();
    },
    escalera: (ray: T.Raycaster) => ray.intersectObject(niveles[piso].escalera, true).length > 0,
    actualizar(dt: number, t: number, reducir: boolean, mirando: boolean, giro: number) {
      const nivel = niveles[piso];
      const meta = -nivel.pasos * TERCIO;
      const pendiente = Math.abs(meta - nivel.torno.rotation.y) > 0.002;
      nivel.torno.rotation.y = reducir || !pendiente ? meta : T.MathUtils.damp(nivel.torno.rotation.y, meta, 8.739, dt);
      const i = fichaJulan(nivel.pasos);
      let girando = false;
      for (const [j, g] of nivel.escenas.entries()) {
        const a = j * TERCIO + (mirando && i === j ? giro : 0);
        const diferencia = Math.atan2(sin(a - g.rotation.y), cos(a - g.rotation.y));
        if (Math.abs(diferencia) > 0.003) girando = true;
        g.rotation.y = reducir ? a : T.MathUtils.damp(g.rotation.y, g.rotation.y + diferencia, 9.12, dt);
      }
      eje.rotation.y = !reducir && mirando ? 0.596 * sin(1.472 * t) : 0;
      niveles[0].espuma.position.z = !reducir ? 0.031 * sin(t * 2.8) : 0;
      return pendiente || girando;
    },
    acercar(camara: T.PerspectiveCamera, distancia: number, ancho: number, alto: number) {
      // En apaisado la ficha ocupa la esquina izquierda. Desplazar el
      // ojo en el plano de imagen mantiene el ángulo de luz en la piedra.
      const lado = alto <= 560 && camara.aspect > 1.3;
      const zoom = Math.min(camara.aspect * 0.958, lado ? (piso ? 0.769 : 0.93) : 1.04);
      if (camara.zoom !== zoom) {
        camara.zoom = zoom;
        camara.updateProjectionMatrix();
      }
      const radio = distancia * 0.0629;
      const plano = piso ? 0.646 : 0.779;
      camara.position.set(m.x - 0.08, 1.025 + radio, plano + radio * (piso ? 0.67 : 1.021));
      camara.lookAt(m.x, 1.102, plano - 0.223);
      const centro = Math.hypot(0.08, camara.position.y - 1.102, camara.position.z - plano + 0.223);
      const altoVista = (2 * centro * Math.tan((camara.fov * PI) / 360)) / zoom;
      const dx = lado ? Math.min(0.236, Math.max(0.031, 138 / ancho)) : ancho > 690 && ancho <= 1199 ? 0.093 : 0;
      const dy = lado ? (piso ? 0.081 : 0.039) : camara.aspect < 1 ? 0.102 : 0.079;
      camara.translateX(-dx * altoVista * camara.aspect);
      camara.translateY(-dy * altoVista);
    },
  };
}
