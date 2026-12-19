import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Taller, Sitio } from '../maqueta';
import { alpispa, POSTURAS, VUELTA } from '../../sistemas/Alpispa';
import { tallerDePiezas } from '../piezas';
import { surtidores } from './agua';

const { PI, cos, sin } = Math;
const dorado = '#ffdb42',
  pecho = '#ffec84',
  pizarra = '#677381',
  sombra = '#374452',
  tinta = '#1d2532',
  crema = '#fff8e0',
  cobre = '#ae6943';
type Gesto = ReturnType<typeof alpispa>;
type Hitos = NonNullable<Sitio['hitos']>;
function modelar() {
  const ave = new T.Group();
  ave.name = 'alpispa-del-pilar';
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const cabeza = new T.Group(),
    tronco = new T.Group(),
    cola = new T.Group();
  const lisa = new T.IcosahedronGeometry(0.5, 1);
  const punta = new T.ConeGeometry(0.5, 1, 7).rotateZ(-PI / 2);
  // El gris del dorso llega a la nuca. La garganta es clara, como en
  // el plumaje de invierno. La ceja pasa por encima del ojo.
  p(pizarra, 0, 0.002, 0, 0.119, 0.108, 0.103, lisa);
  p(crema, 0.02, -0.018, 0, 0.098, 0.077, 0.089, lisa);
  p(tinta, 0.079, 0.003, 0, 0.076, 0.023, 0.029, punta);
  p('#695340', 0.076, -0.004, 0, 0.063, 0.013, 0.024, punta);
  for (const s of [-1, 1]) {
    p(sombra, -0.001, -0.002, s * 0.041, 0.091, 0.044, 0.024, lisa);
    p(crema, -0.001, 0.018, s * 0.045, 0.089, 0.009, 0.012, lisa, 0, 0, 0.135);
    p(crema, -0.013, -0.016, s * 0.045, 0.064, 0.008, 0.015, lisa, 0, 0, 0.28);
    p(tinta, 0.018, 0.006, s * 0.052, 0.024, 0.024, 0.012, lisa);
    p('#ffffff', 0.023, 0.01, s * 0.059, 0.006, 0.007, 0.004, bola);
  }
  reunir(cabeza);
  p(dorado, 0, -0.005, 0, 0.205, 0.117, 0.113, lisa);
  p(pecho, 0.046, -0.016, 0, 0.123, 0.082, 0.107, lisa);
  p(pizarra, -0.008, 0.026, 0, 0.21, 0.087, 0.11, lisa);
  p('#7b8290', 0.045, 0.051, 0, 0.091, 0.074, 0.097, lisa);
  p(dorado, -0.093, -0.012, 0, 0.087, 0.047, 0.07, lisa);
  reunir(tronco);
  for (const s of [-1, 1]) {
    p(tinta, -0.115, 0.003, s * 0.009, 0.241, 0.014, 0.025, lisa, 0, s * 0.035, 0);
    p(crema, -0.122, -0.003, s * 0.024, 0.225, 0.012, 0.012, lisa, 0, s * 0.069, 0);
  }
  reunir(cola);
  ave.add(cabeza, tronco, cola);
  const miembros = [-1, 1].map(s => {
    const ala = new T.Group(),
      pie = new T.Group();
    ala.position.set(0.03, 0.017, s * 0.035);
    p(sombra, -0.045, 0.003, s * 0.015, 0.147, 0.079, 0.037, lisa, 0, 0, 0.18);
    for (let i = 0; i < 5; i++) {
      const pluma = 0.192 - i * 0.018;
      p(
        i % 2 ? tinta : '#26313e',
        -0.029 - pluma * 0.44,
        0.001 - 0.008 * i,
        s * (0.009 + 0.006 * i),
        pluma,
        0.024,
        0.017,
        lisa,
        0,
        s * (0.063 - 0.05 * i),
        0.086 + i * 0.038,
      );
      p(
        i % 2 ? crema : '#b4bfc3',
        -0.062,
        0.004 - 0.008 * i,
        s * (0.032 + 0.004 * i),
        0.006,
        0.016,
        0.009,
        bola,
        0,
        0,
        -0.382,
      );
    }
    p(pizarra, -0.022, 0.018, s * 0.021, 0.093, 0.058, 0.032, lisa, 0, 0, 0.072);
    reunir(ala);
    tronco.add(ala);
    for (const i of [-1, 0, 1]) p(cobre, 0.017, 0.004, 0.007 * i, 0.038, 0.007, 0.007, bola, 0, -0.45 * i);
    p(cobre, -0.012, 0.003, 0, 0.027, 0.006, 0.006, bola);
    reunir(pie, false);
    const hueso = () => {
      const grupo = new T.Group();
      p(cobre, 0, 0, 0, 0.009, 1, 0.009);
      reunir(grupo, false);
      ave.add(grupo);
      return grupo;
    };
    ave.add(pie);
    return { s, ala, pie, muslo: hueso(), pata: hueso() };
  });
  const mosca = new T.Group();
  p('#493227', 0, 0, 0, 0.033, 0.019, 0.018, lisa);
  for (const s of [-1, 1]) p('#b8d5dc', 0.006, 0.012, s * 0.012, 0.029, 0.008, 0.024, bola, -0.476 * s);
  reunir(mosca, false);
  for (const g of [lisa, punta]) g.dispose();

  function segmento(o: T.Group, x0: number, y0: number, x1: number, y1: number, z: number) {
    o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
    o.rotation.z = Math.atan2(x0 - x1, y1 - y0);
    o.scale.y = Math.hypot(y1 - y0, x1 - x0);
  }
  function posar(q: Gesto) {
    ave.position.set(q.x, q.y, 0);
    ave.rotation.y = q.giro;
    cabeza.position.set(0.081, q.cabeza.y - q.y, 0);
    cabeza.rotation.z = q.cabeza.angulo;
    tronco.rotation.z = q.pecho;
    cola.position.set(-0.088 * cos(q.pecho), 0.017 - 0.088 * sin(q.pecho), 0);
    cola.rotation.z = q.cola;
    for (const { s, ala, pie, muslo, pata } of miembros) {
      ala.rotation.set(-s * q.aleteo, s * 1.471 * q.alas, 0.486 * q.alas);
      const { x, y, z } = s < 0 ? q.izq : q.der;
      pie.position.set(x, y, z);
      pie.rotation.z = -0.422 * q.alas;
      // El tarso se pliega hacia atrás. La articulación es la intersección
      // de dos arcos de radio constante entre la cadera y el pie de apoyo.
      const talon = y + 0.005;
      const a = -0.018,
        b = -0.004;
      const r = Math.hypot(x - a, talon - b);
      const h = Math.sqrt(Math.max(0, 0.077 ** 2 - (r * 0.5) ** 2));
      const u = (x + a) * 0.5 + (h * (talon - b)) / r;
      const v = (talon + b) * 0.5 - (h * (x - a)) / r;
      segmento(muslo, a, b, u, v, z);
      segmento(pata, u, v, x, talon, z);
    }
    mosca.visible = q.mosquita.visible;
    mosca.position.set(q.mosquita.x, q.mosquita.y, q.mosquita.z);
    mosca.rotation.x = 0.625 * sin(q.t * 76);
  }
  return { ave, mosca, posar };
}

export function pilarVivo(t: Pick<Taller, 'escena'>, hitos: Hitos, x: number, z: number) {
  const borde = new T.Group();
  const escena = modelar();
  borde.add(escena.ave, escena.mosca);
  borde.position.set(x, 0.807, z + 1.172);
  t.escena.add(borde);
  const superficies: T.Mesh[] = [];
  escena.ave.traverse(o => {
    if (o instanceof T.Mesh) superficies.push(o);
  });
  hitos.push({ nombre: TEROR.alpispa.nombre, superficies });
  const agua = surtidores(t.escena, x, z);
  let antes = false,
    instante = 0;
  function actualizar(
    dt: number,
    tiempo: number,
    pos: T.Vector3,
    detalle: Rincon['detalle'],
    reducir: boolean,
    noche = 0,
    reverso = false,
  ) {
    const ver = detalle?.motivo === 'alpispa';
    const observar = ver && reverso ? detalle.vuelo : undefined;
    const cerca = ver || (Math.abs(pos.x - x) < 23 && Math.abs(pos.z - z) < 18);
    borde.visible = cerca;
    if (!cerca) {
      agua(0, false, reducir, noche);
      antes = false;
      return;
    }
    if (!observar) instante = reducir ? POSTURAS[0] : tiempo % VUELTA;
    else if (reducir) instante = POSTURAS[observar.pose] ?? POSTURAS[0];
    else if (!antes)
      instante = VUELTA - 0.85; // margen para acercar la cámara
    else if (!observar.pausa) instante = (instante + dt * (observar.lento ? 0.246 : 1)) % VUELTA;
    antes = !!observar;
    const q = alpispa(instante);
    escena.posar(q);
    agua(observar ? instante : tiempo, true, reducir, noche);
    if (ver) {
      detalle.x = x + q.x;
      detalle.y = borde.position.y + q.y + 0.056;
      if (observar && !reducir) observar.pose = q.pose;
    }
  }
  return { actualizar };
}
