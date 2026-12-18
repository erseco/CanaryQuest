import * as T from 'three';
import type { Lado, Reloj } from '../../sistemas/Reloj';
import { tallerDePiezas } from '../piezas';
import { vencejo } from '../vencejo';

const { sin, cos, PI } = Math;
const oro = '#f5ae39', brillo = '#ffe093', laton = '#b96b29';
const modulo = 0.075;

/** Una sola rueda calada. Mismo módulo para la conductora y las tres
 * que engranan con ella. Los huecos se abren entre los seis radios. */
function rueda(n: number) {
  const contorno = new T.Shape();
  const r = n * modulo / 2, paso = 2*PI / n;
  for (let k = 0; k < n; k++) {
    for (const [desfase, altura] of [[-0.351,-1], [-0.173,0.878], [0.173,0.878], [0.351,-1]]) {
      const radio = r + altura * modulo, a = (k + desfase) * paso;
      const x = radio * cos(a), y = radio * sin(a);
      if (k === 0 && desfase < -0.3) contorno.moveTo(x, y);
      else contorno.lineTo(x, y);
    }
  }
  contorno.closePath();
  for (let i = 0; i < 6; i++) {
    const hueco = new T.Path(), a = i * PI / 3, b = a + PI / 3;
    hueco.absarc(0,0,r - 0.153, a + 0.083,b - 0.083, false);
    hueco.absarc(0,0,0.146, b - 0.218,a + 0.218,true);
    hueco.closePath();
    contorno.holes.push(hueco);
  }
  return new T.ExtrudeGeometry(contorno, {
    depth: 0.069, bevelSegments: 1, steps: 1, bevelSize: 0.008,
    bevelThickness: 0.012, curveSegments: 5,
  });
}

function mecanismo(padre: T.Group) {
  const { pieza, reunir } = tallerDePiezas();
  const grande = rueda(16), pequena = rueda(12);
  const espiga = new T.CylinderGeometry(1,1,1,16);
  const ejes = [0, PI/2, PI*0.154, PI*0.846].map((a,i) => {
    const eje = new T.Group();
    padre.add(eje);
    const d = i ? 14 * modulo : 0;
    eje.position.set(cos(a) * d, 0.19 + sin(a) * d, 0.363);
    pieza(i ? i === 1 ? '#c57542' : oro : brillo, 0,0,0, 1,1,1, i ? pequena : grande);
    pieza('#8c4a24', 0,0,0.066, 0.115,0.128,0.115, espiga, PI/2);
    pieza(brillo, 0,0,0.137, 0.064,0.026,0.064, espiga, PI/2);
    pieza('#803d26', 0,0,0.149, 0.086,0.02,0.018, undefined,0,0,0.42);
    reunir(eje);
    // El hueco de la rueda conducida coincide con el diente de la central.
    return { eje, origen: i ? (28 * a + PI) / 12 : 0 };
  });
  for (const g of [grande, pequena, espiga]) g.dispose();
  return (giro: number) => {
    ejes.forEach(({ eje, origen },i) => { eje.rotation.z = origen + giro * (i ? -16 / 12 : 1); });
  };
}

function campana(padre: T.Group, lado: Lado) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const yugo = new T.Group(), x = 1.387 * lado;
  padre.add(yugo);
  yugo.position.set(x,0.481,0.674);
  pieza('#763523', x,0.481,0.46, 0.188,0.187,0.345);
  reunir(padre);
  const vaso = new T.LatheGeometry([
    [0.291,0.051], [0.337,0], [0.382,0.013], [0.379,0.052], [0.308,0.119],
    [0.271,0.24], [0.218,0.5], [0.164,0.565], [0.067,0.62], [0,0.624],
  ].map(([r,h]) => new T.Vector2(r,h)), 24);
  const banda = new T.TorusGeometry(0.278,0.018,5,24);
  pieza('#422438', 0,0,0, 0.413,0.124,0.336);
  pieza(brillo, 0,0,0.164, 0.112,0.107,0.076, bola);
  pieza(laton, 0,-0.082,0, 0.087,0.21,0.092);
  pieza(lado < 0 ? '#de8c47' : '#f1b645', 0,-0.737,0, 1,1,1, vaso);
  pieza(brillo, 0,-0.539,0, 1,1,1, banda, PI/2);
  pieza('#853a25', 0,-0.744,0, 0.168,0.237,0.168, bola);
  reunir(yugo);
  vaso.dispose();
  banda.dispose();

  const luz = new T.MeshStandardMaterial({ color: '#f1c638', roughness: 0.644, emissive: '#ffac22' });
  const aro = new T.Mesh(new T.TorusGeometry(0.457,0.052,7,30), luz);
  aro.position.set(x,-0.709,0.47);
  const marca = new T.Mesh(new T.CircleGeometry(0.426,32),luz);
  marca.position.set(x,-0.709,0.453);
  const flecha = new T.Mesh(new T.ConeGeometry(0.132,0.244,4),luz);
  flecha.position.set(x + lado * 0.095,0.81,0.784);
  flecha.rotation.z = PI;
  padre.add(aro,marca,flecha);

  return (j: Reloj) => {
    const toca = !j.mirar && j.lado === lado;
    const golpe = j.ultimo === lado ? j.resonancia : 0;
    yugo.rotation.z = -lado * golpe * sin(13.71 * (1 - golpe)) * 0.476;
    flecha.visible = toca;
    aro.visible = toca || golpe > 0;
    marca.visible = toca && j.aTiro;
    luz.emissiveIntensity = toca && j.aTiro ? 0.846 : 0.285 + golpe;
    flecha.scale.setScalar(toca && j.aTiro ? 1.234 : 1);
    aro.scale.setScalar(1 + 0.28 * golpe);
  };
}

/** Se abre el reverso. El pájaro, sujeto al brazo del péndulo, llega
 * a la vertical de los dos badajos en los extremos de su arco. */
export function reverso(padre: T.Group) {
  const panel = new T.Group();
  panel.rotation.y = PI;
  padre.add(panel);
  const { pieza, reunir, bola } = tallerDePiezas();
  const forro = new T.CircleGeometry(1.946,64);
  pieza('#163a4e', 0,0,0.323, 1,1,1, forro);
  forro.dispose();
  const carril = new T.TorusGeometry(1.653,0.094,7,48,2.095);
  pieza('#0b222a', 0,0.19,0.357, 1,1,1, carril, 0,0,-2.618);
  carril.dispose();
  for (let k = -10; k <= 10; k++) {
    const a = k * 0.102;
    pieza(brillo, 1.65*sin(a),0.19 - 1.65*cos(a),0.465, 0.045,0.044,0.03, bola);
  }
  reunir(panel);
  const mover = mecanismo(panel);
  const izq = campana(panel, -1), der = campana(panel, 1);
  const pendulo = new T.Group(), pajaro = vencejo(true);
  pendulo.position.set(0,0.19,0.82);
  panel.add(pendulo);
  pieza('#71322a', 0,-0.803,0, 0.171,1.715,0.139);
  pieza(oro, 0,-0.803,0.072, 0.073,1.654,0.029);
  const eje = new T.CylinderGeometry(0.095,0.095,1,16);
  pieza(laton, 0,0,-0.162, 1,0.481,1,eje,PI/2);
  pieza(brillo, 0,0,0.088, 0.264,0.264,0.207, bola);
  pieza('#814126', 0,0,0.148, 0.068,0.072,0.164, bola);
  pieza('#814126', 0,-1.65,0, 0.375,0.375,0.167, bola);
  pieza(oro, 0,-1.65,0.128, 1,0.26,1,eje,PI/2);
  reunir(pendulo);
  eje.dispose();
  pendulo.add(pajaro.cuerpo);
  pajaro.cuerpo.position.set(0,-1.65,0.246);
  pajaro.cuerpo.scale.setScalar(0.863);
  pajaro.cuerpo.traverse(o => {
    if (o instanceof T.Mesh) o.castShadow = true;
  });
  return (j: Reloj, giro: number) => {
    panel.visible = giro > 0;
    if (!panel.visible) return;
    const a = 1.017 * j.barrido;
    mover(-j.fase * 0.75 + 0.083 * cos(j.fase));
    pendulo.rotation.z = a;
    pajaro.cuerpo.rotation.set(-1.259, 0, -a * 0.648, 'ZXY');
    pajaro.batir(j.fase * 4, j.tranquilo ? 0 : 0.928, -a);
    izq(j);
    der(j);
  };
}
