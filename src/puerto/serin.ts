import * as T from 'three';
import { tallerDePiezas } from './piezas';

const { PI, sin, cos } = Math;

/** Serinus canaria. La raíz descansa entre los dedos, con el pico a +Z.
 * Proporción entre envergadura y longitud de un canario silvestre,
 * ampliada para poder seguirlo a escala de la plaza. */
export function serin(claro = true) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const pluma = new T.IcosahedronGeometry(0.5, 1);
  const ojo = '#201d25', ala = '#453f32', sombra = '#524832';
  const pecho = claro ? '#ffdb35' : '#ddca6a', dorso = claro ? '#8e9138' : '#968051';
  const ceja = claro ? '#fff27b' : '#f6df9c', flanco = claro ? '#b6a246' : '#b69963';
  const raiz = new T.Group(), tronco = new T.Group(), cuello = new T.Group();
  const cola = new T.Group(), pies = new T.Group(), mandibula = new T.Group();
  raiz.name = claro ? 'Serín del pretil' : 'Serín de la plaza';
  raiz.rotation.order = 'YXZ';
  raiz.add(tronco,pies);
  tronco.add(cuello,cola);
  pieza(flanco,0,0,0,0.166,0.171,0.273,pluma,-0.239);
  pieza(pecho,0,-0.006,0.052,0.155,0.166,0.189,pluma,-0.304);
  pieza('#f3e5b7',0,-0.038,-0.055,0.108,0.101,0.192,pluma,-0.261);
  pieza(dorso,0,0.036,-0.031,0.15,0.112,0.234,pluma,-0.223);
  pieza(pecho,0,-0.007,-0.111,0.118,0.083,0.103,pluma,-0.177);
  for (let k=-2;k<=2;k++) {
    pieza(sombra,k*0.022,0.094-0.003*k*k,-0.017,0.014,0.012,0.11,pluma,-0.139,k*0.048,-k*0.17);
    for (const s of [-1,1]) {
      pieza(sombra,s*(0.075-0.003*k*k),-0.026+0.006*k,0.025*k,0.008,0.011,0.064,bola,-0.443);
    }
  }
  reunir(tronco,false);

  cuello.position.set(0,0.067,0.104);
  pieza(dorso,0,0.006,-0.007,0.151,0.152,0.162,pluma);
  pieza(pecho,0,-0.016,0.017,0.146,0.131,0.137,pluma);
  const pico = new T.CylinderGeometry(0.094,0.5,1,7).rotateX(PI/2);
  pieza('#d9a95e',0,-0.009,0.093,0.069,0.052,0.071,pico,0.16);
  pieza('#f3d996',0,0.001,0.089,0.044,0.034,0.062,pico,0.264);
  pieza('#5e422c',0,-0.017,0.12,0.022,0.012,0.021,pico,0.077);
  for (const s of [-1,1]) {
    pieza(flanco,s*0.061,-0.019,-0.007,0.026,0.052,0.067,pluma);
    pieza(ceja,s*0.052,0.031,0.028,0.039,0.024,0.077,pluma,0.12,s * -0.371);
    pieza(ceja,s*0.056,0.009,0.043,0.041,0.054,0.057,pluma);
    pieza(ojo,s*0.062,0.008,0.046,0.037,0.041,0.04,pluma);
    pieza('#fff8e4',s*0.075,0.016,0.057,0.009,0.011,0.01,bola);
  }
  reunir(cuello,false);
  mandibula.position.set(0,-0.023,0.062);
  pieza('#c99356',0,-0.006,0.019,0.056,0.029,0.071,pico,-0.139);
  pico.dispose();
  reunir(mandibula,false);
  cuello.add(mandibula);

  cola.position.set(0,-0.019,-0.103);
  for (let k=-3;k<=3;k++) {
    const l=0.15+0.005*Math.abs(k);
    pieza(Math.abs(k)===3 ? flanco : ala,k*0.011,0,-l/2,0.021,0.012,l,undefined,0,-k*0.054);
  }
  reunir(cola,false);
  pies.position.y=0.0916;
  for (const s of [-1,1]) {
    pieza('#a76a45',s*0.034,-0.042,0.002,0.012,0.099,0.012,undefined,-0.224);
    for (const d of [-1,1]) pieza('#b67844',s*0.034+d*0.006,-0.086,0.032,0.008,0.009,0.049,undefined,0,d*0.283);
    pieza('#94603c',s*0.034,-0.086,-0.006,0.008,0.009,0.042);
  }
  reunir(pies,false);

  const alas = [-1,1].map(s => {
    const lado = new T.Group(), brazo = new T.Group(), mano = new T.Group();
    lado.position.set(0.074*s,0.037,0.063);
    lado.scale.x=s;
    lado.add(brazo);
    tronco.add(lado);
    // El borde claro de las cobertoras queda a la vista al plegar el ala.
    pieza(dorso,0.083,0.005,-0.039,0.227,0.061,0.146,pluma,0,-0.043);
    for (let k=0;k<6;k++) {
      const t=k/5;
      pieza(k%2 ? '#514637' : '#6a5941',0.033+0.138*t,-0.001,-0.077,0.052,0.026,0.154-0.049*t,pluma,0,-0.286*t);
      pieza(ceja,0.041+0.135*t,0.022,-0.106+0.017*t,0.034,0.017,0.031,bola);
    }
    reunir(brazo,false);
    mano.position.set(0.15,-0.004,-0.009);
    brazo.add(mano);
    for (let i=0;i<7;i++) {
      const a=i*0.158, largo=0.201-0.0031*(i-2)**2;
      pieza(i%2 ? ala : '#675338',largo*0.43*cos(a),-0.012-i*0.001,-0.018-largo*0.521*sin(a),
        largo*1.12,0.019,0.049,pluma,0,a);
      pieza(flanco,largo*0.699*cos(a),-0.008,-0.012-largo*0.74*sin(a),0.097,0.009,0.012,bola,0,a);
    }
    pieza(dorso,0.052,0.005,-0.025,0.129,0.039,0.107,pluma,0,0.291);
    reunir(mano,false);
    return { brazo, mano };
  });
  pluma.dispose();
  const superficies: T.Mesh[] = [];
  raiz.traverse(o=>{ if (o instanceof T.Mesh) superficies.push(o); });

  // El sol de la maqueta guarda la sombra de los edificios. Un disco
  // estrecho señala el contacto al pie del ave sin repintar la plaza.
  const sombraPie = new T.Mesh(new T.CircleGeometry(1,16), new T.MeshBasicMaterial({
    color: '#382734', transparent: true, opacity: 0.25, depthWrite: false,
  }));
  sombraPie.position.y=0.002;
  sombraPie.scale.set(0.077,0.123,1);
  sombraPie.rotation.x=-PI/2;
  raiz.add(sombraPie);

  /** El cuerpo bascula al picotear. Se retraen las patas después de
   * despegar y se adelantan de nuevo en el último aletazo. */
  function postura(t: number, abrir: number, picar: number, voz: number, mirar: number, freno: number) {
    const pulso = sin(2*PI*7.9*t), aire = abrir * (1-freno);
    const respiro = 0.0026*sin(6.7*t)*(1-abrir);
    tronco.position.y=0.134 + respiro - picar*0.012 + 0.007*voz;
    tronco.rotation.x=0.501*picar + 0.135*aire - 0.35*freno - 0.057*voz;
    cuello.rotation.set(0.496*picar-0.181*voz-0.064*aire,mirar*(1-picar),-mirar*0.154,'YXZ');
    mandibula.rotation.x=voz*0.452+0.092*picar;
    cola.rotation.x=0.12-0.174*aire+0.263*freno+0.039*sin(8*t)*(1-aire);
    cola.scale.x=1+0.653*freno;
    pies.rotation.x=1.168*aire-0.441*freno;
    for (const {brazo,mano} of alas) {
      const plegada = 1-abrir;
      brazo.rotation.set(-1.268*plegada,1.486*plegada,abrir*(0.166+0.922*pulso),'ZYX');
      brazo.scale.x=1-0.302*plegada;
      mano.rotation.set(0.061*plegada,0.312*plegada,abrir*(0.483*sin(2*PI*7.9*t-1.11)-0.25));
      mano.scale.set(1-0.267*plegada,1,1-0.35*plegada);
    }
  }
  postura(0,0,0,0,0,0);
  return { raiz, postura, superficies, cuello, pies, mandibula, sombraPie };
}
