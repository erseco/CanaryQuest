import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Obras } from '../sitios/pinar-taller';
import { JAMEOS } from '../../data/dialogos';

/** Munidopsis polymorpha. Vista ampliada para apreciar el rostro,
 * el abdomen plegado, las dos quelas y las seis patas de marcha. */
export function jameito() {
  const { pieza, reunir, bola } = tallerDePiezas();
  const caparazon = new T.IcosahedronGeometry(0.5, 1);
  const asta = new T.CylinderGeometry(0.404, 0.57, 1, 6);
  const grupo = new T.Group();
  const sal = '#fff6d8',
    nacar = '#fffef4',
    coral = '#f3aa72',
    sombra = '#deb58f';
  function nudo(x: number, y: number, z: number, padre = grupo) {
    const g = new T.Group();
    g.position.set(x, y, z);
    padre.add(g);
    return g;
  }
  function hueso(a: number[], b: number[], d: number, tinte = sal) {
    const [x, y, z] = b.map((v, i) => v - a[i]);
    pieza(
      tinte,
      a[0] + x * 0.5,
      a[1] + y * 0.5,
      a[2] + z * 0.5,
      d,
      Math.hypot(x, y, z),
      d,
      asta,
      Math.atan2(z, Math.hypot(x, y)),
      0,
      -Math.atan2(x, y),
    );
  }
  pieza(nacar, 0, 0.139, 0.014, 0.219, 0.149, 0.346, caparazon);
  pieza(sombra, 0, 0.089, 0.002, 0.212, 0.08, 0.28, caparazon);
  for (let i = 0; i < 5; i++) {
    const a = 0.227 + i * 0.454;
    pieza(
      i % 2 ? sal : '#fce3c6',
      0,
      0.129 + 0.042 * Math.cos(a),
      -0.111 - 0.117 * Math.sin(a),
      0.177 - i * 0.016,
      0.069,
      0.083,
      caparazon,
      a - 0.18,
    );
  }
  pieza(sal, 0, 0.179, 0.172, 0.051, 0.041, 0.148, bola, 0.227);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      pieza(coral, 0.079 * s, 0.169 - j * 0.001, 0.096 - j * 0.051, 0.019, 0.016, 0.017, bola);
    pieza('#eee4cf', s * 0.046, 0.159, 0.178, 0.045, 0.047, 0.049, caparazon);
    hueso([s * 0.102, 0.083, -0.075], [s * 0.14, 0.143, -0.171], 0.016);
    hueso([s * 0.14, 0.143, -0.171], [s * 0.071, 0.155, -0.221], 0.012);
  }
  reunir(grupo, false);
  const patas: { base: T.Group; lado: number; fase: number; pie: T.Group }[] = [];
  const pinzas: { brazo: T.Group; lado: number; dedo: T.Group; tacto: T.Group }[] = [];
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const base = nudo(s * 0.085, 0.126, 0.06 - 0.068 * j),
        dz = 0.119 - 0.124 * j;
      const codo = [s * 0.141, 0.033, dz * 0.59];
      hueso([0, 0, 0], codo, 0.028);
      pieza(coral, ...(codo as [number, number, number]), 0.038, 0.036, 0.034, bola);
      reunir(base, false);
      const pie = nudo(codo[0], codo[1], codo[2], base);
      const rodilla = [s * 0.077, -0.103, dz * 0.323];
      hueso([0, 0, 0], rodilla, 0.022, nacar);
      hueso(rodilla, [s * 0.105, -0.161, dz * 0.59], 0.014);
      reunir(pie, false);
      patas.push({ base, lado: s, fase: (j + (s < 0 ? 1 : 0)) * Math.PI, pie });
    }
    const brazo = nudo(s * 0.072, 0.129, 0.117);
    hueso([0, 0, 0], [s * 0.107, 0.048, 0.118], 0.049);
    hueso([s * 0.107, 0.048, 0.118], [s * 0.084, 0.019, 0.226], 0.036);
    pieza(sal, s * 0.077, 0.026, 0.284, 0.092, 0.041, 0.173, caparazon, 0, -s * 0.144);
    pieza(nacar, s * 0.088, 0.018, 0.382, 0.036, 0.027, 0.136, bola, 0, -s * 0.226);
    reunir(brazo, false);
    const dedo = nudo(s * 0.063, 0.024, 0.313, brazo);
    pieza('#ffdeb6', -s * 0.017, 0, 0.064, 0.03, 0.027, 0.126, bola, 0, -s * 0.107);
    reunir(dedo, false);
    const tacto = nudo(s * 0.07, 0.171, 0.149);
    hueso([0, 0, 0], [s * 0.164, 0.057, 0.237], 0.009, nacar);
    hueso([s * 0.164, 0.057, 0.237], [s * 0.308, 0.017, 0.441], 0.0058, sal);
    reunir(tacto, false);
    pinzas.push({ brazo, lado: s, dedo, tacto });
  }
  asta.dispose();
  caparazon.dispose();
  return {
    grupo,
    animar(t: number, andando: number) {
      const ritmo = t * 10.56;
      for (const { base, lado, fase, pie } of patas) {
        const paso = ritmo + fase,
          apoyo = Math.max(0, Math.sin(paso));
        base.rotation.y = lado * (0.135 * andando + 0.032) * Math.cos(paso);
        base.rotation.z = lado * 0.277 * apoyo * andando;
        pie.rotation.z = -lado * 0.265 * apoyo * andando;
      }
      for (const { brazo, lado, dedo, tacto } of pinzas) {
        const a = Math.sin(t * 2.824 + lado * 1.67);
        brazo.rotation.y = lado * (0.162 * a - 0.014);
        brazo.rotation.x = 0.066 + 0.076 * Math.cos(t * 2.23 + lado * 2);
        dedo.rotation.y = -lado * (0.081 + 0.63 * Math.pow(Math.max(0, a), 3));
        tacto.rotation.y = lado * (0.111 + 0.264 * Math.sin(3.21 * t + lado));
        tacto.rotation.x = 0.033 + 0.061 * Math.cos(t + lado);
      }
    },
  };
}

export function comunidad(o: Obras) {
  const { t } = o,
    { esfera } = t.formas;
  for (let i = 0; i < 91; i++) {
    const x = t.azar() * 25.72 - 12.31,
      z = -6.688 + t.azar() * 8.61;
    if (Math.hypot(x + 4.413, z - 1.026) < 1.449) continue;
    const r = 0.077 + t.azar() * 0.486;
    t.pieza(esfera, i % 3 ? '#154052' : '#276668', x, -0.741, z, r * 1.43, r * 0.734, r, 0, i, 0.13);
    if (i % 5) continue;
    const y = -0.738 + r * 0.71;
    t.pieza(esfera, '#fffada', x, y, z, 0.082, 0.041, 0.116, 0, 0.1, 0.041);
    for (const s of [-1, 1]) {
      t.pieza(esfera, '#fff9ec', x + s * 0.05, y, z + 0.089, 0.027, 0.024, 0.065);
      for (let j = 0; j < 3; j++)
        t.pieza(
          esfera,
          '#f1e4ba',
          x + s * 0.064,
          y - 0.011,
          z + j * 0.033 - 0.043,
          0.06,
          0.008,
          0.01,
          0,
          s * (1 - j) * 0.46,
          0.06,
        );
    }
  }
  const x = -4.407,
    z = 1.022;
  const canto = new T.CylinderGeometry(0.871, 1.076, 0.371, 11);
  o.tocar(JAMEOS.paradas[2].nombre, '#103d45', x, -0.766, z, 1.284, 1, 0.924, canto);
  canto.dispose();
  for (let i = 0; i < 43; i++) {
    const a = i * 2.4,
      r = 0.615 + t.azar() * 0.489;
    t.pieza(
      esfera,
      i % 3 ? '#255b62' : '#426563',
      x + r * Math.cos(a) * 1.22,
      -0.626,
      z + r * Math.sin(a) * 0.981,
      0.08 + t.azar() * 0.116,
      t.azar() * 0.18,
      0.123,
      0,
      a,
      0.451,
    );
  }
  // En el paseo el lago también recibe toques. Reservar la zona del
  // animal justo sobre la superficie para que el agua no intercepte el dedo.
  const zona = new T.Mesh(new T.CircleGeometry(1.134, 16), new T.MeshBasicMaterial({ visible: false }));
  zona.rotation.x = -Math.PI / 2;
  zona.position.set(x, -0.197, z);
  t.escena.add(zona);
  o.marcar(JAMEOS.paradas[2].nombre, zona);
  const animal = jameito();
  t.escena.add(animal.grupo);
  return (segundos: number) => {
    const a = segundos * 0.778,
      paso = Math.sin(a);
    animal.grupo.position.set(x + 0.164 * paso, -0.576, z - 0.046 * paso);
    animal.grupo.rotation.y = 0.281 + 0.194 * Math.cos(a);
    animal.animar(segundos, Math.abs(Math.cos(a)));
  };
}
