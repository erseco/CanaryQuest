import * as T from 'three';
import { VALVERDE } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { enjutas } from './virrey';

const { sin, cos, PI } = Math;
const x = 2.95, z = -3;
const sillar = '#514b53', junta = '#efe7d5', madera = '#5c3432', hierro = '#43343a';

/** La esfera ocupa el paño diagonal, entre dos arcos del octógono.
 * Cada vuelta del minutero dura dos minutos de paseo. */
function reloj(t: Taller, hitos: T.Mesh[]) {
  const marco = new T.MeshStandardMaterial({ color: '#362d32', roughness: 0.79 });
  const a = -PI / 4;
  const centro = new T.Group();
  centro.position.set(x + sin(a) * 1.091, 8.682, z + cos(a) * 1.091);
  centro.rotation.y = a;
  t.escena.add(centro);
  const fondo = new T.Mesh(new T.CylinderGeometry(0.52, 0.5, 0.14, 32), marco);
  fondo.rotation.x = PI / 2;
  centro.add(fondo);
  fondo.userData.esferaReloj = true;
  hitos.push(fondo);
  const cara = new T.Mesh(new T.CircleGeometry(0.441, 32),
    new T.MeshStandardMaterial({ color: '#fffbea', emissive: '#ffcf7e', emissiveIntensity: 0.44 }));
  cara.position.z = 0.075;
  centro.add(cara);
  const aro = new T.Mesh(new T.TorusGeometry(0.461, 0.017, 5, 32),
    new T.MeshStandardMaterial({ color: '#edbe69', metalness: 0.42 }));
  aro.position.z = 0.081;
  centro.add(aro);
  for (let k = 0; k < 12; k++) {
    const b = k * PI / 6;
    t.pieza(t.formas.caja, '#292635', centro.position.x + sin(a) * 0.084 + cos(a) * sin(b) * 0.361,
      centro.position.y + cos(b) * 0.361, centro.position.z + cos(a) * 0.084 - sin(a) * sin(b) * 0.361,
      k % 3 ? 0.022 : 0.046, k % 3 ? 0.079 : 0.116, 0.012, 0, a, -b);
  }
  function aguja(largo: number, ancho: number, fondo: number) {
    const mano = new T.Mesh(new T.BoxGeometry(ancho, largo, 0.024).translate(0, largo * 0.36, 0), marco);
    mano.position.z = fondo;
    centro.add(mano);
    return mano;
  }
  const larga = aguja(0.434, 0.023, 0.128), corta = aguja(0.289, 0.046, 0.098);
  const remache = new T.Mesh(new T.SphereGeometry(0.046, 9, 6), aro.material);
  remache.position.z = 0.15;
  centro.add(remache);
  function marcar(tiempo: number) {
    const minutos = 608 + tiempo / 2;
    corta.rotation.z = -PI * minutos / 360;
    larga.rotation.z = -PI * minutos / 30;
  }
  marcar(0);
  return { marcar, materiales: [marco, cara.material, aro.material] };
}

function arcoMayor(t: Taller, hitos: T.Mesh[]) {
  const { pieza, formas: { caja, poste } } = t;
  const boveda = enjutas();
  const canteria = new T.MeshStandardMaterial({ color: sillar, side: T.DoubleSide });
  const alto = 2.907;
  boveda.rotateY(PI / 2);
  hitos.push(t.superficie(boveda, canteria, 1.994, alto, z, 0.864, 1.056, 1.036, 1));
  boveda.dispose();
  for (const lado of [-1, 1]) {
    const pz = z + 1.199 * lado;
    hitos.push(t.superficie(caja, canteria, 2.007, alto / 2 + 0.464, pz, 0.883, alto + 0.983, 0.347, 1.26));
    for (let k = 0; k < 8; k++)
      pieza(caja, k % 3 ? '#514951' : '#655e60', 1.556, 0.183 + 0.367*k, pz, 0.088, 0.341, 0.349);
    pieza(caja, '#888084', 1.875, alto, pz, 0.934, 0.135, 0.437);
  }
  for (let j = 0; j < 17; j++) {
    const a = (j + 0.5) * PI / 17;
    pieza(caja, j === 8 ? '#8b8080' : j % 3 ? '#645b60' : '#5a535a',
      1.518, alto + 1.158 * sin(a), z + 1.158 * cos(a), 0.125, 0.205, 0.305, -a);
  }
  const puerta = new T.MeshStandardMaterial({ color: '#52302c' });
  hitos.push(t.superficie(caja, puerta, 2.217, 1.106, z, 0.16, 2.212, 1.698, 1));
  for (const lado of [-1, 1]) {
    pieza(caja, madera, 2.084, 1.07, z + 0.41 * lado, 0.116, 2.12, 0.816);
    for (let k = 0; k < 3; k++) pieza(caja, '#794635', 2.016, 0.422 + 0.65*k, z + 0.41 * lado, 0.069, 0.54, 0.64);
    pieza(poste, '#eab758', 1.956, 1.033, z + 0.158 * lado, 0.081, 0.083, 0.081);
  }
  pieza(caja, '#a08f82', 2.171, 2.239, z, 0.312, 0.093, 1.889);
  t.ventanas.push([2.075, 2.588, z, 0.126, 0.577, 1.569]);
  for (let k = -2; k <= 2; k++) pieza(caja, madera, 1.991, 2.579, z + 0.339 * k, 0.066, 0.581, 0.052);
  pieza(caja, sillar, 2.142, 2.924, z, 0.336, 0.124, 1.86);
  pieza(poste, '#84b2bd', 2.116, 3.325, z, 0.56, 0.152, 0.563, 0, 0, PI / 2);
  return [canteria, puerta];
}

/** Cantería a soga y tizón, mirador continuo y cuatro huecos de campanas. */
export function campanario(t: Taller, hitos: NonNullable<Sitio['hitos']>) {
  const { pieza, formas: { caja, poste, esfera } } = t;
  const superficies: T.Mesh[] = [];
  const materiales = arcoMayor(t, superficies);
  const muro = new T.MeshStandardMaterial({ color: '#fff5db' });
  materiales.push(muro);
  superficies.push(t.superficie(caja, muro, x, 5.717, z, 2.706, 3.411, 2.706, 2.71));
  for (const lado of [-1, 1]) {
    for (const cara of [-1, 1]) {
      for (let k = 0; k < 11; k++) {
        const piedra = k % 3 ? sillar : '#6b5c59';
        const ancho = k % 2 ? 0.244 : 0.405;
        pieza(caja, piedra, x + (1.413 - ancho / 2) * lado, 4.137 + k * 0.31, z + 1.257 * cara,
          ancho, 0.289, 0.29);
      }
    }
  }
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2;
    const px = x + sin(a) * 1.36, pz = z + cos(a) * 1.36;
    pieza(caja, '#807778', px, 5.846, pz, 0.654, 1.414, 0.092, 0, a);
    pieza(caja, madera, px + sin(a)*0.07, 5.844, pz + cos(a)*0.07, 0.459, 1.248, 0.088, 0, a);
    t.ventanas.push([px + sin(a)*0.119, 5.841, pz + cos(a)*0.119, k%2 ? 0.061 : 0.305, 1.036, k%2 ? 0.305 : 0.061]);
    pieza(caja, '#655c5f', px, 5.068, pz, 0.756, 0.1, 0.206, 0, a);
  }
  pieza(caja, '#c4b8ac', x, 7.437, z, 3.126, 0.17, 3.126);
  pieza(caja, junta, x, 7.53, z, 3.517, 0.156, 3.517);
  for (const lado of [-1, 1]) {
    for (const y of [7.699, 8.235]) {
      pieza(caja, hierro, x, y, z + lado*1.704, 3.46, 0.073, 0.078);
      pieza(caja, hierro, x + lado*1.704, y, z, 0.078, 0.073, 3.46);
    }
    for (let i = -7; i <= 7; i++) {
      pieza(caja, hierro, x + 0.224*i, 7.954, z + lado*1.704, 0.038, 0.574, 0.044);
      pieza(caja, hierro, x + lado*1.704, 7.954, z + i*0.224, 0.044, 0.574, 0.038);
    }
    for (const otro of [-1, 1]) {
      pieza(caja, sillar, x + lado*1.71, 7.948, z + otro*1.71, 0.152, 0.75, 0.152);
      pieza(esfera, junta, x + lado*1.71, 8.373, z + otro*1.71, 0.116, 0.118, 0.116);
    }
  }

  const ocho = new T.CylinderGeometry(1, 1, 1, 8);
  const medio = new T.CircleGeometry(0.316, 12, 0, PI);
  const bronce = new T.LatheGeometry([
    [0, 0.044], [0.202, 0], [0.212, 0.049], [0.162, 0.103],
    [0.117, 0.326], [0.06, 0.371], [0, 0.414],
  ].map(([r, h]) => new T.Vector2(r, h)), 12);
  pieza(ocho, '#fff8e9', x, 8.52, z, 1.116, 1.906, 1.116, 0, PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = k * PI / 4, arista = a + PI / 8;
    pieza(caja, '#b8afaa', x + sin(arista) * 1.099, 8.52, z + cos(arista) * 1.099,
      0.103, 1.906, 0.127, 0, arista);
    if (k % 2) continue;
    const px = (r: number) => x + sin(a) * r;
    const pz = (r: number) => z + cos(a) * r;
    pieza(caja, '#252134', px(1.034), 8.452, pz(1.034), 0.632, 1.246, 0.039, 0, a);
    pieza(medio, '#252134', px(1.052), 9.075, pz(1.052), 1, 1, 1, 0, a);
    pieza(caja, madera, px(1.081), 8.892, pz(1.081), 0.679, 0.084, 0.092, 0, a);
    pieza(caja, '#926032', px(1.092), 8.817, pz(1.092), 0.184, 0.159, 0.092, 0, a);
    pieza(bronce, '#c7954c', px(1.129), 8.35, pz(1.129), 1, 1, 1);
    pieza(esfera, '#8a5737', px(1.133), 8.299, pz(1.133), 0.059, 0.086, 0.059);
  }
  pieza(ocho, '#bdb1a9', x, 9.484, z, 1.189, 0.105, 1.189, 0, PI / 8);
  pieza(ocho, junta, x, 9.557, z, 1.26, 0.083, 1.26, 0, PI / 8);
  // Gallones alternos de la cúpula y silueta de la Virgen sobre el remate.
  const gajo = new T.LatheGeometry([
    [1.046, 0], [1.026, 0.177], [0.901, 0.409], [0.676, 0.639],
    [0.313, 0.771], [0.147, 0.875], [0, 0.891],
  ].map(([r, h]) => new T.Vector2(r, h)), 2, 0, PI / 4);
  for (let k = 0; k < 8; k++)
    pieza(gajo, k % 2 ? '#7ebacb' : '#f9f8ee', x, 9.592, z, 1, 1, 1, 0, k * PI / 4 + PI / 8);
  pieza(poste, sillar, x, 10.505, z, 0.325, 0.118, 0.325);
  const manto = new T.CylinderGeometry(0.062, 0.165, 0.457, 7);
  pieza(manto, '#3c494b', x, 10.76, z, 1, 1, 1);
  pieza(esfera, '#514943', x, 11.046, z, 0.087, 0.102, 0.087);
  pieza(esfera, '#e8b459', x, 11.16, z, 0.077, 0.065, 0.077);
  for (const g of [ocho, medio, bronce, gajo, manto]) g.dispose();
  const tiempo = reloj(t, superficies);
  hitos.push({ nombre: VALVERDE.iglesia.nombre, superficies });
  return { marcar: tiempo.marcar, materiales: [...materiales, ...tiempo.materiales] };
}
