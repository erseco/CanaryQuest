import * as T from 'three';
import { ASTROS, RADIO_CAMPO, type Buscador } from '../../sistemas/Buscador';
import { desmontarPiezas, tallerDePiezas } from '../piezas';
import { lente, estrellas } from './lente';

const oro = '#d89a4d',
  sol = '#ffe6a4',
  laton = '#a9612c',
  azul = '#288fa7',
  pino = '#115567',
  noche = '#152b46',
  negro = '#0a1525';
const disco = new T.CylinderGeometry(0.5, 0.5, 1, 32);
function aro() {
  const { pieza, reunir, cubo } = tallerDePiezas();
  const cuerpo = new T.Group(),
    anillo = new T.Group(),
    guia = new T.Group();
  const rueda = new T.CylinderGeometry(0.5, 0.5, 1, 112);
  const borde = (r: number, g: number) => new T.TorusGeometry(r, g, 7, 112);
  pieza(negro, 0, 0, -0.309, 2.52, 0.331, 2.52, rueda, Math.PI / 2);
  pieza(laton, 0, 0, -0.127, 2.444, 0.168, 2.444, rueda, Math.PI / 2);
  pieza(oro, 0, 0, -0.103, 2.365, 0.143, 2.365, rueda, Math.PI / 2);
  pieza(noche, 0, 0, -0.044, 2.256, 0.07, 2.256, rueda, Math.PI / 2);
  pieza('#81472c', 0, 0, 0.002, 1, 1, 1, borde(1.039, 0.044));
  pieza(sol, 0, 0, 0.037, 1, 1, 1, borde(1.027, 0.013));
  pieza(sol, 0, 0, -0.031, 1, 1, 1, borde(1.171, 0.013));
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 2 * Math.PI;
    pieza(
      i % 5 ? oro : sol,
      1.094 * Math.sin(a),
      1.094 * Math.cos(a),
      0.002,
      i % 5 ? 0.011 : 0.022,
      i % 5 ? 0.025 : 0.075,
      0.019,
      cubo,
      0,
      0,
      -a,
    );
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.25 + i * 0.5),
      x = Math.sin(a) * 1.163,
      y = Math.cos(a) * 1.163;
    pieza(laton, x, y, -0.021, 0.096, 0.054, 0.096, disco, Math.PI / 2);
    pieza(sol, x, y, 0.007, 0.072, 0.054, 0.072, disco, Math.PI / 2);
    pieza('#673720', x, y, 0.037, 0.059, 0.013, 0.011, cubo, 0, 0, i * 0.865);
  }
  reunir(cuerpo, false);
  // Aro azul moleteado. Las dos marcas coinciden en el foco.
  for (let i = 0; i < 112; i++) {
    const a = (2 * Math.PI * i) / 112;
    pieza(i % 2 ? pino : azul, 1.233 * Math.sin(a), 1.233 * Math.cos(a), -0.075, 0.063, 0.071, 0.156, cubo, 0, 0, -a);
  }
  pieza(sol, 0, 1.223, 0.042, 0.049, 0.118, 0.053);
  reunir(anillo, false);
  cuerpo.add(anillo);
  for (const l of [-1, 1]) {
    pieza('#ff9336', -0.061, l * 0.026, 0.055, 0.116, 0.045, 0.013, cubo, 0, 0, -l * 0.526);
    pieza(sol, -0.073, l * 0.026, 0.068, 0.099, 0.022, 0.014, cubo, 0, 0, -l * 0.526);
  }
  reunir(guia, false);
  cuerpo.add(guia);
  return { cuerpo, guia, anillo };
}

const trazos = [
  [3, 7],
  [7, 4],
  [3, 1],
  [4, 2],
  [1, 0],
  [0, 2],
  [1, 6],
  [2, 5],
  [0, 8],
];
function carta() {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const mapa = new T.Group();
  pieza('#78432c', 0, 0, -0.108, 1.169, 1.682, 0.112);
  pieza('#d8ad67', 0, 0, -0.046, 1.111, 1.633, 0.04);
  pieza('#ede1ae', 0, 0, -0.026, 1.087, 1.61, 0.031);
  pieza('#213655', 0, 0.007, -0.014, 1.015, 1.513, 0.028);
  for (let i = -3; i <= 3; i++) pieza('#2f4d6c', 0, 0.196 * i, 0.004, 0.994, 0.009, 0.005);
  for (let i = -2; i <= 2; i++) pieza('#2f4d6c', 0.196 * i, 0, 0.004, 0.009, 1.481, 0.005);
  pieza(oro, 0, 0.794, 0.043, 0.423, 0.157, 0.082);
  pieza('#75442c', 0, 0.82, 0.086, 0.297, 0.018, 0.024);
  for (const s of [-1, 1]) pieza(sol, s * 0.161, 0.781, 0.091, 0.031, 0.031, 0.021, bola);
  const coord = ({ x, y }: { x: number; y: number }) => new T.Vector2(0.061 * x, 0.061 * (y - 1.28));
  const posiciones = estrellas.map(coord);
  for (const [a, b] of trazos) {
    const u = posiciones[a],
      v = posiciones[b];
    pieza(
      '#96b2b7',
      (u.x + v.x) / 2,
      (u.y + v.y) / 2,
      0.01,
      u.distanceTo(v),
      0.014,
      0.009,
      cubo,
      0,
      0,
      Math.atan2(v.y - u.y, v.x - u.x),
    );
  }
  for (const [i, p] of posiciones.entries()) {
    const r = i === 8 ? 0.106 : i === 3 || i === 5 ? 0.079 : 0.049;
    pieza(i === 8 ? '#ef849b' : i === 3 ? '#fb7c32' : sol, p.x, p.y, 0.029, r, r, 0.035, bola);
  }
  reunir(mapa, false);
  const puntero = new T.Group(),
    diana = new T.Group();
  pieza('#63efe1', 0, 0, 0.065, 1, 1, 1, new T.TorusGeometry(0.119, 0.012, 6, 40));
  reunir(puntero, false);
  pieza('#ffb537', 0, 0, 0.082, 1, 1, 1, new T.TorusGeometry(0.061, 0.014, 6, 24));
  reunir(diana, false);
  mapa.add(puntero, diana);
  const marcas = ASTROS.map(p => {
    const marca = new T.Group(),
      v = coord(p);
    pieza('#94ffc7', v.x, v.y, 0.057, 0.058, 0.058, 0.036, disco, Math.PI / 2);
    reunir(marca, false);
    mapa.add(marca);
    return marca;
  });
  function actualizar(j: Buscador, x: number, y: number) {
    const l = coord({ x, y });
    puntero.position.set(l.x, l.y, 0);
    diana.visible = puntero.visible = !!j.objetivo;
    if (j.objetivo) {
      const p = coord(j.objetivo);
      diana.position.set(p.x, p.y, 0);
    }
    marcas.forEach((m, i) => (m.visible = i < j.actual.paso - 1));
  }
  return { mapa, actualizar };
}

function tripode() {
  const { pieza, reunir } = tallerDePiezas();
  const base = new T.Group(),
    cabezal = new T.Group(),
    tubo = new T.Group(),
    ocular = new T.Group();
  base.add(cabezal);
  cabezal.add(tubo);
  tubo.add(ocular);
  base.position.y = -0.095;
  for (let i = 0; i < 3; i++) {
    const pata = new T.Group();
    pata.rotation.y = (i * Math.PI * 2) / 3 - 0.54;
    pieza('#c37339', 0, -0.438, 0.27, 0.11, 0.976, 0.093, undefined, -0.434);
    pieza('#f3b653', 0, -0.598, 0.334, 0.132, 0.066, 0.148, undefined, -0.434);
    pieza(noche, 0, -0.904, 0.461, 0.113, 0.243, 0.113, undefined, -0.434);
    pieza(negro, 0, -0.998, 0.497, 0.145, 0.081, 0.14, disco);
    pieza(oro, 0, -0.311, 0.116, 0.048, 0.282, 0.043, undefined, Math.PI * 0.5);
    reunir(pata, false);
    base.add(pata);
  }
  pieza(noche, 0, -0.037, 0, 0.393, 0.11, 0.393, disco);
  pieza(oro, 0, 0.022, 0, 0.407, 0.057, 0.407, disco);
  reunir(base, false);
  for (const l of [-1, 1]) {
    pieza(azul, 0, 0.159, 0.189 * l, 0.123, 0.274, 0.049);
    pieza(oro, 0, 0.246, 0.222 * l, 0.121, 0.038, 0.121, disco, Math.PI / 2);
  }
  pieza(pino, 0, 0.078, 0, 0.314, 0.087, 0.314, disco);
  reunir(cabezal, false);
  tubo.position.y = 0.248;
  for (const [x, r, a, c] of [
    [0.126, 0.279, 1.027, '#eee0b7'],
    [0.496, 0.329, 0.297, pino],
    [0.635, 0.35, 0.069, oro],
    [0.671, 0.294, 0.023, noche],
    [0.694, 0.219, 0.027, '#67dcec'],
    [-0.317, 0.321, 0.128, noche],
    [-0.385, 0.299, 0.052, oro],
    [0.15, 0.297, 0.046, laton],
    [-0.162, 0.296, 0.057, laton],
  ] as const)
    pieza(c, x, 0, 0, r, a, r, disco, 0, 0, Math.PI / 2);
  pieza(oro, -0.308, -0.164, 0, 0.126, 0.145, 0.126, disco);
  reunir(tubo, false);
  for (const [x, r, a, c] of [
    [-0.425, 0.147, 0.34, laton],
    [-0.588, 0.203, 0.098, noche],
    [-0.644, 0.213, 0.046, oro],
  ] as const)
    pieza(c, x, 0, 0, r, a, r, disco, 0, 0, Math.PI / 2);
  reunir(ocular, false);
  return { base, tubo, cabezal, ocular };
}

const centroFinal = { x: 0, y: 1.27 },
  campoFinal = 12.48;
function figura() {
  const { pieza, reunir } = tallerDePiezas();
  const grupo = new T.Group();
  for (const [a, b] of trazos) {
    const u = estrellas[a],
      v = estrellas[b],
      dx = v.x - u.x,
      dy = v.y - u.y;
    const n = Math.max(2, Math.round(Math.hypot(dx, dy) / 0.467));
    for (let i = 1; i < n; i++) {
      pieza(
        '#6baabc',
        (u.x + (dx * i) / n - centroFinal.x) / campoFinal,
        (u.y + (dy * i) / n - centroFinal.y) / campoFinal,
        0.036,
        0.024,
        0.011,
        0.003,
        undefined,
        0,
        0,
        Math.atan2(dy, dx),
      );
    }
  }
  reunir(grupo, false);
  return grupo;
}

/** Mantiene las piezas pequeñas a los lados en mesa o, en vertical,
 * encima del ocular. Si no caben, queda todo el ancho para el cielo. */
export function escenaOrion() {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 28);
  camara.position.z = 10;
  escena.background = new T.Color('#102641');
  const luz = new T.DirectionalLight('#ffdfaa', 2.24);
  luz.position.set(-5.1, 7.13, 5.25);
  const rebote = new T.DirectionalLight('#84cdff', 1.336);
  rebote.position.set(6, 1.9, -2.682);
  escena.add(luz, rebote, new T.HemisphereLight('#cedfff', '#e5966a', 1.816));
  const { cristal, uniformes: u } = lente(),
    { cuerpo, guia, anillo } = aro(),
    { base, tubo, cabezal, ocular } = tripode();
  const cartaSelene = carta(),
    mapa = cartaSelene.mapa,
    estrellasUnidas = figura();
  const horizonte = new T.Mesh(
    new T.PlaneGeometry(2, 2, 24, 16),
    new T.ShaderMaterial({
      uniforms: { proporcion: { value: 1 } },
      vertexShader: `varying vec2 p;
  void main(){p=position.xy;gl_Position=vec4(position.xy,.9999,1.);}`,
      fragmentShader: `varying vec2 p;
  uniform float proporcion;
  void main(){
   vec2 v=p*vec2(proporcion,1.);
   float d=length(v);
   vec3 c=mix(vec3(.029,.054,.143),vec3(.11,.248,.347),exp(-d*.97));
   c+=vec3(.117,.044,.031)*exp(-17.*abs(p.y+.604+.166*cos(v.x*1.35)));
   float perfil=-.561+.055*sin(v.x*4.)+.022*sin(17.2*v.x)+.013*sin(30.267*v.x)+.013*cos(59.04*v.x);
   if(p.y<perfil)c=vec3(.059,.122,.215);
   if(p.y<-.78-.121*sin(4.3*v.x)+.012*sin(39.19*v.x))c=vec3(.046,.089,.148);
   if(p.y>perfil){
    vec2 h=floor(v*18.);
    float n=fract(sin(dot(mod(h,64.),vec2(12.9898,78.233)))*4375.55);
    float r=length(fract(v*18.)-.3-.4*n);
    c+=vec3(.27,.397,.445)*step(.797,n)*(1.-smoothstep(.0,.076,r));
   }
   gl_FragColor=vec4(c,1.);
  }`,
    }),
  );
  horizonte.frustumCulled = false;
  escena.add(horizonte, cuerpo, cristal, base, mapa, estrellasUnidas);
  let x = 0,
    y = 0,
    foco = 0,
    t = 0,
    pulso = 0,
    primera = true,
    angulo = 0;
  const vista = { x: 0, y: 0, r: 0 };
  // La proyección es ortográfica y el mapa tiene una leve inclinación.
  // Intersección del rayo paralelo real con el papel, en vez de con su caja.
  function tocarCarta(px: number, py: number) {
    if (!mapa.visible || !vista.r) return;
    const rayo = new T.Ray(new T.Vector3((px - vista.x) / vista.r, (vista.y - py) / vista.r, 10), new T.Vector3(0, 0, -1));
    mapa.updateWorldMatrix(true, false);
    rayo.applyMatrix4(mapa.matrixWorld.clone().invert());
    const p = rayo.at(-rayo.origin.z / rayo.direction.z, new T.Vector3());
    if (Math.abs(p.x) > 0.557 || Math.abs(p.y) > 0.81) return;
    return { x: p.x / 0.061, y: p.y / 0.061 + 1.28 };
  }
  function render(
    j: Buscador,
    dt: number,
    w: number,
    h: number,
    m: { x: number; y: number; w: number; h: number },
    quieto: boolean,
    seguir: boolean,
  ) {
    const mesa = m.w / m.h >= 1.812,
      alto = m.h / m.w >= 1.578;
    const r = Math.max(
      1,
      mesa ? Math.min(m.h / 2.624, m.w / 5.693) : alto ? Math.min(m.w / 2.693, m.h / 4.297) : Math.min(m.w, m.h) / 2.629,
    );
    vista.x = m.x;
    vista.y = m.y + (alto ? 0.774 * r : 0);
    vista.r = r;
    camara.left = -vista.x / r;
    camara.right = (w - vista.x) / r;
    camara.top = vista.y / r;
    camara.bottom = (vista.y - h) / r;
    camara.updateProjectionMatrix();
    horizonte.material.uniforms.proporcion.value = w / h;
    const estado = j.actual;
    const a = quieto || primera || seguir ? 1 : 1 - Math.exp(-11.893 * dt);
    const p = j.fin ? centroFinal : estado;
    x += (p.x - x) * a;
    y += (p.y - y) * a;
    foco += (estado.foco - foco) * (quieto || primera ? 1 : 1 - Math.exp(-17.23 * dt));
    const num = j.fin ? 1 : 0;
    angulo += (num - angulo) * (quieto || primera ? 1 : 1 - Math.exp(-4.64 * dt));
    primera = false;
    if (!quieto) t += dt;
    pulso = quieto ? 0 : Math.max(0, pulso - dt * 2.174);
    const campo = RADIO_CAMPO + angulo * (campoFinal - RADIO_CAMPO);
    u.centro.value.set(x, y);
    u.difusion.value = Math.abs(foco) / 7;
    u.tiempo.value = quieto ? 0 : t;
    u.campo.value = campo;
    u.acierto.value = Number(j.listo);
    u.fin.value = angulo;
    u.pulso.value = pulso;
    anillo.rotation.z = -foco * 0.102;
    estrellasUnidas.visible = j.fin && angulo > 0.993;
    base.visible = mapa.visible = mesa || alto;
    if (mesa || alto) {
      const s = alto ? 0.763 : 1;
      mapa.scale.setScalar(s);
      base.scale.setScalar(s);
      mapa.position.set(alto ? 0.663 : 2.012, alto ? 2.176 : 0, -0.377);
      base.position.set(alto ? -0.674 : -2.041, alto ? 2.158 : -0.023, -0.247);
      base.rotation.set(0.195, -0.258, 0.0);
      mapa.rotation.set(-0.087, -0.117, -0.114);
      cabezal.rotation.y = 0.157 - x * 0.083;
      tubo.rotation.z = 0.522 + y * 0.049;
      ocular.position.x = foco * 0.0173;
      cartaSelene.actualizar(j, x, y);
    }
    guia.visible = !!j.objetivo && !j.listo;
    if (guia.visible) {
      const dx = j.objetivo.x - x,
        dy = j.objetivo.y - y;
      const radio = Math.min(0.907, Math.hypot(dx, dy) / campo + 0.242);
      const dir = Math.atan2(dy, dx);
      guia.position.set(radio * Math.cos(dir), radio * Math.sin(dir), 0.023);
      guia.rotation.z = dir;
      // Fuera, señala por dónde seguir. Dentro, apunta hacia la estrella.
      if (Math.hypot(dx, dy) / campo < radio) guia.rotation.z += Math.PI;
    }
  }
  return {
    escena,
    camara,
    vista,
    render,
    tocarCarta,
    marcar() {
      pulso = 1;
    },
    destruir() {
      desmontarPiezas(escena);
    },
  };
}
