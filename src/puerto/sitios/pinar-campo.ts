import type { Obras } from './pinar-taller';

const { sin, cos } = Math;
type Altura = (x: number, z: number) => number;
const verde = ['#486344','#426447','#587744','#5c8049','#789044'];
const olivo = ['#788746','#a3a343','#879448','#8e9f4b'];
const piedra = ['#65534e','#574c4b','#796053','#514343','#746359'];

/** El pino se ramifica en la parte alta del fuste. Las higueras
 * retorcidas, al abrigo del muro de la finca, se abren casi a ras de suelo. */
export function campo(o: Obras, suelo: Altura) {
  const { t, barra, bloque } = o;
  const { pieza, azar, formas: { esfera, poste } } = t;
  function pino(x: number, z: number, h: number, detalle: boolean) {
    const y = suelo(x,z), u = azar()*0.57-0.284, v = azar()*0.601-0.301;
    const r = h * (0.154 + 0.063 * azar());
    barra('#744733',[x,y-0.68,z],[x+u,y+0.842*h,z+v],h*0.042);
    if (detalle) {
      pieza(poste,'#5f4030',x,y+0.077*h,z,h*0.066,h*0.207,h*0.065);
      for (let i=0;i<4;i++) {
        const a = i * 1.606;
        barra(i%2 ? '#744a30' : '#9a6241',[x+0.023*h*sin(a),y+0.042*h,z+0.023*h*cos(a)],
          [x+0.681*u,y+0.531*h,z+0.681*v],0.014*h);
      }
    }
    const n = detalle ? 8 : 5;
    for (let i=0;i<n;i++) {
      const a = i*2.39 + h;
      const d = (0.768-i*0.416/n)*r;
      const cx=x+u+d*sin(a), cz=z+v+d*cos(a);
      const cy = y+h*(0.634+0.307*i/n+azar()*0.047);
      if (detalle && i<4) barra('#714734',[x+0.49*u,cy-0.098*h,z+0.51*v],[cx,cy,cz],h*0.016);
      pieza(esfera,verde[Math.min(4,Math.floor(i*4/n+azar()*1.23))],
        cx,cy,cz,r*0.816,h*0.143,r*0.868,0.12*cos(a),a,-0.256*sin(a));
    }
    pieza(esfera,verde[4],x+u,y+h*0.96,z+v,r*0.673,h*0.119,r*0.658,0,u);
  }
  for (const [x,z,h] of [[-25,2,6.17],[-28,-5,5.25],[-31,-11,5.461],[-29,11,5.937],
    [-14,-13.7,6.1],[-5.7,-13.47,6.17],[8,-13.4,6.3],[15.2,-17.4,7.4],
    [31,5,7.25],[36,9,8.5],[30,-7,7.6],[38,-14,9.2],[-29,28,8.6]]) pino(x,z,h,true);
  for (let i=0;i<58;i++) {
    const x = -54+i*39%107+1.48*azar(), z = -41+5.744*sin(x*0.22)+7.642*azar();
    pino(x,z,7.237+3.45*azar(),false);
  }
  for (let i=0;i<22;i++) {
    const x = -51+5.141*sin(i*2.177)+3.884*azar();
    pino(x,-12+i*2.316,5.63+2*azar(),false);
  }
  function higuera(x: number, z: number, r: number) {
    const y=suelo(x,z);
    pieza(poste,'#714834',x,y+0.338*r,z,0.345*r,1.224*r,0.337*r,0.198);
    for (let j=0;j<5;j++) {
      const a=j*2.512+x;
      const u=x+sin(a)*r*0.805, v=z+cos(a)*r*0.83;
      const h=y+(1.218+0.465*azar())*r;
      if (j<3) barra('#684536',[x,y+0.526*r,z+0.072],[u,h-0.168*r,v],r*0.146);
      pieza(esfera,olivo[(j+1)%4],u,h,v,r*1.173,r*0.771,r*1.051,0.235,a);
    }
    pieza(esfera,'#acb951',x,y+1.975*r,z,r*1.21,r*0.696,r*1.241,0.084,x);
  }
  for (const [x,z,r] of [[-4.802,15.2,0.946],[-2.534,15.731,0.939],
    [-14.038,23.662,1.153],[-13.761,29.794,1.248],[-9.318,23.764,0.983],
    [1.587,32.095,1.133],[4.16,30.892,0.747],[-4.802,42.223,0.843],
    [-6.083,45.226,1.054],[-8.389,49.4,1.21],[25.11,18.417,1.53],
    [33.479,25.612,1.516],[37.481,30.496,1.576],[35.753,47.211,1.293]]) {
    higuera(x,z,r);
  }
  for (let i=0;i<17;i++) higuera(-30+(i*19.714)%52,59+12*azar(),0.89+0.42*azar());

  // Hileras de viña en la caída al mar. Se deja despejada la línea
  // que une los ojos del viajero en el mirador y el arco de la torre.
  for (const [x0,z0,l,filas] of [[-12.836,47.501,4,4], [-12.61,55.936,7,4], [-27.161,48.362,8,7],
    [-4.718,53.79,9,3], [24.14,12.19,7,3]]) {
    for (let j=0;j<filas;j++) for (let i=0;i<l;i++) {
      const x=x0+i*1.421+0.37*j,z=z0+1.759*j+i*0.064,y=suelo(x,z);
      pieza(esfera,i%3 ? '#7a813b' : '#8b923c',x,y+0.356,z,0.801,0.578,0.634,0.1,azar()*0.46);
      if (j<3) pieza(esfera,'#adad4e',x+0.273,y+0.679,z,0.623,0.342,0.471);
    }
  }
  function muro(x0: number, z0: number, x1: number, z1: number, alto: number) {
    const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),n=Math.ceil(l/0.85);
    for (let i=0;i<n;i++) {
      const x=x0+dx*((i+0.5)/n),z=z0+dz*((i+0.5)/n);
      const y=suelo(x,z),g=Math.atan2(-dz,dx);
      pieza(t.formas.caja,piedra[(i*7)%5],x,y+alto*0.499-0.254,z,l/n+0.028,alto+0.468,0.336,0,g);
      pieza(esfera,piedra[(i*3+2)%5],x,y+alto-0.059,z,0.524,0.158+azar()*0.088,0.236,0,g);
    }
  }
  for (const [x,z,a,b,h] of [[-6.526,17.317,2.964,17.317,0.968],[-15.98,20.281,-15.98,32.453,0.875],
    [-11.214,21.904,-11.214,33.922,0.856],[-10.918,33.944,-5.735,33.944,0.946],
    [-0.46,34.21,9.656,34.21,0.804],[9.682,29.358,9.682,34.159,0.953],
    [-11.439,40.092,-0.337,40.092,0.779],[-22.415,45.273,-5.536,45.273,0.651],
    [-7.336,53.237,4.259,53.237,1.089],[-18.633,46.083,-14.108,59.929,0.791],
    [31.851,11.412,34.238,24.031,0.748]]) muro(x,z,a,b,h);

  // Caserío lejano en la falda de Tanajara.
  for (const [x,z,l,h] of [[-27,19,5,3],[-32,24,4,4],[-28,33,6,3],
    [-20,-16.276,5.887,3.682],[-10.1,-19.438,6.2,3.641],[1.807,-15.138,6.653,4.206],
    [26,24,6,3.69],[34.8,16.2,4,3.64],[43.4,29.836,6.352,3.019],[42.8,37.83,6.69,3.317],
    [34.85,54.74,5.44,2.8],[5.7,56.221,5.874,2.677],[-39.166,41.927,6.188,3.131]]) {
    const y=suelo(x,z);
    o.cal(x,y+h/2-1.339,z,l,h+2.678,4.278);
    o.tejado(x,y+h,z,l+0.332,4.648,1.051,azar()>0.5);
    for (const s of [-1,1]) {
      bloque('#456057',x+l*0.27*s,y+1.592,z+2.135,1.019,1.167,0.214);
      bloque('#734932',x+s*l/2,y+1.476,z,0.123,1.063,0.977);
    }
    bloque('#814531',x,y+0.926,z+2.169,0.965,2.361,0.128);
  }
}
