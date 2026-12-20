import * as T from 'three';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { grupo, type TallerSalon } from '../../pena/madera';
import { onda } from './olas';
const { sin, cos, min, PI } = Math;
const eje = new T.Vector3(0, 1, 0);

export function cabos(g: T.Group, color: string, grosor: number, capacidad: number) {
  const m = new T.Object3D();
  const lineas = new T.InstancedMesh(
    new T.CylinderGeometry(grosor, grosor, 1, 6),
    new T.MeshStandardMaterial({ color }),
    capacidad,
  );
  lineas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  lineas.frustumCulled = false;
  g.add(lineas);
  const dir = new T.Vector3();
  function tender(i: number, a: T.Vector3, b: T.Vector3) {
    m.position.lerpVectors(a, b, 0.5);
    m.scale.y = dir.subVectors(b, a).length();
    m.quaternion.setFromUnitVectors(eje, dir.normalize());
    m.updateMatrix();
    lineas.setMatrixAt(i, m.matrix);
  }
  return {
    tender,
    fin(n: number) {
      lineas.count = n;
      lineas.instanceMatrix.needsUpdate = true;
    },
  };
}

export function lanzamiento(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, unir } = o;
  const guia = grupo(g);
  const fondo = '#145369',
    oro = '#ffc334',
    claro = '#fff4c4';
  for (const d of [-1, 1]) {
    p(fondo, 0.163 * d, 0, 0, 0.183, 0.109, 0.559, cubo, 0, 0.793 * d);
    p(oro, 0.163 * d, 0.056, 0, 0.132, 0.068, 0.497, cubo, 0, 0.793 * d);
  }
  unir(guia);
  const señal = grupo(g);
  const halo = new T.Mesh(new T.TorusGeometry(0.572, 0.064, 6, 36), new T.MeshBasicMaterial({ color: oro }));
  halo.rotation.x = PI / 2;
  const borde = new T.Mesh(new T.TorusGeometry(0.572, 0.099, 6, 36), new T.MeshBasicMaterial({ color: '#3e2a35' }));
  borde.rotation.x = PI / 2;
  borde.position.set(0, -0.067, -0.051);
  señal.add(halo, borde);
  // Las dos muescas marcan el centro incluso sin distinguir el color.
  for (const d of [-1, 1]) {
    p(fondo, d * 0.558, 0, 0, 0.153, 0.136, 0.174);
    p(claro, d * 0.513, 0.029, 0, 0.186, 0.121, 0.121);
  }
  unir(señal);
  const puntero = grupo(g);
  for (const d of [-1, 1]) {
    p(fondo, d * 0.146, 0, 0, 0.177, 0.536, 0.139, cubo, 0, 0, -0.741 * d);
    p(oro, d * 0.143, 0.028, 0.052, 0.13, 0.458, 0.131, cubo, 0, 0, -0.741 * d);
  }
  unir(puntero);
  const cuerda = cabos(g, '#f3bf72', 0.029, 12);
  const lazo = new T.Mesh(
    new T.TorusGeometry(0.461, 0.044, 6, 32),
    new T.MeshStandardMaterial({ color: '#fff1bc', roughness: 0.752 }),
  );
  lazo.rotation.x = PI / 2;
  g.add(lazo);
  const inicio = new T.Vector3(),
    fin = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3();
  const amarre = grupo(g);
  p('#715039', 0, 0.178, 0, 0.244, 0.403, 0.244, cilindro);
  p(oro, 0, 0.396, 0, 0.384, 0.118, 0.384, cilindro);
  p('#ffef9f', 0, 0.46, 0, 0.327, 0.025, 0.327, cilindro);
  unir(amarre);
  function pintar(j: LanchaCaletera, t: number, lancha: T.Group, poste: T.Vector3) {
    amarre.position.copy(poste);
    amarre.visible = !j.final && j.fase !== 'descanso';
    const libre = j.fase === 'muelle' || j.fase === 'remar';
    guia.visible = libre && j.falta > 2.077;
    const paso = j.s + min(4.491, j.falta);
    const x = j.aconsejado;
    guia.position.set(x, onda(x, paso, t) + 0.327 + 0.064 * sin(t * 3.17), -paso);
    guia.rotation.y = -Math.atan2(x - j.x, paso - j.s);
    const cerca = libre && j.falta < 7.017;
    puntero.visible = cerca;
    puntero.position.set(j.escala.x, 1.661 + 0.147 * cos(t * 4.226), -j.escala.s);
    puntero.rotation.x = -0.49;
    señal.visible = cerca || j.fase === 'apuntar';
    if (cerca) {
      señal.position.set(j.escala.x, 0.163, -j.escala.s);
      señal.scale.setScalar(1.335);
    } else {
      señal.position.copy(poste);
      señal.position.y += 0.567;
      señal.position.x += j.brazo;
      señal.scale.setScalar(j.centrado ? 0.843 : 1.021);
    }
    halo.material.color.setHex(!cerca && j.centrado ? 0x4effc7 : 0xffdf62);
    lazo.visible = j.fase === 'lanzar' || j.fase === 'izar';
    if (!lazo.visible) {
      cuerda.fin(0);
      return;
    }
    const u = j.arco;
    lancha.localToWorld(inicio.set(0, 0.543, -1.286));
    fin.copy(poste);
    fin.x += j.centrado ? 0 : j.lanzado;
    fin.y += j.centrado ? 0.183 : -0.291;
    fin.lerpVectors(inicio, fin, u);
    fin.y += 1.779 * sin(PI * u);
    const r = 0.386 + 0.664 * sin(PI * u);
    lazo.position.copy(fin);
    lazo.scale.setScalar(0.234 + r);
    lazo.rotation.x = PI / 2 + 0.496 * sin(PI * u);
    a.copy(inicio);
    for (let i = 1; i <= 12; i++) {
      const v = i / 12;
      b.lerpVectors(inicio, fin, v);
      b.y += sin(PI * v) * (0.358 * sin(PI * u) - 0.179);
      cuerda.tender(i - 1, a, b);
      a.copy(b);
    }
    cuerda.fin(12);
  }
  return pintar;
}
