import * as T from 'three';
import { PINAR } from '../../data/dialogos';
import { ATRIO, CARRETERA, CHAFLAN, CURVA, PLAZA, PRETIL, SUELOS, TEMPLO, TRAVESIA } from './pinar-plano';
import type { Obras } from './pinar-taller';
import { losa } from './terreno';

const basalto = '#605956', coronacion = '#cebca2', sombra = '#51433e', madera = '#8b5333';
const piedra = ['#635653','#745f53','#6f6661','#61575b','#50494a','#5b5051'];

function baldosa(o: Obras) {
  // Cuadrícula de paños rosa grisáceo con bandas de piedra en los bordes.
  const tela = document.createElement('canvas');
  tela.width = tela.height = 512;
  const c = tela.getContext('2d')!;
  c.fillStyle = '#95786a';
  c.fillRect(0,0,512,512);
  for (let x = 0; x < 8; x++) for (let z = 0; z < 5; z++) {
    c.fillStyle = ['#d6b69f','#d6bca9','#e0c6b5','#d7bca9','#c9aa9c'][Math.floor(o.t.azar() * 5)];
    c.fillRect(x*64+1,z*102.4+1,62,100.4);
    c.fillStyle = '#fff4db67';
    c.fillRect(x*64+1,z*102.4+1,62,2);
  }
  const map = new T.CanvasTexture(tela);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, roughness: 0.94 });
}

export function calles(o: Obras) {
  const { t, bloque } = o;
  const adoquin = t.materiales.adoquin.clone();
  adoquin.color.set('#737580');
  const rosa = baldosa(o);
  o.recortables.push(adoquin, rosa);
  for (const s of SUELOS) {
    const [x0,z0,x1,z1] = s.r;
    if (s === CHAFLAN || s === TRAVESIA || TEMPLO.includes(s) || s === PRETIL) {
      const paso = s === TRAVESIA;
      t.superficie(t.formas.caja,paso ? adoquin : rosa,(x0+x1)/2,(s.y ?? 0)-0.073,(z0+z1)/2,x1-x0+0.026,0.146,z1-z0+0.026,paso ? 3.947 : 5.511);
    } else losa(t,s,CARRETERA.includes(s) ? '#777175' : '#9d8e82',0.033);
  }
  const pendiente = Math.atan2(PLAZA-CURVA,33-3.98);
  for (const s of [-1,1]) {
    const z = s * 3.106;
    bloque('#cbc0ab',0.914,PLAZA-0.034,z,28.677,0.093,1.763);
    for (let k=0;k<30;k++) {
      const x = -13.033 + k*0.956;
      bloque(k%4 ? '#b5a493' : '#cbb49f',x,PLAZA+0.006,z - s*0.942,0.944,0.053,0.261);
    }
    bloque('#aa7556',1.479,PLAZA+0.007,8.107+3.516*s,16.213,0.019,0.141);
    bloque('#aa7556',1.479+8.05*s,PLAZA+0.007,8.105,0.143,0.021,7.161);
    t.pieza(t.formas.caja,'#f2e8c9',-19.653 + 2.826*s,4.532,18.49,0.099,0.018,29.266,pendiente);
  }
  for (let i=0;i<11;i++) {
    const z = 4.977+2.659*i;
    const y = PLAZA - Math.tan(pendiente)*(z-3.98);
    t.pieza(t.formas.caja,'#f8eaca',-19.677,y+0.002,z,0.126,0.023,1.19,pendiente);
  }
  for (const [x0,x1] of [[10.49,14.267],[-11.173,-7.32],[-4.853,-1.207]]) {
    const p = x0 > 0;
    for (const [z0,z1,a,b] of [[3.98,17.74,PLAZA,4.13],[21.32,34.66,4.13,ATRIO]]) {
      if (!p && ((x0 < -10) !== (a === PLAZA))) continue;
      for (const x of [x0,x1]) {
        const l = Math.hypot(z1-z0,b-a);
        t.pieza(t.formas.caja,coronacion,x,(a+b)/2-0.026,(z0+z1)/2,0.547,0.087,l,Math.atan2(a-b,z1-z0));
        t.pieza(t.formas.caja,basalto,x+(x===x0 ? 0.211 : -0.211),(a+b)/2+0.011,(z0+z1)/2,0.048,0.024,l,Math.atan2(a-b,z1-z0));
      }
    }
  }
  // Banco del atrio y murete de piedra con albardilla.
  for (const x of [13.373,15.304]) bloque(basalto,x,ATRIO+0.209,47.182,0.268,0.42,0.487);
  for (let i=0;i<4;i++) bloque(madera,14.333,ATRIO+0.454,46.965+0.151*i,2.898,0.121,0.126);
  bloque(sombra,19.09,ATRIO-0.91,51.363,25.721,3.291,0.32);
  for (let k=0;k<3;k++) for (let j=0;j<39;j++) {
    bloque(piedra[(k*7+j*19)%6],6.619+j*0.647+(k%2)*0.239,ATRIO+0.117+k*0.246,51.358,0.631,0.224,0.421);
  }
  bloque(coronacion,19.09,ATRIO+0.795,51.366,25.807,0.123,0.536);
}

export function mirador(o: Obras) {
  const { bloque, t, tocar } = o;
  const nombre = PINAR.mirador.nombre, y = CURVA;
  bloque(sombra,-12.292,y-1.024,40.392,0.342,3.647,8.591);
  bloque(sombra,-14.549,y-1.203,44.446,4.949,4.014,0.261);
  for (let k=0;k<3;k++) {
    for (let j=0;j<16;j++) bloque(piedra[(3*k+5*j)%6],-12.294,y+0.143+k*0.258,36.628+j*0.503+(k%2)*0.186,0.421,0.244,0.481);
    for (let j=0;j<9;j++) bloque(piedra[(5*k+2*j)%6],-16.771+j*0.487+(k%2)*0.218,y+0.143+k*0.258,44.45,0.468,0.244,0.375);
  }
  bloque(coronacion,-12.283,y+0.831,40.427,0.498,0.129,8.486);
  bloque(coronacion,-14.593,y+0.831,44.442,4.996,0.135,0.464);
  // Dos bancos a la sombra de las lamas.
  for (const z of [38.28,41.026]) {
    for (const s of [-1,1]) bloque(basalto,-12.933,y+0.211,z+s*0.824,0.431,0.42,0.316);
    tocar(nombre,madera,-12.931,y+0.454,z,0.512,0.132,2.345);
    bloque(madera,-12.76,y+0.889,z,0.089,0.282,2.326);
  }
  for (const x of [-15.553,-12.931]) {
    for (const z of [37.483,41.663]) {
      tocar(nombre,madera,x,y+1.393,z,0.218,2.79,0.218);
      bloque('#b4a188',x,y+0.301,z,0.327,0.609,0.328);
      for (const s of [-1,1]) o.barra(madera,[x,y+2.141,z],[x,y+2.717,z+s*0.548],0.133);
    }
    bloque(sombra,x,y+2.763,39.58,0.179,0.221,5.668);
  }
  for (let i=0;i<16;i++) bloque(madera,-14.262,y+2.922,36.957+i*0.351,3.768,0.152,0.138);
  for (const z of [34.101,42.984]) {
    bloque('#f0e2c6',-16.529,y+0.265,z,0.601,0.533,0.605);
    t.pieza(t.formas.esfera,'#72904a',-16.521,y+0.655,z,0.483,0.441,0.454);
    for (let k=0;k<8;k++) {
      const a = 0.786*k;
      t.pieza(t.formas.esfera,k%3 ? '#c54853' : '#e39380',-16.519+0.387*Math.cos(a),y+0.902,z+0.339*Math.sin(a),0.105,0.134,0.117);
    }
  }
}
