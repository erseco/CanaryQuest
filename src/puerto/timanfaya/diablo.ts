import * as T from 'three';
import { HILARIO } from '../../data/dialogos';
import { COTA as alto, COMEDOR, HORNO, PARADAS } from '../sitios/timanfaya-plano';
import type { Obras } from '../sitios/pinar-taller';

const { sin, cos, PI } = Math;
const piedras = ['#373340', '#484047', '#4c4146', '#4c3839', '#332f37', '#5c4740', '#6a4d48'];
const cobre = '#bc672a',
  hierro = '#2e292c',
  marfil = '#f5cb91';

export function restaurante(o: Obras) {
  const { t, barra, rotulo, bloque, tocar } = o;
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  const { x, z, radio: r } = COMEDOR;
  const nombre = PARADAS[2].nombre;
  const discos = new T.CylinderGeometry(1, 1, 1, 48);
  const canto = (color: string, h: number, radio: number, g: number) => pieza(discos, color, x, alto + h, z, radio, g, radio);
  const xx = (a: number, R: number) => x + R * sin(a),
    zz = (a: number, R: number) => z + R * cos(a);
  canto('#603e2d', 0.079, r + 0.108, 0.213);
  canto('#b37043', 0.181, r - 0.14, 0.052);
  canto(hierro, 0.236, r + 0.13, 0.176);
  canto('#87462a', 3.47, r + 0.441, 0.21);
  canto('#c27743', 3.634, r + 0.449, 0.118);
  tocar(nombre, '#38343c', x, alto + 4.087, z, r + 0.385, 0.878, r + 0.385, discos);
  canto('#78615b', 4.546, r + 0.426, 0.132);
  canto('#544644', 4.622, r + 0.191, 0.081);
  // Faldón de sillares alrededor de la cubierta
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 42; i++) {
      const a = ((i + j * 0.5) * PI) / 21;
      pieza(
        caja,
        piedras[(2 * i + 3 * j) % 7],
        xx(a, r + 0.373),
        alto + 3.839 + j * 0.261,
        zz(a, r + 0.373),
        0.856,
        0.245,
        0.097,
        0,
        a,
      );
    }
  const cristal = new T.MeshStandardMaterial({
    color: '#3b8190',
    transparent: true,
    opacity: 0.256,
    roughness: 0.245,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const vidrio = new T.CylinderGeometry(r, r, 3.129, 48, 1, true, -PI * 0.646, PI * 1.292);
  const ventanal = o.marcar(nombre, new T.Mesh(vidrio, cristal));
  ventanal.position.set(x, alto + 1.844, z);
  t.escena.add(ventanal);
  const fondo = new T.CylinderGeometry(r, r, 3.18, 30, 1, true, PI * 0.638, PI * 0.724);
  const pared = tocar(nombre, '#563731', x, alto + 1.844, z, 1, 1, 1, fondo);
  (pared.material as T.MeshStandardMaterial).side = T.DoubleSide;
  fondo.dispose();
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 16;
    pieza(caja, hierro, xx(a, r), alto + 1.846, zz(a, r), 0.109, 3.11, 0.132, 0, a);
    pieza(caja, '#c07c3c', xx(a, r + 0.076), alto + 1.846, zz(a, r + 0.076), 0.049, 3.12, 0.025, 0, a);
    pieza(caja, cobre, xx(a, r), alto + 3.166, zz(a, r), 1.084, 0.251, 0.084, 0, a);
    pieza(caja, '#60351d', xx(a, 2.95), alto + 3.352, zz(a, 2.95), 0.11, 0.17, 5.636, 0, a);
  }
  // Comedor detrás de la cristalera. Las sartenes cuelgan de los radios.
  const lampara = new T.CylinderGeometry(0.331, 0.245, 0.188, 12);
  const plato = new T.CylinderGeometry(0.164, 0.127, 0.047, 12);
  for (let i = 0; i < 13; i++) {
    const a = (2 * PI * i) / 13,
      u = xx(a, 4.027),
      v = zz(a, 4.027);
    barra(hierro, [u, alto + 0.182, v], [u, alto + 1.038, v], 0.136);
    pieza(discos, marfil, u, alto + 1.02, v, 0.638, 0.123, 0.638);
    for (const lado of [-1, 1]) {
      const px = u + lado * cos(a) * 0.787,
        pz = v - lado * sin(a) * 0.787;
      pieza(caja, '#b34c24', px, alto + 0.619, pz, 0.482, 0.149, 0.487, 0, a);
      pieza(caja, '#903616', px + lado * cos(a) * 0.214, alto + 0.829, pz - lado * sin(a) * 0.214, 0.078, 0.515, 0.513, 0, a);
      pieza(poste, hierro, px, alto + 0.395, pz, 0.121, 0.422, 0.121);
      pieza(plato, '#fff2dc', u + lado * cos(a) * 0.342, alto + 1.097, v - lado * sin(a) * 0.342, 1, 1, 1);
    }
    pieza(poste, '#873727', u, alto + 1.205, v, 0.138, 0.26, 0.138);
    pieza(esfera, '#f4af2a', u, alto + 1.328, v, 0.127, 0.14, 0.123);
    barra(hierro, [u, alto + 2.42, v], [u, alto + 3.43, v], 0.031);
    pieza(lampara, hierro, u, alto + 2.45, v, 1, 1, 1);
    pieza(caja, hierro, u + 0.54 * cos(a), alto + 2.5, v - 0.54 * sin(a), 0.535, 0.068, 0.103, 0, a);
    pieza(esfera, '#ffb333', u, alto + 2.36, v, 0.246, 0.159, 0.246);
    t.ventanas.push([u, alto + 2.317, v, 0.26, 0.124, 0.23]);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7;
    pieza(caja, piedras[i % 7], xx(a, 1.681), alto + 0.608, zz(a, 1.681), 0.75, 0.932, 0.316, 0, a);
  }
  // Árbol seco del jardín central
  barra('#805132', [x - 0.724, alto + 0.919, z], [x + 0.61, alto + 3.62, z + 0.297], 0.332);
  for (let i = 0; i < 6; i++)
    barra(
      '#935b2a',
      [x + 0.082, alto + 2.114, z],
      [x + cos(i * 4.44) * 1.57, alto + 2.757 + 0.631 * sin(i), z + 0.447 * sin(i)],
      0.095,
    );
  bloque('#33232a', x, alto + 4.095, z + r + 0.55, 3.353, 0.785, 0.219);
  rotulo(nombre, HILARIO.diablo, x, alto + 4.098, z + r + 0.672, 3.187, 0.654, '#ffdb81', '#33232a', 0, true);
  discos.dispose();
  lampara.dispose();
  plato.dispose();
}

export function asadero(o: Obras) {
  const { t, tocar, barra } = o;
  const {
    pieza,
    formas: { caja, esfera },
  } = t;
  const { x, z, radio: r } = HORNO,
    nombre = PARADAS[1].nombre;
  const banda = (
    n: number,
    salto: number,
    desde: number,
    hasta: number,
    h: number,
    radio: number,
    g: number,
    color?: string,
  ) => {
    const da = (hasta - desde) / n;
    for (let i = 0; i < n; i++) {
      const a = desde + (i + 0.5) * da;
      pieza(
        caja,
        color ?? piedras[(salto * 3 + i * 5) % piedras.length],
        x + radio * sin(a),
        alto + h,
        z + radio * cos(a),
        2 * radio * Math.tan(da / 2) - 0.009,
        g,
        0.269,
        0,
        a,
      );
    }
  };
  const lateral = new T.CylinderGeometry(r - 0.148, r - 0.148, 2.411, 31, 1, true, 0.831, PI * 2 - 1.662);
  const pared = tocar(nombre, '#281f29', x, alto + 1.184, z, 1, 1, 1, lateral);
  (pared.material as T.MeshStandardMaterial).side = T.DoubleSide;
  lateral.dispose();
  for (let i = 0; i < 7; i++) banda(20 + (i % 2), i, 0.838, PI * 2 - 0.838, 0.174 + i * 0.339, r - 0.122, 0.326);
  const copa = new T.CylinderGeometry(1.303, r, 1.076, 36, 1, true);
  const boca = tocar(nombre, '#433740', x, alto + 2.874, z, 1, 1, 1, copa);
  (boca.material as T.MeshStandardMaterial).side = T.DoubleSide;
  copa.dispose();
  banda(29, 3, 0, PI * 2, 2.407, r - 0.025, 0.242);
  for (let i = 0; i < 4; i++) banda(27 - i * 2, i, 0, PI * 2, 2.594 + 0.216 * i, r - 0.271 - 0.326 * i, 0.227);
  banda(21, 3, 0, PI * 2, 3.376, 1.352, 0.166, '#876a59');
  const pozo = new T.CylinderGeometry(1.163, 1.163, 1.15, 24, 1, true);
  const tubo = tocar(nombre, '#382b2c', x, alto + 0.531, z, 1, 1, 1, pozo);
  (tubo.material as T.MeshStandardMaterial).side = T.DoubleSide;
  pozo.dispose();
  const fondo = new T.CylinderGeometry(1.168, 1.168, .053, 24);
  pieza(fondo, '#1e141a', x, alto + .041, z, 1, 1, 1);
  fondo.dispose();
  for (let i = 0; i < 3; i++) banda(16 + (i % 2), i, 0, PI * 2, 0.183 + i * 0.35, 1.189, 0.343);
  banda(24, 7, 0, PI * 2, 1.105, 1.194, 0.127, hierro);
  for (let i = -9; i <= 9; i++) {
    const u = i * 0.119,
      l = Math.sqrt(1.17 ** 2 - u ** 2);
    barra(hierro, [x - l, alto + 1.133, z + u], [x + l, alto + 1.133, z + u], 0.046);
  }
  // Mazorcas, pimientos y papas.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const a = j * PI * 0.5;
      pieza(
        esfera,
        i % 2 ? '#f59d1e' : '#ffce44',
        x + 0.408 + (i - 2.5) * 0.11,
        alto + 1.327 + 0.085 * cos(a),
        z + 0.235 + 0.085 * sin(a),
        0.101,
        0.106,
        0.106,
      );
    }
  for (let i = 0; i < 4; i++) {
    pieza(
      esfera,
      i % 2 ? '#e3421c' : '#88a039',
      x - 0.638 + 0.217 * i,
      alto + 1.28,
      z + 0.21 - 0.36 * (i % 2),
      0.159,
      0.169,
      0.357,
      0,
      0.341,
    );
    pieza(esfera, '#9b682c', x + 0.223 * i, alto + 1.28, z - 0.511, 0.167, 0.155, 0.187);
  }
  const aire = new T.Group();
  t.escena.add(aire);
  const brisa = new T.MeshBasicMaterial({ transparent: true, opacity: 0.327, depthWrite: false, color: '#ffeaa6' });
  for (let i = 0; i < 3; i++) {
    const points = Array.from(
      { length: 13 },
      (_, j) => new T.Vector3((i - 1) * 0.52 + 0.079 * sin(j * 0.627 + i * 3), j * 0.072, 0.061 * cos(j)),
    );
    const linea = new T.CatmullRomCurve3(points);
    const vaho = new T.Mesh(new T.TubeGeometry(linea, 12, 0.018, 4, false), brisa);
    aire.add(vaho);
  }
  aire.position.set(x, alto + 1.493, z);
  return (s: number) => {
    aire.children.forEach((v, i) => {
      const f = (s * 0.84 + i / 3) % 1;
      v.position.y = f * 0.74;
      v.scale.y = sin(PI * f);
      v.position.x = sin(f * 3.14) * 0.138;
    });
  };
}
