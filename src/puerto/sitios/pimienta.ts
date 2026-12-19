import * as T from 'three';
import { BETANCURIA } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;
const { smoothstep, lerp, clamp } = T.MathUtils;
const paja = ['#d59d48', '#e7bb67', '#efb350', '#f9d977', '#c69342'];
const claro = '#fff2ca',
  negro = '#302525',
  marron = '#8c4527',
  canela = '#ca6d37',
  pezuna = '#392c2b';
const suelo = 4.966,
  alto = 0.417,
  fardo = 5.994;
const ancho = 0.883;

/** Una baifa al lado del cabrero. Puede subirse al fardo al avanzar
 * el texto o espontáneamente cuando el viajero se queda en la plaza. */
export function pimienta(t: Pick<Taller, 'escena'>) {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const cuna = new T.Group(),
    raiz = new T.Group();
  cuna.position.set(fardo, 0, 3.257);
  t.escena.add(cuna, raiz);
  raiz.name = BETANCURIA.pimienta.nombre;
  pieza('#c28126', 0, 0.206, 0, ancho, alto, 0.783);
  for (let i = 0; i < 31; i++) {
    const x = (i - 15) * 0.028;
    pieza(paja[i % 5], x, alto - 0.017, 0, 0.028, 0.037 + 0.009 * sin(i), 0.823 + 0.034 * cos(1.872 * i));
    pieza(paja[(i + 2) % 5], x, 0.202, 0.394, 0.027, 0.382 + 0.038 * sin(1.422 * i), 0.039);
  }
  for (const s of [-1, 1]) {
    pieza('#70452b', s * 0.277, 0.212, 0, 0.032, 0.44, 0.873);
    for (let i = 0; i < 2; i++) pieza('#946338', s * 0.277 + 0.006 * i, 0.219, 0, 0.012, 0.438, 0.879);
    for (let i = 0; i < 11; i++) {
      pieza(paja[i % 5], s * 0.443, 0.018 + i * 0.036, 0, 0.031, 0.035, 0.812 + 0.031 * cos(i));
      pieza(paja[(i + 1) % 5], s * (0.517 + 0.053 * cos(1.36 * i)), 0.009, 0.331 * sin(i), 0.011, 0.015, 0.108, undefined, 0, i);
    }
  }
  for (let i = 0; i < 98; i++) {
    const x = 0.382 * sin(i * 1.04),
      y = 0.214 + 0.162 * cos(i * 2.114),
      z = 0.301 * sin(i * 1.268);
    pieza(paja[(i + 2) % 5], x, y, 0.413 + 0.004 * cos(i), 0.016, 0.105, 0.009, cubo, 0, 0, 0.73 * sin(i * 4.716));
    if (i % 2) pieza(paja[(i + 1) % 5], x, alto + 0.004, z, 0.014, 0.011, 0.128, cubo, 0, 0.329 * cos(i), 0);
  }
  for (const s of [-1, 1]) {
    pieza('#896039', s * 0.277, 0.277, 0.447, 0.059, 0.069, 0.057, bola);
    pieza('#9d6d3c', s * 0.252, 0.216, 0.456, 0.016, 0.141, 0.015, cubo, 0, 0, s * 0.382);
  }
  reunir(cuna);
  const cuerpo = new T.Group(),
    cabeza = new T.Group(),
    cola = new T.Group(),
    orejas = new T.Group();
  raiz.add(cuerpo);
  cuerpo.add(cabeza, cola);
  cabeza.add(orejas);
  pieza(claro, 0, 0.016, 0, 0.308, 0.3, 0.614, redondo);
  pieza(negro, 0, 0.044, -0.163, 0.306, 0.29, 0.306, redondo, -0.369);
  pieza(canela, 0, 0.061, -0.086, 0.296, 0.201, 0.236, redondo, 0.171, 0, 0.326);
  pieza(canela, 0, 0.066, 0.19, 0.284, 0.285, 0.274, redondo);
  pieza(claro, 0, 0.156, 0.222, 0.241, 0.371, 0.247, redondo, 0.379);
  for (const s of [-1, 1]) pieza(negro, s * 0.118, 0.053, 0.021 + 0.056 * s, 0.076, 0.131, 0.164, redondo, 0.491 * s);
  pieza('#006458', 0, 0.212, 0.249, 0.232, 0.063, 0.243, cubo, 0.414);
  pieza('#e6ad3f', 0, 0.15, 0.349, 0.058, 0.081, 0.054);
  reunir(cuerpo, false);
  cola.position.set(0, 0.109, -0.239);
  pieza(negro, 0, 0.046, -0.042, 0.085, 0.157, 0.068, redondo, -0.572);
  pieza(claro, 0, 0.101, -0.078, 0.061, 0.091, 0.057, bola, -0.531);
  reunir(cola, false);
  cabeza.position.set(0, 0.274, 0.269);
  pieza(marron, 0, 0.052, 0.063, 0.289, 0.298, 0.311, redondo, 0.391);
  pieza(negro, -0.052, 0.074, 0.097, 0.218, 0.25, 0.238, redondo);
  pieza(claro, 0, 0.077, 0.163, 0.074, 0.222, 0.113, redondo, -0.611);
  pieza(claro, 0, -0.021, 0.198, 0.209, 0.163, 0.173, redondo, 0.019);
  pieza(negro, 0, 0.006, 0.262, 0.106, 0.069, 0.072, redondo);
  pieza('#ab6545', 0, -0.056, 0.269, 0.087, 0.012, 0.017);
  for (const s of [-1, 1]) {
    pieza(negro, s * 0.094, 0.059, 0.174, 0.067, 0.067, 0.051, redondo);
    pieza('#fff3c8', s * 0.096, 0.071, 0.194, 0.018, 0.019, 0.022, bola);
    pieza('#dab18a', s * 0.067, 0.189, 0.026, 0.048, 0.119, 0.055, redondo, -0.491, 0, -0.221 * s);
    pieza('#9d755b', s * 0.076, 0.238, -0.013, 0.034, 0.063, 0.041, bola, -1.053, 0, -0.156 * s);
  }
  reunir(cabeza, false);
  orejas.position.set(0, 0.148, 0.032);
  for (const s of [-1, 1]) {
    pieza(s < 0 ? negro : canela, s * 0.193, -0.041, -0.013, 0.235, 0.093, 0.124, redondo, 0, s * 0.151, -s * 0.432);
    pieza('#dd9468', s * 0.211, -0.052, 0.034, 0.174, 0.056, 0.039, redondo, 0, s * 0.15, -s * 0.432);
  }
  reunir(orejas, false);
  const patas: { muslo: T.Group; cana: T.Group; eje: number }[] = [];
  for (const lado of [-1, 1])
    for (const eje of [-1, 1]) {
      const muslo = new T.Group(),
        cana = new T.Group();
      cuerpo.add(muslo);
      muslo.add(cana);
      muslo.position.set(lado * 0.088, 0, eje * 0.176);
      cana.position.y = -0.142;
      pieza(lado === eje ? marron : claro, 0, -0.041, 0, 0.089, 0.219, 0.105, redondo);
      reunir(muslo, false);
      pieza(claro, 0, -0.056, 0, 0.051, 0.143, 0.061);
      pieza(pezuna, 0, -0.134, 0.013, 0.067, 0.058, 0.094);
      reunir(cana, false);
      patas.push({ muslo, cana, eje });
    }
  redondo.dispose();
  const superficies: T.Mesh[] = [];
  for (const g of [cuna, raiz])
    g.traverse(m => {
      if (m instanceof T.Mesh) superficies.push(m);
    });
  const sombra = new T.Mesh(
    new T.CircleGeometry(1, 16),
    new T.MeshBasicMaterial({ color: '#3c2a23', transparent: true, opacity: 0.272, depthWrite: false }),
  );
  sombra.rotation.x = -PI / 2;
  t.escena.add(sombra);
  let u = 0,
    arriba = false,
    espera = 0,
    tiempo = 0;
  let sube = false;
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], reverso = false) {
    const cerca = detalle?.tema === 'pimienta';
    const desea = cerca && reverso;
    if (reducir) {
      arriba = desea;
      u = tiempo = espera = 0;
    } else {
      tiempo += dt;
      espera += dt;
      const atento = Math.hypot(pos.x - 5.67, pos.z - 3.329) < 8;
      if (!u && ((desea && !arriba) || (!cerca && espera > (arriba ? 3.7 : 7.6) && atento) || (cerca && !reverso && arriba))) {
        sube = !arriba;
        u = 0.001;
      }
      if (u) {
        u = Math.min(1, u + dt / (cerca ? 1.183 : 0.878));
        if (u === 1) {
          arriba = sube;
          u = espera = 0;
        }
      }
    }
    const fase = clamp((u - 0.206) / 0.564, 0, 1),
      aire = 4 * fase * (1 - fase);
    const avance = u ? (sube ? fase : 1 - fase) : Number(arriba);
    const x = lerp(suelo, fardo, avance),
      z = lerp(3.393, 3.257, avance);
    const y = avance * alto + 0.455 * aire;
    const girar = smoothstep(u, 0.006, 0.252) * (1 - smoothstep(u, 0.716, 0.989));
    const flexion = 0.491 * aire + 0.319 * (sin(PI * smoothstep(u, 0, 0.206)) + sin(PI * smoothstep(u, 0.77, 1)));
    const balanceo = reducir ? 0 : 0.061 * sin(1.663 * tiempo);
    raiz.position.set(x, y, z);
    raiz.rotation.y = lerp(lerp(0.74, -0.43, avance) + balanceo, sube ? 1.615 : -1.528, girar);
    cuerpo.position.y = 0.305 * cos(flexion);
    cuerpo.rotation.x = -0.192 * sin(2 * PI * fase);
    for (const { muslo, cana, eje } of patas) {
      // Al flexionar, el punto de apoyo pasa de la suela a la punta
      // o al talón. Compensar el grosor de la pezuña en ambas patas.
      cana.position.y = -0.142 + (eje > 0 ? 0.034 : 0.06) * Math.tan(flexion);
      muslo.rotation.x = flexion * eje;
      cana.rotation.x = -2 * flexion * eje;
    }
    const gesto = reducir ? 0 : 0.158 * sin(1.921 * tiempo) + 0.146 * sin(3.327 * tiempo);
    cabeza.rotation.set(0.047 + 0.134 * gesto - 0.212 * aire, -0.14 + gesto + 0.223 * avance, 0.427 * gesto);
    orejas.rotation.x = reducir ? 0 : 0.144 * sin(3.58 * tiempo) + 0.377 * aire + 0.328 * Math.max(0, cos(5.229 * tiempo)) ** 6;
    cola.rotation.y = reducir ? 0 : 0.54 * sin(13.612 * tiempo) * Math.max(0, sin(2.167 * tiempo));
    sombra.position.set(x, x > fardo - ancho / 2 ? alto + 0.023 : 0.004, z);
    sombra.scale.set(0.175, 0.297, 1);
    sombra.material.opacity = 0.299 - 0.176 * aire;
    if (cerca) Object.assign(detalle, { x, y: y + 0.391, z });
  }
  actualizar(0, new T.Vector3(), true);
  return { actualizar, raiz, patas, hito: { nombre: BETANCURIA.pimienta.nombre, superficies } };
}
