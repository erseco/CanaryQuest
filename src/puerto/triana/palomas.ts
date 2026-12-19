import * as T from 'three';
import { BANCO } from '../sitios/san-telmo-plano';
import { tallerDePiezas } from '../piezas';

const PI = Math.PI,
  m = T.MathUtils;
const pizarra = '#34425e',
  rosa = '#c66554';

function construir(gris: string, cuello: string) {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const g = new T.Group(),
    torax = new T.Group(),
    cabeza = new T.Group();
  g.add(torax);
  torax.add(cabeza);
  pieza(gris, 0, 0, 0, 0.306, 0.262, 0.477, bola, -0.176);
  pieza('#c3c4c6', 0, -0.021, 0.096, 0.266, 0.197, 0.278, bola);
  pieza(cuello, 0, 0.084, 0.137, 0.201, 0.253, 0.207, bola, -0.371);
  pieza('#594879', 0, 0.069, 0.156, 0.208, 0.129, 0.19, bola);
  reunir(torax);
  pieza(pizarra, 0, 0, 0.024, 0.193, 0.181, 0.196, bola);
  pieza('#252132', 0, -0.028, 0.137, 0.059, 0.046, 0.128, bola, 0.164);
  pieza('#f2e3ca', 0, -0.006, 0.113, 0.057, 0.044, 0.058, bola);
  for (const s of [-1, 1]) {
    pieza('#ee9926', s * 0.082, 0.011, 0.051, 0.041, 0.046, 0.046, bola);
    pieza('#171c21', s * 0.094, 0.013, 0.056, 0.025, 0.025, 0.025, bola);
    pieza('#fcf2ce', s * 0.103, 0.021, 0.059, 0.008, 0.009, 0.009, bola);
  }
  reunir(cabeza);
  const alas = [],
    patas = [],
    cola = [];
  for (const s of [-1, 1]) {
    const ala = new T.Group(),
      pata = new T.Group(),
      timon = new T.Group();
    ala.position.set(0.103 * s, 0.053, 0.077);
    timon.position.set(0.044 * s, 0.016, -0.126);
    torax.add(ala, timon);
    g.add(pata);
    pieza(gris, s * 0.132, 0, -0.055, 0.313, 0.104, 0.215, bola);
    for (let i = 0; i < 5; i++) {
      const n = i * 0.037;
      pieza(
        i % 2 ? pizarra : '#4a5570',
        s * (0.325 - n * 0.334),
        -0.006,
        -0.022 - n,
        0.221 - i * 0.019,
        0.035,
        0.057,
        bola,
        0,
        s * (i - 0.75) * 0.108,
      );
    }
    for (const n of [0.149, 0.215]) pieza(pizarra, s * n, 0.028, -0.059, 0.028, 0.034, 0.168, cubo, 0, -s * 0.071);
    reunir(ala);
    for (let j = 0; j < 3; j++) {
      const u = (j - 1) * 0.039;
      pieza(j === 1 ? pizarra : '#4a5065', u, 0, -0.125, 0.059, 0.043, 0.245, bola, 0, -u * 0.87);
      pieza('#b8b7b2', u, 0.005, -0.197, 0.05, 0.024, 0.037);
    }
    reunir(timon);
    pieza(rosa, 0, -0.067, 0, 0.023, 0.131, 0.025);
    for (const u of [-0.016, 0.016]) pieza(rosa, u, -0.126, 0.028, 0.019, 0.018, 0.092, cubo, 0, u * 18);
    reunir(pata);
    alas.push(ala);
    patas.push(pata);
    cola.push(timon);
  }
  return { g, torax, cabeza, alas, patas, cola };
}

// Tres trayectos cortos y separados bajo el banco. Al acercarse el viajero
// el ave elige el otro lado del paseo y allí se queda hasta tener espacio.
export function palomas(escena: T.Group) {
  const aves = [
    ['#8992aa', '#31696e'],
    ['#ccc5b4', '#54697f'],
    ['#748094', '#3c785d'],
  ].map(([color, cuello], i) => {
    const ave = construir(color, cuello);
    escena.add(ave.g);
    const z = BANCO.z + (i - 1) * 1.103;
    const cerca = BANCO.x - [2.18, 3.599, 2.568][i];
    const lejos = cerca - 4.542 - 0.352 * i;
    const origen = new T.Vector3(cerca, 0, z);
    const pos = ave.g.position;
    pos.copy(origen);
    ave.g.scale.setScalar(i === 1 ? 0.971 : 1.027);
    let haciaBanco = true,
      progreso = 1,
      descanso = 0,
      rumbo = -0.431,
      antes = false,
      quietud = false;
    const duracion = 1.521 + 0.078 * i;
    return (dt: number, t: number, jugador: T.Vector3, reducir: boolean, mirar: boolean, mostrarVuelo: boolean) => {
      const { g, torax, cabeza, alas, patas, cola } = ave;
      g.visible = mirar || jugador.z < -17;
      if (!g.visible) return;
      if (mirar !== antes || quietud !== reducir) {
        progreso = 1;
        haciaBanco = true;
        descanso = 0;
        antes = mirar;
        quietud = reducir;
        pos.set(cerca, 0, z);
      }
      if (reducir || mirar) {
        if (mostrarVuelo) {
          if (descanso === 0) {
            origen.copy(pos);
            progreso = reducir ? 0.749 + i * 0.067 : -0.138 - i * 0.077;
          }
          descanso = 1;
        } else {
          progreso = 1;
          descanso = 0;
        }
      } else if (progreso >= 1) {
        const distancia = Math.hypot(jugador.x - pos.x, jugador.z - pos.z);
        descanso += dt;
        if (distancia < 1.473 || (!haciaBanco && descanso > 3.394 && Math.hypot(jugador.x - cerca, jugador.z - z) > 2.879)) {
          origen.copy(pos);
          haciaBanco = !haciaBanco;
          progreso = 0;
          descanso = 0;
        }
      }
      if (!reducir) progreso = Math.min(1, progreso + dt / (mirar ? duracion * 1.694 : duracion));
      const f = m.clamp(progreso, 0, 1);
      const volando = f < 1;
      const subir = m.smoothstep(f, 0, 0.285);
      const posar = m.smoothstep(f, 0.693, 1);
      const abrir = m.smoothstep(f, 0, 0.132) * (1 - m.smoothstep(f, 0.914, 1));
      const reloj = reducir ? i * 1.871 : t + i * 1.871;
      const fase = reloj * 1.191;
      const andar = 0.294 * Math.sin(fase);
      const giro = (i - 1) * 0.52 - 0.332;
      const paso = andar * 29.31;
      const avanzar = Math.cos(fase);
      const picar = m.smoothstep(-Math.sin(fase), 0.768, 0.983) * (1 - abrir);
      const destino = haciaBanco ? cerca : lejos;
      const lado = haciaBanco ? 1 : -1;
      const x = destino + andar * Math.sin(giro);
      const finZ = z + andar * Math.cos(giro);
      const viaje = m.smoothstep(f, 0, 1);
      const arco = volando ? Math.sin(f * PI) : 0;
      pos.set(
        m.lerp(origen.x, x, viaje),
        (1.963 + i * 0.142) * subir * (1 - posar) + 0.333 * arco,
        m.lerp(origen.z, finZ, viaje),
      );
      let orientacion = volando ? m.lerp((lado * PI) / 2, giro, m.smoothstep(f, 0.744, 1)) : giro;
      if (mostrarVuelo) {
        // Una vuelta corta que arranca en el suelo al cambiar de vista.
        // Las tres aves se separan lateralmente al aproximarse al banco.
        pos.x -= (1.174 + i * 0.101) * arco * arco;
        pos.z += 0.572 * Math.sin(2 * PI * f);
        pos.y *= 0.619;
        orientacion =
          m.lerp(-PI / 2, PI / 2, m.smoothstep(f, 0.382, 0.619)) * (1 - m.smoothstep(f, 0.788, 1)) +
          giro * m.smoothstep(f, 0.788, 1);
      }
      rumbo = reducir ? orientacion : m.damp(rumbo, orientacion, volando ? 15 : 6, dt);
      g.rotation.y = rumbo;
      const aleteo = Math.sin(reloj * 26.617);
      torax.position.y = 0.225 + 0.012 * Math.abs(Math.sin(paso)) + 0.014 * aleteo * abrir;
      torax.rotation.x = picar * 0.468 + abrir * (-0.289 + 0.36 * f - 0.488 * m.smoothstep(f, 0.69, 0.938));
      torax.rotation.z = 0.034 * Math.sin(paso) * (1 - abrir) - 0.183 * abrir * Math.sin(2 * PI * f);
      // Mientras el pecho avanza, la cabeza se queda atrás y recupera
      // terreno de un tirón en la siguiente zancada.
      const fijo = paso - 2 * PI * Math.floor(paso / (2 * PI));
      const cuelloZ = (0.064 * (2 * PI * m.smoothstep(fijo, 4.683, 6.282) - fijo)) / PI;
      cabeza.position.set(
        0,
        0.177 - 0.109 * picar,
        0.171 + 0.131 * picar + cuelloZ * (1 - abrir) * Math.abs(avanzar) * 0.577,
      );
      cabeza.rotation.x = 0.426 * picar - torax.rotation.x * 0.308;
      cabeza.rotation.y = (1 - abrir) * (0.364 * Math.cos(1.151 * reloj) + 0.247 * Math.sin(2.07 * reloj));
      for (let k = 0; k < 2; k++) {
        const s = k * 2 - 1;
        const alternar = Math.sin(paso) * s * avanzar;
        const plegar = (1 - m.smoothstep(f, 0.713, 0.909)) * abrir;
        const frenar = m.smoothstep(f, 0.674, 0.841) * abrir;
        patas[k].position.set(
          0.062 * s,
          0.131 + 0.046 * Math.max(0, alternar) + 0.058 * plegar,
          0.036 * s * Math.cos(paso) - 0.067 * plegar + 0.082 * frenar,
        );
        patas[k].rotation.x = plegar * 1.069 - 0.67 * frenar;
        alas[k].rotation.set(
          0.471 * (1 - abrir),
          s * (1.412 - 1.339 * abrir),
          s * m.lerp(-0.253, 0.245 + 0.997 * aleteo, abrir),
          'YXZ',
        );
        cola[k].rotation.y = -s * (0.035 + 0.147 * abrir + 0.264 * frenar);
        cola[k].rotation.x = 0.219 - 0.349 * frenar;
      }
    };
  });
  return (dt: number, t: number, jugador: T.Vector3, reducir: boolean, mirar: boolean, reverso: boolean) => {
    for (const mover of aves) mover(dt, t, jugador, reducir, mirar, mirar && reverso);
  };
}
