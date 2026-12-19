import * as T from 'three';
import { VUELTA } from '../../sistemas/Linterna';
import type { Taller } from '../maqueta';
import { EJE_LINTERNA as eje, TORRE } from './orchilla-plano';

const { PI, sin, cos } = Math;
const { x, y, z } = TORRE;
const hierro = '#323b3c', verde = '#47605b', moldura = '#79716c';

/** Hiladas a matajunta. La proyección de superficie conserva la anchura
 * de los sillares al pasar del basamento cuadrado al fuste octogonal. */
function canteria(azar: () => number) {
  const piedra = document.createElement('canvas');
  piedra.width = 512;
  piedra.height = 256;
  const c = piedra.getContext('2d')!;
  c.fillStyle = '#90857c';
  c.fillRect(0, 0, 512, 256);
  for (let fila = 0; fila < 6; fila++) {
    for (let j = -1; j < 8; j++) {
      const px = j * 64 + 32 * (fila % 2), py = fila * 256 / 6;
      c.fillStyle = ['#615d58', '#736c66', '#595756', '#696663', '#665d5a', '#55504e'][Math.floor(azar() * 6)];
      c.fillRect(px + 0.9, py + 0.86, 62.45, 41.06);
      c.fillStyle = '#b5a388';
      c.fillRect(px + 1, py + 1, 62, 1);
      for (let i = 0; i < 53; i++) {
        c.fillStyle = i % 2 ? '#f5eede21' : '#1f1b1b38';
        c.fillRect(px + azar() * 61, py + azar() * 39, 1 + azar() * 2.4, 1.77);
      }
    }
  }
  const map = new T.CanvasTexture(piedra);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map, roughness: 0.916 });
}

function galeria(t: Taller, r: number, h: number, niveles: number) {
  const aro = new T.TorusGeometry(r, 0.028, 5, 28);
  for (let j = 0; j < niveles; j++) t.pieza(aro, hierro, x, y + h + 0.268 + j * 0.23, z, 1, 1, 1, PI / 2);
  aro.dispose();
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8;
    t.pieza(t.formas.poste, hierro, x + r * sin(a), y + h + niveles * 0.12, z + r * cos(a),
      0.041, 0.25 * niveles + 0.079, 0.041);
  }
}

/** Los cuatro paneles barren a la vez. Se atenúa cada haz a lo largo
 * del eje y en los bordes, donde la vista atraviesa menos bruma. */
function optica() {
  const farol = new T.Group();
  farol.position.set(x, y + eje, z);
  const haz = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { intensidad: { value: 0 } },
    vertexShader: `
      varying float caida;
      varying vec3 normalOjo;
      varying vec3 ojo;
      void main() {
        vec4 v = modelViewMatrix * vec4(position, 1.);
        ojo = -v.xyz;
        normalOjo = normalMatrix * normal;
        caida = 1. - uv.y;
        gl_Position = projectionMatrix * v;
      }
    `,
    fragmentShader: `
      varying float caida;
      varying vec3 normalOjo;
      varying vec3 ojo;
      uniform float intensidad;
      void main() {
        float perfil = max(dot(normalize(normalOjo), normalize(ojo)), 0.);
        float velo = smoothstep(0., .94, perfil);
        float centro = pow(perfil, 10.);
        float brillo = intensidad * pow(caida, 2.47) * (.28 * velo + .154 * centro);
        gl_FragColor = vec4(1., .812, .44, brillo);
        #include <colorspace_fragment>
      }
    `,
  });
  const largo = 44;
  const cono = new T.CylinderGeometry(3.42, 0.44, largo, 24, 6, true);
  cono.translate(0, largo / 2, 0);
  cono.rotateX(PI / 2);
  for (let i = 0; i < 4; i++) {
    const rayo = new T.Mesh(cono, haz);
    rayo.scale.y = 0.727;
    rayo.rotation.y = i * PI / 2;
    rayo.renderOrder = 5;
    farol.add(rayo);
  }
  const cristal = new T.MeshStandardMaterial({ color: '#b7c8b7', emissive: '#ffcb68', roughness: 0.18 });
  const lente = new T.Mesh(new T.CylinderGeometry(0.61, 0.61, 0.986, 20), cristal);
  lente.position.copy(farol.position);
  lente.userData.linterna = true;
  farol.visible = false;
  return {
    farol, lente,
    girar(tiempo: number, noche: number, quieto: boolean) {
      // Una vuelta en veinte segundos. Cada panel ilumina el mismo rumbo
      // cinco segundos después del anterior.
      farol.visible = noche > 0.07;
      farol.rotation.y = quieto ? 0.576 : tiempo * 2 * PI / VUELTA;
      cristal.emissiveIntensity = 0.147 + 2.4 * noche;
      haz.uniforms.intensidad.value = noche;
    },
  };
}

export function levantarTorre(t: Taller) {
  const { pieza, superficie, formas: { caja, poste, esfera } } = t;
  const piedra = canteria(t.azar);
  const basa = superficie(caja, piedra, x, y + 1.591, z, 3.19, 3.182, 3.24, 3.25);
  const tronco = new T.CylinderGeometry(1.048, 1.413, 6.072, 8, 1, false, PI / 8);
  const fuste = superficie(tronco, piedra, x, y + 6.17, z, 1, 1, 1, 3.25);
  tronco.dispose();
  pieza(caja, '#b7a99a', x, y + 0.064, z, 3.722, 0.132, 3.72);
  for (const [h, d, ancho] of [[0.209, 0.16, 3.42], [3.133, 0.11, 3.34], [3.237, 0.09, 3.47]])
    pieza(caja, moldura, x, y + h, z, ancho, d, ancho);
  // Respiraderos altos y la pequeña ventana enrejada sobre el zócalo.
  for (const [dy, a, r] of [[1.94, -PI / 2, 1.617], [5.26, -PI / 2, 1.256], [8.14, 0, 1.071]]) {
    pieza(caja, '#393637', x + r * sin(a), y + dy, z + r * cos(a), 0.43, 0.62, 0.08, 0, a);
    for (const u of [-0.124, 0, 0.124]) pieza(poste, verde, x + (r + 0.05) * sin(a) + u * cos(a),
      y + dy, z + (r + 0.05) * cos(a) - u * sin(a), 0.045, 0.636, 0.045);
  }
  const anillo = (h: number, rt: number, rb: number, alto: number, n: number, color: string) => {
    const forma = new T.CylinderGeometry(rt, rb, alto, n, 1, false, PI / n);
    pieza(forma, color, x, y + h, z, 1, 1, 1);
    forma.dispose();
  };
  anillo(9.137, 1.246, 1.059, 0.19, 8, '#5c514c');
  anillo(9.282, 1.31, 1.24, 0.114, 8, moldura);
  anillo(9.426, 1.416, 1.307, 0.181, 8, '#534e4d');
  anillo(9.55, 1.489, 1.487, 0.088, 8, '#9d9182');
  anillo(9.979, 0.809, 0.906, 0.786, 16, verde);
  galeria(t, 1.355, 9.564, 2);
  anillo(10.361, 1.326, 1.067, 0.153, 20, hierro);
  anillo(10.446, 1.378, 1.39, 0.08, 20, verde);
  galeria(t, 1.31, 10.461, 3);
  anillo(10.549, 0.753, 0.831, 0.203, 16, verde);
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6;
    pieza(poste, hierro, x + 0.675 * sin(a), y + eje, z + 0.675 * cos(a), 0.048, 1.12, 0.048);
  }
  anillo(11.672, 0.879, 0.91, 0.128, 24, hierro);
  const cupula = new T.SphereGeometry(0.85, 20, 7, 0, 2 * PI, 0, PI / 2);
  pieza(cupula, verde, x, y + 11.711, z, 1, 0.708, 1);
  cupula.dispose();
  pieza(esfera, '#926941', x, y + 12.35, z, 0.158, 0.151, 0.158);
  pieza(poste, hierro, x, y + 12.59, z, 0.062, 0.46, 0.062);
  pieza(caja, hierro, x, y + 12.737, z, 0.549, 0.052, 0.066);
  pieza(t.formas.piramide, hierro, x + 0.314, y + 12.737, z, 0.096, 0.162, 0.078, 0, 0, -PI / 2);
  const { farol, lente, girar } = optica();
  t.escena.add(farol, lente);
  return { superficies: [basa, fuste, lente], girar };
}
