import * as T from 'three';
import { PLAYAS as B } from '../../data/dialogos';
import { parte, relojAnimal, type Observacion } from '../observar-animal';
import { tallerDePiezas } from '../piezas';
import type { Obras } from '../sitios/pinar-taller';
import { sombrasDePaso } from '../hilera/sombras';
import { grava } from './orilla';

const { cos, sin, PI, max, min, abs } = Math;
const r = T.MathUtils.smoothstep;
export const VUELTA = 10.72;
export const POSES = [1.869, 2.939, 3.456, 4.632];
export const PUNTO = { x: -3.29, z: 10.447 };
const claro = '#fff2d6',
  marfil = '#fff9ea',
  plomo = '#433839',
  negro = '#242331',
  pardo = '#704b37',
  patas = '#ff7721';
export function buscar(segundos: number) {
  const t = segundos % VUELTA;
  const ir = r(t, 0, 1.655),
    volver = r(t, 6.724, 8.578);
  const angulo = PI * (r(t, 5.982, 6.703) + r(t, 9.472, 10.517));
  const paso = (ir + volver) * 4 * PI;
  const correr = min(1, (ir * (1 - ir) + volver * (1 - volver)) * 12);
  // Para picotear avanza un paso al hueco que dejó la piedra.
  const pasoCorto = r(t, 3.826, 4.197) * (1 - r(t, 5.138, 5.61));
  const x = PUNTO.x - 1.511 * (1 - ir + volver) + 0.116 * pasoCorto;
  const z = PUNTO.z + 0.273 * sin(angulo) ** 2;
  const palanca = r(t, 2.343, 2.891) * (1 - r(t, 3.054, 3.463));
  const picar = r(t, 4.175, 4.503) * (1 - r(t, 4.681, 4.884));
  const coger = palanca + picar;
  const levantar = r(t, 3.048, 3.363) * (1 - r(t, 3.397, 3.808));
  const mirar = sin(5.1 * t) * 0.042 + 0.091 * sin((2 * PI * t) / VUELTA);
  const cuello = -0.707 * coger + 0.075 * picar + 0.236 * levantar + (0.021 + 0.043 * correr) * sin(2 * paso);
  const pico = -1.071 * coger - 0.121 * picar + 0.366 * levantar + (1 - coger) * mirar;
  const altura = 0.324 - 0.058 * coger + 0.028 * levantar + 0.024 * correr * abs(sin(paso));
  const giro = PI * r(t, 3.076, 3.758);
  const reponer = r(t, 8.945, 9.762);
  const guijarro = 0.627 - (0.137 * cos(giro) - 0.054 * sin(giro)) - 0.274 * reponer;
  const suelo = grava(PUNTO.x + guijarro, PUNTO.z);
  const y = suelo + 0.141 * sin(giro) + 0.057 * abs(cos(giro));
  return {
    x,
    z,
    y: grava(x, z),
    angulo,
    paso,
    correr,
    cuello,
    pico,
    altura,
    coger,
    picar,
    levantar,
    piedra: { x: PUNTO.x + guijarro, y, z: PUNTO.z, giro: -giro - PI * reponer },
    pose: t < 2.343 || t > 5.621 ? 0 : t < 3.166 ? 1 : t < 4.109 ? 2 : 3,
  };
}

export function vuelvepiedras(o: Obras) {
  const n = B.vuelvepiedras.nombre;
  const ave = parte(o.t.escena, 0, 0),
    cuerpo = parte(ave, 0, 0),
    cabeza = parte(cuerpo, 0.185, 0.134);
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const ov = new T.IcosahedronGeometry(0.5, 1);
  const caña = new T.CylinderGeometry(0.48, 0.43, 1, 7);
  // Pecho, babero y la franja blanca junto a las plumas de vuelo.
  p(marfil, 0, -0.038, 0, 0.512, 0.307, 0.291, ov);
  p(plomo, -0.021, 0.02, 0, 0.547, 0.294, 0.311, ov, 0, 0, 0.084);
  p(plomo, 0.139, 0.058, 0, 0.263, 0.276, 0.258, ov);
  p(pardo, -0.088, 0.095, 0, 0.397, 0.183, 0.256, ov);
  p(claro, -0.273, 0.024, 0, 0.167, 0.083, 0.192, ov, 0, 0, -0.126);
  for (const l of [-1, 1]) {
    p(negro, -0.29, 0.023, l * 0.048, 0.242, 0.043, 0.088, bola, 0, 0.166 * l, -0.157);
    p(claro, -0.269, 0.026, l * 0.084, 0.157, 0.045, 0.052, bola, 0, 0.13 * l, -0.135);
    p(marfil, 0.177, 0.142, l * 0.069, 0.17, 0.153, 0.106, ov, 0, 0, -0.251);
  }
  reunir(cuerpo);
  p('#655040', 0, 0, 0, 0.267, 0.233, 0.228, ov);
  p(marfil, 0.04, -0.063, 0, 0.214, 0.103, 0.196, ov);
  for (const l of [-1, 1]) {
    p(claro, 0.037, 0.052, l * 0.089, 0.167, 0.043, 0.054, bola, 0, l * 0.22, -0.052);
    p(plomo, 0.039, 0.011, l * 0.097, 0.147, 0.076, 0.056, ov, 0, 0.194 * l, 0.066);
    p('#1a1720', 0.049, 0.011, l * 0.118, 0.054, 0.054, 0.032, ov);
    p('#fff', 0.061, 0.022, l * 0.133, 0.013, 0.013, 0.008, ov);
    p('#af8560', -0.021, 0.088, l * 0.057, 0.091, 0.012, 0.022, bola, 0, 0.27 * l, 0.022);
  }
  // La cuña es casi recta. La mandíbula superior se afila hacia la punta.
  p(negro, 0.177, -0.022, 0, 0.173, 0.049, 0.048, bola, 0, 0, 0.013);
  p('#43323a', 0.18, -0.034, 0, 0.159, 0.016, 0.027, cubo, 0, 0, 0.052);
  reunir(cabeza);
  const alas: T.Group[] = [];
  const patasAve: { muslo: T.Group; tibia: T.Group; pie: T.Group; lado: number }[] = [];
  for (const lado of [-1, 1]) {
    const ala = parte(cuerpo, 0.05, 0.058, 0.123 * lado);
    p('#3e3434', -0.121, 0, 0.011 * lado, 0.426, 0.188, 0.104, ov, 0, 0, 0.029);
    p('#e8d5be', -0.173, -0.019, 0.044 * lado, 0.191, 0.056, 0.031, bola, 0, 0, 0.011);
    for (let i = 0; i < 6; i++) {
      p(
        i < 3 ? '#713e2c' : '#483537',
        -0.177 - 0.023 * i,
        -0.058 + 0.017 * i,
        lado * (0.057 - 0.005 * i),
        0.197,
        0.038,
        0.03,
        bola,
        0,
        -0.131 * lado,
        -0.242,
      );
      p(
        i % 2 ? '#b47a48' : '#91634a',
        -0.003 - 0.029 * i,
        0.048 - 0.014 * (i % 3),
        0.044 * lado,
        0.11,
        0.077,
        0.054,
        ov,
        0,
        0,
        0.376,
      );
      p('#d2b686', -0.028 - 0.029 * i, 0.023 - 0.014 * (i % 3), 0.067 * lado, 0.052, 0.025, 0.014, bola, 0, 0, 0.434);
    }
    reunir(ala);
    alas.push(ala);
    const pierna = parte(ave, 0, 0, lado * 0.073);
    const muslo = parte(pierna, 0, 0),
      tibia = parte(pierna, 0, 0),
      pie = parte(pierna, 0, 0);
    p(patas, 0, -0.5, 0, 0.027, 1, 0.028, caña);
    reunir(muslo);
    p('#d85017', 0, -0.5, 0, 0.029, 1, 0.031, caña);
    reunir(tibia);
    p(patas, 0, 0.014, 0, 0.051, 0.041, 0.048, ov);
    for (let i = -1; i <= 1; i++)
      p(
        patas,
        0.049 * cos(i * 0.696),
        0.014,
        0.049 * sin(i * 0.696),
        i ? 0.112 : 0.131,
        0.023,
        0.02,
        bola,
        0,
        -i * 0.696,
        -0.047,
      );
    reunir(pie);
    patasAve.push({ muslo, tibia, pie, lado });
  }
  const piedra = parte(o.t.escena, 0, 0),
    bicho = parte(o.t.escena, PUNTO.x + 0.431, grava(PUNTO.x + 0.431, PUNTO.z) + 0.012, PUNTO.z);
  p('#8f6252', 0, 0, 0, 0.321, 0.129, 0.215, ov, 0, -0.152, -0.071);
  p('#d68d67', 0.037, 0.046, 0, 0.189, 0.044, 0.127, bola, 0, 0.368, 0.071);
  reunir(piedra);
  p('#c44723', 0, 0, 0, 0.097, 0.038, 0.059, ov);
  for (let i = -1; i <= 1; i++) p('#d7813d', i * 0.029, 0.002, 0, 0.014, 0.017, 0.106, cubo, 0, 0.218 * i);
  reunir(bicho);
  caña.dispose();
  ov.dispose();
  for (const g of [ave, piedra, bicho])
    g.traverse(m => {
      if (m instanceof T.Mesh) o.marcar(n, m);
    });
  ave.name = n;
  const reloj = relojAnimal(POSES);
  const sombra = sombrasDePaso(o.t.escena, 2, grava);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = reloj(dt, reducir, mirar);
    const v = buscar(t);
    if (mirar) mirar.pose = v.pose;
    ave.position.set(v.x, v.y, v.z);
    ave.rotation.y = v.angulo;
    cuerpo.position.y = v.altura;
    cuerpo.rotation.z = v.cuello;
    cabeza.rotation.z = v.pico - v.cuello;
    cabeza.rotation.y = (1 - v.coger) * 0.209 * sin(1.34 * t);
    for (const [i, ala] of alas.entries())
      ala.rotation.x = (i === 0 ? 1 : -1) * (0.047 + 0.728 * v.levantar + 0.069 * v.correr);
    for (const { muslo, tibia, pie, lado } of patasAve) {
      const u = lado * v.correr;
      const dx = 0.134 * sin(v.paso) * u + 0.028 * v.coger;
      const dy = 0.092 * max(0, cos(v.paso) * u);
      const rodilla = -0.077 - 0.044 * v.coger + dx * 0.333;
      const h = (v.altura + dy) * 0.449;
      const tramo = (m: T.Group, x: number, y: number, u: number, w: number) => {
        m.position.set(x, y, 0);
        m.scale.y = Math.hypot(u - x, w - y);
        m.rotation.z = Math.atan2(u - x, y - w);
      };
      tramo(muslo, 0, v.altura - 0.063, rodilla, h);
      tramo(tibia, rodilla, h, dx, dy + 0.021);
      pie.position.set(dx, dy, 0);
    }
    piedra.position.set(v.piedra.x, v.piedra.y, v.piedra.z);
    piedra.rotation.z = v.piedra.giro;
    sombra(v.x - 0.062, v.z - 0.013, v.angulo, 0.914, 0.495);
    sombra(v.piedra.x, v.piedra.z, 0, 0.49, 0.28);
    bicho.visible = t % VUELTA > 3.199 && t % VUELTA < 4.464;
    bicho.position.x = PUNTO.x + 0.472 - 0.031 * v.picar;
    bicho.position.z = v.z + 0.016 * sin(t * 25);
    return v;
  };
}
