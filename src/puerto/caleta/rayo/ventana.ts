import * as T from 'three';
import { RELIEVES } from '../../../sistemas/VentanaDeLava';
import type { RayoDeLaCaleta } from '../../../sistemas/RayoDeLaCaleta';
import { desmontarPiezas, tallerDePiezas } from '../../piezas';
import { concha } from '../conchas';
import { visor, type Marco } from './camara';
import { agua, azar } from './roca';

const { sin, cos, PI } = Math;
const rampa = T.MathUtils.smoothstep;

// La corteza se forma primero en la superficie. La roca se apaga
// desde los bordes de cada grieta cuando deja de llegar material nuevo.
function colada(n: number) {
  const temperatura = new T.InstancedBufferAttribute(new Float32Array(2 * n), 2);
  const forma = new T.IcosahedronGeometry(0.5, 2);
  forma.setAttribute('estado', temperatura);
  const roca = new T.ShaderMaterial({
    vertexShader: `attribute vec2 estado;
  varying vec2 dato;
  varying vec3 uvw;
  varying vec3 direccion;
  void main(){
   dato=estado;
   vec3 q=position*vec3(11.4,8.9,10.6)+estado.y*6.;
   float ruido=sin(q.x+cos(q.y))*sin(q.z)*.061+.027*sin(q.y*3.+q.z*2.);
   vec3 p=position*(1.+ruido);
   uvw=q;
   direccion=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
  }`,
    fragmentShader: `varying vec2 dato;
  varying vec3 uvw;
  varying vec3 direccion;
  void main(){
   vec3 p=uvw;
   float t=dato.x;
   float pliegue=.5+.5*sin(p.z*3.1+sin(p.x+cos(p.y)*.9)+cos(p.y*2.7));
   float junta=abs(sin(p.z*1.729+sin(p.y*.97))+.89*cos(p.x*1.48-p.y)+.24*sin(4.01*p.y+sin(p.x*3.147)));
   float grieta=1.-smoothstep(.012,.036+.341*t,junta);
   float luz=clamp(dot(normalize(direccion),normalize(vec3(-.6,.865,.39))),0.,1.);
   float brillo=smoothstep(.35,1.,luz)*pliegue;
   vec3 frio=mix(vec3(.041,.032,.049),vec3(.113,.066,.059),dato.y);
   vec3 base=frio*(.527+.691*luz+.347*brillo-.378*grieta+.116*pliegue);
   vec3 ascua=vec3(1.,.049,.003)*(.295*pow(t,3.)+.493*t*grieta);
   vec3 fuego=mix(vec3(.573,.044,.002),vec3(1.,.764,.189),pow(grieta,2.13));
   vec3 c=base+ascua+fuego*(.261+.956*grieta)*grieta*t;
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  });
  return { bolas: new T.InstancedMesh(forma, roca, n), temperatura };
}

/** Un corte de costa. Las conchas permanecen en la misma capa. El movimiento
 * del agua representa su posición respecto a la playa en tres momentos.
 * Ni las alturas ni la duración de cada fase están a escala. */
export function ventana() {
  const escena = new T.Scene(),
    corte = new T.Group(),
    mar = new T.Group();
  escena.background = new T.Color('#133653');
  const ojo = visor(),
    marea = agua(mar, true);
  const sol = new T.DirectionalLight('#fff0c1', 2.274);
  sol.position.set(-5.42, 8, 4.52);
  escena.add(mar, corte, sol, new T.HemisphereLight('#d3f0ff', '#765558', 1.814));
  const r = azar(5165);
  const { pieza, bola, reunir } = tallerDePiezas();
  const piedra = new T.IcosahedronGeometry(0.5, 1);
  const colores = ['#754639', '#af6546', '#553d3e', '#845c46', '#e09758'];
  // Base oscura, lechos de cantos redondeados y frente de arena laminada.
  pieza('#533431', 0, -1.07, -0.24, 5.208, 1.728, 3.319);
  pieza('#a8663d', 0, -0.477, -0.19, 5.288, 0.51, 3.344);
  for (let i = 0; i < 5; i++) {
    const y = -0.309 + i * 0.123;
    pieza(
      ['#c88245', '#e1aa64', '#e9b172', '#bf8046', '#eabb76'][i],
      0,
      y,
      -0.217,
      5.31 - 0.042 * i,
      0.129,
      3.48 - 0.012 * i,
    );
  }
  pieza('#ffcd8a', 0, 0.232, -0.406, 5.1, 0.21, 3.027);
  for (let i = 0; i < 229; i++) {
    const x = (r() - 0.5) * 5.108,
      y = r() * 0.681 - 0.776,
      k = 0.042 + 0.163 * r();
    pieza(colores[i % 5], x, y, 1.457, k, 0.644 * k, k, bola, 0.18, i);
  }
  for (let i = 0; i < 198; i++) {
    const x = r() * 4.956 - 2.478,
      z = r() * 2.996 - 1.812,
      k = 0.016 + r() ** 3 * 0.173;
    pieza(
      ['#825a4b', '#fdefcd', '#c38753', '#f3e5b6', '#714841'][i % 5],
      x,
      0.342,
      z,
      k,
      0.512 * k,
      k * 0.904,
      bola,
      0.34,
      0.1 * i,
    );
  }
  for (let i = 0; i < 87; i++) {
    const x = (r() - 0.5) * 5.066,
      k = 0.032 + 0.13 * r();
    pieza(i % 3 ? '#996545' : '#ffe6ad', x, 0.216 + r() * 0.099, 1.253, k, 0.686 * k, k, bola, 0.21, 4 * i);
  }
  for (let i = 0; i < 42; i++) {
    const k = 0.48 + r() * 0.649;
    pieza(
      colores[i % 4],
      (i % 2 === 0 ? -1 : 1) * (2.554 + 0.114 * r()),
      -0.796 + 0.658 * r(),
      -1.566 + r() * 2.838,
      k * 0.652,
      k * 0.83,
      k,
      piedra,
      0.249,
      -i * 0.69,
    );
  }
  // Testigos del estrato. La misma talla del paseo queda visible de canto.
  for (const [i, tipo] of RELIEVES.entries()) {
    const x = (i - 1) * 1.534;
    const resto = new T.Mesh(concha(tipo), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }));
    resto.position.set(x, 0.176, 1.431);
    resto.scale.setScalar(0.405);
    resto.rotation.x = -0.681;
    corte.add(resto);
    pieza('#865637', x, 0.115, 1.426, 1.03, 0.754, 0.327, piedra, -0.252, 0.119);
  }
  // La colada avanza desde el fondo y se ramifica en lóbulos bajo el agua.
  for (let i = 0; i < 47; i++) {
    const x = (r() - 0.5) * 4.91,
      z = -2.206 + 0.831 * r();
    const k = 0.702 + r() * 0.94;
    pieza(
      ['#613b36', '#854c37', '#53383a', '#7f5041'][i % 4],
      x,
      0.368,
      z,
      k,
      k * (0.84 + 0.351 * cos(x)),
      k,
      piedra,
      r() * 0.3,
      -i * 0.638,
      0.29,
    );
  }
  reunir(corte, false);
  const almohadas: { x: number; y: number; z: number; a: number; d: number; k: number; u: number; g: number }[] =
    [];
  for (let fila = 0; fila < 5; fila++)
    for (let i = 0; i < 6; i++)
      for (let nivel = 0; nivel < 2; nivel++) {
        const x = (i - 2.5) * 0.873 + 0.268 * (fila % 2) - 0.112 + 0.193 * (r() - 0.5);
        const a = 0.322 + fila * 0.132 + nivel * 0.34 + 0.114 * Math.abs(x) * 0.29 + 0.066 * r();
        almohadas.push({
          x,
          y: 0.564 + (4 - fila) * 0.076 + 0.546 * nivel + 0.064 * r(),
          z: -1.869 + fila * 0.713 + nivel * 0.068,
          a,
          d: r() * 0.337 - 0.169,
          k: 0.978 + r() * 0.387,
          u: 0.716 + r() * 0.316,
          g: r(),
        });
      }
  const { bolas, temperatura } = colada(almohadas.length);
  const espuma = new T.InstancedMesh(
    bola,
    new T.MeshBasicMaterial({ color: '#bff9ef', transparent: true, opacity: 0.83, depthWrite: false }),
    145,
  );
  const vapor = new T.InstancedMesh(
    piedra,
    new T.MeshBasicMaterial({ color: '#fff8e2', transparent: true, opacity: 0.547, depthWrite: false }),
    66,
  );
  for (const m of [bolas, espuma, vapor]) {
    corte.add(m);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const p = new T.Object3D();
  function moverLava(s: number, t: number) {
    let solidos = 0,
      vahos = 0;
    almohadas.forEach(({ x, y, z, a, d, k, u, g }, i) => {
      const desarrollo = rampa(s, a, a + 0.298);
      if (!desarrollo) return;
      const calor = 1 - rampa(s, a + 0.144, a + 0.561);
      p.position.set(x, y + 0.046 * calor * sin(t * 3 + i), z - 0.526 * (1 - desarrollo));
      p.rotation.set(0.164 + d * 0.4, d, 0.258 * sin(g * 5));
      p.scale.set(k * desarrollo, 0.936 * desarrollo * u, 1.384 * desarrollo);
      p.updateMatrix();
      bolas.setMatrixAt(solidos, p.matrix);
      temperatura.setXY(solidos++, calor, g);
      if (calor > 0.1) {
        const q = (t * (0.594 + 0.189 * g) + g * 7.3) % 1;
        const radio = calor * desarrollo * (0.098 + q * 0.261) * sin(q * PI);
        p.position.set(x + 0.249 * sin(t * 2.013 + i), y + 0.23 + q * 0.887, z + 0.54);
        p.scale.setScalar(radio);
        p.updateMatrix();
        vapor.setMatrixAt(vahos++, p.matrix);
      }
    });
    bolas.count = solidos;
    vapor.count = vahos;
    temperatura.needsUpdate = true;
    for (const m of [bolas, vapor]) m.instanceMatrix.needsUpdate = true;
  }
  function presentar(j: RayoDeLaCaleta, w: number, h: number, m: Marco) {
    const t = j.reducido ? 0 : j.t,
      s = j.fecha;
    const llegada = rampa(s, 0, 0.814);
    const hoy = rampa(s, 1.165, 2);
    ojo.mirar(w, h, m, 0, 0.13 + 0.342 * llegada, 0.15, 0.715 - 0.365 * hoy, 7.448, 5.671);
    corte.rotation.y = -0.121 + 0.371 * hoy;
    marea(t, 0.942 - 0.53 * llegada + 0.511 * hoy);
    const nivel = 0.073 + 0.665 * llegada - 1.481 * hoy;
    mar.position.y = nivel + 0.035 * sin(2 * t);
    for (let i = 0; i < 145; i++) {
      const x = ((i % 73) - 36) * 0.074,
        w = 0.046 * sin(8 * x - t * 0.93);
      const v = sin(10.3 * x + 2.335 * t + i);
      const z = 1.529 + 0.097 * v + (i > 72 ? 0.17 : 0) - 0.122 * llegada + w;
      p.position.set(x, nivel - 0.188 + 0.044 * sin(t * 1.852) + 0.019 * sin(2.07 * t + x), z);
      p.scale.set(0.131 + 0.114 * v, 0.049, 0.112 + 0.063 * v);
      p.rotation.set(0, 0.224 * v, 0);
      p.updateMatrix();
      espuma.setMatrixAt(i, p.matrix);
    }
    espuma.instanceMatrix.needsUpdate = true;
    moverLava(s, t);
  }
  return { escena, camara: ojo.camara, presentar, cerrar: () => desmontarPiezas(escena) };
}
