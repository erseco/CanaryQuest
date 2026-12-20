import * as T from 'three';
import { ESCALAS } from '../../../sistemas/Flete';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { grupo, type TallerSalon } from '../../pena/madera';
import { barquilla, mercancia } from './bote';
import { aFlote } from './olas';
import { cargador } from './tripulacion';
import { correillo } from '../correillo';
import { cabos } from './cabo';

const { PI, sin, min } = Math;
const { smoothstep: suave } = T.MathUtils;
const pino = '#da9a54',
  tea = '#914723',
  hierro = '#453239';
function embarcacion(o: TallerSalon, g: T.Group, i: number) {
  const { p, cilindro, viga, unir } = o;
  const meta = ESCALAS[i],
    d = i ? -1 : 1;
  const x = d * 5.963,
    s = meta.s + 1.482;
  const raiz = grupo(g);
  const bote = barquilla(o, raiz, i ? '#c73d2b' : '#245291');
  bote.scale.setScalar(1.364);
  // Pértiga para pasar la caja sin juntar los cascos.
  p(pino, -d * 0.734, 0.581, -0.464, 1.966, 0.091, 0.437);
  p(tea, -d * 0.918, 0.532, -0.464, 1.731, 0.097, 0.171);
  p(tea, -d * 0.521, 1.643, -0.884, 0.139, 2.273, 0.143, cilindro);
  viga(pino, [-d * 0.521, 0.774, -0.884], [d * 0.476, 0.548, -1.277], 0.086);
  p(hierro, -d * 0.523, 2.714, -0.889, 0.313, 0.141, 0.309, cilindro);
  p('#e6ab41', -d * 0.518, 2.898, -0.88, 0.113, 0.335, 0.111, cilindro);
  p(i ? '#6191bb' : '#ef512a', -d * 0.285, 2.956, -0.883, 0.457, 0.252, 0.047);
  for (let k = 0; k < 4; k++) p(k % 2 ? pino : tea, 0, 0.574 + 0.121 * k, 1.584, 0.854, 0.123, 0.57);
  unir(raiz);
  const hombre = cargador(o, grupo(raiz, 0, 0.488, 0.826), 0, 0, -1.041 * d, i ? '#58a1a1' : '#edb243');
  return { raiz, x, s, hombre };
}
export function transbordo(o: TallerSalon, padre: T.Group) {
  const g = grupo(padre);
  const lanchas = [embarcacion(o, g, 0), embarcacion(o, g, 1)];
  const cajas = [mercancia(o, g, 0), mercancia(o, g, 1)];
  const vapor = correillo(o, g);
  const escala = 1.195;
  vapor.casco.scale.setScalar(escala);
  const cubierta = grupo(vapor.casco, 4.027, 0.864, 0.283);
  const marinero = cargador(o, cubierta, 0.593, -0.521, 0.234, '#ffecbf');
  const { p, cilindro, unir } = o;
  p(pino, 3.813, 0.709, 1.189, 0.932, 0.143, 0.581);
  p(tea, 3.815, 0.629, 1.066, 0.95, 0.17, 0.484);
  // Listones e imbornales a la altura de la carga.
  for (let k = 0; k < 7; k++) p(tea, 4.784 + 0.134 * k, 0.63, 0.159, 0.124, 0.119, 0.846);
  p(hierro, 3.837, 3.623, 0.138, 0.19, 0.246, 0.243, cilindro);
  unir(vapor.casco);
  const guindaleza = cabos(g, '#674127', 0.023, 8),
    puntal = cabos(g, tea, 0.054, 1);
  const poste = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    d = new T.Vector3();
  const polea = new T.Vector3(),
    pie = new T.Vector3(),
    punta = new T.Vector3(),
    anclaje = new T.Vector3();
  const roldana = new T.Mesh(
    new T.CylinderGeometry(0.118, 0.118, 0.089, 12),
    new T.MeshStandardMaterial({ color: '#d89635' }),
  );
  roldana.rotation.x = PI / 2;
  g.add(roldana);
  function izar(caja: T.Group, origen: T.Vector3, destino: T.Vector3, u: number, final: boolean, indice: number) {
    const y = final ? 2.36 : 1.689;
    const arco = suave(u, 0.238, 0.76);
    caja.position.lerpVectors(origen, destino, arco);
    const volando = min(suave(u, 0, 0.299), 1 - suave(u, 0.698, 1));
    caja.position.y += (y - caja.position.y) * volando;
    caja.rotation.set(
      0.122 * volando * sin(u * PI * 3),
      0.14 * volando * sin(PI * u * 2),
      -0.074 * volando * sin(PI * u * 4),
    );
    if (final) {
      vapor.casco.localToWorld(pie.set(4.041, 1.686, 0.08));
      vapor.casco.localToWorld(anclaje.set(3.84, 3.628, 0.138));
    } else {
      const bote = lanchas[indice].raiz;
      bote.localToWorld(pie.set(indice ? 0.521 : -0.521, 1.628, -0.884));
      bote.localToWorld(anclaje.set(indice ? 0.521 : -0.521, 2.737, -0.884));
    }
    punta.set(caja.position.x, final ? 3.73 : 2.689, caja.position.z);
    roldana.position.copy(punta);
    roldana.visible = true;
    puntal.tender(0, pie, punta);
    puntal.fin(1);
    polea.copy(caja.position);
    polea.y += 0.846;
    guindaleza.tender(0, polea, punta);
    guindaleza.tender(1, anclaje, punta);
    for (let k = 0; k < 4; k++) {
      c.set(k % 2 ? 0.319 : -0.319, 0.093, k < 2 ? 0.233 : -0.233);
      caja.localToWorld(c);
      guindaleza.tender(k + 2, c, polea);
    }
    guindaleza.fin(6);
  }
  function mover(j: LanchaCaletera, t: number, lancha: T.Group) {
    for (const [i, l] of lanchas.entries()) {
      aFlote(l.raiz, l.x, l.s, t, 0.578);
      const llamar = j.tramo === i && j.falta < 8.347 && j.fase !== 'izar';
      l.hombre(t, llamar ? 0.697 + 0.253 * sin(t * 3.114) : 0.037);
    }
    aFlote(vapor.casco, -4.113, 55.638, t, 0.119);
    vapor.avanzar(t);
    marinero(t, j.final ? 0.91 : 0.02);
    if (j.tramo < 2) {
      const l = lanchas[j.tramo];
      l.raiz.localToWorld(poste.set(j.escala.cabo - l.x, 0.627, -0.464));
    } else vapor.casco.localToWorld(poste.set(3.809, 0.782, 1.182));
    roldana.visible = false;
    puntal.fin(0);
    guindaleza.fin(0);
    for (let i = 0; i < 2; i++) {
      const caja = cajas[i];
      caja.rotation.set(0, 0, 0);
      lanchas[i].raiz.localToWorld(a.set(0, 0.633, -0.464));
      lancha.localToWorld(b.set(0, 0.369, i ? 0.811 : -1.026));
      vapor.casco.localToWorld(d.set(i ? 5.164 : 3.794, i ? 0.696 : 0.902, i ? 0.149 : 0.538));
      if (j.fase === 'izar' && j.tramo === i) izar(caja, a, b, j.carga, false, i);
      else if (j.final) caja.position.copy(d);
      else if (j.fase === 'izar' && j.tramo === 2) {
        const u = j.carga * 2 - i;
        if (u >= 0 && u < 1) izar(caja, b, d, u, true, i);
        else caja.position.copy(u < 0 ? b : d);
      } else if (j.entregas <= i) caja.position.copy(a);
      else {
        caja.position.copy(b);
        caja.quaternion.copy(lancha.quaternion);
      }
    }
    return poste;
  }
  return { mover, cajas, vapor };
}
