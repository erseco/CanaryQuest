import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { ARCO, PATIO } from '../sitios/reyes-plano';
import { REYES } from '../../data/dialogos';
import { perfil } from './ermita';

const { sin, cos } = Math;
const madera = '#694032',
  hierro = '#322e34',
  piedra = '#706466';

function arco(o: Obras) {
  const {
    cal,
    tocar,
    bloque,
    t: {
      pieza,
      formas: { esfera, caja },
    },
  } = o;
  const nombre = REYES.arco.nombre;
  // El remate ondulado de la tapia baja a los lados del arco.
  const g = new T.Shape();
  g.moveTo(-5.344, 0);
  g.lineTo(-1.85, 0);
  g.lineTo(-1.85, 2.127);
  g.bezierCurveTo(-1.85, 3.713, 1.85, 3.713, 1.85, 2.127);
  g.lineTo(1.85, 0);
  g.lineTo(5.344, 0);
  g.lineTo(5.344, 1.865);
  g.bezierCurveTo(2.676, 2.162, 2.168, 4.145, 0, 4.145);
  g.bezierCurveTo(-2.168, 4.145, -2.676, 2.162, -5.344, 1.865);
  perfil(o, g, 0, PATIO - 0.12, ARCO, 0.682);
  for (const l of [-1, 1]) {
    cal(8.344 * l, 3.012, ARCO, 6.426, 1.936, 0.51);
    cal(8.344 * l, 3.997, ARCO, 6.48, 0.104, 0.558);
    tocar(nombre, '#fff9ec', l * 2.174, 3.369, ARCO, 0.635, 2.436, 0.697);
    // Dos hojas de forja, abiertas sobre los costados del paso.
    for (const z of [ARCO + 0.146, ARCO + 1.874]) {
      tocar(nombre, hierro, l * 1.737, PATIO + 0.818, z, 0.098, 1.421, 0.089);
      pieza(esfera, '#775f39', l * 1.736, PATIO + 1.579, z, 0.067, 0.083, 0.061);
    }
    for (const h of [0.236, 1.167, 1.334]) bloque(hierro, 1.738 * l, PATIO + h, ARCO + 1.01, 0.066, 0.059, 1.768);
    for (let i = 0; i < 10; i++) {
      const z = ARCO + 0.268 + i * 0.164;
      bloque(hierro, l * 1.738, PATIO + 0.859, z, 0.038, 1.268, 0.038);
      pieza(caja, hierro, l * 1.738, PATIO + 1.515, z, 0.06, 0.082, 0.081, 0.778);
    }
    cal(l * 1.965, PATIO + 2.037, ARCO, 0.421, 0.115, 0.803);
  }
  tocar(nombre, '#fffdf4', 0, PATIO + 3.475, ARCO, 1.253, 0.42, 0.699);
}

function jardinera(o: Obras, l: number) {
  const {
    tocar,
    bloque,
    barra,
    t: {
      azar,
      pieza,
      formas: { esfera, caja },
    },
  } = o;
  const nombre = REYES.bejeques.nombre;
  // Un talud de almagre junto a cada hoja de la cancela.
  bloque('#974b2e', l * 3.869, PATIO + 0.059, 7.823, 4.323, 0.191, 2.497);
  for (let i = 0; i < 12; i++)
    pieza(
      esfera,
      '#e5d6c6',
      l * (1.747 + i * 0.392),
      PATIO + 0.167,
      6.544,
      0.289,
      0.188 + 0.047 * azar(),
      0.211,
      0,
      0,
      0.135 * azar(),
    );
  for (let i = 1; i <= 6; i++)
    pieza(esfera, '#efe0ce', 1.731 * l, PATIO + 0.133, 6.531 + 0.384 * i, 0.241, 0.184, 0.259, 0.29 * azar());
  for (let i = 0; i < 82; i++) {
    const x = (1.864 + azar() * 4.079) * l,
      z = 6.77 + azar() * 2.13;
    pieza(esfera, i % 3 ? '#ac6238' : '#723022', x, PATIO + 0.142, z, 0.118, 0.043, 0.115);
  }
  const hoja = new T.BufferGeometry();
  // Pala ensanchada, nervio en el centro y punta de la roseta levantada.
  hoja.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, 0, 0, -0.268, 0.236, 0.643, 0.268, 0.236, 0.643, 0, 0.084, 0.701, 0, 0.319, 1.028], 3),
  );
  hoja.setIndex([0, 1, 3, 3, 1, 4, 0, 3, 2, 2, 3, 4, 3, 1, 0, 4, 1, 3, 2, 3, 0, 4, 3, 2]);
  hoja.computeVertexNormals();
  const hojas = Array.from({ length: 4 }, (_, i) => hoja.clone().rotateX(-0.066 - 0.229 * i));
  function roseta(x: number, y: number, z: number, r: number) {
    const colores = ['#466835', '#729336', '#9fbd45', '#d2dd59'];
    for (let i = 0; i < 22; i++) {
      const a = 2.39996 * i,
        b = 0.047 + (0.79 * i) / 22,
        tam = r * (1.04 - (0.741 * i) / 22);
      const verde = colores[Math.floor(i / 5.6)];
      pieza(hojas[Math.floor(i / 5.6)], verde, x, y + i * 0.003, z, tam, tam, tam, 0, a);
      if (i % 4 === 0)
        pieza(
          esfera,
          '#668034',
          x + 0.557 * tam * sin(a),
          y + 0.138 * tam,
          z + 0.557 * tam * cos(a),
          0.141 * tam,
          0.097 * tam,
          0.236 * tam,
          -b,
          a,
        );
    }
    pieza(esfera, '#c7ce62', x, y + 0.131 * r + 0.095, z, 0.162 * r, 0.216 * r, 0.166 * r);
  }
  for (let i = 0; i < 8; i++) {
    const x = (i === 0 ? 2.678 : 1.946 + (i - 1) * 0.612) * l;
    const z = !i ? 7.536 : i % 2 ? 8.21 : 7.712;
    const y = !i ? 3.348 : PATIO + 0.429 + 0.326 * azar();
    const a = x + l * 0.22;
    barra('#79502f', [a, PATIO + 0.119, z - 0.124], [x, y, z], i ? 0.126 : 0.174);
    if (!i) tocar(nombre, '#986746', x, y - 0.024, z, 0.167, 0.196, 0.146);
    for (let k = 1; k < 7; k++) {
      const b = k / 7;
      pieza(
        caja,
        '#ad7f4e',
        a + (x - a) * b,
        PATIO + 0.127 + (y - PATIO - 0.127) * b,
        z - 0.113 + 0.124 * b - 0.067,
        0.123,
        0.032,
        0.039,
        0,
        0.211,
        k % 2 ? 0.34 : -0.34,
      );
    }
    roseta(x, y, z, i ? 0.361 : 0.437);
    if (i % 2 === 0) {
      barra('#815731', [a, PATIO + 0.282, z - 0.101], [a + 0.08 * l, y - 0.177, z + 0.331], 0.112);
      roseta(a + 0.08 * l, y - 0.177, z + 0.331, 0.308);
    }
  }
  hoja.dispose();
  hojas.forEach(g => g.dispose());
  for (let i = 0; i < 4; i++) {
    const x = l * (2.732 + i * 0.843),
      z = 8.734 - i * 0.156;
    barra('#567434', [x, 2.415, z], [x + 0.094, 3.297, z], 0.038);
    for (let j = 0; j < 7; j++)
      pieza(
        esfera,
        j % 2 ? '#f4ac37' : '#f3d54c',
        x + 0.097 + 0.058 * sin(j * 4),
        3.17 + 0.041 * j,
        z + 0.06 * cos(j * 4),
        0.065,
        0.058,
        0.068,
      );
  }
}

export function patio(o: Obras) {
  const {
    bloque,
    cal,
    tejado,
    t: {
      pieza,
      formas: { caja },
    },
  } = o;
  arco(o);
  for (const l of [-1, 1]) {
    jardinera(o, l);
    const x = l < 0 ? -11.416 : 13.621;
    cal(x, 3.171, -6.261, 0.418, 2.087, 31.612);
    cal(x, 4.217, -6.261, 0.482, 0.101, 31.716);
    for (let i = 0; i < 7; i++) cal(x - 0.137 * l, 3.171, 8.941 - i * 4.683, 0.381, 2.298, 0.481);
  }
  cal(1.102, 3.236, -22.033, 25.351, 2.291, 0.461);
  cal(1.102, 4.392, -22.033, 25.435, 0.117, 0.528);
  // Dependencias del lado derecho, con descanso corrido de cuatro peldaños.
  cal(11.636, 4.091, -4.344, 4.167, 3.83, 20.746);
  tejado(11.627, 6.069, -4.326, 4.389, 21.113, 0.764, true, '#bf886e');
  for (let i = 0; i < 4; i++) {
    const h = 0.173 * (i + 1);
    bloque(piedra, 8.756 + 0.267 * i, PATIO + h * 0.5, -4.761, 0.279, h, 17.521);
    bloque('#928884', 8.728 + 0.267 * i, PATIO + h, -4.761, 0.297, 0.046, 17.553);
  }
  for (const z of [-13.192, -9.376, -0.564, 2.657]) {
    bloque(madera, 9.522, 3.967, z, 0.106, 2.149, 1.211);
    for (let i = 0; i < 5; i++) bloque('#85543c', 9.46, 3.948, z + (i - 2) * 0.193, 0.056, 1.916, 0.183);
    for (const i of [-1, 1]) pieza(caja, '#60352a', 9.397, 3.938 + 0.691 * i, z, 0.07, 0.111, 1.146);
    bloque('#c89e59', 9.377, 3.857, z + 0.32, 0.106, 0.112, 0.062);
  }
  for (const z of [-6.839, -4.319, -2.576]) {
    bloque('#573630', 9.499, 4.312, z, 0.131, 1.287, 1.357);
    for (let i = 0; i < 4; i++) bloque('#536263', 9.392, 4.33, z + (i - 1.5) * 0.274, 0.077, 1.098, 0.214);
    cal(9.404, 3.634, z, 0.412, 0.101, 1.526);
  }
  for (const x of [-7.431, 7.342]) {
    cal(x, 3.608, 8.041, 5.947, 3.026, 3.118);
    cal(x, 5.127, 8.041, 6.014, 0.193, 3.269);
    bloque('#a09a8e', x, 5.243, 8.041, 5.866, 0.045, 3.073);
    bloque(madera, x, 3.415, 6.433, 1.106, 2.294, 0.096);
  }
}
