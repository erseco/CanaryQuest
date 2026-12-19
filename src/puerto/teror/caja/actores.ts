import * as T from 'three';
import type { Domingo } from '../../../sistemas/Domingo';
import { posicion } from '../../../sistemas/TablasDomingo';
import { persona } from '../../persona';
import { tallerDePiezas } from '../../piezas';
import { cuenta, sombra } from '../../teide/disco/chispas';

const { PI, sin, cos, min, exp, abs } = Math;
const lados = [-1, 1];
function encargo(tipo: number) {
  const g = new T.Group();
  const { bola, cubo, pieza: p, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(PI / 2);
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const lata = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const aro = new T.TorusGeometry(0.435, 0.064, 6, 24);
  p('#8f4a1f', 0, 0, -0.041, 1, 1, 0.091, disco);
  p('#ffdb32', 0, 0, 0.043, 1, 1, 1, aro);
  p('#fff4ab', 0, 0.016, 0.063, 0.952, 0.952, 1, aro);
  p('#522749', 0, 0, 0.028, 0.794, 0.794, 0.046, disco);
  if (tipo === 0) {
    p('#ff8310', 0, -0.041, 0.124, 0.504, 0.477, 0.452, redondo);
    p('#fff976', -0.096, 0.019, 0.312, 0.045, 0.112, 0.058, bola, 0, 0.187, -0.37);
    for (const s of lados)
      p(s === 1 ? '#9aec4a' : '#5cb839', s * 0.088, 0.175, 0.164, 0.247, 0.114, 0.125, bola, 0.37, 0, 0.578 * s);
  } else if (tipo === 1) {
    p('#d27622', 0, 0, 0.114, 0.715, 0.349, 0.303, redondo, 0, 0, 0.391);
    p('#ffc560', 0, 0.03, 0.146, 0.659, 0.32, 0.282, redondo, 0, 0, 0.391);
    for (let i = -1; i <= 1; i++) p('#fff5b4', i * 0.15, 0.051 + i * 0.062, 0.287, 0.058, 0.202, 0.048, bola, 0.165, 0, -0.418);
  } else {
    p('#ff9d16', 0, -0.04, 0.133, 0.389, 0.395, 0.389, lata);
    p('#fff2c7', 0, -0.039, 0.137, 0.397, 0.132, 0.397, lata);
    p('#a93612', 0, -0.035, 0.339, 0.133, 0.112, 0.038, bola);
    p('#ffdf9a', 0, 0.154, 0.133, 0.416, 0.058, 0.419, lata);
    p('#f0b142', 0, 0.218, 0.133, 0.351, 0.078, 0.351, lata);
  }
  for (let i = 0; i < 5; i++) {
    const a = 0.924 + 0.387 * i;
    p('#ffffe8', 0.434 * cos(a), 0.434 * sin(a), 0.11, 0.063, 0.053, 0.045, bola);
  }
  reunir(g, false);
  for (const ge of [disco, redondo, lata, aro, cubo, bola]) ge.dispose();
  return g;
}

/** Dos patas separadas en el vuelo, suelas niveladas al pisar el carro. */
export function actores(escena: T.Scene, j: Domingo) {
  const monigote = persona(0, 0, false);
  const pie = sombra(0.389);
  monigote.name = 'viajero-de-cuerda';
  const escala = 0.756;
  monigote.scale.setScalar(escala);
  let paso = 0,
    giro = j.giro * 1.164,
    peso = 0;
  const brillo = cuenta(164, '#ffec67'),
    destello = cuenta(85, '#fffbdd');
  const guia = new T.Group();
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  for (let i = 0; i < 2; i++)
    for (const a of lados) {
      p('#512d35', a * 0.153, i * 0.226, -0.01, 0.578, 0.156, 0.121, cubo, 0, 0, a * 0.687);
      p('#a6fff2', a * 0.153, i * 0.226, 0.049, 0.519, 0.111, 0.14, cubo, 0, 0, a * 0.687);
    }
  reunir(guia, false);
  cubo.dispose();
  bola.dispose();
  escena.add(monigote, pie, brillo.g, destello.g, guia);
  const piezas = j.datos.piezas.map((_, i) => {
    const m = encargo(j.ronda === 3 ? i : j.ronda);
    m.name = 'encargo-' + i;
    escena.add(m);
    return m;
  });
  function viajero(dt: number, t: number, reducir: boolean) {
    const f = j.apoyo < 0;
    const caminar = abs(j.avance) > 0.0001 && !f;
    const meta = j.salida && !f ? 0 : j.giro * (caminar || f ? 1.413 : 0.953);
    giro += (meta - giro) * (reducir ? 1 : 1 - exp(-dt * 22));
    paso += caminar ? dt * 18.635 : 0;
    peso += ((caminar ? 1 : 0) - peso) * (1 - exp(-dt * 27));
    monigote.rotation.y = giro;
    monigote.caminar(paso, peso * 0.589, 0, t);
    if (f) monigote.saltarConDisco(j.salto);
    if (j.salida && !f) for (const s of lados) monigote.senalar(s, 0.856 + 0.106 * sin(t * 8.116));
    const u = j.t - j.golpe;
    const caer = reducir || f || u > 0.147 ? 0 : 0.119 * sin((u * PI) / 0.147);
    monigote.scale.set(escala * (1 + caer * 0.37), escala * (1 - caer), escala * (1 + caer * 0.37));
    monigote.position.set(j.x, j.y + 0.021, 0.233);
    let altura = 0;
    for (const k of j.datos.tablas) {
      if (k.y <= j.y + 0.001 && k.y > altura && abs(j.x - posicion(k, j.t)) < k.ancho * 0.5) altura = k.y;
    }
    pie.position.set(j.x, altura + 0.014, altura > 0 ? -0.098 : 0.206);
    pie.material.opacity = 0.57 - 0.385 * min(1, (j.y - altura) * 0.663);
    pie.scale.setScalar(1 - 0.321 * min(1, j.y - altura));
    if (j.pista) {
      const v = j.pista;
      const h = j.datos.tablas[v.tabla].y;
      guia.visible = !j.paso || j.esperaCarro;
      guia.position.set(j.aqui(v), h + 1.566 + 0.097 * cos(t * 5), 0.36);
    } else guia.visible = false;
  }

  return (dt: number, reducir: boolean) => {
    const t = reducir ? 0 : j.t;
    viajero(dt, t, reducir);
    piezas.forEach((g, i) => {
      const q = j.datos.piezas[i];
      const x = j.posPieza[i],
        y = j.datos.tablas[q.tabla].y + q.alto;
      const tomado = j.tiene(i);
      const u = j.tiempoPieza / 0.432;
      g.visible = !tomado;
      if (tomado) {
        if (!reducir && j.ultima === i && u < 1)
          for (let k = 0; k < 19; k++) {
            const a = k * 2.39,
              r = u * (0.744 + (0.539 * (k % 3)) / 2);
            (k % 3 ? brillo : destello).poner(
              x + r * cos(a),
              y + r * sin(a) + 1.093 * u - 0.665 * u * u,
              0.362,
              0.096 * (1 - u),
            );
          }
        return;
      }
      const a = 2.44 * t + 2.094 * i;
      const h = y + 0.047 * sin(a);
      g.position.set(x, h, 0.058);
      g.rotation.set(-0.164, 0.432 * sin(a), 0.067 * cos(a));
      for (let k = 0; k < 3; k++) {
        const b = t * 2.347 + k * 2.094 + i;
        const r = 0.598 + 0.051 * cos(b);
        destello.poner(x + r * cos(b), h + r * sin(b), 0.227, 0.023 + 0.035 * Math.max(0, cos(t * 6 + k)));
      }
    });
    if (!reducir && j.salida) {
      for (let k = 0; k < 111; k++) {
        const a = 2.39 * k,
          limite = 0.714 + (0.678 * (k % 11)) / 10;
        const u = (j.celebracion - (k % 3) * 0.361) / limite;
        if (u < 0 || u >= 1) continue;
        const r = (1 - (1 - u) * (1 - u)) * (1.843 + 0.248 * (k % 5));
        const x = 3.729 * ((k % 3) - 1);
        (k % 4 ? brillo : destello).poner(x + r * cos(a), 4.317 + r * sin(a) - u * u * 1.985, 0.456, 0.082 * (1 - u * u));
      }
    }
    brillo.presentar();
    destello.presentar();
  };
}
