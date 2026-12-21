import * as T from 'three';
import type { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
import { grupo, type TallerSalon } from '../../pena/madera';
const { sin, cos, hypot, min, max, PI, exp } = Math;
const r = T.MathUtils.smoothstep;
export function cuerpo() {
  const forma = new T.SphereGeometry(1, 23, 17);
  const p = forma.attributes.position;
  const c = new T.Color(),
    reflejo = new T.Color('#a9ffff'),
    bajo = new T.Color('#1468c7'),
    lomo = new T.Color('#19c9fb');
  const colores = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const punta = r(y, 0.422, 1);
    const grosor = 1 - 0.134 * y - 0.278 * punta;
    p.setXYZ(i, x * grosor, y + 0.469 * punta, z * grosor);
    const fuerza = 1 - r(z * 0.581 + y * 0.789, 0.137, 0.788);
    c.copy(bajo)
      .lerp(lomo, r(y + 0.359 * z, -0.31, 0.939))
      .lerp(reflejo, 0.924 * fuerza);
    colores.push(c.r, c.g, c.b);
  }
  forma.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  forma.computeVertexNormals();
  forma.computeBoundingSphere();
  const m = new T.Mesh(
    forma,
    new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.057, roughness: 0.27, emissive: '#07244a' }),
  );
  return m;
}
export function gotita(o: TallerSalon, g: T.Group) {
  const { p, bola, taza, cilindro } = o;
  const sombra = grupo(g);
  p('#346251', 0, 0.026, 0, 0.756, 0.029, 0.622, cilindro);
  p('#204556', 0.002, 0.044, 0.014, 0.561, 0.024, 0.459, cilindro);
  const oscuridad = o.unir(sombra);
  oscuridad.material = oscuridad.material.clone();
  oscuridad.material.transparent = true;
  oscuridad.material.depthWrite = false;
  const raiz = grupo(g),
    gota = grupo(raiz);
  const agua = cuerpo();
  gota.add(agua);
  const cara = grupo(gota);
  cara.rotation.x = -0.903;
  for (const s of [-1, 1]) {
    p('#ea799c', s * 0.632, -0.258, 0.773, 0.244, 0.124, 0.088, taza, 0, s * 0.531);
  }
  for (let i = -1; i <= 1; i++) p('#152338', i * 0.107, -0.326 + 0.055 * abs(i), 0.961, 0.129, 0.082, 0.08, taza);
  o.unir(cara);
  const ojos = grupo(cara, 0, 0.061, 0.9);
  for (const s of [-1, 1]) {
    p('#071e34', s * 0.371, 0, 0.032, 0.221, 0.336, 0.163, taza);
    p('#efffff', s * 0.371 - 0.038, 0.085, 0.118, 0.074, 0.084, 0.057, bola);
  }
  o.unir(ojos);
  const brillo = grupo(gota);
  p('#e9ffff', -0.623, 0.506, 0.396, 0.314, 0.161, 0.406, taza, 0.168, 0.378, 0.724);
  p('#d7ffff', -0.779, 0.354, 0.178, 0.124, 0.122, 0.119, taza);
  p('#caffff', 0.781, 0.319, 0.276, 0.071, 0.241, 0.124, taza, 0.136, 0.628, -0.427);
  p('#efffff', -0.058, 1.278, 0.036, 0.129, 0.148, 0.096, taza);
  o.unir(brillo);
  const halo = new T.Mesh(
    new T.RingGeometry(0.332, 0.371, 27),
    new T.MeshBasicMaterial({ color: '#e4ffff', side: T.DoubleSide }),
  );
  halo.rotation.x = -PI / 2;
  raiz.add(halo);
  let angulo = 0,
    anterior = 0;
  function mover(j: GotaDeNiebla, t: number) {
    const { x, z } = j.puntoVisible;
    const b = Math.abs(j.pasoPorRoca - 0.5) * 2;
    const a = j.fase === 'poro' ? 1 - r(1 - b, 0, 0.674) : 1;
    const pulso = j.t - max(...j.brillos);
    const caer = j.t - j.chapoteo;
    const lento = j.reducido || j.guia;
    const peso = lento
      ? 1
      : 1 - 0.159 * exp(-caer * 9) * sin(caer * 34) + (0.134 * j.vy) / 5.05 + 0.042 * sin(t * 3.418);
    const d = (0.349 + 0.018 * j.cantidad) * a * (lento ? 1 : 1 + 0.284 * exp(-pulso * 5.684) * sin(pulso * 16.493));
    const suelo = j.h < 0.249 && j.h > 0 && j.vy === 0 ? j.h : 0;
    const alAgua = j.final ? (lento ? 1 : min(1, (j.t - j.desde) / 0.736)) : 0;
    raiz.position.set(x + alAgua * 1.075, alAgua * 2.35 - 2.775 * alAgua ** 2, z);
    sombra.visible = !j.final;
    sombra.position.set(x + 0.074 + min(0.3, j.h * 0.25), suelo + 0.024, z - 0.037);
    oscuridad.material.opacity = 0.571 - 0.257 * j.h;
    sombra.scale.setScalar((0.974 - 0.164 * j.h) * a);
    gota.scale.set(d / peso, d * peso, d / peso);
    gota.position.set(0, 0.067 + d * peso + j.h, 0);
    gota.rotation.z = lento ? 0 : -0.042 * j.vx;
    gota.rotation.x = lento ? 0 : 0.048 * j.vz;
    const dt = max(0, j.t - anterior);
    anterior = j.t;
    const objetivo = Math.sin(j.mirada) * 0.473;
    angulo = lento ? objetivo : T.MathUtils.lerp(angulo, objetivo, 1 - exp(-dt * 13));
    cara.rotation.set(-0.928 + 0.192 * cos(j.mirada), angulo, 0, 'YXZ');
    ojos.scale.y = lento ? 1 : 1 - 0.929 * r(cos(t * 1.873 + 2.356), 0.956, 0.9998);
    halo.visible = j.h > 0.071 || j.fase === 'poro' || alAgua === 1;
    halo.position.y = 0.089 + suelo;
    halo.scale.setScalar((0.985 + 0.127 * j.h) * a);
  }
  return { raiz, mover, agua };
}
const { abs } = Math;

/** Salpicaduras y estela en una única llamada de dibujo. */
export function estela(g: T.Group) {
  const geo = new T.IcosahedronGeometry(0.5, 0);
  const gotas = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: '#b8ffff', emissive: '#39abce' }), 46);
  gotas.frustumCulled = false;
  g.add(gotas);
  const p = new T.Object3D();
  const ultimas: { x: number; z: number; t: number }[] = [];
  let ultima = -1;
  function poner(x: number, y: number, z: number, r: number) {
    p.position.set(x, y, z);
    p.scale.set(r, r * 0.854, r);
    p.updateMatrix();
    gotas.setMatrixAt(gotas.count++, p.matrix);
  }
  return (j: GotaDeNiebla) => {
    gotas.count = 0;
    if (j.reducido || j.guia || j.fase === 'poro' || j.fase === 'inicio') {
      ultimas.length = 0;
      ultima = -1;
      return;
    }
    if (j.t - ultima > 0.029 && hypot(j.vx, j.vz) > 0.684 && j.h < 0.1) {
      ultimas.push({ x: j.x, z: j.z, t: j.t });
      ultima = j.t;
    }
    while (ultimas.length && (j.t - ultimas[0].t > 0.441 || ultimas.length > 16)) ultimas.shift();
    for (const { x, z, t } of ultimas) {
      const f = (j.t - t) / 0.441;
      poner(x + 0.073 * sin(t * 54.1), 0.072 + 0.073 * sin(f * PI), z, 0.184 * (1 - f));
    }
    const s = j.final ? j.t - j.desde - 0.736 : j.t - max(...j.brillos, j.chapoteo, j.cambio);
    if (s >= 0 && s < 0.479) {
      for (let i = 0; i < 17; i++) {
        const a = i * 2.39,
          d = 0.244 + (0.761 + 0.542 * sin(4.217 * i)) * s;
        const y = 0.178 + s * (3.25 + 1.768 * cos(i * 1.361)) - s * s * 8.789;
        if (y > 0.117)
          poner(
            j.x + d * cos(a) + (j.final ? 1.075 : 0),
            y - (j.final ? 0.439 : 0),
            j.z + d * sin(a),
            0.149 * (1 - s / 0.493),
          );
      }
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
}
