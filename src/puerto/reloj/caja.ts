import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI } = Math;

/** Caja de bolsillo en torno al eje vertical. Los dos perfiles dorados
 * dejan entrever un canto de esmalte azul al girar el reloj. */
export function cajaReloj(padre: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const bronce = '#b26626', oro = '#f1b645', luz = '#ffde8a', sombra = '#724027';
  const cilindro = new T.CylinderGeometry(1,1,1,64);
  const anillo = new T.TorusGeometry(2.139, 0.095, 8, 64);
  const canto = new T.TorusGeometry(2.075, 0.171, 10, 64);
  const filete = new T.TorusGeometry(1.953, 0.043, 6, 64);
  pieza('#184051', 0,0,0, 1,1,1, canto);
  pieza(bronce, 0,0,0, 2.163,0.547,2.163, cilindro, PI/2);
  pieza('#4b2824', 0,0,0, 2.03,0.615,2.03, cilindro, PI/2);
  for (const lado of [-1, 1]) {
    const z = lado * 0.241;
    pieza(oro, 0,0,z, 1,1,1, anillo);
    pieza(luz, 0,0,z*1.41, 1,1,1, filete);
    for (let k = 0; k < 60; k++) {
      const a = k * PI / 30;
      const color = k % 5 ? bronce : luz;
      pieza(color, 2.027*cos(a), 2.027*sin(a), z*1.39, 0.065,0.061,0.08, bola);
    }
  }
  const aro = new T.TorusGeometry(0.451, 0.069, 9, 36);
  pieza(oro, 0,2.746,0, 1,1,1, aro);
  pieza(bronce, 0,2.237,0, 0.157,0.347,0.157, cilindro);
  pieza(oro, 0,2.402,0, 0.62,0.417,0.62, bola);
  for (let k = 0; k < 18; k++) {
    const a = k * PI / 9;
    pieza(k % 2 ? oro : bronce, 0.248*cos(a),2.402,0.248*sin(a), 0.071,0.198,0.057, undefined,0,-a);
  }
  pieza(sombra, 0,2.562,0, 0.199,0.071,0.199, cilindro);
  pieza(luz, 0,2.602,0, 0.136,0.048,0.136, cilindro);
  reunir(padre);
  for (const g of [cilindro, anillo, canto, filete, aro]) g.dispose();
}

/** Mesa de nogal y peana que permite girar la caja por su eje. */
export function banco(padre: T.Scene) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const mesa = new T.Group();
  padre.add(mesa);
  pieza('#204451', 0,0,-2.61, 93,78,0.27);
  for (let j = -11; j <= 11; j++) {
    pieza(j%2 ? '#16515f' : '#1f626d', 1.77*j,0,-2.38,1.749,43,0.262);
    pieza('#36818a', 1.77*j+0.837,0,-2.236,0.044,43,0.031);
    for (let k = -3; k <= 3; k++) {
      const y = k*3.18 + (j%2) * 1.571;
      pieza('#286d70', j*1.77,y,-2.244,0.597,0.597,0.036,undefined,0,0,PI/4);
      pieza('#255464', j*1.77,y,-2.215,0.385,0.385,0.046,undefined,0,0,PI/4);
      pieza('#478685', j*1.77,y,-2.191,0.187,0.187,0.046,bola);
    }
  }
  for (let i = 0; i < 10; i++) {
    pieza(i%2 ? '#69372e' : '#743931', 0,-3.56-1.6*i,-1.31, 55,1.58,2.86);
  }
  pieza('#693329', 0,-2.544,-1.78, 50,0.47,1.19);
  pieza('#b9743e', 0,-2.316,-1.78, 50,0.096,1.36);
  pieza('#ac693d', 0,-2.686,-0.029, 50,0.235,2.92);
  pieza('#51262a', 0,-2.793,0.026, 50,0.089,3.124);
  pieza('#c78446', 0,-2.696,1.456, 50,0.057,0.13);
  for (const lado of [-1,1]) {
    const x = 3.78 * lado;
    pieza('#642f28', x,0,-2.088,0.27,34,0.295);
    pieza('#b96f34', x,0,-1.949,0.115,34,0.053);
    for (let k = -2; k <= 3; k++)
      pieza('#e09c43', x,k*2.83,-1.915,0.153,0.151,0.085,bola);
  }
  const torno = new T.CylinderGeometry(1,1,1,24);
  pieza('#ac662e', 0,-2.445,0, 0.492,0.247,0.492, torno);
  pieza('#ffc755', 0,-2.325,0, 0.414,0.077,0.414, torno);
  pieza('#693329', 0,-2.194,0, 0.175,0.429,0.175, torno);
  reunir(mesa);
  torno.dispose();
}
