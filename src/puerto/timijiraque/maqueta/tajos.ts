import * as T from 'three';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { PISOS, TAJOS, rango, suave } from '../../../sistemas/PasosDeSal';
import { grupo, caoba, junco, cal } from '../../pena/madera';
import { type Salero, verde } from './rocas';
import { arrastre } from './viajero';
const { sin, cos, PI } = Math;
const y = PISOS[2];
function cesto(o: Salero, padre: T.Group) {
  const { p, maceta, aro, bola, azar, unir } = o;
  p('#b76527', 0, 0.178, 0, 0.794, 0.345, 0.794, maceta);
  for (let i = 0; i < 5; i++) {
    const d = 0.583 + 0.051 * i;
    p(i % 2 ? junco : caoba, 0, 0.063 + 0.073 * i, 0, d, d, d, aro, PI / 2);
  }
  for (let i = 0; i < 22; i++) {
    const a = (PI * i * 2) / 22;
    p('#f3b651', 0.336 * sin(a), 0.184, 0.336 * cos(a), 0.042, 0.361, 0.042, undefined, 0.264, a);
  }
  p(verde, 0, 0.172, 0, 0.716, 0.036, 0.716, maceta);
  p('#e8efff', 0, 0.396, 0, 0.755, 0.351, 0.756, bola, 0, 0.311);
  for (let i = 0; i < 24; i++) {
    const a = 2.396 * i,
      r = azar() * 0.332;
    p(
      i % 2 ? cal : '#fffdf8',
      r * cos(a),
      0.542 - 0.356 * r,
      r * sin(a),
      0.131,
      0.134,
      0.131,
      undefined,
      a,
      1.1 * a,
      0.222 * i,
    );
  }
  unir(padre);
}
export function cristales(o: Salero, g: T.Group) {
  const { azar, p, bola, unir } = o;
  const recintos = TAJOS.map(q => {
    const destello = grupo(g, q.x, y + 0.204, q.z);
    for (let i = 0; i < 5; i++) {
      const a = i * 3.761,
        r = 0.418 + 0.299 * azar(),
        x = r * cos(a),
        z = r * sin(a);
      p('#ffffc5', x, 0, z, 0.388, 0.058, 0.068, bola, 0, 0.132);
      p('#ffffe8', x, 0, z, 0.068, 0.084, 0.368, bola, 0, 0.132);
    }
    unir(destello);
    const seron = grupo(g, q.orilla - 0.046, y + 0.008, q.z + (q.id % 2 ? 1 : -1) * 1.043);
    cesto(o, seron);
    return { destello, seron };
  });
  const semillas = Array.from({ length: 136 }, (_, i) => {
    const a = azar(),
      b = azar();
    return {
      x: ((i % 11) - 5) * 0.181 + (a - 0.5) * 0.084,
      z: (Math.floor(i / 11) - 5.924) * 0.186 + (b - 0.5) * 0.091,
      f: azar(),
      w: 0.181 + 0.121 * a,
      h: 0.19 + 0.107 * b,
      brillo: azar(),
    };
  });
  const sal = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.632 }),
    semillas.length * 4,
  );
  sal.instanceMatrix.setUsage(T.DynamicDrawUsage);
  sal.frustumCulled = false;
  sal.name = 'Cristales de sal';
  g.add(sal);
  const hilos = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshBasicMaterial({ color: '#fffce4' }), 16);
  hilos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  hilos.frustumCulled = false;
  g.add(hilos);
  const u = new T.Object3D(),
    color = new T.Color();
  const salina = new T.Color('#ff9f67'),
    nieve = new T.Color('#fcffff'),
    azul = new T.Color('#bfeafc');
  return (j: AguaQueSube, t: number) => {
    hilos.visible = j.hayBrisa && !j.reducido;
    if (hilos.visible) {
      const destino = TAJOS[j.cuece];
      for (let i = 0; i < hilos.count; i++) {
        const s = (t * 1.181 + i * 0.617) % 1,
          arco = sin(s * PI);
        u.position.set(
          destino.x + 3.141 * (s - 0.5),
          y + 0.233 + 0.159 * sin(2 * PI * s + i * 0.119),
          destino.z + 1.085 * cos(2.39 * i) + 0.286 * arco,
        );
        u.scale.set(0.689 * arco, 0.053 * arco, 0.073 * arco);
        u.rotation.set(0, 0.222 * (s - 0.5), 0.413 * cos(2 * PI * s + i * 0.119));
        u.updateMatrix();
        hilos.setMatrixAt(i, u.matrix);
      }
      hilos.instanceMatrix.needsUpdate = true;
    }
    let n = 0;
    for (const a of TAJOS) {
      const i = a.id,
        { seron, destello } = recintos[i];
      const golpe = j.fase === 'sal' && j.activo === i ? arrastre(j.u) : 0;
      seron.visible = j.retirado(i);
      seron.position.y = y + 0.018 + (j.reducido ? 0 : 0.199 * sin(PI * rango((j.tiempo - j.recogida[i]) / 0.317)));
      destello.visible = !seron.visible && j.listo(i) && !golpe;
      destello.scale.setScalar(0.853 + 0.237 * cos(3.627 * t + i));
      destello.rotation.y = sin(t) * 0.156;
      if (j.cosecha[i] < 0.114 || seron.visible) continue;
      for (const s of semillas) {
        const ver = suave((j.cosecha[i] - 0.114 - s.f * 0.494) / 0.306);
        if (ver < 0.007) continue;
        const barrido = suave((golpe - 0.138 * (1 - s.x)) / 0.729);
        const salto = sin(PI * barrido);
        const x = a.x + s.x + (a.orilla - a.x - s.x + 0.231 * (s.brillo - 0.5)) * barrido;
        const z = a.z + s.z * (1 - 0.82 * barrido) + (i % 2 ? 1 : -1) * 0.988 * barrido;
        const h = y - 0.497 + s.h * 0.563 * ver + 0.824 * barrido + salto * (0.417 + 0.289 * s.f);
        u.position.set(x, h, z);
        u.scale.set(s.w * ver, s.h * ver, s.w * ver);
        u.rotation.set(0.57 * s.f, s.x + s.h + 0.454 * barrido, s.z * 1.737 * s.f + salto);
        u.updateMatrix();
        sal.setMatrixAt(n, u.matrix);
        color.lerpColors(salina, nieve, 0.294 + 0.706 * ver).lerp(azul, 0.386 * s.brillo);
        sal.setColorAt(n++, color);
      }
    }
    sal.count = n;
    if (n) {
      sal.instanceMatrix.needsUpdate = true;
      sal.instanceColor!.needsUpdate = true;
    }
  };
}
