import * as T from 'three';
import type { Taller } from '../maqueta';
import { ALTO, BALIZA, CORONA, EJE, ESCALERAS, FAROLAS, PASOS } from './restinga-plano';

function relieve(forma: T.Shape) {
  return new T.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: false, curveSegments: 5 });
}

function mediaLuna() {
  const arco = new T.Shape();
  arco.absarc(0, 0, 0.5, 0, Math.PI, false);
  arco.lineTo(-0.37, 0);
  arco.absarc(0, 0, 0.37, Math.PI, 0, true);
  arco.closePath();
  return relieve(arco);
}

/** Corona calada, escalones bajos y dos descansillos al nivel de los barcos.
 * Las unidades de la maqueta y las entradas son propias del recorrido. */
export function espaldon(t: Taller) {
  const { pieza, superficie, ventanas, formas: { caja, poste, esfera } } = t;
  const [oeste, este] = ALTO, medio = (oeste + este) / 2, largo = este - oeste;
  const piedra = t.materiales.basalto.clone();
  piedra.color.set('#675f6c');
  const cal = '#f2e7d2', claro = '#fff4da', gris = '#cac2b7', metal = '#314253';
  const delante = EJE - 1.12;
  superficie(caja, piedra, medio, CORONA / 2 - 0.41, EJE, largo, CORONA + 0.74, 2.24, 2.7);
  pieza(caja, gris, medio, CORONA - 0.09, EJE, largo + 0.03, 0.18, 2.35);
  pieza(caja, '#bda68c', medio, CORONA - 0.025, EJE, largo, 0.06, 1.79);
  pieza(caja, '#b7aea5', medio, -0.51, 30.13, 63.4, 1.02, 3.38);
  // El paseo inferior tiene acera estrecha delante de los motivos de piedra.
  pieza(caja, '#d6c6ab', medio, 0.033, 29.08, largo, 0.09, 0.79);
  for (const [j, pie] of ESCALERAS.entries()) {
    const signo = j ? -1 : 1;
    const paso = (ALTO[j] - pie) / PASOS;
    for (let k = 0; k < PASOS; k++) {
      const x = pie + paso * (k + 0.5), y = CORONA * (k + 0.5) / PASOS;
      pieza(caja, k % 2 ? '#c1afa0' : '#cbbdaa', x, y / 2 - 0.2, EJE, Math.abs(paso) + 0.002, y + 0.4, 2.24);
      pieza(caja, gris, x - paso * 0.4, y - 0.02, EJE, 0.075, 0.05, 2.23);
      if (k % 3 === 0) for (const dz of [-1, 1]) pieza(poste, metal, x, y + 0.385, EJE + dz, 0.064, 0.8, 0.064);
    }
    for (const dz of [-1, 1]) {
      const avance = paso * PASOS;
      pieza(caja, cal, pie + avance / 2, CORONA / 2 + 0.8, EJE + dz,
        Math.hypot(CORONA, avance) + 0.05, 0.09, 0.095, 0, 0, signo * Math.atan(CORONA / Math.abs(avance)));
    }
    pieza(caja, cal, pie - signo * 1.03, 0.28, EJE + 1.05, 2.08, 0.56, 0.18);
  }

  const arco = mediaLuna(), viga = new T.CylinderGeometry(0.37, 0.51, 1, 8);
  const ola = new T.Shape();
  ola.moveTo(0, 0);
  ola.quadraticCurveTo(0.29, 0.035, 0.55, 0.31);
  ola.bezierCurveTo(0.8, 0.6, 1.12, 0.34, 0.88, 0.19);
  ola.quadraticCurveTo(0.88, 0.43, 0.65, 0.25);
  ola.quadraticCurveTo(0.54, 0.09, 0.74, 0.02);
  ola.closePath();
  const espuma = relieve(ola);
  const proa = relieve(new T.Shape([
    new T.Vector2(-0.81, 0.31), new T.Vector2(0.81, 0.31), new T.Vector2(0.43, 0), new T.Vector2(-0.46, 0),
  ]));
  const pliegue = relieve(new T.Shape([new T.Vector2(-0.49, 0), new T.Vector2(0.02, 0.5), new T.Vector2(0.49, 0)]));
  // En la cara de puerto aparecen las ondas, los barquitos y, suspendidas
  // desde la coronación, las series de cuatro arcos de hormigón.
  const vano = largo / 6;
  for (let j = 0; j < 6; j++) {
    const m = oeste + (j + 0.5) * vano;
    for (let k = 0; k < 8; k++) {
      const x = m + (k - 4) * vano / 8;
      pieza(espuma, cal, x, 0.086, delante - 0.089, vano / 8, 1.08, 1);
      pieza(esfera, claro, x + 0.803, 0.22, delante - 0.07, 0.109, 0.107, 0.082);
    }
    for (const dx of [-2.33, 0, 2.33]) {
      pieza(proa, cal, m + dx, 0.676, delante - 0.092, 1, 1, 1);
      pieza(pliegue, claro, m + dx, 0.698, delante - 0.126, 0.96, 1, 0.97);
    }
    for (let k = 0; k < 5; k++) {
      const x = m + (k - 2) * 0.781;
      pieza(caja, cal, x, 1.66, delante - 0.064, 0.11, 0.79, 0.16);
      if (k < 4) pieza(arco, claro, x + 0.39, 2.05, delante - 0.142, 0.9, 0.82, 1.6);
    }
    if (j === 5) continue;
    const x = m + vano * 0.5;
    for (let k = 0; k < 4; k++)
      pieza(viga, k % 2 ? claro : cal, x, 0.369 + k * 0.492, delante, 0.96 - k * 0.20, 0.52, 0.61 - k * 0.117);
    pieza(arco, claro, x, 2.09, delante - 0.22, 0.69, 0.7, 2.44);
  }
  for (const dz of [-1.052, 1.052]) {
    const z = EJE + dz;
    pieza(caja, claro, medio, CORONA + 0.668, z, largo, 0.094, 0.116);
    for (let i = 0; i < largo; i++) {
      const x = oeste + 0.5 + i;
      pieza(arco, cal, x, CORONA + 0.51, z + 0.047, 1.02, 0.96, 1.02, Math.PI);
      pieza(caja, cal, x - 0.5, CORONA + 0.465, z, 0.121, 0.35, 0.119);
    }
  }
  for (const g of [arco, viga, espuma, proa, pliegue]) g.dispose();
  baliza(t);
  for (const x of FAROLAS) {
    const z = 28.83;
    pieza(poste, metal, x, 2.95, z, 0.085, 5.9, 0.085);
    pieza(poste, gris, x, 0.36, z, 0.33, 0.72, 0.33);
    pieza(caja, metal, x, 5.85, z, 0.81, 0.085, 0.11);
    for (const f of [-1, 1]) {
      pieza(caja, metal, x + f * 0.192, 5.99, z, 0.31, 0.27, 0.18, 0.33);
      ventanas.push([x + f * 0.192, 5.97, z - 0.09, 0.26, 0.18, 0.061]);
    }
  }
  return piedra;
}

/** Hito calado de la maqueta, con el verde de la señal en el remate. */
function baliza({ pieza, formas: { poste, caja }, ventanas }: Taller) {
  const { x, z } = BALIZA, claro = '#f8f2e0', verde = '#218374';
  const anillo = new T.TorusGeometry(0.61, 0.083, 5, 16);
  pieza(poste, '#6d6d72', x, 0.1, z, 1.76, 0.25, 1.76);
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3;
    pieza(poste, claro, x + Math.sin(a) * 0.61, 0.89, z + Math.cos(a) * 0.61, 0.18, 1.45, 0.18);
  }
  for (const y of [0.38, 1.5, 2.98]) pieza(anillo, claro, x, y, z, 1, 1, 1, Math.PI / 2);
  pieza(poste, claro, x, 1.69, z, 1.45, 0.25, 1.45);
  for (const signo of [-1, 1]) {
    pieza(caja, claro, x + signo * 0.509, 2.37, z, 0.24, 1.32, 0.6, 0, 0, -signo * 0.16);
  }
  pieza(poste, verde, x, 3.11, z, 1.36, 0.17, 1.36);
  pieza(poste, '#74ea9b', x, 3.38, z, 0.42, 0.51, 0.42);
  pieza(poste, verde, x, 3.66, z, 0.61, 0.11, 0.61);
  ventanas.push([x, 3.38, z, 0.37, 0.39, 0.36]);
  anillo.dispose();
}
