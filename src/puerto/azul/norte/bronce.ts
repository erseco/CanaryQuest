import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import { HORIZONTE, ALKAID, MERAK, proyectar } from '../../../sistemas/CartaPolar';
import { HORA_CARRO, puntaAguja, baliza, type RumboNorte } from '../../../sistemas/RumboNorte';

const { PI, cos, sin, atan2, hypot } = Math;

/** Latón sobre madera, con dos piezas móviles. La escala de horas
 * pertenece a la carta. El círculo pequeño gira alrededor de Merak. */
export function instrumento(escena: T.Scene) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const oro = '#e4a048',
    paja = '#ffdd8c',
    sombra = '#653647',
    esmalte = '#176274';
  const caja = new T.Group(),
    indice = new T.Group(),
    aguja = new T.Group(),
    plomada = new T.Group();
  escena.add(caja, aguja, plomada);
  caja.add(indice);
  const aro = (color: string, r: number, t: number, z: number) => {
    const toro = new T.TorusGeometry(r, t, 6, 128);
    pieza(color, 0, 0, z, 1, 1, 1, toro);
    toro.dispose();
  };
  aro(sombra, 1.016, 0.031, -0.216);
  aro(oro, 1.023, 0.014, -0.171);
  aro(paja, 0.953, 0.008, -0.169);
  const fondo = new T.RingGeometry(0.947, 1.022, 128);
  pieza('#103e57', 0, 0, -0.211, 1, 1, 1, fondo);
  fondo.dispose();
  for (let i = 0; i < 96; i++) {
    const a = (i * PI) / 48,
      larga = i % 4 === 0,
      puntal = i % 12 === 0;
    const r = larga ? 0.983 : 0.97;
    pieza(
      larga ? paja : '#98bfbe',
      r * cos(a),
      r * sin(a),
      -0.19,
      larga ? 0.046 : 0.02,
      larga ? 0.009 : 0.004,
      0.009,
      cubo,
      0,
      0,
      a,
    );
    if (puntal) {
      pieza(oro, 0.986 * cos(a), 0.986 * sin(a), -0.163, 0.074, 0.059, 0.038, bola, 0, 0.643, a);
      pieza('#63dccb', 0.986 * cos(a), 0.986 * sin(a), -0.147, 0.033, 0.026, 0.022, bola, 0, 0.643, a);
    }
  }
  reunir(caja, false);
  pieza('#ce6030', 0.986, 0, -0.096, 0.133, 0.097, 0.042, bola, 0, 0, 0.39);
  pieza(paja, 0.978, 0, -0.076, 0.103, 0.071, 0.036, bola, 0.71, 0.24, 0.31);
  pieza(esmalte, 0.978, 0, -0.052, 0.051, 0.041, 0.016, bola);
  reunir(indice, false);

  // La boca de la aguja queda abierta. Dubhe debe verse a través de ella.
  const m = proyectar(MERAK, HORA_CARRO);
  const a = puntaAguja(0),
    d = hypot(a.x - m.x, a.y - m.y);
  const anillo = new T.TorusGeometry(0.022, 0.0038, 6, 36);
  for (const x of [0, d]) pieza(paja, x, 0, -0.039, 1, 1, 1, anillo);
  anillo.dispose();
  pieza(oro, d / 2, 0, -0.044, d - 0.036, 0.018, 0.009);
  pieza(esmalte, d / 2, 0, -0.037, d - 0.056, 0.005, 0.003);
  for (const lado of [-1, 1]) pieza(paja, d * 0.758, lado * 0.005, -0.033, 0.017, 0.005, 0.004, cubo, 0, 0, -lado * 0.631);
  reunir(aguja, false);
  aguja.position.set(m.x, -m.y, 0);

  const cono = new T.ConeGeometry(0.026, 0.061, 12);
  pieza(oro, 0, 0.018, 0.006, 1, 1, 1, cono, Math.PI);
  pieza(esmalte, 0, 0.049, 0.004, 1, 0.59, 1, cono);
  pieza(paja, 0, 0.045, 0.009, 0.057, 0.009, 0.051);
  pieza('#fff19b', 0, 0.073, 0.006, 0.02, 0.02, 0.012, bola);
  cono.dispose();
  reunir(plomada, false);
  const sol = new T.DirectionalLight('#fff0c7', 2.24);
  sol.position.set(-2.31, 4.14, 3.8);
  escena.add(sol, new T.HemisphereLight('#ffe3f2', '#a3ccff', 1.294));
  cubo.dispose();
  bola.dispose();
  return (j: RumboNorte, k: number) => {
    caja.visible = j.fase === 0 || j.fin;
    if (caja.visible) {
      const p = proyectar(ALKAID, j.horas);
      indice.rotation.z = atan2(-p.y, p.x);
    }
    aguja.visible = j.fase === 1;
    if (aguja.visible) {
      const p = puntaAguja(j.movimiento);
      aguja.rotation.z = atan2(m.y - p.y, p.x - m.x);
    }
    plomada.visible = j.fase === 4;
    if (plomada.visible) {
      plomada.position.set(baliza(j.movimiento), -HORIZONTE, 0.092);
      plomada.scale.setScalar(T.MathUtils.clamp(344 / k, 0.784, 1.49));
    }
  };
}
