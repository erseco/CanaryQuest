import * as T from 'three';
import { type Agua, distancia, freno } from '../../sistemas/Barquilla';
import { surcar, type Palada } from '../../sistemas/Palada';
import { NIVEL_MAR } from '../oleaje';

const { sin, PI, cos } = Math;

/** El mismo oleaje que desplaza los vértices del mar. */
export function altura(x: number, z: number, t: number) {
  return NIVEL_MAR + 0.028 * sin(0.3 * x + 0.26 * z - t * 1.53) + 0.015 * sin(0.48 * z - t * 0.92);
}

export function estelas(grupo: T.Group) {
  const color = new T.Color();
  const espuma = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshBasicMaterial(), 104);
  espuma.frustumCulled = false;
  const nudo = new T.Object3D();
  const oro = 0xffcb38,
    lapiz = 0x143744,
    luz = 0xfffcdb,
    agua = 0xa7f9ee;
  let i = 0;
  grupo.add(espuma);
  function punto(x: number, y: number, z: number, a: number, b: number, h: number, giro: number, tono: number) {
    nudo.position.set(x, y, z);
    nudo.rotation.y = giro;
    nudo.scale.set(a, h, b);
    nudo.updateMatrix();
    espuma.setColorAt(i, color.setHex(tono));
    espuma.setMatrixAt(i++, nudo.matrix);
  }
  function aro(p: Agua, t: number, r: number, n: number, tono: number, grueso: number, fase: number) {
    for (let k = 0; k < n; k++) {
      const a = (2 * PI * k) / n + fase,
        x = p.x + r * cos(a),
        z = p.z + r * sin(a);
      punto(x, altura(x, z, t) + 0.052, z, (4.963 * r) / n, grueso, 0.057, PI / 2 - a, tono);
    }
  }
  function guia(p: Palada, t: number) {
    const l = distancia(p.puntos[0], p.fin);
    const n = Math.floor(l / 0.289);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const { x, z } = surcar(p, u);
      const r = 0.124 + 0.047 * sin(12 * u - 6 * t);
      punto(x, altura(x, z, t) + 0.068, z, r, r, 0.093, 0, luz);
    }
    const { x, z } = p.fin,
      y = altura(x, z, t) + 0.111;
    if (p.freno) {
      // La cruz queda fuera del casco al intentar salir de la dársena.
      const borde = Math.max(0, 1.479 - l);
      const dx = x + cos(p.giro) * borde,
        dz = z - sin(p.giro) * borde;
      for (const giro of [-0.791, 0.791]) {
        punto(dx, y, dz, 0.923, 0.257, 0.16, giro, lapiz);
        punto(dx, y + 0.061, dz, 0.874, 0.167, 0.112, giro, 0xff7840);
      }
    } else if (l > 0.3) {
      const a = surcar(p, 0.771);
      const rumbo = -Math.atan2(z - a.z, x - a.x);
      for (const lado of [-1, 1]) {
        const giro = rumbo + lado * 0.712;
        const xx = x - 0.223 * cos(giro),
          zz = z + 0.223 * sin(giro);
        punto(xx, y, zz, 0.791, 0.263, 0.166, giro, lapiz);
        punto(xx, y + 0.071, zz, 0.73, 0.182, 0.128, giro, oro);
      }
    }
  }
  // Las hebras de espuma enseñan la dirección de la corriente incluso
  // mientras se elige el rumbo. Se disipan antes de cada amarre.
  const pasos = [
    [-1.6, 10.81],
    [-0.387, 14.61],
    [3.768, 13.765],
    [7.425, 16.914],
    [10.78, 19.41],
    [2.148, 19.412],
    [0.258, 22.304],
    [4.245, 23.193],
    [6.951, 24.426],
  ];
  function deriva(t: number, corriente: Agua, c: Agua) {
    const giro = -Math.atan2(corriente.z, corriente.x);
    for (let k = 0; k < pasos.length; k++) {
      const u = (t * 0.342 + 0.781 * k) % 1;
      const x = pasos[k][0] + corriente.x * 44 * (u - 0.5);
      const z = pasos[k][1] + corriente.z * 44 * (u - 0.5);
      if (freno({ x, z }, 0.698) || distancia({ x, z }, c) < 1.041) continue;
      const s = sin(PI * u);
      const y = altura(x, z, t) + 0.044;
      punto(x, y, z, 0.639 * s, 0.079 * s, 0.043, giro, 0x93d9ce);
      for (const lado of [-1, 1]) {
        const a = giro + lado * 0.568;
        punto(
          x + 0.254 * s * cos(giro) - 0.114 * s * cos(a),
          y + 0.008,
          z - 0.254 * s * sin(giro) + 0.114 * s * sin(a),
          0.335 * s,
          0.091 * s,
          0.04,
          a,
          0xb7e6d9,
        );
      }
    }
  }
  const pala = new T.Vector3();
  function marcar(
    t: number,
    c: Agua | undefined,
    ruta: Palada,
    cerca: boolean,
    remos: T.Group[],
    avance: number,
    recogiendo: boolean,
    corriente: Agua,
  ) {
    i = 0;
    if (c && !recogiendo) {
      if (!cerca) deriva(t, corriente, c);
      aro(c, t, 0.712 + 0.075 * sin(t * 3), 17, oro, 0.129, 0.428 * t);
      if (cerca) aro(c, t, 0.939 + 0.072 * sin(t * 3), 21, luz, 0.113, -0.269 * t);
      else if (avance === 0) guia(ruta, t);
    }
    if (avance > 0) {
      const lugar = surcar(ruta, avance),
        sentido = ruta.giro;
      const dx = cos(sentido),
        dz = -sin(sentido);
      const impulso = sin(PI * avance);
      for (const signo of [-1, 1]) {
        for (let k = 0; k < 12; k++) {
          const r = 0.64 + k * 0.151,
            l = signo * (0.394 + r * 0.275);
          const x = lugar.x - dx * r - dz * l,
            z = lugar.z - dz * r + dx * l;
          const q = impulso * (1 - k / 14);
          punto(
            x,
            altura(x, z, t) + 0.048,
            z,
            q * 0.436,
            q * 0.188,
            0.086,
            sentido + 0.341 * signo,
            k % 2 ? luz : agua,
          );
        }
        const remo = remos[signo === 1 ? 1 : 0];
        remo.localToWorld(pala.set(0, 0, 1.982));
        aro(pala, t, 0.279 * impulso, 9, luz, 0.101 * impulso, t);
        for (let k = 0; k < 7; k++) {
          const b = k * 0.287 + 0.19,
            x = pala.x - b * dx * 0.331,
            z = pala.z - b * dz * 0.331;
          const r = 0.105 * impulso;
          punto(x, altura(x, z, t) + sin(b * PI * 0.467) * impulso * 0.228, z, r, r, r * 1.37, 0, luz);
        }
      }
    }
    espuma.count = i;
    espuma.instanceMatrix.needsUpdate = true;
    if (espuma.instanceColor) espuma.instanceColor.needsUpdate = true;
  }
  return marcar;
}
