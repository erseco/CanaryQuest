import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { PIE } from '../sitios/jameos-plano';
import { JAMEOS } from '../../data/dialogos';
import { jardin } from './jardin';

const { sin, cos } = Math;

/** El Jameo Chico se ve desde abajo. La barandilla se enrosca alrededor
 * del pilar y los peldaños bajos dan paso a la visita de píxeles. */
export function chico(o: Obras) {
  const { t, barra, bloque } = o,
    { poste, esfera, caja } = t.formas;
  const nombre = JAMEOS.paradas[0].nombre;
  const { palma, huerto } = jardin(o);
  const x = 26.184,
    z = -2.759;
  const centro = new T.CylinderGeometry(1.347, 1.732, 8.29, 12, 4);
  const p = centro.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getZ(i),
      h = p.getY(i);
    const r = 1 + 0.082 * cos(a * b + h) + 0.112 * sin(h * 1.41 + a * 3.47);
    p.setXYZ(i, a * r, h, b * r);
  }
  centro.computeVertexNormals();
  const material = t.materiales.basalto.clone();
  material.color.set('#73616a');
  o.marcar(nombre, t.superficie(centro, material, x, PIE + 3.717, z, 1, 1, 1, 2.96));
  centro.dispose();
  for (let i = 0; i < 75; i++) {
    const a = i * 2.39,
      y = PIE + t.azar() * 7.754;
    t.pieza(
      esfera,
      ['#684846', '#563949', '#935c43', '#483742'][i % 4],
      x + sin(a) * 1.388,
      y,
      z + cos(a) * 1.388,
      0.342,
      0.308,
      0.389,
      0,
      a,
      0.286,
    );
  }
  const n = 39;
  const paso = (i: number, r: number, h = 0) => {
    const a = 0.218 - i * 0.1683;
    return [x + r * sin(a), PIE + 0.193 * i + h, z + r * cos(a)];
  };
  const paños: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = 0.218 - i * 0.1683;
    const f = paso(i, 2.179);
    t.pieza(caja, '#7c5343', f[0], f[1] - 0.105, f[2], 0.548, 0.221, 1.442, 0, a);
    const p = paso(i, 2.865, 0.736),
      q = paso(i + 1, 2.865, 0.736);
    const r = paso(i, 2.865, -0.493),
      s = paso(i + 1, 2.865, -0.493);
    const u = paso(i, 2.673, 0.741),
      v = paso(i + 1, 2.673, 0.741);
    paños.push(
      ...p,
      ...q,
      ...r,
      ...q,
      ...s,
      ...r,
      ...p,
      ...u,
      ...q,
      ...u,
      ...v,
      ...q,
      ...r,
      ...s,
      ...u,
      ...u,
      ...s,
      ...v,
    );
    barra('#7a4028', paso(i, 2.756, 0.817), paso(i + 1, 2.756, 0.817), 0.131);
    if (i % 3 === 0) barra('#5d3828', paso(i, 1.596), paso(i, 1.596, 0.863), 0.065);
    barra('#95572e', paso(i, 1.596, 0.81), paso(i + 1, 1.596, 0.81), 0.074);
  }
  const pared = new T.BufferGeometry();
  pared.setAttribute('position', new T.Float32BufferAttribute(paños, 3));
  pared.computeVertexNormals();
  const cal = t.materiales.cal.clone();
  cal.color.setRGB(1.514, 1.541, 1.54);
  o.marcar(nombre, t.superficie(pared, cal, 0, 0, 0, 1, 1, 1, 1.654));
  pared.dispose();
  o.cal(28.311, PIE + 7.328, 1.175, 5.291, 0.459, 2.166);
  for (let i = 0; i < 13; i++)
    t.pieza(esfera, i % 2 ? '#674942' : '#513845', 31.637, PIE + 0.567 * i, 1.36, 1.351, 1.237, 1.548, 0, i, 0.279);
  barra('#86513a', [27.23, PIE + 8.23, 2.144], [31.981, PIE + 8.23, 2.144], 0.124);
  for (let i = 0; i < 6; i++)
    barra('#935b3a', [27.23 + i * 0.833, PIE + 7.454, 2.144], [27.23 + i * 0.833, PIE + 8.28, 2.144], 0.104);
  for (let i = 0; i < 6; i++)
    huerto(x + 0.789 * cos(i), PIE + 7.815, z + 0.847 * sin(i), 1.171 + 0.61 * sin(i), i % 3 === 0);
  // Barra retroiluminada bajo un dintel de piedra.
  for (let i = 0; i < 24; i++) {
    const x = 14.85 + i * 0.412;
    t.pieza(
      esfera,
      i % 3 ? '#443847' : '#634248',
      x,
      PIE + 3.662 + 0.456 * sin(i * 0.158),
      -5.31,
      1.343,
      0.884,
      2.233 + t.azar() * 1.34,
      0.436,
      0.137,
      -0.117,
    );
  }
  bloque('#251e2b', 19.213, PIE + 1.663, -5.431, 9.23, 3.951, 0.433);
  for (let j = 0; j < 3; j++) {
    const y = PIE + 1.165 + j * 0.528;
    bloque('#914532', 19.018, y, -4.924, 7.954, 0.106, 0.423);
    for (let i = 0; i < 23; i++) {
      const x = 15.374 + 0.319 * i;
      const color = ['#d1963e', '#5da785', '#e6ce86', '#558597'][Math.floor(t.azar() * 4)];
      t.pieza(poste, color, x, y + 0.193, -4.88, 0.124, 0.301, 0.124);
      t.pieza(poste, color, x, y + 0.362, -4.88, 0.064, 0.125, 0.064);
    }
  }
  bloque('#975638', 19.218, PIE + 0.479, -4, 8.823, 0.972, 0.86);
  bloque('#4e2a2a', 19.218, PIE + 1.054, -4, 9.081, 0.169, 1.123);
  o.rotulo(nombre, JAMEOS.cartel, 19.166, PIE + 2.826, -3.898, 3.014, 0.465, '#ffecaa', '#3e2831');
  for (const x of [15.315, 17.332, 21.009, 23.128]) {
    barra('#49333a', [x, PIE + 3.916, -2.613], [x, PIE + 2.334, -2.613], 0.037);
    t.pieza(poste, '#c17237', x, PIE + 2.476, -2.613, 0.564, 0.341, 0.564);
    t.ventanas.push([x, PIE + 2.288, -2.613, 0.361, 0.084, 0.368]);
  }
  for (const [x, z] of [
    [17.59, -1.276],
    [21.411, -1.833],
  ]) {
    t.pieza(poste, '#683c2b', x, PIE + 0.412, z, 0.224, 0.825, 0.224);
    t.pieza(poste, '#d59b5f', x, PIE + 0.823, z, 1.625, 0.119, 1.625);
    t.pieza(poste, '#fef4d4', x, PIE + 0.91, z, 0.496, 0.065, 0.496);
    t.pieza(esfera, '#fba72f', x, PIE + 1.051, z, 0.116, 0.127, 0.123);
    for (let i = 0; i < 4; i++) {
      const a = 1.571 * i + 0.188,
        s = sin(a),
        c = cos(a);
      const cx = x + 1.113 * s,
        cz = z + 1.113 * c;
      for (const l of [-1, 1])
        for (const v of [-1, 1])
          t.pieza(
            poste,
            '#68362a',
            cx + l * 0.217 * c + v * 0.214 * s,
            PIE + 0.231,
            cz - l * 0.217 * s + v * 0.214 * c,
            0.08,
            0.473,
            0.08,
          );
      t.pieza(caja, '#db3d37', cx, PIE + 0.499, cz, 0.625, 0.135, 0.565, 0, a);
      t.pieza(caja, '#a32336', cx + 0.287 * s, PIE + 0.855, cz + 0.287 * c, 0.611, 0.649, 0.135, 0, a);
    }
  }
  for (const [x, z, h] of [
    [14.863, -1.71, 4.611],
    [29.964, 5.094, 3.173],
  ]) {
    palma(x, PIE, z, h, 0.724);
    for (let i = 0; i < 13; i++)
      huerto(x + cos(i * 2.41) * 0.723, PIE, z + sin(i * 2.41) * 0.957, 0.734 + t.azar() * 0.951, i % 4 === 0);
  }
  for (let i = 0; i < 11; i++) huerto(14.288 + i * 0.224, PIE, 6.114, 1.441 * t.azar() + 0.58);
}
