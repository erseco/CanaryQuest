import * as T from 'three';
import { VEGA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { canteria, type Vano } from './canteria';
import { retablo, bocaDelCoro } from './retablos';
import { BRAZO, CRUCERO, DIVISION, EJE, LUZ, NIVEL, PIES, TESTERO } from './pasos';
import { patio } from './patio';

const sur = EJE + LUZ,
  norte = EJE - LUZ;

/** Reconstrucción a escala de paseo de la iglesia sin cubierta. El
 * corredor a poniente mira al puente y la puerta del sur da al patio. */
export function sanBuenaventura(t: Taller) {
  const taller = tallerDePiezas();
  const { pared, moldura, liberar } = canteria(taller, 24681);
  const superficies = new Map<string, T.Mesh[]>();
  const nave = new T.Group();
  nave.position.y = NIVEL;
  t.escena.add(nave);
  function reunir(x: number, z: number, giro: number, visita?: { nombre: string }) {
    const tramo = new T.Group();
    taller.reunir(tramo);
    tramo.position.set(x, 0, z);
    tramo.rotation.y = giro;
    nave.add(tramo);
    const m = tramo.children[0] as T.Mesh;
    if (visita) {
      const lista = superficies.get(visita.nombre) ?? [];
      lista.push(m);
      superficies.set(visita.nombre, lista);
      m.name = visita.nombre;
    }
    return tramo;
  }
  function muro(x: number, z: number, vertical: boolean, a: number, b: number, h: number, vanos: Vano[] = [], pico = 0) {
    const angulo = vertical ? -Math.PI / 2 : 0;
    pared(a, b, h, vanos, pico);
    for (const v of vanos) if (v.perfil !== 'conopial') moldura(v);
    reunir(x, z, angulo, VEGA.convento);
    for (const v of vanos)
      if (v.perfil === 'conopial') {
        moldura(v);
        reunir(x, z, angulo, VEGA.ventana);
      }
  }
  const alto = (centro: number): Vano => ({ centro, radio: 0.411, antepecho: 3.214, arranque: 4.19, sillar: 0.167 });
  muro(
    PIES,
    0,
    true,
    norte - 0.283,
    sur + 0.283,
    5.75,
    [
      { centro: EJE, radio: 1.101, arranque: 2.368, sillar: 0.334, perfil: 'oscuro' },
      { centro: EJE, radio: 0.512, antepecho: 4.47, arranque: 5.177, sillar: 0.175 },
    ],
    1.469,
  );
  muro(0, sur, false, PIES + 0.279, CRUCERO - 0.235, 5.837, [
    { centro: 4, radio: 0.978, arranque: 2.183, sillar: 0.323, perfil: 'oscuro' },
    { centro: 0.876, radio: 0.806, antepecho: 2.407, arranque: 3.947, sillar: 0.208, perfil: 'conopial' },
    alto(6.638),
  ]);
  muro(0, norte, false, PIES + 0.279, CRUCERO - 0.23, 5.614, [alto(0.467), alto(3.772), alto(7.145)]);
  // El arco triunfal da al cruce entre la nave y los dos brazos.
  muro(
    CRUCERO,
    0,
    true,
    norte - 0.301,
    sur + 0.312,
    7.263,
    [{ centro: EJE, radio: 2.393, arranque: 3.687, sillar: 0.493, perfil: 'baquetones' }],
    0.564,
  );
  for (const s of [-1, 1]) {
    const z = EJE + LUZ * s,
      fin = EJE + BRAZO * s;
    const a = Math.min(z, fin),
      b = Math.max(z, fin);
    muro(0, z, false, CRUCERO + 0.259, TESTERO - 0.215, 5.826, [
      { centro: 10.924, radio: 1.429, arranque: 2.934, sillar: 0.389, perfil: 'estrias' },
      { centro: 15.921, radio: 1.547, arranque: 2.751, sillar: 0.357, perfil: 'baquetones' },
    ]);
    muro(CRUCERO, 0, true, a - 0.049, b + 0.052, 5.229);
    muro(DIVISION, 0, true, a + 0.266, b - 0.27, 5.071, [
      { centro: EJE + s * 4.771, radio: 0.734, arranque: 1.937, sillar: 0.172 },
    ]);
    muro(0, fin, false, CRUCERO - 0.28, TESTERO - 0.188, 5.338, [alto(10.592), alto(16.338)]);
    retablo(taller, s > 0);
    reunir(DIVISION - 0.281, EJE + s * 6.473, -Math.PI / 2, s > 0 ? VEGA.estrias : VEGA.venera);
  }
  muro(TESTERO, 0, true, EJE - BRAZO - 0.278, EJE + BRAZO + 0.29, 5.173, [alto(-59.717), alto(-47.65)], 0.486);
  bocaDelCoro(taller);
  reunir(-0.963, -51.653, Math.PI / 2, VEGA.vasija).position.y = 3.01;
  patio(taller, nave);
  liberar();
  const hitos = Array.from(superficies, ([nombre, superficies]) => ({ nombre, superficies }));
  const material = hitos[0].superficies[0].material as T.MeshStandardMaterial;
  // El enlucido conserva el grano de la cal del resto del pueblo. La
  // pátina se acentúa cerca de la base, antes de aplicar la luz del sol.
  material.map = t.materiales.cal.map;
  for (const m of superficies.get(VEGA.convento.nombre)!) {
    const { position, color } = m.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const l = T.MathUtils.lerp(0.623, 1.193, T.MathUtils.smoothstep(position.getY(i), -0.635, 4.17));
      color.setXYZ(i, color.getX(i) * l, color.getY(i) * l, color.getZ(i) * l);
    }
  }
  taller.cubo.dispose();
  taller.bola.dispose();
  return { hitos, material };
}
