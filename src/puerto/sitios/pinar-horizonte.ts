import * as T from 'three';
import { pintarOceano } from '../horizonte';

const { sin, cos, PI, exp } = Math;

/** Cielo de Taibique. El eje del paseo apunta al sureste. La costura
 * del cilindro queda en el océano, frente a la puerta del campanario. */
export function horizontePinar() {
  const cielo = document.createElement('canvas');
  const w = cielo.width = 2048;
  cielo.height = 544;
  const c = cielo.getContext('2d')!;
  pintarOceano(c);
  const elipse = (x: number, y: number, r: number, h: number, a = 0) => {
    c.beginPath();
    c.ellipse(x,y,r,h,a,0,PI*2);
    c.fill();
  };
  const mancha = (color: string, ...ps: number[][]) => {
    c.fillStyle = color;
    c.beginPath();
    for (const [x,y] of ps) c.lineTo(x,y);
    c.closePath();
    c.fill();
  };
  for (const [cx,cy,r] of [[169,307,23],[396,216,36],[683,249,21],[1274,148,42],[1563,218,49],[1863,361,18]]) {
    for (let j = -7; j <= 7; j++) {
      const px = cx + j*r*0.492;
      c.fillStyle = j%3 ? '#ffecd3a0' : '#f5f2e399';
      elipse(px,cy + r * (0.18*cos(j*2.013) - 0.465*cos(j*0.38)),r*1.065,r*(0.276+0.093*cos(j*0.86)),-0.064);
    }
    c.fillStyle = '#d7e0e962';
    elipse(cx-r*0.79,cy+r*0.256,r*3.988,r*0.17,0.015);
  }
  c.fillStyle = '#ffd8a858';
  for (let k=0;k<123;k++) c.fillRect(97+95*sin(k*2.113),422+k%75,3+6*(1+sin(k)),1.294);

  const pico = (x: number, centro: number, r: number, h: number) => h * exp(-(((x-centro)/r)**2));
  function fondo(x: number) {
    return 563 - pico(x,674,299,191) - pico(x,1056,361,285) - pico(x,1416,268,185)
      + 4.65 * cos(x/39.63) + 2.98 * sin(x/12.416) + 1.691*cos(x/6.44);
  }
  function pinos(x: number) {
    return 579 - pico(x,826,380,206) - pico(x,1253,372,205)
      + 5.4*sin(x/31.8) + 4.83*cos(x/13.639) + 1.447*sin(x/4.127);
  }
  function tanajara(x: number) {
    return 578 - pico(x,1434,166,299) - pico(x,1118,335,126) - pico(x,1663,141,104)
      + 3.18*sin(x/19) + 2.47*sin(x/6.319);
  }
  function ladera(color: string, perfil: (x: number) => number) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0,546);
    for (let x=0;x<w;x+=3) c.lineTo(x,perfil(x));
    c.lineTo(w,546);
    c.closePath();
    c.fill();
  }
  ladera('#8494a2',fondo);
  for (let x=410;x<1520;x+=23) {
    const y = fondo(x);
    mancha('#76859766',[x,y+1],[x+19,fondo(x+19)+1],[x-33,y+47],[x-84,y+82]);
  }
  ladera('#638575',pinos);
  for (let i=0;i<1641;i++) {
    const x = 373+i*733%1213;
    const r = 2.53+i%5;
    const y = pinos(x)+i*241%106;
    c.fillStyle = ['#486f67','#577967','#6a8460','#497168','#657e68'][i%5];
    elipse(x,y,r*0.72,r*1.103,sin(i)*0.073);
  }
  ladera('#a37362',tanajara);
  for (let x=1127;x<1713;x+=17) {
    const y = tanajara(x), l = x-1428;
    mancha(x%4 ? '#b98d6a94' : '#835f5c99',[x,y+3],[x+15,tanajara(x+15)+4],
      [x+l*0.475,y+112],[x+l*0.382,y+89]);
  }
  const bajo = (x: number) => 609 - pico(x,954,341,190) - pico(x,1374,343,148)
    + 7*cos(x/65) + 5*sin(x/32);
  ladera('#998a57',bajo);
  for (let i=0;i<156;i++) {
    const x=614+i*541%891, y=bajo(x)-18+i*103%98, l=5+i%7;
    if (y>521 || sin(x/53)<-0.64) continue;
    c.fillStyle = i%3 ? '#e5d6b7' : '#f0d7a2';
    c.fillRect(x,y,l,5+i%3);
    c.fillStyle = '#948276';
    c.fillRect(x-3,y,4,5+i%3);
    c.fillRect(x+3,y+1,2.38,3.8);
    if (i%2) mancha('#ae6552',[x-4,y],[x,y-2.7],[x+l-1.6,y-2.7],[x+l+1,y]);
  }
  const map = new T.CanvasTexture(cielo);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  return map;
}
