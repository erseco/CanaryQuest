import * as T from 'three';
import { type Correo, muesca, PASO_MANDO, VUELTAS } from '../../sistemas/Correo';
import { telegrafo } from '../coleccion/instrumentos';
import { tallerDePiezas } from '../piezas';

const { PI, cos, sin } = Math;

function molinete() {
  const marco = new T.Group(), rueda = new T.Group();
  marco.add(rueda);
  const { pieza, reunir } = tallerDePiezas();
  const bronce = '#edac47', rojo = '#bc4e23', metal = '#27313b';
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 21);
  const aro = new T.TorusGeometry(0.507, 0.054, 7, 32);
  pieza(metal, 0, -0.675, -0.158, 0.489, 1.458, 0.385);
  pieza(bronce, 0, -0.643, -0.165, 0.521, 0.138, 0.413);
  pieza(rojo, 0, 0, -0.175, 0.736, 0.362, 0.739, tubo, PI / 2);
  pieza(metal, 0, 0, -0.092, 0.923, 0.168, 0.923, tubo, PI / 2);
  reunir(marco);
  pieza(bronce, 0, 0, 0.039, 1, 1, 1, aro);
  pieza('#ac5d2f', 0, 0, 0.092, 0.346, 0.201, 0.346, tubo, PI / 2);
  pieza(bronce, 0, 0, 0.204, 0.293, 0.11, 0.293, tubo, PI / 2);
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3;
    pieza(bronce, 0.247 * sin(a), 0.247 * cos(a), 0.055, 0.061, 0.498, 0.066, tubo, 0, 0, -a);
    pieza(i ? rojo : '#ffe5a7', 0.586 * sin(a), 0.586 * cos(a), 0.059, 0.133, 0.252, 0.144, tubo, 0, 0, -a);
  }
  reunir(rueda);
  tubo.dispose();
  aro.dispose();
  return { marco, rueda };
}

/** El mando es una maqueta en el primer plano de la misma cámara.
 * Un toque en el arco lleva la palanca a su muesca más cercana. */
export function cubierta(camara: T.OrthographicCamera) {
  const dial = telegrafo(), { marco, rueda } = molinete();
  const mandos = new T.Group();
  dial.grupo.position.y = -dial.orden.position.y;
  mandos.add(dial.grupo, marco);
  const marca = new T.Mesh(new T.ConeGeometry(0.114, 0.168, 4), new T.MeshBasicMaterial({ color: '#ffef83' }));
  const señal = new T.Mesh(new T.TorusGeometry(0.596, 0.026, 6, 48),
    new T.MeshBasicMaterial({ color: '#ffb165' }));
  señal.position.z = 0.226;
  mandos.add(marca, señal);
  mandos.traverse(o => {
    o.castShadow = o.receiveShadow = false;
  });
  camara.add(mandos);

  let cx = 0, cy = 0, radio = 1;
  return {
    mostrar(j: Correo, x: number, y: number, r: number, px: number, py: number, escala: number, reloj: number) {
      cx = x;
      cy = y;
      radio = r;
      const ancla = j.fase === 'ancla';
      mandos.visible = ancla || j.fase === 'marcha' || j.fase === 'orden';
      mandos.position.set((x - px) / escala, (py - y) / escala, -7.46);
      mandos.scale.setScalar(r / (0.612 * escala));
      dial.grupo.visible = !ancla;
      marco.visible = ancla;
      rueda.rotation.z = -(j.cadena / VUELTAS) * 2 * PI;
      const a = j.aguja * PASO_MANDO;
      dial.orden.rotation.z = -a;
      dial.respuesta.rotation.z = dial.volante.rotation.z = -j.volante * PASO_MANDO;
      señal.visible = marca.visible = !ancla && j.pidiendo;
      señal.material.color.set(j.coincide ? '#71ffb4' : '#ffe189');
      const d = 0.774 + 0.041 * sin(reloj * 6.126);
      marca.position.set(d * sin(a), d * cos(a), 0.472);
      marca.rotation.z = PI - a;
    },
    tocar(x: number, y: number) {
      if (!mandos.visible) return;
      if (marco.visible) return Math.hypot(x - cx, y - cy) < 1.27 * radio ? 'ancla' : undefined;
      return muesca((x - cx) / radio, (y - cy) / radio);
    },
  };
}
