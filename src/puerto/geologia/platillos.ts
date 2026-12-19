import * as T from 'three';
import { BARRA, type estadoBalanza } from '../../sistemas/Balanza';
import { tallerDePiezas } from '../piezas';

/** Balanza de dos brazos paralelos. Los soportes se mantienen verticales
 * y los dos platillos conservan la misma distancia al eje central. */
export function platillos(mesa: T.Group, x: number, z: number) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const laton = '#e4a948',
    cobre = '#b65d34',
    sombra = '#143d46',
    verde = '#237778';
  const giro = Math.PI / 2;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 18);
  const anillo = new T.TorusGeometry(0.476, 0.031, 6, 26);
  const balanza = new T.Group();
  balanza.position.set(x, 1.316, z);
  mesa.add(balanza);
  pieza(sombra, 0, -0.335, 0, 1.646, 0.097, 0.634);
  pieza(verde, 0, -0.26, 0, 1.417, 0.072, 0.548);
  for (const s of [-1, 1]) {
    pieza(verde, 0, 0.096, s * 0.152, 0.238, 0.767, 0.089);
    pieza(laton, 0, 0.11, s * 0.156, 0.115, 0.622, 0.112);
    pieza(sombra, 0, 0.239, s * 0.175, 0.245, 0.086, 0.245, disco, giro);
    pieza(laton, 0, 0.239, s * 0.227, 0.163, 0.052, 0.163, disco, giro);
    pieza(sombra, 0, 0, s * 0.175, 0.179, 0.086, 0.179, disco, giro);
    pieza(laton, 0, 0, s * 0.227, 0.117, 0.052, 0.117, disco, giro);
  }
  pieza(cobre, 0, 0.489, 0, 0.098, 0.094, 0.677, cubo, 0, giro);
  for (let i = -3; i <= 3; i++)
    pieza('#ffe099', i * 0.091, 0.537, 0.048, 0.018, i ? 0.091 : 0.137, 0.017);
  reunir(balanza);
  const brazos = [0, 0.239].map((y, i) => {
    const g = new T.Group();
    g.position.y = y;
    pieza(sombra, 0, 0, 0, BARRA * 2 + 0.128, 0.095, 0.154);
    pieza(i ? laton : cobre, 0, 0, 0, BARRA * 2 + 0.137, 0.043, 0.178);
    if (i === 1) {
      pieza('#bf4631', 0, 0.211, 0.242, 0.056, 0.442, 0.057);
      pieza('#f0b857', 0, 0.425, 0.242, 0.116, 0.103, 0.112, bola);
    }
    reunir(g);
    balanza.add(g);
    return g;
  });
  const platos = [-1, 1].map(s => {
    const g = new T.Group();
    for (const z of [-0.118, 0.118]) {
      pieza(verde, 0, 0.191, z, 0.108, 0.517, 0.049);
      for (const y of [0, 0.239]) pieza(laton, 0, y, z, 0.139, 0.088, 0.139, disco, giro);
    }
    pieza(cobre, 0, 0.442, 0, 0.416, 0.109, 0.416, disco);
    pieza(laton, 0, 0.498, 0, 0.778, 0.071, 0.778, disco);
    pieza('#fff2c4', 0, 0.533, 0, 0.661, 0.022, 0.661, disco);
    pieza(laton, 0, 0.539, 0, 0.782, 0.782, 0.782, anillo, giro);
    reunir(g);
    balanza.add(g);
    return { s, g };
  });
  function muestra(tosca: boolean) {
    const roca = new T.Group();
    const tono = tosca ? '#f4b65f' : '#474557';
    pieza(tono, 0, 0.207, 0, 0.414, 0.414, 0.414);
    if (tosca) {
      // Pequeños poros repartidos por las caras visibles.
      for (let j = 0; j < 20; j++) {
        const a = 0.162 * Math.sin(13.78 * j + 0.52),
          b = 0.156 * Math.sin(3.695 * j + 0.45);
        const t = 0.037 + 0.014 * Math.sin(2.339 * j);
        pieza('#ac6938', a, 0.413, b, t, 0.018, 0.871 * t, bola);
        pieza('#a75c34', b, 0.211 + a, 0.207, t, t, 0.018, bola);
        for (const s of [-1, 1]) pieza('#aa5e34', s * 0.207, 0.219 + b, a, 0.017, t, t, bola);
      }
    } else {
      for (let j = 0; j < 4; j++) {
        pieza('#77798a', -0.118 + 0.077 * j, 0.414, 0.067 * Math.sin(j), 0.073, 0.003, 0.055, cubo, 0, 0.72);
        pieza('#69748c', 0.128 - 0.074 * j, 0.126 + 0.041 * j, 0.207, 0.096, 0.043, 0.003, cubo, 0, 0, -0.39);
      }
    }
    reunir(roca);
    balanza.add(roca);
    return roca;
  }
  const basalto = muestra(false),
    tosca = muestra(true);
  return (estado: ReturnType<typeof estadoBalanza>) => {
    for (const a of brazos) a.rotation.z = estado.angulo;
    for (const { s, g } of platos) g.position.set(s * BARRA * Math.cos(estado.angulo), s * BARRA * Math.sin(estado.angulo), 0);
    for (const [roca, p] of [
      [basalto, estado.basalto],
      [tosca, estado.tosca],
    ] as const)
      roca.position.set(p.x, 0.545 + p.y, p.z);
  };
}
