import * as T from 'three';
import { MUESCA, VUELTA, type Linterna } from '../../sistemas/Linterna';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI, abs } = Math;
const bronce = '#b56429', oro = '#f2b546', canto = '#ffe299', cobre = '#984128';
const azul = '#15344d', verde = '#246163', hierro = '#423635';

/** El aro de pruebas está montado sobre una mesa de tea. Las cuatro
 * estrellas fijas son las referencias del cuarto de vuelta. */
function mesa(base: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(1, 1, 1, 64);
  const clavo = new T.CylinderGeometry(1, 1, 1, 14);
  const anillo = (r: number, d: number, y: number, c: string) =>
    pieza(c, 0, y, 0, 1, 1, 1, new T.TorusGeometry(r, d, 7, 80), PI / 2);
  const madera = ['#69342b', '#553034', '#703c31', '#603337'];
  for (let j = -11; j <= 11; j++) {
    const z = j * 0.852;
    for (let k = -4; k <= 4; k++) pieza(madera[(j + 12) % 4], k * 5 + 0.312 * (j % 3), -0.626, z, 4.994, 0.211, 0.837);
    for (let n = 0; n < 8; n++) pieza(n % 3 ? '#5b3030' : '#4a2725',
      5.32 * sin(j * 3.17 + n * 0.912), -0.519, z + 0.11 * (n - 3.5), 1.2 + 1.14 * cos(n * j), 0.006, 0.019, bola);
  }
  for (const [r, y, h, color] of [
    [2.67, -0.394, 0.228, hierro], [2.717, -0.322, 0.124, bronce], [2.56, -0.183, 0.269, verde],
    [2.49, -0.042, 0.154, oro], [2.434, 0.031, 0.097, azul], [1.804, 0.082, 0.078, '#20646e'],
    [1.728, 0.103, 0.073, '#174554'], [1.149, 0.148, 0.079, bronce], [1.031, 0.187, 0.078, verde],
  ] as const) pieza(color, 0, y, 0, r, h, r, cilindro);
  for (const [r, d, y, color] of [
    [2.608, 0.089, -0.205, oro], [2.464, 0.072, 0.047, canto], [2.348, 0.018, 0.087, bronce],
    [1.957, 0.016, 0.079, bronce], [1.764, 0.036, 0.134, canto], [1.23, 0.021, 0.144, oro],
    [1.117, 0.039, 0.189, canto],
  ] as const) anillo(r, d, y, color);
  for (let i = 0; i < 48; i++) {
    const a = i * PI / 24, x = sin(a), z = -cos(a);
    pieza(i % 4 ? bronce : canto, x * 2.256, 0.086, z * 2.256,
      i % 4 ? 0.017 : 0.06, 0.024, i % 4 ? 0.125 : 0.191, undefined, 0, -a);
    if (i % 4) continue;
    const estrella = i % 12 === 0;
    pieza(estrella ? '#855326' : hierro, x * 2.106, 0.107, z * 2.106, 0.174, 0.06, 0.174, clavo);
    pieza(estrella ? canto : '#56717b', x * 2.106, 0.151, z * 2.106, 0.103, 0.03, 0.103, clavo);
    pieza(estrella ? '#ffe4a0' : verde, x * 1.493, 0.151, z * 1.493, 0.042, 0.025, 0.486, undefined, 0, -a);
    if (estrella) for (let p = 0; p < 4; p++)
      pieza(p % 2 ? oro : canto, x * 2.688, 0.139, z * 2.688, 0.145, 0.153, p % 2 ? 0.32 : 0.532, bola, 0, p * PI / 4);
  }
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2 + PI / 4, x = sin(a), z = -cos(a);
    pieza(hierro, x * 2.524, -0.211, z * 2.524, 0.268, 0.242, 0.547, undefined, 0, -a);
    pieza(oro, x * 2.683, -0.048, z * 2.683, 0.101, 0.091, 0.101, clavo);
    pieza(cobre, x * 2.683, 0.002, z * 2.683, 0.134, 0.017, 0.027, undefined, 0, a);
  }
  reunir(base);
}

function lampara(g: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(1, 1, 1, 32);
  for (const [r, alto, y, color] of [
    [0.494, 0.093, 0.27, oro], [0.412, 0.141, 0.38, hierro], [0.39, 0.175, 0.52, cobre],
    [0.334, 0.08, 0.626, canto], [0.271, 0.323, 0.792, oro], [0.282, 0.062, 1.031, canto],
    [0.195, 0.15, 1.112, bronce], [0.116, 0.05, 1.204, oro],
  ] as const) pieza(color, 0, y, 0, r, alto, r, cilindro);
  for (let k = 0; k < 6; k++) {
    const a = k * PI / 3;
    pieza(bronce, 0.324 * cos(a), 0.824, 0.324 * sin(a), 0.035, 0.386, 0.035);
  }
  pieza(oro, 0, 1.233, 0, 0.186, 0.159, 0.186, bola);
  reunir(g);
  const luz = new T.Mesh(new T.SphereGeometry(0.309, 24, 16), new T.MeshBasicMaterial({ color: '#fff5a0' }));
  luz.scale.y = 0.753;
  luz.position.y = 0.817;
  g.add(luz);
  const foco = new T.PointLight('#ffe3a2', 3.4, 3.71);
  foco.position.copy(luz.position);
  g.add(foco);
  return foco;
}

function panel(fijo: boolean) {
  const placa = new T.Group();
  const { pieza, bola, reunir } = tallerDePiezas();
  const perno = new T.CylinderGeometry(1,1,1,16);
  pieza(hierro, 0, 0.217, -1.489, 0.177, 0.172, 1.289);
  pieza(oro, 0, 0.321, -1.522, 0.108, 0.072, 1.253);
  pieza(verde, 0, 0.341, -1.251, 0.422, 0.143, 0.294);
  pieza(verde, 0, 1.163, -1.251, 0.46, 0.076, 0.159);
  pieza(oro, 0, 1.207, -1.251, 0.442, 0.027, 0.176);
  pieza('#193838', 0, 1.229, -1.251, 0.231, 0.038, 0.106);
  for (const s of [-1, 1]) {
    pieza(oro, s * 0.204, 0.771, -1.246, 0.034, 0.807, 0.034, perno);
    pieza(canto, s * 0.204, 1.22, -1.246, 0.077, 0.081, 0.073, bola);
    for (let j = 0; j < 5; j++) {
      const y = 0.78 + s * (0.201 + j * 0.033);
      pieza(j % 2 ? '#94e9de' : '#36818a', 0, y, -1.270, 0.363, 0.031, 0.107, undefined, s * 0.184);
    }
  }
  // Anillos concéntricos a ambos lados de la lente para poder leer el
  // relieve desde delante y desde detrás de la linterna.
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) {
    const forma = new T.TorusGeometry(i * 0.0374, 0.014, 5, 24);
    pieza(i === 5 ? oro : i % 2 ? '#ffefab' : '#6fa499', 0, 0.78, -1.249 + s * 0.079, 1, 1, 1, forma);
  }
  pieza(fijo ? hierro : bronce, 0, 0.244, -2.104, 0.232, 0.248, 0.232, perno);
  pieza(canto, 0, 0.357, -2.104, 0.197, 0.071, 0.197, perno);
  if (fijo) pieza(azul, 0, 0.485, -2.104, 0.196, 0.043, 0.042, undefined, 0, 0.382);
  reunir(placa);
  const vidrio = new T.MeshStandardMaterial({ color: '#69e4e6', roughness: 0.188, metalness: 0.16, emissive: '#245170' });
  const lente = new T.Mesh(new T.SphereGeometry(0.186, 24, 12), vidrio);
  lente.position.set(0,0.78,-1.248);
  lente.scale.z = 0.481;
  placa.add(lente);
  const pomo = new T.Mesh(new T.CylinderGeometry(0.136, 0.172, 0.116, 16), vidrio);
  pomo.position.set(0,0.417,-2.104);
  placa.add(pomo);
  const agarres = [...placa.children];

  const haz = new T.Mesh(new T.CylinderGeometry(0.289, 0.082, 1.211, 16, 1, true),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  haz.position.set(0,0.583,-1.8905);
  haz.rotation.x = -PI / 2 - 0.269;
  haz.scale.z = 0.829;
  placa.add(haz);
  const puntero = new T.Mesh(new T.TorusGeometry(0.293, 0.042, 6, 32), new T.MeshBasicMaterial({ color: '#fff6b8' }));
  puntero.position.set(0,0.488,-2.104);
  puntero.rotation.x = PI / 2;
  placa.add(puntero);
  const origen = new T.Mesh(new T.CylinderGeometry(0.141, 0.086, 1.024, 12, 1, true), haz.material);
  origen.position.set(0,0.806,-0.7055);
  origen.rotation.x = -PI / 2;
  placa.add(origen);
  return {
    placa, agarres,
    pintar(marca: number, activa: boolean, lista: boolean, t: number) {
      placa.rotation.y = -marca * MUESCA;
      puntero.visible = activa;
      puntero.scale.setScalar(1.09 + 0.073 * sin(t * 3.562));
      vidrio.color.set(lista ? '#fffab3' : fijo ? '#426878' : '#53d9f3');
      vidrio.emissive.set(lista ? '#ffce67' : fijo ? '#1d393d' : '#126a9c');
      haz.material.color.set(lista ? '#ffcd6c' : '#64daee');
      haz.material.opacity = lista ? 0.47 : 0.389;
    },
  };
}

export function optica(padre: T.Group) {
  mesa(padre);
  const rotor = new T.Group();
  padre.add(rotor);
  const luz = lampara(rotor);
  const placas = Array.from({ length: 4 }, (_, i) => panel(i === 0));
  for (const p of placas) rotor.add(p.placa);
  function pintar(j: Linterna, t: number, mano?: number) {
    const gira = j.encendida;
    rotor.rotation.y = gira ? -2 * PI * j.tiempo / VUELTA : 0;
    luz.intensity = gira ? 5.233 : 1.713;
    placas.forEach((p, i) => {
      const m = i === j.activa && mano !== undefined ? mano : j.lentes[i];
      p.pintar(m, !gira && i === j.activa, abs(m - 3 * i) < 0.166, t);
    });
  }
  const agarres = placas.flatMap(p => p.agarres);
  function tomar(rayo: T.Raycaster) {
    // Solo vidrio, montura y pomo. Un haz que cruce otro panel no lo tapa.
    rotor.updateWorldMatrix(true, true);
    const impacto = rayo.intersectObjects(agarres, false)[0];
    if (impacto) return placas.findIndex(p => p.placa === impacto.object.parent);
  }
  return { pintar, tomar, destruir: () => luz.dispose() };
}
