import * as T from 'three';
import { grupo, nogal, tea, caoba, junco, cal } from '../../pena/madera';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { BOMBAS, rango, suave } from '../../../sistemas/PasosDeSal';
import { coral, laton, verde, type Salero } from './rocas';
const { sin, cos, PI } = Math;
const eje = 0.851,
  brazo = 1.054,
  retroceso = 1.325;
// La posición de la empuñadura se comparte con la cinemática de los codos.
export function palanca(j: AguaQueSube, k: number) {
  const u = j.cruce === k && j.fase === 'bomba' ? j.u : 0;
  const empuje = suave(u / 0.419) - suave((u - 0.532) / 0.439);
  const angulo = -0.114 + 0.268 * empuje;
  return { angulo, altura: eje - sin(angulo) * brazo, alcance: retroceso - cos(angulo) * brazo };
}
const cobre = '#cd692f',
  bronce = '#84371f';
function aparato(o: Salero, g: T.Group, k: number) {
  const { p, cilindro, canto, aro, bola, taza, viga, unir } = o;
  const { x, y, z } = BOMBAS[k];
  const q = grupo(g, x, y, z - retroceso);
  q.name = 'Bomba de mano ' + (k + 1);
  // Cajón de madera, zapatas y émbolo.
  for (const lado of [-1, 1]) {
    p(caoba, lado * 0.283, 0.082, 0, 0.183, 0.163, 1.161, canto);
    p(tea, lado * 0.223, 0.481, 0, 0.158, 0.967, 0.214, canto);
    viga(nogal, [lado * 0.277, 0.144, 0.49], [lado * 0.227, 0.685, 0.04], 0.121);
    p(laton, lado * 0.314, eje, 0, 0.143, 0.143, 0.143, taza);
  }
  p('#394051', 0, 0.357, -0.35, 0.49, 0.704, 0.49, cilindro);
  for (const y of [0.149, 0.516, 0.718]) p(cobre, 0, y, -0.35, 0.552, 0.083, 0.552, cilindro);
  p('#6d3e2d', 0, 0.385, -0.337, 0.25, 1.337, 0.25, cilindro, 0, 0, PI / 2);
  p(verde, -0.722, -0.237, -0.337, 0.279, 1.518, 0.279, cilindro);
  p(verde, -0.65, 0.383, -0.337, 0.326, 0.313, 0.32, taza);
  p(cobre, -0.568, 0.383, -0.337, 0.332, 0.171, 0.332, cilindro, 0, 0, PI / 2);
  // Caño elevado con un collar al final. El extremo sí vierte dentro del vaso.
  p(cobre, 0.448, 0.816, -0.338, 0.263, 1.115, 0.263, cilindro);
  p(cobre, 0.448, 1.293, -0.338, 0.338, 0.339, 0.338, taza);
  const salida = -0.338 + k * 1.103;
  if (k) {
    p(cobre, 0.448, 1.293, 0.213, 0.248, 1.102, 0.248, cilindro, PI / 2);
    p(cobre, 0.448, 1.293, salida, 0.321, 0.321, 0.321, taza);
  }
  p(cobre, 0.91, 1.293, salida, 0.248, 1.026, 0.248, cilindro, 0, 0, PI / 2);
  p(laton, 1.348, 1.293, salida, 0.337, 0.15, 0.337, cilindro, 0, 0, PI / 2);
  p('#3e2124', 1.426, 1.293, salida, 0.239, 0.01, 0.239, cilindro, 0, 0, PI / 2);
  for (let n = 0; n < k + 1; n++)
    p('#ffdf84', 0.711 + 0.169 * n, 1.295, salida, 0.291, 0.081, 0.291, cilindro, 0, 0, PI / 2);
  unir(q);
  const vara = grupo(q, 0, eje);
  p('#944129', 0, 0, 0.309, 0.169, 0.157, 1.462, canto);
  p(junco, 0, 0.079, 0.547, 0.104, 0.019, 0.942, canto);
  p(cobre, 0, 0, -0.351, 0.301, 0.255, 0.261, taza);
  p(nogal, 0, 0, brazo, 0.134, 0.895, 0.134, cilindro, 0, 0, PI / 2);
  for (const l of [-1, 1]) {
    p(coral, l * 0.298, 0, brazo, 0.166, 0.291, 0.166, cilindro, 0, 0, PI / 2);
    p(laton, l * 0.455, 0, brazo, 0.125, 0.186, 0.186, taza);
  }
  unir(vara);
  const embolo = grupo(q);
  p(laton, 0, -0.126, -0.35, 0.108, 0.334, 0.108, cilindro);
  unir(embolo);
  // La boya es roja a media carrera y solo asoma la corona dorada
  // cuando ya se puede bombear. Las rayas permiten distinguirlo sin color.
  const indicador = grupo(q, -1.378, -0.089, 0.217);
  p(bronce, 0, 0.428, 0, 0.132, 1.743, 0.132, cilindro);
  p('#482730', 0, 0.681, 0, 0.956, 0.956, 1.41, aro, PI / 2);
  p(laton, 0, 0.701, 0, 0.844, 0.844, 0.841, aro, PI / 2);
  unir(indicador);
  const boya = grupo(indicador);
  p(coral, 0, 0, 0, 0.728, 0.615, 0.728, taza);
  p(cal, 0, 0.05, 0, 0.726, 0.122, 0.726, cilindro);
  p(laton, 0, 0.254, 0, 0.619, 0.354, 0.619, taza);
  p(laton, 0, 0.43, 0, 0.157, 0.151, 0.157, taza);
  unir(boya);
  const chispa = grupo(boya);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    p('#ffffa1', 0.544 * cos(a), 0.265, 0.544 * sin(a), 0.293, 0.195, 0.129, bola, 0, -a);
  }
  unir(chispa);
  const cascada = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({ roughness: 0.296, metalness: 0.024 }),
    38,
  );
  cascada.frustumCulled = false;
  cascada.instanceMatrix.setUsage(T.DynamicDrawUsage);
  q.add(cascada);
  const escala = new T.Matrix4(),
    color = new T.Color();
  for (let i = 0; i < cascada.count; i++)
    cascada.setColorAt(i, color.set(i % 4 === 0 ? '#f7ffff' : i % 3 === 0 ? '#68d7ff' : '#16aedd'));
  return (j: AguaQueSube, t: number) => {
    const h = palanca(j, k);
    vara.rotation.x = h.angulo;
    embolo.position.y = eje + sin(h.angulo) * 0.351;
    const activo = k === j.cruce && j.golpes < 2;
    const a = activo ? j.tiento : 0;
    boya.position.y = 0.194 + a * 0.829;
    chispa.visible = activo && j.aTiempo;
    chispa.rotation.y = t * 1.718;
    cascada.count = 0;
    if (j.fase !== 'bomba' || k !== j.cruce || j.reducido) return;
    const u = j.u,
      caida = 1.293 - (j.nivel(k) - y);
    for (let i = 0; i < 38; i++) {
      const s = (u - 0.204 - (i % 28) * 0.0136) / 0.354;
      if (s < 0 || s > 1.349) continue;
      const gota = rango(s),
        salpica = rango(s - 1);
      const r = (0.163 + 0.058 * cos(i * 3.614)) * (1 - salpica * 2.519);
      const dx = 0.813 * gota + salpica * cos(i * 2.793);
      const dy = 1.293 - 0.106 * gota - (caida - 0.106) * gota * gota + 4.839 * salpica * (0.354 - salpica);
      const dz = sin(i * 4.143) * (0.063 * gota + salpica);
      cascada.setMatrixAt(cascada.count++, escala.makeScale(r, 1.46 * r, r).setPosition(1.37 + dx, dy, salida + dz));
    }
    cascada.instanceMatrix.needsUpdate = true;
  };
}
export function bombas(o: Salero, g: T.Group) {
  const a = aparato(o, g, 0),
    b = aparato(o, g, 1);
  return (j: AguaQueSube, t: number) => {
    a(j, t);
    b(j, t);
  };
}
