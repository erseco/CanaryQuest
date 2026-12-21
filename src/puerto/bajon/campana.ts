import * as T from 'three';
import { grupo, tallerSalon } from '../pena/madera';
import { desmontarPiezas } from '../piezas';
import { mero } from './mero';
import { chopones } from './cardumen';
import { murion } from './murion';
import type { Marco } from './escena';
import { BOCA } from '../../sistemas/Crestas';
const { sin, cos, min, max, PI } = Math;
const azul = '#153857',
  laton = '#e79732',
  vivo = '#ffdf86',
  nogal = '#833533',
  agua = '#0ea5b1';
function urna(mesa: T.Group) {
  const o = tallerSalon(false),
    { p, bola, taza, aro, azar } = o;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 54);
  for (const [color, y, d, alto] of [
    [nogal, 0.131, 5.668, 0.215],
    [laton, 0.253, 5.594, 0.136],
    [azul, 0.451, 5.283, 0.355],
    [vivo, 0.649, 5.436, 0.078],
    [laton, 0.729, 5.499, 0.103],
    [agua, 0.808, 5.48, 0.082],
    [laton, 0.928, 5.359, 0.165],
    ['#064960', 0.966, 5.118, 0.111],
  ] as const)
    p(color, 0, y, 0, d, alto, d, disco);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * 2 * PI;
    p(i % 3 ? vivo : laton, 2.644 * cos(a), 0.451, 2.644 * sin(a), 0.087, i % 3 ? 0.088 : 0.224, 0.076, bola);
  }
  for (let i = 0; i < 108; i++) {
    const a = 2 * PI * azar(),
      r = 2.24 * Math.sqrt(azar()),
      l = 0.236 + 0.467 * azar();
    const x = r * cos(a),
      z = r * sin(a),
      h = 1.046 + max(0, -z) * 0.185;
    p(i % 5 ? '#334864' : '#422a43', x, h, z, l, l * 0.67, l, bola, 0.066, azar(), 0.133);
    if (i % 4 === 0) {
      for (let q = 0; q < 4; q++) {
        const a = (q - 1.6) * 0.391;
        p(
          ['#3eb594', '#eb7562', '#ffbc66'][i % 3],
          x + 0.239 * sin(a),
          h + 0.249,
          z + 0.127 * azar(),
          0.128,
          0.48 * azar() + 0.289,
          0.189,
          bola,
          0,
          0.03,
          -a,
        );
      }
    }
  }
  const vidrio = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 n;
 void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n;
 void main(){
 vec3 a=normalize(n);
 float r=pow(1.-max(0.,a.z),3.);
 float reflejo=1.-smoothstep(.0,.13,length((a.xy+vec2(.594,-.585))*vec2(.75,1.29)));
 float brillo=1.-smoothstep(.0,.072,length((a.xy+vec2(.677,-.369))*vec2(1.386,.76)));
 gl_FragColor=vec4(.47,.98,1.,.049+.847*r+.47*reflejo+.549*brillo);
 #include <colorspace_fragment>
 }`,
  });
  const linea = [new T.Vector2(2.567, 0.916), new T.Vector2(2.566, 2.612)];
  for (let i = 1; i <= 16; i++)
    linea.push(new T.Vector2(cos((i * PI) / 32) * 2.566, 2.612 + 2.18 * sin((i * PI) / 32)));
  const cristal = new T.Mesh(new T.LatheGeometry(linea, 46), vidrio);
  cristal.renderOrder = 2;
  mesa.add(cristal);
  p(laton, 0, 4.812, 0, 0.687, 0.124, 0.687, disco);
  p(azul, 0, 4.896, 0, 0.477, 0.069, 0.477, disco);
  p(vivo, 0, 4.967, 0, 0.311, 0.183, 0.309, taza);
  p(laton, 0, 5.212, 0, 0.562, 0.584, 0.754, aro);
  o.unir(mesa);
  o.cerrar();
  disco.dispose();
  const capa = grupo(mesa, 0, 2.839);
  let indice = -1,
    t = 0;
  let modelo: ReturnType<typeof mero>;
  function elegir(k: number) {
    if (indice === k) return;
    indice = k;
    t = 0;
    desmontarPiezas(capa);
    modelo = [murion, chopones, mero][k](capa);
    modelo.pez.scale.setScalar([1.285, 0.968, 1.101][k]);
    if (k === 0) {
      const o = tallerSalon(false);
      for (let i = 0; i < 9; i++) {
        const phi = (2 * PI * i) / 9;
        o.p(
          i % 2 ? '#524056' : '#384763',
          BOCA.x + 0.294 * cos(phi),
          BOCA.y + 0.388 * sin(phi),
          1.129,
          0.532,
          0.638,
          0.556,
          o.bola,
          0,
          0.1,
          phi,
        );
      }
      o.p('#182545', BOCA.x, BOCA.y, 1.171, 0.74, 0.645, 0.084, o.taza);
      o.unir(modelo.pez);
      o.cerrar();
      modelo.pez.position.set(-1.102, 0.154, -1.709);
    }
  }
  function actualizar(dt: number, reducido: boolean) {
    t = reducido ? 0 : t + dt;
    const x = indice === 0 ? 0.139 + 0.146 * sin(t * 1.23) : 0.146 + 0.114 * sin(t * 0.959);
    modelo.mover(
      { x, y: 0.088 * sin(t * 1.24), giro: PI + 0.173 * sin(t * 1.07), inclina: 0.081 * sin(t * 1.314) },
      t,
    );
    if (indice === 2) modelo.pez.position.z = 0;
  }
  elegir(2);
  return { actualizar, elegir };
}
export function campana() {
  const escena = new T.Scene(),
    mesa = grupo(escena);
  const fondo = document.createElement('canvas');
  fondo.width = 298;
  fondo.height = 237;
  const c = fondo.getContext('2d')!,
    luz = c.createRadialGradient(149, 103, 7, 149, 103, 192);
  luz.addColorStop(0, '#268b99');
  luz.addColorStop(0.68, '#103960');
  luz.addColorStop(1, '#07182f');
  c.fillStyle = luz;
  c.fillRect(0, 0, fondo.width, fondo.height);
  const telon = new T.CanvasTexture(fondo);
  telon.colorSpace = T.SRGBColorSpace;
  escena.background = telon;
  const tanda = urna(mesa);
  const sol = new T.DirectionalLight('#fff0d6', 2.486);
  sol.position.set(-5.824, 8.819, 3.717);
  escena.add(sol, new T.HemisphereLight('#fff6de', '#91c8db', 1.731));
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 85);
  let detalle = false,
    indice = 2,
    giro = -0.29;
  function presentar(w: number, h: number, m: Marco) {
    const y = detalle ? 2.894 : 2.583;
    const escala = max(1, detalle ? min(m.w / 4.788, m.h / 3.063) : min(m.w / 6.688, m.h / 6.52));
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.position.set(0, y + (detalle ? 2.794 : 6.113), 27);
    camara.lookAt(0, y, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    mesa.rotation.y = giro;
  }
  return {
    escena,
    camara,
    presentar,
    avanzar: tanda.actualizar,
    cambiar: () => {
      indice = (indice + 1) % 3;
      tanda.elegir(indice);
    },
    girar: (d: number) => {
      giro += d;
    },
    acercar: () => {
      detalle = !detalle;
    },
    cerca: () => detalle,
    especie: () => indice,
    cerrar: () => {
      telon.dispose();
      desmontarPiezas(escena);
    },
  };
}
