import * as T from 'three';
import { tallerDePiezas, desmontarPiezas } from '../../piezas';
import { figuraCharran } from '../charran';
import { grupo } from '../../pena/madera';
import type { Marco } from './escena';
import { piedra } from '../roque';
import { suave } from '../../../sistemas/VueloBonanza';

const { min, max, sin, cos, PI } = Math;
const dorado = '#ecb756',
  caoba = '#703838',
  nogal = '#3b2534',
  marfil = '#fff0c8';
function peana(g: T.Group) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 56);
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const joya = new T.IcosahedronGeometry(0.5, 1);
  for (const [color, y, d, h] of [
    [nogal, -0.249, 4.24, 0.266],
    [dorado, -0.091, 4.284, 0.075],
    [caoba, 0.076, 4.145, 0.308],
    ['#953e28', 0.194, 4.148, 0.074],
    [dorado, 0.277, 4.28, 0.093],
    [marfil, 0.351, 4.17, 0.082],
    ['#165575', 0.406, 4.084, 0.089],
    ['#0c94a3', 0.457, 3.874, 0.062],
  ] as const)
    p(color, 0, y, 0, d, h, d, disco);
  for (let i = 0; i < 42; i++) {
    const a = (2 * PI * i) / 42;
    p(i % 3 === 0 ? marfil : dorado, 2.073 * sin(a), 0.089, 2.073 * cos(a), 0.116, 0.116, 0.044, cubo, 0, a, 0.7854);
    p(dorado, 1.98 * sin(a), 0.455, 1.98 * cos(a), 0.066, 0.029, 0.074, bola);
    if (i % 2 === 0) {
      const r = 1.513 + 0.21 * sin(1.71 * i);
      p(i % 4 === 0 ? '#abfff4' : '#3cc8c7', r * sin(a), 0.479, r * cos(a), 0.318, 0.086, 0.146, joya, 0, a, 0.071);
    }
  }
  // Casquillo telescópico y volante de cuerda.
  p(dorado, 0.114, 0.582, 0.623, 0.462, 0.153, 0.462, eje);
  p('#8f562a', 0.114, 1.067, 0.623, 0.141, 1.094, 0.141, eje);
  for (let i = 0; i < 4; i++) p(marfil, 0.114, 0.762 + 0.241 * i, 0.623, 0.159, 0.079, 0.159, eje);
  p(dorado, 2.259, 0.032, 0, 0.177, 0.483, 0.177, eje, 0, 0, -PI * 0.5);
  p(nogal, 2.193, 0.032, 0, 0.45, 0.147, 0.45, eje, 0, 0, -PI * 0.5);
  reunir(g, false);
  const llave = grupo(g, 2.477, 0.032);
  p(dorado, 0, 0.261, 0, 0.112, 0.643, 0.183, cubo);
  p('#c97844', 0.131, 0.568, 0, 0.226, 0.398, 0.226, eje, 0, 0, PI * 0.5);
  p(marfil, 0.373, 0.568, 0, 0.157, 0.157, 0.157, joya);
  p(marfil, 0.071, 0, 0, 0.168, 0.168, 0.168, joya);
  reunir(llave, false);
  const vara = grupo(g, 0.114, 1.6, 0.623);
  p(dorado, 0, -0.816, 0, 0.073, 1.618, 0.073, eje);
  p('#be6733', 0, -0.016, 0, 0.222, 0.222, 0.222, joya);
  reunir(vara, false);
  disco.dispose();
  eje.dispose();
  joya.dispose();
  const relieve = piedra(g);
  relieve.scale.setScalar(0.177);
  relieve.position.set(-0.247, 0.471, -0.876);
  return { llave, vara };
}

export function mecanismo() {
  const escena = new T.Scene(),
    mesa = grupo(escena);
  const fondo = document.createElement('canvas');
  fondo.width = 384;
  fondo.height = 304;
  const ctx = fondo.getContext('2d')!,
    luz = ctx.createRadialGradient(182, 121, 18, 192, 132, 238);
  luz.addColorStop(0, '#427c8b');
  luz.addColorStop(0.51, '#174658');
  luz.addColorStop(1, '#0e192c');
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, 384, 304);
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = i % 3 ? '#aeefe53f' : '#ffe6b768';
    const x = (i * 78.439) % 384,
      y = (i * 51.19) % 304,
      r = 0.94 + sin(i) * 0.461;
    ctx.fillRect(x - r * 1.6, y - 0.29, r * 3.2, 0.58);
    ctx.fillRect(x - 0.28, y - r * 1.6, 0.56, r * 3.2);
  }
  const telon = new T.CanvasTexture(fondo);
  telon.colorSpace = T.SRGBColorSpace;
  escena.background = telon;
  const { vara, llave } = peana(mesa);
  const { cuerpo, volar } = figuraCharran();
  cuerpo.scale.setScalar(1.71);
  mesa.add(cuerpo);
  const sol = new T.DirectionalLight('#fff0d3', 2.628);
  sol.position.set(-5.84, 8.118, 4.236);
  const aro = new T.DirectionalLight('#d1f6ff', 1.208);
  aro.position.set(1.6, 2.973, -6.8);
  escena.add(sol, aro, new T.HemisphereLight('#fff8dd', '#cca69d', 1.772));
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 67);
  let macro = false,
    giro = 0.447,
    indice = 0,
    t = 0,
    transicion = 0;
  const duracion = 0.617;
  const visto = new T.Vector3();
  function actualizar(dt: number, reducido: boolean) {
    t = reducido ? 0 : t + dt;
    transicion = reducido ? duracion : Math.min(duracion, transicion + dt);
    const k = suave(transicion, 0, duracion);
    const v = indice === 0 ? 0 : indice - 1 + k;
    const punto = indice % 4;
    const etapa = (i: number) => (punto === i ? k : indice > 0 && (indice - 1) % 4 === i ? 1 - k : 0);
    const hover = etapa(1),
      entrada = etapa(2),
      alabeo = etapa(3);
    const aleteo = 0.086 + 0.898 * hover;
    const y = 2.816 + 0.168 * hover - 0.375 * entrada + 0.067 * sin(2.567 * t);
    const lateral = -0.973 * alabeo;
    cuerpo.position.set(0.114, y, 0.623);
    volar({
      x: 0,
      y,
      z: 0,
      rumbo: -0.829 + 0.088 * sin(1.61 * t),
      alabeo: lateral,
      picado: 0.118 - 0.938 * entrada,
      pose: punto,
      brazo: 0.194 + 0.151 * hover + aleteo * 0.806 * cos(15.32 * t) - 0.363 * entrada,
      mano: -0.139 + aleteo * 0.388 * sin(15.32 * t) - 0.294 * entrada,
      hover,
      entrada: entrada + alabeo,
      salida: 0,
      aleteo,
    });
    vara.position.y = y - 0.14;
    llave.rotation.x = -v * PI * 1.5;
  }

  function presentar(w: number, h: number, m: Marco) {
    const escala = max(1, macro ? min(m.w / 3.811, m.h / 3.244) : min(m.w / 6.221, m.h / 6.214));
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    mesa.rotation.y = giro;
    if (macro) cuerpo.getWorldPosition(visto);
    else visto.set(0, 1.628, 0);
    camara.position.set(visto.x, visto.y + (macro ? 2.667 : 5.346), visto.z + 18);
    camara.lookAt(visto);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  actualizar(0, false);
  return {
    escena,
    camara,
    presentar,
    avanzar: actualizar,
    cambiar: () => {
      indice++;
      transicion = 0;
    },
    girar: (d: number) => {
      giro += d;
    },
    acercar: () => {
      macro = !macro;
    },
    cerca: () => macro,
    postura: () => indice % 4,
    cerrar: () => {
      telon.dispose();
      desmontarPiezas(escena);
    },
  };
}
