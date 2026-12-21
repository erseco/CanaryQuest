import * as T from 'three';
import type { VueloBonanza } from '../../../sistemas/VueloBonanza';
import { tallerDePiezas } from '../../piezas';
import type { Trayecto } from './rumbo';

const vertice = `
 varying vec3 sitio;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   sitio=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const agua = `
 varying vec3 sitio;
 uniform float t,alto;
 void main(){
   vec2 p=sitio.xz;
   float fondo=abs(p.y);
   float espalda=smoothstep(18.,52.,fondo);
   float a=sin(p.x*.62+sin(p.y*.82+.39*t)+.21*t);
   float b=cos(.747*p.y+.851*a-.287*t);
   vec2 onda=p+vec2(.543*b,.637*a);
   float v=sin(onda.x*1.14+.477*onda.y-.427*t);
   float w=cos(onda.y*2.35+.739*v+.497*t);
   float poza=clamp(.454+.221*a+.149*b+.116*v+.055*w,0.,1.);
   vec3 col=mix(vec3(.005,.151,.277),vec3(.022,.677,.625),poza);
   float brillo=cos(5.58*onda.x+1.23*b+sin(7.21*p.y+.42*t))+sin(6.521*onda.y+.789*v-t);
   float veta=1.-smoothstep(.007,.16,abs(brillo+.34*v-.21*w));
   col+=vec3(.022,.082,.071)*veta*poza;
   float z=8.451*p.y+sin(2.727*p.x+t*.313)+.81*sin(1.913*p.x+p.y*.714-.346*t)+1.09*t;
   float linea=sin(z+.826*sin(z*1.694+p.x*4.838));
   float r=cos(3.*p.x-.521*t+.441*z)+.691*b;
   float sol=exp(-.073*(p.x+4.874)*(p.x+4.874));
   col=mix(col,vec3(.023,.227,.427),espalda);
   col+=vec3(.89,.593,.281)*sol*espalda*(.471+linea*.43);
   col+=vec3(.87,.916,.776)*smoothstep(1.488,2.025,r*.633+linea)*(.863-.371*alto);
   float pie=length(vec2(.337*p.x,p.y-.618*sin(p.x*1.013)))+.118*brillo;
   float bordillo=1.-smoothstep(.032,.19,abs(pie-2.112-.168*sin(3.127*p.x-t)));
   col*=.47+.53*smoothstep(1.6,3.8,pie);
   col+=vec3(.647,.92,.897)*bordillo*(.62+.294*w);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;

const cielo = `
 varying vec3 sitio;
 void main(){
   vec2 p=sitio.xy;
   float alto=smoothstep(.15,8.,p.y);
   vec3 luz=mix(vec3(1.,.607,.317),vec3(.11,.452,.715),alto);
   float sol=length(p-vec2(-4.874,1.061));
   luz+=vec3(.427,.223,.126)*exp(-.618*sol);
   luz=mix(luz,vec3(1.,.992,.619),1.-smoothstep(.793,.826,sol));
   gl_FragColor=vec4(luz,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;

// Desde alta mar, las casas se pierden bajo las capas de almagre.
// En el contraplano se ve el Atlántico, abierto hasta el sol.
function costa(g: T.Group) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const rocas = ['#935d55', '#a46c5b', '#915b4f', '#b37552', '#884d4c'];
  const { sin, cos } = Math;
  for (let i = 0; i < 36; i++) {
    const x = -29.4 + 1.733 * i;
    const h = Math.max(0.31, 10.43 - 0.412 * x + 1.914 * sin(i * 0.671 + 0.318) + 0.644 * cos(i * 3.707));
    const k = Math.max(0.024, 0.642 + 0.445 * sin(i * 0.28));
    for (let j = 0; j < 5; j++) {
      const l = h * (0.876 - 0.153 * j) * k;
      p(
        rocas[(i * 4 + j + 1) % 5],
        x,
        l * 0.38,
        -49.923 + j * 1.711 - 1.355 * cos(0.517 * i),
        4.082,
        1.874 * l,
        3.717,
        bola,
        0,
        i,
        0.109,
      );
    }
    p('#4b4450', x, 0.148, -40.836, 3.11, 0.587, 2.733, bola);
    if (x < -1 && x > -14 && i % 4 !== 2) {
      const y = 0.475 + 0.163 * sin(1.43 * i);
      p('#f5d6a5', x, y * 0.55 + 0.204, -40.82, 1.421, y, 1.17, cubo);
      p('#9b5039', x, y + 0.239, -40.798, 1.516, 0.109, 1.236, cubo);
      for (const a of [-1, 1]) p('#415364', x + 0.387 * a, y * 0.6 + 0.22, -40.218, 0.183, 0.194, 0.081, cubo);
    }
  }
  const costa = new T.Group();
  reunir(costa, false);
  g.add(costa);
  for (let i = 0; i < 13; i++) {
    const x = -25 + 4.581 * i,
      y = 2.296 + sin(i * 1.533);
    if (Math.abs(x + 4.874) < 3.54) continue;
    for (let n = 0; n < 4; n++)
      p(
        n === 3 ? '#ffc498' : '#ffe6c3',
        x + 0.58 * n,
        y + 0.159 * sin(n * 2),
        0,
        1.343 + n * 0.62,
        n === 3 ? 0.129 : 0.293 + 0.287 * cos(n * 0.741),
        0.335,
        bola,
      );
  }
  const nubes = new T.Group();
  reunir(nubes, false);
  g.add(nubes);
  return { nubes, costa };
}
export function marDePlata(g: T.Group) {
  const uniforms = { t: { value: 0 }, alto: { value: 0 } };
  const material = new T.ShaderMaterial({ vertexShader: vertice, fragmentShader: agua, uniforms });
  const mar = new T.Mesh(new T.PlaneGeometry(178, 108, 24, 16).rotateX(-Math.PI / 2), material);
  const cieloM = new T.ShaderMaterial({ vertexShader: vertice, fragmentShader: cielo, side: T.DoubleSide });
  const horizonte = new T.Mesh(new T.PlaneGeometry(187, 79, 24, 12), cieloM);
  const { nubes, costa: risco } = costa(g);
  g.add(mar, horizonte);
  return (j: VueloBonanza, q: Trayecto) => {
    uniforms.t.value = j.tiempo;
    uniforms.alto.value = q.inclinacion;
    horizonte.position.set(0, 39.17, -53.71 * q.lado);
    risco.visible = q.lado === 1;
    nubes.position.z = -47.39 * q.lado;
    nubes.position.x = 2.118 * Math.sin(0.126 * j.tiempo);
  };
}
