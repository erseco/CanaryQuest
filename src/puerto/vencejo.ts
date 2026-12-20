import * as T from 'three';
import { tallerDePiezas } from './piezas';

const { sin, cos, atan2, hypot, PI } = Math;

/** Apus unicolor. Envergadura de 38 cm para 14 de largo, ampliados a
 * escala de juego. El pico mira hacia +Z. Un nervio recorre cada ala
 * desde el hombro hasta la punta estrecha y curvada hacia la cola. */
export function vencejo(laton = false) {
  const cuerpo = new T.Group();
  cuerpo.name = laton ? 'Autómata' : 'Vencejo unicolor';
  const { pieza, bola, reunir } = tallerDePiezas();
  const dorso = laton ? '#ad6433' : '#4a424a';
  const pecho = laton ? '#e5a84f' : '#6a5e5c';
  const gola = laton ? '#fff1be' : '#9a8980';
  const nuca = laton ? '#f5bc50' : '#585053';
  pieza(pecho, 0, 0.003, 0, 0.156, 0.149, 0.409, bola, -0.084);
  pieza(dorso, 0, 0.032, 0.012, 0.162, 0.122, 0.351, bola, -0.086);
  pieza(nuca, 0, 0.029, 0.142, 0.146, 0.134, 0.157, bola);
  pieza(gola, 0, -0.009, 0.158, 0.094, 0.064, 0.094, bola);
  pieza('#272126', 0, 0.021, 0.215, 0.071, 0.03, 0.063, bola, 0.233);
  for (const lado of [-1, 1]) {
    pieza('#221f24', 0.059 * lado, 0.043, 0.169, 0.031, 0.043, 0.039, bola);
    pieza('#ffe4a3', 0.071 * lado, 0.052, 0.173, 0.011, 0.011, 0.011, bola);
    // Las rectrices externas sobresalen dejando el centro abierto.
    for (let k = 0; k < 3; k++) {
      const l = 0.127 + k * 0.048;
      pieza(k === 2 ? dorso : pecho, (0.012 + k * 0.028) * lado, -0.003, -0.077 - l / 2,
        0.042, 0.022, l, undefined, 0.044, -lado * (0.09 + 0.036 * k));
    }
  }
  reunir(cuerpo, false);

  const pluma = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: laton ? 0.484 : 0.96 });
  function ala(secciones: number[][], fuera: boolean) {
    const vertices: number[] = [], colores: number[] = [];
    const fila = secciones.map(([x, y, a, b]) =>
      [[x, y, a], [x, y + 0.051 * (a - b), a * 0.896 + b * 0.104], [x, y + 0.082 * (a - b), a * 0.57 + b * 0.43], [x, y - 0.121 * (a - b), b]]);
    for (let i = 0; i < fila.length - 1; i++) {
      for (let k = 0; k < 3; k++) {
        const c = new T.Color(!k ? laton ? '#ffe485' : '#887a77' : k === 1 ? dorso : fuera && i % 2 ? nuca : pecho);
        vertices.push(...fila[i][k], ...fila[i+1][k], ...fila[i+1][k+1],
          ...fila[i][k], ...fila[i+1][k+1], ...fila[i][k+1]);
        for (let n = 0; n < 6; n++) colores.push(c.r, c.g, c.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    g.computeVertexNormals();
    return g;
  }
  const brazo = ala([[0,0,0.102,-0.119], [0.131,0.008,0.123,-0.081], [0.244,0,0.119,-0.059]], false);
  const extremo = ala([[-0.029,-0.002,0.116,-0.057], [0.093,-0.003,0.097,-0.058],
    [0.177,-0.013,0.062,-0.075], [0.267,-0.018,0.015,-0.1],
    [0.361,-0.024,-0.062,-0.132], [0.426,-0.035,-0.166,-0.169]], true);
  const alas = [-1, 1].map(lado => {
    const hombro = new T.Mesh(brazo, pluma), mano = new T.Mesh(extremo, pluma);
    hombro.scale.x = lado;
    hombro.position.set(0.048 * lado, 0.038, 0.005);
    mano.position.x = 0.244;
    hombro.add(mano);
    cuerpo.add(hombro);
    return { hombro, mano };
  });
  const superficies: T.Mesh[] = [];
  cuerpo.traverse(o => { if (o instanceof T.Mesh) superficies.push(o); });
  function batir(fase: number, fuerza: number, alabeo: number) {
    for (const { hombro, mano } of alas) {
      hombro.rotation.z = 0.088 + fuerza * sin(fase) * 0.383 + hombro.scale.x * alabeo * 0.108;
      mano.rotation.z = -0.121 + fuerza * (sin(fase - 1.065) - 0.226) * 0.352;
      mano.rotation.y = fuerza * (0.102 + 0.124 * cos(fase));
    }
  }
  return { cuerpo, batir, superficies };
}

/** Vuelta en ocho, ajustada por longitud de arco. En los cruces pasan
 * a dos alturas distintas. La inclinación sigue la curvatura del giro. */
export function vueloDeLaVilla() {
  return vueloVencejos([
    [-2.96, 7.24, -0.82], [-5.91, 8.67, -8.19], [-1.22, 10.384, -14.78],
    [9.56, 12.73, -13.27], [13.66, 10.95, -2.54], [7.23, 8.53, 2.77],
    [-1.75, 6.809, 2.471], [-7.36, 8.483, 0.82], [-14.632, 10.477, 3.242],
    [-12.876, 11.36, 10.91], [-4.33, 12.26, 12.31], [-0.936, 10.61, 6.271],
  ]);
}

export function vueloVencejos(puntos: number[][]) {
  const camino = new T.CatmullRomCurve3(puntos.map(([x,y,z]) => new T.Vector3(x,y,z)), true);
  const largo = camino.getLength();
  const anterior = new T.Vector3(), siguiente = new T.Vector3(), centro = new T.Vector3();
  function colocar(ave: ReturnType<typeof vencejo>, tiempo: number, i: number) {
    const a = tiempo * 6.51 + [6.15, 2.787, 38.56][i] + 0.58 * sin(tiempo * 1.732 + i * 0.263);
    const u = a / largo;
    const fase = tiempo * 5.84 * PI * 2 + i * 1.62;
    const s = 1.811 / largo;
    const vuelta = (t: number) => t - Math.floor(t);
    camino.getPointAt(vuelta(u - s), anterior);
    camino.getPointAt(vuelta(u), centro);
    camino.getPointAt(vuelta(u + s), siguiente);
    const { x, y, z } = centro;
    const dx = siguiente.x - anterior.x, dz = siguiente.z - anterior.z;
    const entrada = atan2(x - anterior.x, z - anterior.z);
    const giro = atan2(siguiente.x - x, siguiente.z - z) - entrada;
    const banco = Math.atan(sin(giro) * 2.16);
    const subir = atan2(siguiente.y - anterior.y, hypot(dx, dz));
    const aleteo = T.MathUtils.smoothstep(sin(a * 0.344) + 1.43 * subir, 0.171, 1.104);
    const ladeo = i * 0.411 * cos(a * 0.225 + i);
    const rumbo = atan2(dx, dz);
    ave.cuerpo.position.set(x + ladeo * cos(rumbo), y + i * 0.56 + 0.03 * aleteo * cos(fase), z - ladeo * sin(rumbo));
    ave.cuerpo.rotation.set(-subir, rumbo, -banco, 'YXZ');
    ave.batir(fase, aleteo, banco);
  }
  return { colocar, largo };
}
