import * as T from 'three';
import { POSTE as PANTALAN } from './sitios/estaca-plano';
import type { Pueblo, Rincon } from '../data/pueblos';
import { MIRADORES } from './sitios/sendero-plano';
import { tallerDePiezas } from './piezas';

/** Gaviota patiamarilla. La cola y los extremos de las alas se afinan en planta.
 * Pico en +Z, patas a 22 cm bajo el centro del pecho. */
export function modeloGaviota() {
  const cuerpo = new T.Group(), cabeza = new T.Group(), patas = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const blanco = '#fff9e2', dorso = '#9babb7', pico = '#ffa529';
  pieza(blanco, 0, -0.02, 0.02, 0.28, 0.26, 0.52, bola);
  pieza(dorso, 0, 0.05, -0.045, 0.28, 0.19, 0.45, bola);
  pieza(blanco, 0, 0.055, 0.18, 0.21, 0.25, 0.21, bola, 0.41);
  for (const lado of [-1, 1]) {
    pieza(blanco, lado * 0.046, 0.03, -0.24, 0.1, 0.035, 0.25, undefined, 0.15, -lado * 0.21);
  }
  reunir(cuerpo, false);

  cabeza.name = 'Cabeza';
  patas.name = 'Patas';
  cabeza.position.set(0, 0.12, 0.19);
  pieza(blanco, 0, 0.022, 0.018, 0.214, 0.214, 0.233, bola);
  pieza(pico, 0, -0.002, 0.145, 0.068, 0.043, 0.127, undefined, 0.05);
  pieza('#ac4634', 0, -0.023, 0.19, 0.062, 0.03, 0.039);
  for (const lado of [-1, 1]) {
    pieza('#f3b542', lado * 0.082, 0.038, 0.052, 0.04, 0.059, 0.056, bola);
    pieza('#182c3f', lado * 0.092, 0.039, 0.057, 0.033, 0.046, 0.044, bola);
  }
  reunir(cabeza, false);
  patas.position.y = -0.072;
  for (const lado of [-1, 1]) {
    pieza(pico, lado * 0.051, -0.069, -0.001, 0.025, 0.135, 0.022);
    pieza(pico, lado * 0.051, -0.135, 0.023, 0.061, 0.026, 0.09);
  }
  reunir(patas, false);

  // Secciones del ala desde el hombro hasta las puntas negras. Las dos caras
  // comparten contorno, con un nervio algo más alto que el borde de salida.
  function ala(extremo: boolean) {
    const secciones = extremo
      ? [[0, 0, 0.12, -0.122], [0.19, -0.03, 0.048, -0.154], [0.37, -0.085, -0.095, -0.202], [0.47, -0.13, -0.212, -0.226]]
      : [[0, 0, 0.07, -0.125], [0.2, 0.012, 0.095, -0.19], [0.37, 0, 0.12, -0.122]];
    const puntos: number[] = [], colores: number[] = [];
    for (let i = 1; i < secciones.length; i++) {
      const [x0, y0, a0, b0] = secciones[i - 1], [x1, y1, a1, b1] = secciones[i];
      const tono = new T.Color(!extremo || i === 1 ? dorso : i === 2 ? '#304357' : blanco);
      puntos.push(x0, y0, a0, x1, y1, a1, x0, y0 - 0.034, b0,
        x1, y1, a1, x1, y1 - 0.034, b1, x0, y0 - 0.034, b0);
      for (let n = 0; n < 6; n++) colores.push(tono.r, tono.g, tono.b);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    g.computeVertexNormals();
    return g;
  }
  const pluma = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 1 });
  const brazo = ala(false), extremo = ala(true);
  for (const lado of [-1, 1]) {
    const hombro = new T.Mesh(brazo, pluma), punta = new T.Mesh(extremo, pluma);
    hombro.name = lado < 0 ? 'Izquierda' : 'Derecha';
    hombro.position.set(0.081 * lado, 0.065, 0.033);
    hombro.scale.x = lado;
    punta.position.x = 0.37;
    hombro.add(punta);
    cuerpo.add(hombro);
  }
  cuerpo.add(cabeza, patas);
  cuerpo.name = 'Gaviota patiamarilla';
  return cuerpo;
}

type Punto = [number, number, number];
const suave = (v: number) => T.MathUtils.smoothstep(v, 0, 1);

/** Se comparten las geometrías, pero cada ave puede cruzar por delante de
 * la cámara sin desvanecer a sus compañeras. Dos materiales por ejemplar. */
function plumaje(ave: T.Group, copiar: boolean) {
  const materiales = new Map<T.Material, T.Material>();
  ave.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const base: T.Material = o.material;
    let propio = materiales.get(base);
    if (!propio) {
      propio = copiar ? base.clone() : base;
      propio.transparent = true;
      propio.forceSinglePass = true;
      materiales.set(base, propio);
    }
    o.material = propio;
  });
  return [...materiales.values()];
}

/** Un recorrido abierto parte de un noray y vuelve al mismo punto. Las aves
 * que planean en altura siguen curvas cerradas, sin saltos al cerrar la vuelta. */
function vuelo(
  cuerpo: T.Group, materiales: T.Material[], puntos: Punto[], posadero: boolean, velocidad: number, fase: number, distancia = 1.72,
) {
  const curva = new T.CatmullRomCurve3(puntos.map(p => new T.Vector3(...p)), !posadero);
  const duracion = curva.getLength() / velocidad;
  const origen = curva.points[0];
  const izquierda = cuerpo.getObjectByName('Izquierda')!, derecha = cuerpo.getObjectByName('Derecha')!;
  const cabeza = cuerpo.getObjectByName('Cabeza')!, patas = cuerpo.getObjectByName('Patas')!;
  const delante = new T.Vector3(), detras = new T.Vector3();
  let reloj = posadero ? -fase : fase;
  let rumbo = 0, primerFrame = true, reposo = 0;
  let observado = false, instante = 0;
  cuerpo.rotation.order = 'YXZ';
  return (dt: number, t: number, x: number, z: number, reducir: boolean, camara?: T.PerspectiveCamera, detalle?: Rincon['detalle']) => {
    // Solo el ave del pantalán recibe el visor. Al seguirla, el objetivo y las
    // plumas comparten el mismo reloj y la misma curva, también en pausa.
    const mando = detalle?.vuelo;
    if (mando && observado && !reducir && (mando.pausa || !dt)) return;
    if (mando) {
      if (!observado) instante = t - dt;
      dt *= mando.pausa ? 0 : mando.lento ? .29 : 1;
      instante += dt;
      t = reducir ? [0, .33, .77, 1.126][mando.pose] : instante;
    }
    observado = !!mando;
    cuerpo.visible = posadero || !reducir;
    if (!cuerpo.visible) return;
    if (reducir) reloj = mando?.pose ? duracion * [0, .12, .475, .932][mando.pose] : -fase;
    else if (dt && reloj < 0 && Math.hypot(x - origen.x, z - origen.z) < distancia && reposo >= (mando ? 2.45 : 1.4)) reloj = 0;
    else reloj += dt;
    if (reloj >= duracion) {
      reloj = posadero ? -9 - fase : reloj % duracion;
      reposo = 0;
    }
    const quieta = reloj < 0;
    if (quieta) reposo += dt;
    const u = Math.max(0, reloj / duracion);
    // Frena al llegar al poste. Cada vuelo tiene un tramo de aproximación
    // recto y un remate de las alas antes de bajar las patas.
    const s = posadero ? u * u * (3 - 2 * u) : u;
    curva.getPointAt(s, cuerpo.position);
    // La envergadura ocupa una fracción mayor de la pantalla en vertical.
    // Fundir antes de que roce el objetivo. La trayectoria sigue corriendo.
    const cerca = camara ? Math.min(1.7, 1 / Math.min(1, camara.aspect)) : 1;
    const opacidad = !camara || quieta || mando ? 1
      : T.MathUtils.smoothstep(cuerpo.position.distanceTo(camara.position) / cerca, 5.3, 10.2);
    cuerpo.visible = opacidad > 0;
    for (const m of materiales) {
      m.opacity = opacidad;
      m.depthWrite = opacidad === 1;
    }
    curva.getPointAt(Math.max(0, s - 0.006), detras);
    curva.getPointAt(Math.min(1, s + 0.006), delante);
    delante.sub(detras).normalize();
    const abierto = posadero ? suave(Math.min(reloj, duracion - reloj) / 0.42) : 1;
    const objetivo = Math.atan2(delante.x, delante.z);
    const giro = Math.atan2(Math.sin(objetivo - rumbo), Math.cos(objetivo - rumbo));
    rumbo = primerFrame || reducir ? objetivo : rumbo + giro * (1 - Math.exp(-dt * (quieta ? 2 : 12)));
    primerFrame = false;
    const planeo = 0.08 + 0.92 * suave(Math.sin(t * 1.79 + fase) * 1.4 + 0.25);
    const fuerza = posadero && (reloj < 1.8 || duracion - reloj < 1.3) ? 1 : planeo;
    const pulso = t * (14.2 + fase * 0.49) + fase;
    const batir = Math.sin(pulso) * fuerza;
    cuerpo.rotation.set(-delante.y * 0.75 * abierto, rumbo,
      reducir && mando ? 0 : -T.MathUtils.clamp(giro * 2.3, -0.5, 0.5) * abierto);
    cuerpo.position.y += (0.034 * Math.sin(t * 2.5 + fase) - 0.026 * batir) * abierto;
    if (detalle && mando) {
      detalle.x = cuerpo.position.x;
      detalle.y = cuerpo.position.y;
      detalle.z = cuerpo.position.z;
      mando.amplitud = abierto;
      if (!reducir) mando.pose = quieta ? 0 : u < .26 ? 1 : u < .793 ? 2 : 3;
    }
    const plegar = 1 - abierto;
    cabeza.rotation.y = reducir ? 0 : plegar * Math.sin(t * 1.16 + fase) * 0.69;
    cabeza.rotation.x = reducir ? 0 : plegar * Math.pow(Math.max(0, Math.sin(t * 1.91)), 9) * 0.59;
    patas.rotation.x = abierto * 1.34;
    for (let i = 0; i < 2; i++) {
      const lado = i ? 1 : -1;
      const ala = i ? derecha : izquierda;
      ala.rotation.set(plegar * 0.9, lado * plegar * 1.42, lado * (0.12 + batir * 0.68) * abierto, 'YZX');
      ala.children[0].rotation.set(0, 2.91 * plegar, -0.12 + abierto * Math.sin(pulso - 1) * fuerza * 0.38, 'YZX');
    }
  };
}

export function avesDelPuerto(exterior: T.Object3D, pueblo: Pueblo, costa: number) {
  const modelo = modeloGaviota();
  const aves: ReturnType<typeof vuelo>[] = [];
  function anadir(puntos: Punto[], poste: boolean, velocidad: number, fase: number, distancia?: number) {
    const ave = aves.length ? modelo.clone() : modelo;
    exterior.add(ave);
    aves.push(vuelo(ave, plumaje(ave, aves.length > 0), puntos, poste, velocidad, fase, distancia));
  }
  if (pueblo === 'mogan') {
    const muelle: Punto = [-4.4, 0.84, 3.96], espigon: Punto = [24.12, 0.63, 5.4];
    anadir([muelle, [-3.1, 2, 4.65], [-1, 3.3, 8], [-3, 2.9, 12], [-11, 0.65, 12],
      [-14, 2.6, 7], [-10, 4.1, 3.8], [-6, 2.45, 3.92], muelle], true, 4.1, 4.2);
    anadir([espigon, [22.9, 1.5, 5.5], [19, 3.1, 5.6], [14, 2.4, 8], [12, 0.5, 14],
      [16, 3.2, 16], [17.4, 3.65, 8.3], [20.7, 2.65, 5.85], [23, 1.52, 5.8], espigon], true, 4.6, 8.3);
    anadir([[-22, 3.2, 10], [-12, 5.5, 4.2], [1, 6.8, 3.6], [12, 5.9, 10],
      [6, 3.6, 17], [-6, 1.2, 16], [-19, 0.3, 14]], false, 5.2, 2.6);
  } else if (pueblo === 'la-estaca') {
    // Deja el pantalán por la canal libre de mástiles y gana altura
    // antes de cruzar el muelle de abrigo.
    const poste: Punto = [PANTALAN.x, PANTALAN.y + .22, PANTALAN.z];
    anadir([poste,[6.839,1.546,-2.631],[8.415,2.486,-1.207],[10.386,3.728,2.897],
      [10.426,5.64,8.52],[7.124,4.282,13.914],[2.614,2.362,16.76],
      [-1.738,2.713,11.655],[1.449,5.442,6.328],[5.75,4.223,2.838],
      [6.551,2.463,-.653],[6.201,1.387,-1.87],poste],true,4.267,8.213,2.883);
    anadir([[-8.824,2.921,12.531],[-15.825,2.761,20.631],[-12.56,1.339,28.156],[-3.211,.785,31.69],
      [7.576,3.234,25.137],[4.627,6.718,13.343],[-4.163,5.478,8.217]],false,5.459,2.483);
  } else if (pueblo === 'tacoron') {
    // Despega al asomarnos al pretil y vuelve contra el mar.
    const pretil: Punto = [1.246, 4.999, 7.194];
    anadir([pretil, [1.628,5.751,8.48], [3.41,6.314,11.704], [7.634,5.536,17.432],
      [3.55,3.546,25.642], [-5.632,1.981,24.227], [-6.197,4.319,18.127],
      [-1.792,5.735,11.041], [.441,5.482,8.84], pretil], true, 4.247, 6.218, 2.826);
    anadir([[-13.482,4.517,18.04],[-17.805,1.315,25.741],[-11.564,.782,33.061],
      [2.632,.789,31.227],[11.68,3.012,22.968],[9.242,7.05,15.891],
      [-1.79,4.239,15.282]],false,5.619,4.132);
  } else if (pueblo === 'pozo-de-la-salud') {
    // El banco de Los Gorames y el extremo de la punta enmarcan la bahía.
    // El regreso discurre por fuera de las dos cortinas de espuma.
    const banco: Punto = [-11.758, 5.114, -11.769], punta: Punto = [39.061, 4.283, -5.33];
    anadir([banco, [-12.444, 5.595, -13.017], [-14.45, 6.104, -15.281], [-20.651, 4.817, -16.892],
      [-18.905, 2.691, -20.665], [-10.736, .982, -21.873], [-4.47, 2.347, -18.64],
      [-4.727, 4.421, -14.727], [-9.381, 5.986, -13.373], [-11.047, 5.44, -12.318], banco], true, 4.973, 6.437, 2.731);
    anadir([punta, [37.801, 5.631, -6.117], [35.092, 6.765, -9.681], [33.84, 5.425, -14.118],
      [37.461, 3.433, -20.11], [44.69, 2.132, -21.667], [50.309, 3.746, -17.282], [48.87, 6.549, -12.164],
      [43.881, 8.314, -7.273], [40.674, 6.127, -5.703], [39.61, 5.159, -5.462], punta], true, 5.31, 10.316, 3.348);
    anadir([[-39.5, 9.91, -7.58], [-25.591, 8.19, -5.27], [-12.138, 10.214, -4.533],
      [-3.772, 11.313, 6.822], [7.54, 10.576, 5.199], [18.12, 10.263, -.559], [28.117, 5.004, -7.99],
      [25.396, 1.116, -20.172], [4.857, 3.636, -20.64], [-10.731, 4.395, -24.24],
      [-35.395, 4.953, -21.292]], false, 6.124, 4.871);
  } else if (pueblo === 'charco-azul') {
    // Poco después de dejar la tarima la gaviota rodea el roque por el oeste.
    const poste: Punto = [5.08,1.492,-1.851];
    anadir([poste,[5.53,2.37,-2.66],[6.79,3.348,-4.72],[6.46,3.81,-9.843],
      [4.341,3.955,-15.34],[-2.385,2.316,-17.451],[-7.969,1.09,-13.68],
      [-9.044,1.709,-7.51],[-5.19,3.034,-3.87],[.172,3.674,-2.923],[3.581,2.28,-2.25],poste],true,4.742,3.64,2.65);
    anadir([[-39,8,-14],[-26.217,3.897,-13.968],[-13.441,1.434,-10.711],
      [-5.491,2.82,-8.544],[8.49,6.11,-9.792],[18.714,9.816,-14.296],
      [14.144,5.776,-23.256],[2.116,1.25,-20.816],[-13.24,2.196,-19.652],[-32.618,4.192,-21.844]],false,5.78,2.37);
    anadir([[3.62,16.217,19.12],[13,16.96,15.26],[19.81,19.246,19.921],[29.147,20.706,15.532],
      [31.82,17.72,6.892],[21.815,13.84,-7.115],[11.27,10.36,-6.217],[-4.996,8.48,2.961],[-7.626,14.116,12.99]],false,6.352,1.43);
  } else if (pueblo === 'pedro-barba') {
    // De los norayes a la playa. Las aves levantan el vuelo al pasar
    // el viajero y regresan al mismo punto después de rodear el dique.
    const cerca: Punto = [12.299, .418, 6.725], fuera: Punto = [12.35, .418, 12.827];
    anadir([cerca, [11.397, 1.451, 6.392], [10.394, 2.71, 5.678], [5.24, 4.12, 3.37],
      [-3.23, 3.742, .326], [-10.314, 3.64, 4.35], [-9.81, 3.71, 9.813],
      [-3.211, .748, 12.91], [4.52, .488, 10.926], [9.67, 2.373, 8.127],
      [11.519, 1.438, 7.279], cerca], true, 4.71, 5.46, 2.087);
    anadir([fuera, [13.461, 1.445, 13.016], [16.82, 2.839, 12.147], [20.561, 3.694, 6.467],
      [24.458, 3.12, 4.521], [29.796, 2.512, 10.371], [27.031, 1.238, 18.768],
      [20.571, .438, 21.893], [9.527, 3.56, 20.836], [8.194, 3.982, 15.732],
      [11.423, 1.653, 13.571], fuera], true, 4.76, 8.412, 1.979);
    // Planeo continuo delante de las tres caleras y del Morro Negro.
    anadir([[-106, 3.671, 4.814], [-91.677, 2.017, 1.313], [-77.54, 2.346, .017],
      [-64.319, 3.827, -3.135], [-53.407, 2.189, 2.216], [-46.206, 3.82, 3.743],
      [-40.136, 4.637, .193], [-24.646, 3.658, 1.614], [-18.708, 2.341, 8.674],
      [-32.65, 1.043, 13.61], [-50.324, .286, 14.734], [-72.194, 1.721, 11.474],
      [-91.012, .53, 14.016], [-103.438, 2.032, 12.212]], false, 5.91, 4.218);
  } else if (pueblo === 'caleta-de-sebo') {
    // De los norayes al abrigo del muelle. Las dos aproximaciones
    // se mantienen al norte de la arboladura de los veleros.
    const poste: Punto = [-5.719, .374, 12.284], noray: Punto = [3.942, .364, 2.543];
    anadir([poste, [-5.291, 1.736, 11.467], [-3.675, 3.125, 9.345], [-4.668, 3.957, 5.268],
      [-9.843, 2.564, 5.711], [-14.14, 1.288, 6.176], [-16.21, 2.712, 9.267],
      [-11.517, 3.62, 11.393], [-7.982, 2.704, 12.263], [-6.43, 1.432, 12.241], poste], true, 4.322, 6.91, 1.928);
    anadir([noray, [3.281, 1.677, 3.132], [1.777, 3.257, 5.379], [-1.813, 3.876, 8.052],
      [-1.121, 3.152, 12.767], [3.62, 1.81, 13.492], [5.461, 3.716, 10.245],
      [5.113, 3.381, 5.89], [4.464, 1.435, 3.696], noray], true, 4.051, 11.284);
    anadir([[3.09, .604, 34.19], [-4.682, 3.529, 36.818], [-5.02, 6.643, 27.477],
      [6.11, 5.43, 21.731], [14.01, 4.311, 27.51], [13.061, 1.578, 31.628]], false, 5.157, 2.49);
  } else if (pueblo === 'el-tamaduste') {
    // De la cuerda del trampolín a las gradas. Enfrente, otro vuelo
    // se inicia en el murete bajo las farolas del mirador.
    const cabo: Punto = [1.418, 1.174, 2.908], mirador: Punto = [27.09, 4.187, 0.216];
    anadir([cabo, [1.64, 2.11, 4.32], [1.236, 3.28, 8.29], [-4.3, 3.8, 11.6],
      [-9.13, 1.48, 10.77], [-11.4, 2.92, 14.28], [-3.1, 4.17, 15.58],
      [3.062, 3.03, 10.34], [2.611, 2.08, 5.52], [1.627, 1.64, 3.79], cabo], true, 4.42, 4.88);
    anadir([mirador, [27.24, 5.03, 1.719], [27.86, 5.7, 5.01], [25.56, 4.38, 9.43],
      [19.9, 2.43, 9.02], [14.03, 1.31, 12.02], [25.02, 3.97, 13.1],
      [31.86, 6.1, 7.18], [28.21, 5.22, 2.62], mirador], true, 4.03, 7.89, 2.18);
    anadir([[-17, 3.71, 13.31], [-10.03, 5.06, 9.33], [7, 5.62, 6.19],
      [16.12, 4.06, 13.01], [1.97, 1.27, 16.68], [-11.61, 2.98, 18.64]], false, 5.02, 0.748);
  } else if (pueblo === 'la-caleta') {
    // De la azotea al vaso grande. En el paseo una segunda gaviota
    // se posa en el pasamanos, al este de la laja de las limícolas.
    const caseta: Punto = [11.6, 2.73, 5.93], curva: Punto = [27.5, 1.901, 12.099];
    anadir([[-10.84, 4.31, 24.55], [1.95, 4.88, 21.64], [12.87, 5.88, 11.6],
      [22.47, 5.22, 16.19], [14.86, 1.96, 25.84], [2.83, 0.63, 31.52],
      [-6.17, 1.82, 30.87]], false, 5.63, 0.34);
    anadir([caseta, [11.49, 3.18, 7.03], [10.19, 3.67, 9.91], [4.52, 4.13, 14.45],
      [-1.77, 2.29, 17.68], [-3.88, 2.74, 13.23], [1.73, 3.85, 7.31],
      [7.6, 4.16, 5.82], [10.25, 3.29, 6.26], caseta], true, 4.31, 5.29, 2.16);
    anadir([curva, [27.63, 2.88, 13.36], [28.117, 3.34, 16.8], [31.68, 3.68, 20.55],
      [33.92, 1.34, 24.94], [28.91, 1.93, 26.92], [23.84, 3.74, 22.04],
      [26.11, 3.41, 15.41], [27.18, 2.839, 13.54], curva], true, 4.61, 8.48);
  } else if (pueblo === 'la-restinga') {
    // Del pretil de la plaza y del noray de poniente salen hacia la bocana.
    const plaza: Punto = [-26.32, 0.701, 7.09], noray: Punto = [-19.119, 0.485, 15];
    anadir([plaza, [-26.38, 1.56, 8.29], [-24.61, 2.98, 11.6], [-22.38, 3.11, 14.5],
      [-23.8, 2.72, 18.4], [-29.51, 0.83, 18.5], [-32.58, 2.23, 15.62],
      [-28.67, 3.14, 11.09], [-26.68, 1.731, 8.62], plaza], true, 4.12, 8.31);
    anadir([noray, [-20.67, 1.52, 15.55], [-22.94, 2.74, 19.42], [-20.54, 2.35, 23.64],
      [-16.87, 2.44, 23.29], [-15.91, 4.29, 19.82], [-17, 5.01, 14.32],
      [-20.99, 3.44, 11.88], [-20.81, 1.66, 14.22], noray], true, 4.55, 5.85);
    anadir([[-10.5, 6.03, 7.56], [0.26, 3.92, 6.25], [10, 4.62, 9.91], [15.06, 6.46, 16.3],
      [10.26, 5.28, 22.14], [-1.4, 4.21, 21.67], [-15.33, 6.43, 13.47]], false, 5.35, 2.44);
  } else if (pueblo === 'frontera') {
    // Los dos posaderos pisan el pasamanos de la tarima. Despegan hacia el
    // mar y se aproximan desde fuera, sin sobrevolar los bancos ni las lamas.
    for (const m of MIRADORES) {
      if (m.id !== 'gusmines' && m.id !== 'puntas') continue;
      const x = m.x + 1.26, y = m.y + 1.165, z = m.borde - m.fondo + 0.09;
      const poste: Punto = [x, y, z];
      anadir([poste, [x + 0.47, y + 0.78, z - 1.4], [x + 3.9, y + 1.2, z - 4.1],
        [x + 5.7, y + 1.8, z - 9.7], [x - 2, 2.4, z - 14], [x - 8.5, 1.34, z - 11.6],
        [x - 10.1, y + 1.1, z - 8.4], [x - 2.7, y + 1.7, z - 4.7],
        [x - 0.68, y + 0.82, z - 1.47], poste], true, 4.4, m.x > 0 ? 6.7 : 2.1);
    }
    anadir([[-94, 5.1, -6.4], [-82, 2.6, -7.3], [-73, 4.8, -9.1], [-56, 3.13, -5],
      [-46, 5.2, -14], [-54, 2.8, -23], [-78, 0.74, -18], [-91, 4.2, -14]], false, 5.1, 0.86);
    anadir([[-27, 6.4, -7.2], [-20, 5.87, -5.3], [-8, 4.12, -9.24], [1, 4.2, -12],
      [-3, 1.28, -16.3], [-22, 1.16, -18.4], [-33, 4.1, -12.1]], false, 5.35, 3.1);
    anadir([[21, 2.9, -10], [34, 5.6, -9.1], [49, 3.5, -12.7], [66, 2.86, 2.8],
      [77, 3.3, -9.6], [90, 4.4, -8.1], [86, 1.1, -17.5], [52, 4.2, -18.6],
      [30, 0.7, -18], [18, 1.83, -16.2]], false, 5.86, 10.3);
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 8.4 + i * 2.1, z = costa + 5 + i * 3;
      anadir([[-18, y, z], [-8, y + 1, z - 3], [6, y, z - 2], [17, y + 1.2, z],
        [11, y + 0.6, z + 6], [-8, y - 1.4, z + 5]], false, 4.3 + i * 0.55, i * 5 + 0.7);
    }
  }
  return (dt: number, t: number, x: number, z: number, reducir: boolean, camara?: T.PerspectiveCamera, detalle?: Rincon['detalle']) => {
    for (let i = 0; i < aves.length; i++)
      aves[i](dt, t, x, z, reducir, camara, i === 0 && pueblo === 'la-estaca' ? detalle : undefined);
  };
}
