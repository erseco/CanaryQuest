import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { SABINAR } from '../../data/dialogos';
import { ALTO } from '../sitios/sabinar-plano';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI, max, min, hypot } = Math;
const { smoothstep: suave, lerp } = T.MathUtils;
const casa = 12.41,
  margen = 4.785;

/** Entre dos pausas el bisbita da varios pasos seguidos. La visita
 * cercana, si esperamos quietos, termina en un picoteo junto al camino. */
export function pasosBisbita(t: number, alerta: number) {
  const s = t % 10.16;
  const vuelta = suave(s, 3.682, 4.633),
    salida = suave(s, 0.73, 1.58),
    regreso = suave(s, 7.284, 7.914);
  const picar = (q: number) => suave(s, q - 0.27, q) * (1 - suave(s, q + 0.018, q + 0.231));
  const pico = (picar(2.552) + picar(5.83) + picar(6.309) + picar(9.26)) * (1 - alerta);
  const canto = max(0, sin(min(1, max(0, (s - 8.086) / 0.139)) * PI), sin(min(1, max(0, (s - 8.273) / 0.194)) * PI));
  const giro = suave(s, 3.329, 3.678) - suave(s, 6.913, 7.252);
  return {
    x: casa - 0.168 + 1.073 * salida - 1.719 * vuelta + 0.646 * regreso,
    z: margen + 0.147 * salida - 0.109 * vuelta - 0.038 * regreso - 0.296 * alerta,
    rumbo: lerp(-0.228, -PI + 0.224, giro),
    pico,
    canto,
  };
}

/** Eje del cuerpo hacia +X. El talón recoge la pata por debajo
 * del ala y los dedos se quedan apoyados en la fase de carga. */
export function modeloBisbita() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const ave = new T.Group();
  ave.name = SABINAR.ave.nombre;
  function grupo(padre: T.Group, x: number, y: number, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    padre.add(g);
    return g;
  }
  const ovalo = new T.IcosahedronGeometry(0.5, 1);
  const clara = '#ffe9bb',
    trigo = '#dab77e',
    parda = '#945c3c',
    canela = '#b97c4b',
    tinta = '#3b2924',
    negra = '#17151d',
    marfil = '#fff9de',
    naranja = '#d88538';
  const cuerpo = grupo(ave, 0, 0.32);
  p(parda, -0.038, 0.017, 0, 0.593, 0.303, 0.293, ovalo, 0, 0, 0.16);
  p(clara, 0.041, -0.028, 0, 0.461, 0.274, 0.261, ovalo, 0, 0, 0.219);
  p(trigo, 0.123, 0.064, 0, 0.234, 0.294, 0.259, ovalo, 0, 0, -0.374);
  p(marfil, 0.163, 0.052, 0, 0.222, 0.236, 0.214, ovalo);
  for (const l of [-1, 0, 1]) {
    for (let i = 0; i < 3; i++) {
      const j = i % 2 ? 0.009 : 0;
      p(
        '#74412c',
        0.264 - 0.015 * i + j,
        0.048 - 0.042 * i,
        l * (0.056 + 0.014 * i),
        0.029,
        0.041,
        0.018,
        bola,
        0,
        0.206 * l,
        -0.208,
      );
    }
  }
  reunir(cuerpo);
  const cola = grupo(cuerpo, -0.231, 0.043);
  for (const k of [-2, -1, 0, 1, 2]) {
    const borde = Math.abs(k) === 2;
    p(
      borde ? marfil : tinta,
      -0.177,
      -0.007 * Math.abs(k),
      k * 0.031,
      borde ? 0.392 : 0.45,
      0.022,
      0.051,
      cubo,
      0,
      0.018 * k,
    );
    p(borde ? trigo : canela, -0.044, 0.013, k * 0.031, 0.226, 0.059, 0.073, bola);
  }
  reunir(cola);
  const alas = [-1, 1].map(l => {
    const a = grupo(cuerpo, 0.079, 0.049, 0.107 * l);
    p(canela, -0.123, -0.034, 0, 0.438, 0.194, 0.135, ovalo, 0, 0, 0.178);
    for (let i = 0; i < 5; i++) {
      const x = -0.217 + 0.028 * i,
        y = -0.09 + i * 0.021;
      const ang = 0.047 + 0.062 * i;
      p(trigo, x, y, l * 0.038, 0.37 - i * 0.029, 0.048, 0.074, bola, 0, 0, ang);
      p(i % 2 ? tinta : '#724331', x + 0.011, y + 0.002, l * 0.046, 0.317 - i * 0.024, 0.033, 0.071, bola, 0, 0, ang);
    }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++) {
        const x = -0.152 + 0.057 * i + 0.014 * j;
        p('#79482b', x, 0.006 - j * 0.034, l * 0.061, 0.078, 0.038, 0.025, bola, 0, 0, 0.16);
        p(clara, x - 0.031, 0.004 - j * 0.034, l * 0.065, 0.026, 0.032, 0.02, bola);
      }
    reunir(a);
    return a;
  });
  const cabeza = grupo(cuerpo, 0.19, 0.175);
  p(canela, 0, 0.015, 0, 0.289, 0.294, 0.279, ovalo);
  p(clara, 0.032, -0.039, 0, 0.26, 0.195, 0.264, ovalo);
  p(marfil, 0.067, -0.072, 0, 0.192, 0.147, 0.219, ovalo);
  for (const l of [-1, 1]) {
    p(parda, 0.002, -0.018, 0.117 * l, 0.203, 0.079, 0.043, bola, 0, 0, 0.102);
    p(tinta, 0.009, 0.009, 0.129 * l, 0.18, 0.039, 0.037, bola, 0, 0, 0.079);
    p(marfil, 0.024, 0.059, 0.124 * l, 0.191, 0.033, 0.033, ovalo, 0, 0, 0.081);
    p(tinta, 0.052, 0.007, 0.128 * l, 0.084, 0.085, 0.043, ovalo);
    p(negra, 0.052, 0.007, 0.14 * l, 0.065, 0.069, 0.042, ovalo);
    p('#ffffff', 0.066, 0.023, 0.159 * l, 0.019, 0.019, 0.01, bola);
  }
  reunir(cabeza);
  const pico = grupo(cabeza, 0.105, -0.023);
  p('#f3ba4a', 0.074, 0.013, 0, 0.176, 0.045, 0.086, bola, 0, 0, -0.066);
  p(tinta, 0.141, 0.009, 0, 0.083, 0.028, 0.052, bola, 0, 0, -0.15);
  reunir(pico);
  p('#e89e35', 0.173, -0.032, 0, 0.152, 0.025, 0.077, bola);
  p(tinta, 0.248, -0.024, 0, 0.067, 0.021, 0.043, bola, 0, 0, 0.07);
  reunir(cabeza);
  const patas = [-1, 1].map(l => {
    const pie = grupo(ave, 0, 0, 0.056 * l);
    for (const k of [-1, 0, 1])
      p(naranja, 0.037, 0.011, k * 0.018, 0.108 - Math.abs(k) * 0.025, 0.014, 0.013, cubo, 0, -k * 0.391);
    p('#ae5225', -0.029, 0.009, 0, 0.069, 0.014, 0.014, cubo);
    reunir(pie);
    const tramo = (color: string, d: number) => {
      const g = grupo(ave, 0, 0, 0.056 * l);
      p(color, 0.5, 0, 0, 1, d, d, cubo);
      reunir(g);
      return (x: number, y: number, u: number, v: number) => {
        g.position.set(x, y, 0.056 * l);
        g.scale.x = hypot(u - x, v - y);
        g.rotation.z = Math.atan2(v - y, u - x);
      };
    };
    const arriba = tramo('#b5572a', 0.024),
      abajo = tramo(naranja, 0.019);
    return (ritmo: number, vel: number, alto: number, vuelo: number) => {
      const f = (ritmo + (l > 0 ? 0.5 : 0)) % 1;
      const x = lerp(vel * (f < 0.5 ? 0.09 - 0.36 * f : lerp(-0.09, 0.09, suave(f, 0.5, 1))) + l * 0.024, -0.099, vuelo);
      const y = lerp(0.013 + vel * 0.084 * max(0, -sin(f * 2 * PI)), 0.142, vuelo);
      const a = -0.06 + 0.468 * x - 0.126 * y,
        b = alto * 0.396 + 0.483 * y;
      pie.position.set(x, y - 0.013, 0.056 * l);
      arriba(0.006, alto - 0.042, a, b);
      abajo(a, b, x, y);
    };
  });
  ovalo.dispose();
  bola.dispose();
  cubo.dispose();
  // La sombra direccional de la ladera se actualiza al caminar. Para
  // el ave diminuta importa que la sombra de contacto siga cada paso.
  const sombra = new T.CircleGeometry(1, 24);
  const tinte = new Float32Array(sombra.attributes.position.count * 4);
  tinte[3] = 0.333;
  sombra.setAttribute('color', new T.BufferAttribute(tinte, 4));
  const apoyo = new T.Mesh(sombra, new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }));
  apoyo.rotation.x = -PI / 2;
  apoyo.scale.set(0.509, 0.204, 1);
  apoyo.position.set(-0.027, 0.007, 0);
  ave.add(apoyo);

  function posar(
    paso: ReturnType<typeof pasosBisbita>,
    ritmo: number,
    vel: number,
    reloj: number,
    reducir: boolean,
    alerta: number,
    suelo: number,
    altura = 0,
    apertura = 0,
  ) {
    const vuelo = min(1, altura * 5);
    apoyo.position.y = 0.007 - altura;
    apoyo.material.opacity = 1 - 0.638 * vuelo;
    const latido = reducir ? 0 : sin(ritmo * PI * 4) * vel;
    const alto = 0.321 + 0.011 * latido - 0.069 * paso.pico - 0.037 * vel + 0.024 * alerta;
    ave.position.set(paso.x, suelo + altura, paso.z);
    ave.rotation.y = paso.rumbo;
    cuerpo.position.y = alto;
    cuerpo.rotation.z = 0.019 - 0.706 * paso.pico - 0.11 * vel + 0.103 * alerta + 0.041 * paso.canto;
    cola.rotation.z = -0.143 + 0.21 * paso.pico + 0.052 * sin(6.451 * reloj) + 0.067 * latido;
    cabeza.position.y = 0.158 - 0.085 * paso.pico + 0.028 * alerta + 0.007 * sin(4.729 * reloj);
    cabeza.rotation.z = -0.18 * paso.pico + 0.109 * paso.canto - 0.132 * alerta + 0.07 * sin(3.267 * reloj);
    cabeza.rotation.y = (0.314 * sin(2.592 * reloj) - 0.3 * alerta) * (1 - paso.pico);
    // Durante el picoteo el último giro lo fija la distancia del
    // extremo de la mandíbula al suelo, también al mirar de lado.
    if (paso.pico > 0) {
      const a = cabeza.rotation.z;
      const dx = 0.19 + 0.279 * cos(a) * cos(cabeza.rotation.y) + 0.024 * sin(a);
      const dy = cabeza.position.y + 0.279 * sin(a) * cos(cabeza.rotation.y) - 0.024 * cos(a);
      const limite = Math.asin((0.009 - alto) / hypot(dx, dy)) - Math.atan2(dy, dx);
      cuerpo.rotation.z = max(cuerpo.rotation.z, limite);
    }
    pico.rotation.z = 0.307 * paso.canto;
    alas.forEach((g, i) => {
      const lado = i === 0 ? -1 : 1;
      g.rotation.x = -lado * (0.064 + 0.084 * vel + 0.061 * latido + 0.635 * apertura);
      g.rotation.y = lado * apertura * 1.257;
      g.rotation.z = -0.109 * vuelo - 0.287 * apertura;
      g.scale.x = 1 + 0.373 * apertura;
    });
    patas.forEach(mover => mover(ritmo, vel, alto, vuelo));
  }
  return { ave, posar, cuerpo };
}

export function caminero(o: Obras) {
  const { ave, posar } = modeloBisbita();
  o.t.escena.add(ave);
  ave.traverse(n => {
    if (n instanceof T.Mesh) {
      n.castShadow = false;
      o.marcar(ave.name, n);
    }
  });
  let reloj = 0,
    ritmo = 0,
    alerta = 0,
    anteriorX = casa - 0.168,
    anteriorZ = margen;
  let previoX = 0,
    previoZ = 0;
  function mover(dt: number, x: number, z: number, reducir: boolean) {
    const inquieto = hypot(x - casa, z - margen) < 4.275 && hypot(previoX - x, previoZ - z) > 0.014;
    previoX = x;
    previoZ = z;
    alerta = reducir ? 0 : T.MathUtils.damp(alerta, inquieto ? 1 : 0, inquieto ? 8.21 : 1.324, dt);
    reloj = reducir ? 0 : reloj + dt;
    const paso = pasosBisbita(reloj, alerta);
    const avance = reducir ? 0 : hypot(paso.x - anteriorX, paso.z - anteriorZ);
    anteriorX = paso.x;
    anteriorZ = paso.z;
    ritmo += avance / 0.36;
    const vel = min(1, (avance / max(0.0001, dt)) * 1.5);
    posar(paso, ritmo, vel, reloj, reducir, alerta, ALTO);
    return { ...paso, reloj };
  }
  mover(0, 0, 0, false);
  return mover;
}
