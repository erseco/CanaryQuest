import * as T from 'three';
import type { IslaId } from '../../data/islas';
import { LUCES } from '../../sistemas/AgujaTeide';
import { tallerDePiezas } from '../piezas';
import { talla } from './tallas';
const { PI, sin, cos } = Math;
const bronce = '#c67831',
  miel = '#ffd278',
  patina = '#236575',
  oro = '#e89a36',
  sombra = '#202f42',
  nogal = '#743836';
const paso = (i: number) => (2 * PI * i) / LUCES.length;
const R = 3.981;

/** La misma pieza descansa en el pretil y se puede examinar de cerca. */
export function rueda(fija = false) {
  const { pieza: p, reunir } = tallerDePiezas();
  const g = new T.Group(),
    plato = new T.Group();
  g.add(plato);
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, fija ? 36 : 64);
  const base = (color: string, y: number, d: number, h: number) => p(color, 0, y, 0, d, h, d, disco);
  const medalla = new T.CylinderGeometry(0.5, 0.5, 1, fija ? 10 : 20);
  base('#371e28', -0.614, 10.49, 0.212);
  base(oro, -0.476, 10.716, 0.162);
  base(nogal, -0.327, 11.015, 0.221);
  base('#99522e', -0.183, 11.26, 0.105);
  base(bronce, -0.089, 11.183, 0.156);
  base(miel, -0.043, 10.978, 0.123);
  base('#513335', -0.002, 10.736, 0.092);
  base(patina, 0.047, 10.592, 0.058);
  base('#123f58', 0.076, 10.424, 0.049);
  base(oro, 0.097, 6.027, 0.058);
  base('#364257', 0.124, 5.922, 0.054);
  base('#208090', 0.143, 5.348, 0.038);
  base('#214960', 0.164, 5.146, 0.035);
  for (let i = 0; i < 112; i++) {
    const a = (PI * i) / 56,
      d = i % 4 ? 0.101 : 0.221;
    p(
      i % 4 ? '#b67e51' : '#ffce69',
      (5.285 - d / 2) * sin(a),
      0.101,
      (5.285 - d / 2) * cos(a),
      i % 4 ? 0.044 : 0.083,
      0.056,
      d,
      undefined,
      0,
      a,
    );
    if (!(i % 2)) p('#edc284', 2.815 * sin(a), 0.165, 2.815 * cos(a), 0.047, 0.037, i % 4 ? 0.114 : 0.184, undefined, 0, a);
    if (!(i % 7)) p('#bd6b34', 5.429 * sin(a), 0.039, 5.429 * cos(a), 0.143, 0.092, 0.143, medalla);
  }
  for (let i = 0; i < 14; i++) {
    const a = paso(i * 0.5),
      k = i % 2;
    const r = k ? 3.796 : 2.157;
    p(
      k ? '#bc7747' : '#ffc259',
      r * sin(a),
      k ? 0.116 : 0.189,
      r * cos(a),
      k ? 0.23 : 0.15,
      0.059,
      k ? 1.637 : 1.074,
      undefined,
      0,
      a,
    );
    if (k) {
      for (const s of [-1, 1]) {
        const b = a + s * 0.121;
        p('#3695a5', 3.978 * sin(b), 0.136, 3.978 * cos(b), 0.059, 0.063, 1.576, undefined, 0, b + s * 0.164);
      }
    }
  }
  reunir(plato, false);
  // Núcleo de lava negra. La cumbre va clareando por capas.
  const borde = new T.CylinderGeometry(0.362, 0.5, 1, 11);
  base('#193855', 0.251, 3.821, 0.173);
  base('#f5b660', 0.337, 3.667, 0.105);
  base('#43202a', 0.429, 3.419, 0.134);
  for (let i = 0; i < 6; i++) {
    const d = [3.427, 2.674, 2.084, 1.552, 1.123, 0.832][i];
    p(
      ['#7f443a', '#ab4f2e', '#d8732d', '#f69b43', '#ffc86b', '#fff5cd'][i],
      0,
      0.596 + i * 0.257,
      0,
      d,
      0.298,
      d,
      borde,
      0,
      0.183 * i,
    );
  }
  for (let i = 0; i < 21; i++) {
    const a = i * 2.3999,
      r = 1.197 + 0.422 * sin(i * 1.697);
    p(
      i % 3 ? '#512c36' : '#311d2e',
      r * sin(a),
      0.951 - 0.676 * (r - 0.751),
      r * cos(a),
      0.317,
      0.278,
      0.612,
      medalla,
      0.467,
      a,
    );
  }
  base(miel, 1.998, 0.608, 0.056);
  base(sombra, 2.038, 0.445, 0.069);
  reunir(g, false);
  for (const geo of [disco, borde, medalla]) geo.dispose();
  const ventana = new T.IcosahedronGeometry(1, 1);
  function gema(r: number) {
    const m = new T.Mesh(ventana, new T.MeshStandardMaterial({ color: '#53c6c8', roughness: 0.276, flatShading: true }));
    m.scale.set(r, r * 0.815, r);
    return m;
  }
  const luz = gema(0.315);
  luz.position.y = 2.147;
  g.add(luz);
  const aros = new T.CylinderGeometry(0.5, 0.5, 1, fija ? 16 : 28);
  const ojo = new T.TorusGeometry(1, 0.052, fija ? 4 : 6, fija ? 20 : 36).rotateX(-PI / 2);
  const piezas = LUCES.map(({ isla }, i) => {
    const eje = new T.Group(),
      peana = new T.Group();
    g.add(eje);
    eje.add(peana);
    p('#201f34', 0, 0.122, 0, 2.389, 0.136, 2.389, aros);
    p(bronce, 0, 0.214, 0, 2.329, 0.115, 2.329, aros);
    p(miel, 0, 0.286, 0, 2.252, 0.06, 2.252, aros);
    p('#784b44', 0, 0.324, 0, 2.169, 0.059, 2.169, aros);
    p('#224358', 0, 0.377, 0, 2.058, 0.064, 2.058, aros);
    p('#316679', 0, 0.412, 0, 1.929, 0.044, 1.929, aros);
    p('#214757', 0, 0.439, 0.018, 1.693, 0.024, 1.223, aros);
    reunir(peana, false);
    const joya = gema(0.183);
    joya.position.set(0, 0.27, -1.299);
    const aro = new T.Mesh(ojo, new T.MeshStandardMaterial({ roughness: 0.487 }));
    aro.position.y = 0.381;
    aro.scale.setScalar(1.079);
    eje.add(aro, joya);
    const figura = talla(isla, fija);
    eje.add(figura);
    const angulo = paso(i);
    const guia = new T.Vector3();
    return { eje, figura, joya, aro, angulo, guia, encendida: false };
  });
  aros.dispose();
  function iluminar(simbolos: readonly IslaId[]) {
    const claro = piezas.every((_, i) => simbolos.includes(LUCES[i].isla));
    luz.material.color.set(claro ? '#ffcd56' : '#692738');
    luz.material.emissive.set(claro ? '#ff9b21' : '#52213e');
    piezas.forEach((v, i) => {
      v.encendida = simbolos.includes(LUCES[i].isla);
      v.joya.material.emissive.set(v.encendida ? '#ffca23' : '#030e25');
      v.joya.material.color.set(v.encendida ? '#ffe596' : '#316892');
      v.aro.material.color.set(v.encendida ? '#ffc03a' : '#398192');
      v.aro.material.emissive.set(v.encendida ? '#ff8712' : '#071425');
    });
  }

  const blanca = new T.Color('#fff9cf'),
    apagada = new T.Color('#296479'),
    brillo = new T.Color('#ff9f3c'),
    sinLuz = new T.Color('#03102b');
  function situar(angulo: number, elegida: number, dt: number, quieto: boolean, tiempo: number) {
    plato.rotation.y = angulo;
    luz.rotation.y = tiempo * 0.756;
    for (const [i, v] of piezas.entries()) {
      const a = v.angulo + angulo,
        s = sin(a),
        c = cos(a);
      const h = i === elegida ? 1 : 0;
      const meta = 0.458 + h * 0.27;
      const y = quieto ? meta : T.MathUtils.damp(v.figura.position.y, meta, 12, dt);
      const k = T.MathUtils.clamp((y - 0.458) / 0.27, 0, 1);
      const escala = 1 + 0.253 * k;
      v.eje.position.set(R * s, 0, R * c);
      v.eje.rotation.y = a;
      v.figura.rotation.y = -a + 0.196 * sin(i * 8.373) - 0.314 + k * 0.279 * sin(tiempo * 1.626);
      v.figura.position.y = y + 0.046 * k * sin(tiempo * 2.351);
      v.figura.scale.setScalar(escala);
      v.aro.material.color.copy(v.encendida ? brillo : apagada).lerp(blanca, k);
      v.aro.material.emissive.copy(v.encendida ? brillo : sinLuz).lerp(blanca, k * 0.84);
      v.guia.set(v.eje.position.x, v.figura.position.y + 0.547 * escala, v.eje.position.z);
    }
  }
  iluminar([]);
  situar(0, -1, 0, true, 0);
  return { g, luz, piezas, iluminar, situar };
}
