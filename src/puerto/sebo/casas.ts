import { CARMEN } from '../../data/dialogos';
import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { MANZANAS, RINCONES } from '../sitios/sebo-plano';

const tonos = ['#228564', '#187ba8', '#1f6864', '#459a7e', '#2160a3', '#226c97'];
const cal = '#fffef4',
  cristal = '#31505c',
  madera = '#86533b';
export function casas(o: Obras) {
  const { t, bloque, barra } = o;
  const { caja, poste, esfera } = t.formas;
  for (const [i, [x0, z0, x1, z1]] of MANZANAS.entries()) {
    const w = x1 - x0,
      d = z1 - z0,
      x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      h = 2.531 + 0.527 * t.azar();
    const azul = tonos[i % tonos.length];
    o.cal(x, h / 2 - 0.021, z, w, h + 0.042, d);
    // Azoteas encaladas y pequeños patios que rompen la línea de las cubiertas.
    bloque('#e1c4a0', x, h + 0.008, z, w - 0.184, 0.046, d - 0.184);
    for (const s of [-1, 1]) {
      o.cal(x, h + 0.143, z + s * (d / 2 - 0.057), w, 0.296, 0.127);
      o.cal(x + s * (w / 2 - 0.054), h + 0.141, z, 0.117, 0.294, d - 0.137);
      bloque('#ddd7be', x, 0.117, z + s * (d / 2 + 0.011), w, 0.232, 0.053);
      for (const k of [-1, 1]) {
        const px = x + s * (w / 2 + 0.018),
          pz = z + k * d * 0.223;
        bloque(azul, px, 1.411, pz, 0.066, 1.179, 1.056);
        bloque(cristal, px + s * 0.023, 1.457, pz, 0.063, 0.862, 0.883);
        bloque(azul, px + s * 0.085, 1.457, pz, 0.049, 0.866, 0.051);
        bloque(cal, px + s * 0.076, 0.894, pz, 0.155, 0.132, 1.21);
      }
    }
    if (i % 3 === 0) {
      o.cal(x0 + 1.471, h + 0.68, z0 + 1.774, 2.824, 1.419, 3.346);
      bloque(azul, x0 + 1.061, h + 0.654, z0 + 3.478, 0.716, 1.306, 0.101);
      bloque(cal, x0 + 1.471, h + 1.429, z0 + 1.774, 2.954, 0.196, 3.515);
    } else if (i % 2) {
      t.pieza(poste, '#b1cbc2', x1 - 0.798, h + 0.426, z0 + 0.928, 1.048, 0.842, 1.048);
      t.pieza(poste, cal, x1 - 0.798, h + 0.898, z0 + 0.928, 1.108, 0.163, 1.108);
    }
    const n = w > 8 ? 4 : w > 4 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const j = x0 + ((k + 0.5) * w) / n;
      if (k === i % n || (n === 4 && k === 3)) {
        bloque('#e9e3cb', j, 1.146, z1 + 0.047, 1.167, 2.292, 0.136);
        bloque(azul, j, 1.064, z1 + 0.123, 0.976, 2.138, 0.102);
        for (const s of [-1, 1])
          for (const y of [0.498, 1.315]) {
            bloque(tonos[(i + 2) % tonos.length], j + s * 0.223, y, z1 + 0.174, 0.345, 0.678, 0.034);
            bloque(azul, j + s * 0.223, y, z1 + 0.199, 0.27, 0.603, 0.022);
          }
        bloque('#325468', j, 1.911, z1 + 0.191, 0.821, 0.226, 0.03);
        t.pieza(esfera, '#e5bf74', j + 0.327, 1.112, z1 + 0.246, 0.059, 0.059, 0.059);
        bloque('#afa896', j, 0.07, z1 + 0.171, 1.211, 0.141, 0.434);
      } else {
        bloque(azul, j, 1.418, z1 + 0.067, 1.151, 1.272, 0.124);
        bloque('#315565', j, 1.451, z1 + 0.129, 0.988, 0.913, 0.035);
        t.ventanas.push([j, 1.423, z1 + 0.139, 0.874, 0.753, 0.019]);
        bloque(azul, j, 1.409, z1 + 0.181, 0.061, 0.936, 0.078);
        bloque(azul, j, 1.565, z1 + 0.181, 0.982, 0.053, 0.078);
        bloque(cal, j, 0.882, z1 + 0.12, 1.326, 0.122, 0.332);
        if (w / n > 2.047) {
          for (const s of [-1, 1]) {
            const u = j + s * 0.729;
            t.pieza(caja, azul, u, 1.476, z1 + 0.207, 0.387, 1.093, 0.075, 0, -s * 0.508);
            for (let f = 0; f < 4; f++)
              t.pieza(caja, tonos[(i + 2) % tonos.length], u, 1.162 + 0.188 * f, z1 + 0.257, 0.334, 0.059, 0.045, 0, -s * 0.508);
          }
        }
      }
    }
    if (i === 1 || i === 2 || i === 5) {
      // Buganvilla que se derrama sobre la esquina de la calle.
      for (let j = 0; j < 68; j++) {
        const u = j / 67,
          ancho = 0.06 + 0.172 * t.azar();
        t.pieza(
          esfera,
          ['#43764d', '#de3b66', '#e86672', '#53793d', '#b42954'][j % 5],
          x0 + 0.143 + 1.387 * u * u * u + t.azar() * 0.251,
          0.261 + Math.sin(1.772 * u) * (h + 0.123) + t.azar() * 0.21,
          z1 + 0.202 + t.azar() * 0.193,
          ancho,
          0.167,
          0.153,
          0.143 * j,
          0.258 * j,
        );
      }
    }
  }
  for (const x of [-9.764, -8.913, -7.967]) t.maceta(x, -3.872);
  // Terraza abierta. Las franjas siguen las vigas bajo el toldo.
  for (let i = 0; i < 13; i++)
    t.pieza(caja, i % 2 ? '#f7efcf' : '#259491', 8.277 + i * 0.411, 2.319, -2.945, 0.416, 0.054, 2.266, 0.138);
  for (const x of [8.244, 13.278]) bloque('#36524a', x, 1.078, -1.882, 0.078, 2.168, 0.078);
  for (const x of [9.376, 11.882]) {
    t.pieza(poste, '#d7a065', x, 0.732, -2.831, 0.942, 0.122, 0.942);
    t.pieza(poste, cristal, x, 0.361, -2.831, 0.089, 0.721, 0.089);
    for (const d of [-1, 1]) {
      bloque('#216683', x + 0.728 * d, 0.245, -2.812, 0.413, 0.48, 0.441);
      bloque('#216683', x + 0.914 * d, 0.675, -2.812, 0.058, 0.504, 0.451);
    }
  }
  // Bicicleta con cesta de mimbre. Un radio de cada lado sujeta la rueda.
  const aro = new T.TorusGeometry(0.374, 0.041, 6, 24);
  const x = -13.572,
    y = 0.424,
    z = -3.915;
  for (const s of [-1, 1]) {
    t.pieza(aro, '#314651', x + s * 0.696, y, z, 1, 1, 1);
    for (let i = 0; i < 6; i++) t.pieza(caja, '#98948a', x + s * 0.696, y, z, 0.716, 0.013, 0.014, 0, 0, (i * Math.PI) / 6);
    barra('#c5512e', [x + s * 0.696, y, z], [x + s * 0.311, y + 0.579, z], 0.05);
    barra('#c5512e', [x - 0.119, y + 0.044, z], [x + s * 0.311, y + 0.579, z], 0.065);
  }
  barra('#c5512e', [x - 0.719, y, z], [x - 0.119, y + 0.044, z], 0.053);
  barra('#c5512e', [x - 0.375, y + 0.53, z], [x + 0.393, y + 0.478, z], 0.059);
  barra(cristal, [x + 0.314, y + 0.57, z], [x + 0.226, y + 0.881, z], 0.042);
  bloque(cristal, x + 0.226, y + 0.872, z, 0.047, 0.045, 0.597);
  bloque(cristal, x - 0.331, y + 0.628, z, 0.386, 0.092, 0.183);
  t.pieza(poste, '#cf9559', x + 0.613, y + 0.695, z, 0.501, 0.408, 0.461);
  t.pieza(poste, '#a37445', x + 0.613, y + 0.901, z, 0.517, 0.049, 0.476);
  aro.dispose();
  o.tocar(RINCONES[3].nombre, '#c49350', x + 0.613, y + 0.703, z, 0.478, 0.071, 0.463, poste);
  // Grupos de azoteas tras la última calle y por los dos extremos.
  for (let i = 0; i < 55; i++) {
    const h = 2.05 + t.azar() * 2.515;
    const x = i < 23 ? (i % 2 === 0 ? -1 : 1) * (29.775 + Math.floor(i / 10) * 7.822) : (((i - 23) % 13) - 6) * 7.191;
    const z = i < 23 ? -5.233 - (Math.floor(i / 2) % 5) * 6.773 : -26.451 - Math.floor((i - 23) / 13) * 7.232;
    if (Math.abs(x) < 11 && z > -32) continue;
    const w = 4.671 + t.azar() * 2.783;
    o.cal(x, h / 2, z, w, h, 5.713, '#fff6dc');
    bloque(cal, x, h, z, w + 0.285, 0.219, 5.916);
    for (const s of [-1, 1]) bloque(tonos[i % 6], x + s * w * 0.236, 1.264, z + 2.886, 0.872, 1.27, 0.123);
  }
}

export function iglesia(o: Obras) {
  const { t, bloque, barra, cal: pared } = o;
  const { poste, esfera } = t.formas;
  const nombre = RINCONES[2].nombre;
  const x = 1.592,
    z = -18.822;
  pared(x, 2.012, z - 5.545, 7.372, 4.024, 11.09);
  o.tejado(x, 4.097, z - 5.545, 7.712, 11.364, 1.601, true, '#ffc399', nombre);
  bloque('#e3d8bd', x, 0.118, z + 0.121, 7.692, 0.237, 0.368);
  const marco = new T.TorusGeometry(1.107, 0.162, 6, 26, Math.PI);
  t.pieza(marco, '#dcd3b9', x, 1.812, z + 0.283, 1, 1, 1);
  marco.dispose();
  o.tocar(CARMEN.nombre, madera, x, 1.812, z + 0.162, 2.192, 0.174, 2.192, poste).rotation.x = Math.PI / 2;
  o.tocar(CARMEN.nombre, madera, x, 1.009, z + 0.173, 2.198, 1.69, 0.251);
  for (let i = -5; i <= 5; i++) {
    const h = 1.633 + Math.sqrt(1.169 - (i * 0.194) ** 2);
    bloque(i % 2 ? '#915937' : '#87482a', x + i * 0.194, 0.161 + h / 2, z + 0.317, 0.169, h, 0.039);
  }
  for (const s of [-1, 1]) {
    pared(x + s * 1.117, 0.912, z + 0.204, 0.23, 1.823, 0.319, '#dbd1b3');
    for (const y of [0.568, 1.64]) bloque('#483c33', x + s * 0.67, y, z + 0.38, 0.687, 0.054, 0.062);
    t.pieza(esfera, '#dcb566', x + s * 0.179, 1.212, z + 0.4, 0.061, 0.061, 0.061);
  }
  for (const [i, col] of [cal, '#22619e', '#8fc9d3'].entries())
    t.pieza(poste, col, x, 3.851, z + 0.197 + 0.034 * i, 1.162 - 0.295 * i, 0.134, 1.162 - 0.295 * i, Math.PI / 2);
  bloque('#214478', x, 3.844, z + 0.341, 0.047, 0.677, 0.053);
  bloque('#214478', x, 3.844, z + 0.34, 0.68, 0.069, 0.056);
  const torre = x - 4.569;
  pared(torre, 2.341, z - 1.024, 2.173, 4.682, 2.493);
  for (const s of [-1, 1]) {
    pared(torre + s * 0.793, 5.671, z - 1.024, 0.512, 2.076, 2.452);
    t.pieza(esfera, cal, torre + s * 0.839, 7.084, z - 0.213, 0.185, 0.327, 0.185);
  }
  pared(torre, 6.771, z - 1.013, 2.236, 0.613, 2.603);
  bloque(cal, torre, 4.659, z - 0.969, 2.377, 0.288, 2.811);
  bloque(cal, torre, 7.004, z - 1.014, 2.374, 0.236, 2.811);
  barra(madera, [torre - 0.586, 6.174, z - 0.613], [torre + 0.586, 6.174, z - 0.613], 0.107);
  const bronce = '#aa7540';
  t.pieza(poste, bronce, torre, 5.839, z - 0.61, 0.787, 0.699, 0.787);
  o.tocar(nombre, '#c09650', torre, 5.513, z - 0.611, 0.973, 0.128, 0.973, poste);
  t.pieza(esfera, cristal, torre, 5.355, z - 0.611, 0.112, 0.156, 0.112);
  bloque('#563e32', torre, 7.57, z - 0.492, 0.098, 0.995, 0.098);
  bloque('#563e32', torre, 7.746, z - 0.492, 0.687, 0.098, 0.098);
  // La sombra cae sobre el extremo de la plaza, lejos del umbral.
  const arbol = x + 4.606;
  barra(madera, [arbol, 0, z], [arbol + 0.298, 2.624, z - 0.193], 0.584);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.39,
      b = [arbol + 1.025 * Math.cos(a), 3.136 + t.azar() * 1.457, z + Math.sin(a)];
    barra(madera, [arbol + 0.231, 1.565, z], b, 0.193);
    t.pieza(esfera, ['#618247', '#71994c', '#567846'][i % 3], b[0], b[1], b[2], 1.381, 1.018, 1.245, 0.23, a);
  }
}
