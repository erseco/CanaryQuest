import * as T from 'three';
import type { Reparto } from '../../sistemas/Reparto';
import { tallerDePiezas } from '../piezas';
import { ruedaQueso } from '../ruedaQueso';

/** La loza queda de frente al girar el queso. Contar los rayos es
 * opcional, el texto también indica la cara y el número que se ve. */
export function loza(j: Reparto) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const base = new T.Group();
  const plato = new T.CylinderGeometry(0.49, 0.5, 1, 56);
  const aro = new T.TorusGeometry(1, 0.018, 6, 56);
  const fondo = new T.Mesh(
    new T.PlaneGeometry(32, 32, 12, 12),
    new T.MeshBasicMaterial({ color: '#301c20', transparent: true, opacity: 0.807, depthWrite: false }),
  );
  fondo.rotation.x = -Math.PI / 2;
  fondo.position.y = -1.24;
  base.add(fondo);
  p('#146763', 0, -1.052, 0, 2.788, 0.211, 2.788, plato);
  p('#093d43', 0, -0.967, 0, 2.236, 0.051, 2.236, plato);
  for (const r of [1.32, 1.127]) p('#ffd679', 0, -0.942, 0, r, r, 1.342, aro, Math.PI / 2);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    p(
      i % 2 ? '#ffcd56' : '#fff4cf',
      1.224 * Math.sin(a),
      -0.943,
      1.224 * Math.cos(a),
      0.089,
      0.031,
      i % 2 ? 0.082 : 0.118,
      bola,
      0,
      a,
    );
  }
  reunir(base, false);
  const quesos = j.plano.soles.map(([a, b]) => ruedaQueso(a, b).rueda);
  base.add(...quesos);
  plato.dispose();
  aro.dispose();
  return { base, quesos };
}

export function marcas() {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const aro = new T.TorusGeometry(1, 0.093, 6, 32);
  function flecha(tono: string, fondo: string) {
    const g = new T.Group();
    p(fondo, 0, 0.026, 0, 0.636, 0.038, 0.636, disco);
    for (const s of [-1, 1]) p(tono, s * 0.092, 0.069, 0.083, 0.086, 0.049, 0.297, undefined, 0, -s * 0.76);
    p(tono, 0, 0.071, -0.034, 0.112, 0.049, 0.315);
    reunir(g, false);
    return g;
  }
  function marca(fallo: boolean) {
    const g = new T.Group();
    p(fallo ? '#663a31' : '#063f50', 0, 0.011, 0, 0.469, 0.056, 0.469, disco);
    if (fallo) {
      for (const s of [-1, 1]) p('#ffeac4', 0, 0.044, 0, 0.081, 0.024, 0.319, undefined, 0, s * 0.784);
    } else {
      p('#fff4c9', -0.019, 0.044, -0.022, 0.114, 0.114, 0.33, aro, Math.PI / 2);
      p('#ffda71', 0.091, 0.044, 0.102, 0.056, 0.039, 0.159, undefined, 0, 0.725);
    }
    reunir(g, false);
    return g;
  }
  const foco = new T.Group();
  p('#325475', 0, 0.013, 0, 0.464, 0.464, 0.38, aro, Math.PI / 2);
  p('#ffef7a', 0, 0.033, 0, 0.446, 0.446, 0.424, aro, Math.PI / 2);
  reunir(foco, false);
  const paso = new T.Group();
  p('#325475', 0, 0.035, 0, 0.237, 0.047, 0.237, disco);
  p('#ffee90', 0, 0.068, 0, 0.146, 0.039, 0.146, disco);
  reunir(paso, false);
  const chispas = new T.Group();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    p(
      i % 2 ? '#fff9be' : '#ffb333',
      0.682 * Math.sin(a),
      0.281 + (i % 3) * 0.255,
      0.682 * Math.cos(a),
      0.097,
      0.219,
      0.106,
      bola,
      0.294,
      a,
    );
  }
  reunir(chispas, false);
  const resultado = {
    chispas,
    paso,
    foco,
    acierto: flecha('#ffe782', '#1d3448'),
    flecha: flecha('#fffae7', '#17636d'),
    otra: marca(true),
    lupa: marca(false),
  };
  disco.dispose();
  aro.dispose();
  return resultado;
}
