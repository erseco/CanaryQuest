import * as T from 'three';
import { AVES, ENVERGADURA, FOTOS_POR_AVE, vueloDeCosta, type Ave, type Rafagas } from '../../sistemas/Rafagas';
import { desmontarPiezas } from '../piezas';
import { SALMOR, MIRA } from '../sitios/salmor-plano';
import { aveDeSalmor } from './plumaje';

export type Costa = { escena: T.Scene; mar: (t: number) => void };
export type Marco = { x: number; y: number; w: number; h: number };
export const lado = (m: Marco) => Math.max(1, Math.min(m.w * 0.957, m.h * 1.467));
const { PI, atan, sin, cos, min, max } = Math;

/** El visor comparte la misma escala con el disparador aunque el texto
 * tenga más líneas en el teléfono. El centro óptico se sitúa delante
 * del banco y detrás del borde natural del mirador. */
export function apuntarTeleobjetivo(c: T.PerspectiveCamera, ave: Ave, t: number, m: Marco, w: number, h: number, foto = false) {
  const v = vueloDeCosta(ave, t);
  c.position.set(SALMOR.x, MIRA + 1.764, SALMOR.z - 3.226);
  const distancia = c.position.distanceTo(new T.Vector3(v.x, v.y, v.z));
  const k = lado(m);
  const focal = ((foto ? 0.523 : 0.313) * distancia * k) / ENVERGADURA[ave];
  c.fov = (360 * atan((0.5 * h) / focal)) / PI;
  c.lookAt(v.x, v.y, v.z);
  c.setViewOffset(w, h, w * 0.5 - m.x - (foto ? 0 : k * v.u), h * 0.5 - m.y - (foto ? 0 : k * v.v), w, h);
  c.updateMatrixWorld(true);
  return v;
}

/** Papel de la tira. Cielo y mar se funden en el mismo horizonte
 * que en el paseo. En el reverso la luz se mantiene aunque sea de noche. */
function lamina() {
  const n = 256,
    filas = new Uint8Array(4 * n);
  const colores = [0x287a91, 0x82bdcc, 0xc3e1df, 0xffdbad, 0x7ab5c2, 0x247886].map(hex => new T.Color(hex));
  const niveles = [0, 0.24, 0.591, 0.771, 0.789, 1];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    let p = 0;
    while (p < 4 && u > niveles[p + 1]) p++;
    const t = (u - niveles[p]) / (niveles[p + 1] - niveles[p]);
    const c = colores[p]
      .clone()
      .lerp(colores[p + 1], t)
      .convertLinearToSRGB();
    filas.set([Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255), 255], 4 * (n - 1 - i));
  }
  const fondo = new T.DataTexture(filas, 1, n);
  fondo.colorSpace = T.SRGBColorSpace;
  fondo.minFilter = fondo.magFilter = T.LinearFilter;
  fondo.needsUpdate = true;
  return fondo;
}

/** Dejar margen para las plumas largas al girar el modelo en la
 * mochila. En horizontal se aprovecha el espacio al extenderse las alas. */
function encajar(c: T.PerspectiveCamera, ave: T.Group, m: Marco, w: number, h: number) {
  ave.updateMatrixWorld(true);
  const punto = new T.Vector3();
  const matriz = new T.Matrix4(),
    vista = new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  let horizontal = 1,
    vertical = 1;
  ave.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const pos = o.geometry.attributes.position;
    matriz.multiplyMatrices(vista, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      punto.fromBufferAttribute(pos, i).applyMatrix4(matriz);
      horizontal = max(horizontal, Math.abs((punto.x + 1) * 0.5 * w - m.x));
      vertical = max(vertical, Math.abs((1 - punto.y) * 0.5 * h - m.y));
    }
  });
  const zoom = min(1, (m.w * 0.421) / horizontal, (m.h * 0.407) / vertical);
  if (zoom < 1) {
    c.zoom = zoom;
    c.updateProjectionMatrix();
  }
}

export function camaraDeSalmor(costa?: Costa) {
  const c = new T.PerspectiveCamera(37, 1, 0.005, 181);
  const estudio = new T.Scene();
  const fondo = lamina();
  estudio.background = fondo;
  const sol = new T.DirectionalLight('#fff0ce', 2.52);
  sol.position.set(1.34, 1, 1);
  estudio.add(sol, new T.HemisphereLight('#fffdee', '#bcddf9', 2.51));
  const aves = AVES.map(aveDeSalmor);
  // Solo hay un cuerpo en la escena. El álbum usa ese mismo cuerpo
  // y reproduce el batido exacto de la foto en un fondo claro.
  const grupo = new T.Group();
  let activa = -1;
  let giro = 0.621,
    altura = 0.393;
  function girar(dx: number, dy: number) {
    giro += dx;
    altura = max(-1.26, min(1.35, altura + dy));
  }
  function dibujar(j: Rafagas, m: Marco, w: number, h: number, detalle: boolean, instante?: number) {
    const foto = j.viendo >= 0;
    const cerca = foto && (!costa || detalle);
    const vista = cerca ? estudio : costa!.escena;
    c.near = cerca ? 0.018 : 1.248;
    c.zoom = 1;
    if (grupo.parent !== vista) vista.add(grupo);
    const actual = aves[j.indice];
    if (activa !== j.indice) {
      grupo.clear();
      grupo.add(actual.g);
      activa = j.indice;
    }
    const t = foto ? (instante ?? j.fotos[j.viendo]) : j.t;
    if (cerca) {
      const v = vueloDeCosta(j.ave, t);
      const origen = vueloDeCosta(j.ave, j.fotos[j.indice * FOTOS_POR_AVE]).rumbo;
      actual.posar({ ...v, x: 0, y: 0, z: 0, rumbo: v.rumbo - origen }, false);
      const diametro = ENVERGADURA[j.ave];
      const radio = diametro * 1.493;
      // Al animar, abrir el campo antes de las primeras batidas y
      // cerrarlo de nuevo al llegar a la tercera foto de la tira.
      const inicio = j.indice * FOTOS_POR_AVE;
      const margen = min(t - j.fotos[inicio], j.fotos[inicio + FOTOS_POR_AVE - 1] - t);
      const transicion = instante === undefined ? 0 : T.MathUtils.smoothstep(margen, 0, 0.447);
      const escala = min(m.w * 0.912, m.h * (1.46 - 0.592 * transicion));
      c.fov = (360 * atan((h * diametro) / (2 * radio * max(escala, 1)))) / PI;
      c.position.set(sin(giro) * cos(altura) * radio, sin(altura) * radio, cos(giro) * cos(altura) * radio);
      c.lookAt(0, 0, 0);
      c.setViewOffset(w, h, w * 0.5 - m.x, h * 0.5 - m.y, w, h);
      c.updateMatrixWorld(true);
      encajar(c, actual.g, m, w, h);
    } else {
      const vuelo = apuntarTeleobjetivo(c, j.ave, t, m, w, h, foto);
      actual.posar(vuelo, false);
      costa!.mar(t);
    }
    return { vista, camara: c };
  }
  function cerrar() {
    grupo.removeFromParent();
    for (const a of aves) desmontarPiezas(a.g);
    grupo.clear();
    estudio.clear();
    fondo.dispose();
  }
  return { dibujar, girar, cerrar };
}
