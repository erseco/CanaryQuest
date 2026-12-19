import * as T from 'three';
import { FOCOS, Z_CENTRO, RX, RZ, RADIO_LUZ, ROTURA, CHOQUE, type Guayota } from '../../../sistemas/Guayota';
import { tallerDePiezas } from '../../piezas';
import { talla } from '../tallas';
import { corriente } from '../disco/reflejos';
import { cueva } from '../disco/cueva';
const { PI, cos, sin, hypot, min, max } = Math;
const { smoothstep } = T.MathUtils;
const pizarra = '#25213e',
  cobre = '#974532',
  laton = '#ea9447',
  amarillo = '#fff16b',
  azul = '#254555',
  turquesa = '#52fdd6',
  noche = '#152639';

export function halo(r: number, espesor: number, color: string, n = 54) {
  return new T.Mesh(new T.RingGeometry(r - espesor, r, n).rotateX(-PI * 0.5), new T.MeshBasicMaterial({ color }));
}
/** Tallado en relieve bajo para que las manos del viajero y la sombra
 * sigan siendo visibles incluso en el borde de un receptáculo. */
function plataforma() {
  const base = new T.Group();
  const { pieza: p, reunir, bola: b } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 80);
  const ranura = new T.TorusGeometry(0.49, 0.009, 5, 96).rotateX(-PI / 2);
  const losa = new T.CylinderGeometry(0.5, 0.5, 1, 32);
  p(pizarra, 0, -0.498, Z_CENTRO, 2 * RX, 1, 2 * RZ, disco);
  p(cobre, 0, -0.22, Z_CENTRO, 2 * RX + 0.193, 0.227, 2 * RZ + 0.193, disco);
  p(laton, 0, -0.085, Z_CENTRO, 2 * RX + 0.169, 0.11, 2 * RZ + 0.169, disco);
  p(noche, 0, -0.056, Z_CENTRO, 2 * RX, 0.11, 2 * RZ, disco);
  p(azul, 0, -0.026, Z_CENTRO, 2 * RX - 0.611, 0.064, 2 * RZ - 0.611, disco);
  p('#365762', 0, -0.031, Z_CENTRO, 4.92, 0.133, 3.396, disco);
  p('#996549', 0, 0.042, Z_CENTRO, 3.114, 0.428, 2.426, ranura);
  for (let i = 0; i < 96; i++) {
    const a = (PI * 2 * i) / 96,
      x = (RX - 0.129) * sin(a),
      z = Z_CENTRO + (RZ - 0.129) * cos(a);
    p(
      i % 4 === 0 ? '#ffcd79' : '#be6e3d',
      x,
      0.029,
      z,
      i % 4 === 0 ? 0.146 : 0.06,
      0.048,
      i % 4 === 0 ? 0.169 : 0.117,
      undefined,
      0,
      a,
    );
  }
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    p('#b1794b', 0.796 * sin(a), 0.044, Z_CENTRO + 0.796 * cos(a), 0.146, 0.021, 0.445, b, 0, a);
    p('#203f50', 1.096 * sin(a), 0.044, Z_CENTRO + 1.096 * cos(a), 0.073, 0.028, 0.079, b, 0, a);
  }
  p(azul, 0, 0.038, Z_CENTRO, 1.023, 0.024, 1.023, losa);
  p('#926343', 0, 0.052, Z_CENTRO, 0.654, 0.024, 0.654, losa);
  for (const { x, z } of FOCOS) {
    const ang = Math.atan2(x, z - Z_CENTRO),
      d = hypot(x, z - Z_CENTRO);
    p('#cc7e42', x * 0.5, 0.014, Z_CENTRO + (z - Z_CENTRO) * 0.5, 0.06, 0.021, d - 0.385, undefined, 0, ang);
    p('#c17242', x, 0.012, z, 2.098, 0.023, 2.098, losa);
    p('#172735', x, 0.029, z, 1.973, 0.022, 1.973, losa);
    p('#30495a', x, 0.045, z, 1.675, 0.019, 1.675, losa);
    p('#2c3546', x, 0.054, z, 1.324, 0.016, 1.324, losa);
    p('#bb6d3e', x, 0.061, z, 0.563, 0.018, 0.563, losa);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      p('#946047', x + 0.433 * sin(a), 0.068, z + 0.433 * cos(a), 0.137, 0.034, 0.291, b, 0, a);
    }
  }
  reunir(base, false);
  for (const m of [disco, ranura, losa]) m.dispose();
  return base;
}

function peligro() {
  const g = new T.Group(),
    marco = halo(1, 0.058, '#ff5531'),
    borde = halo(1, 0.098, '#ffdb93');
  const { pieza: p, reunir, bola: b } = tallerDePiezas();
  const grietas = new T.Group(),
    puntas = new T.Group();
  marco.position.y = 0.107;
  borde.position.y = 0.118;
  for (let i = 0; i < 7; i++) {
    const a = (PI * 2 * i) / 7;
    p('#fc5827', 0.36 * sin(a), 0.112, 0.36 * cos(a), 0.124, 0.059, 0.811, undefined, 0, a);
    p('#ffd58d', 0.678 * sin(a), 0.141, 0.678 * cos(a), 0.064, 0.046, 0.414, undefined, 0, a - 0.744);
    p(i % 2 ? pizarra : cobre, 0.5 * sin(a), 0.354, 0.5 * cos(a), 0.317, 0.992, 0.376, b, 0.18, a);
  }
  reunir(grietas, false);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    p('#ff4221', 0.211 * sin(a), 0.475, 0.211 * cos(a), 0.556, 1 + 0.423 * sin(a), 0.494, b, 0.188, a);
    p('#ffdb58', 0.234 * sin(a), 0.364, 0.234 * cos(a), 0.316, 1.283, 0.304, b, 0.336, a);
  }
  reunir(puntas, false);
  g.add(marco, borde, grietas, puntas);
  return { g, grietas, puntas, borde };
}

export function roseton() {
  const g = new T.Group();
  const lago = corriente(2, (x, z) => (hypot(x / RX, (z - Z_CENTRO) / RZ) - 1) * RZ);
  lago.agua.position.x = -6;
  const paredes = cueva(2);
  paredes.position.set(-6, 0, -1.074);
  paredes.scale.z = 1.293;
  g.add(paredes, plataforma(), lago.agua);
  const sol = new T.Mesh(new T.OctahedronGeometry(0.251), new T.MeshBasicMaterial({ color: amarillo }));
  const foco = halo(RADIO_LUZ, 0.119, amarillo),
    anillo = halo(1, 0.057, amarillo);
  const { pieza: p, reunir, bola: b } = tallerDePiezas();
  const puntas = new T.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    p('#fff186', 1.117 * sin(a), 0.023, 1.117 * cos(a), 0.224, 0.156, 0.464, b, 0, a);
  }
  reunir(puntas, false);
  g.add(sol, puntas, foco, anillo);
  const grietas = [peligro(), peligro()];
  grietas.forEach(r => g.add(r.g));
  const luces = FOCOS.map(c => {
    const f = talla(c.isla, false);
    const aro = halo(0.917, 0.057, turquesa);
    aro.position.set(c.x, 0.089, c.z);
    g.add(aro, f);
    return { f, aro };
  });
  const degradado = ['fondo', 'medio', 'cresta', 'borde'].map((u, i) => {
    const tono = lago.agua.material.uniforms[u].value as T.Color;
    const final = new T.Color(['#222851', '#147c97', '#5fc9d7', '#fff6c1'][i]);
    return { tono, inicio: tono.clone(), final };
  });
  function presentar(j: Guayota, t: number, quieto: boolean, amanecer: number) {
    lago.fluir(t);
    for (const c of degradado) c.tono.lerpColors(c.inicio, c.final, amanecer);
    const c = j.meta,
      desde = j.estado === 'rebote';
    const cerrado = j.lista || (j.guia && j.dentro) || desde;
    const angulo = quieto ? 0 : 0.611 * t;
    const r = 1 + (cerrado ? 0 : 0.34 * smoothstep(j.resta, j.ventana, j.intervalo));
    foco.visible = puntas.visible = anillo.visible = !j.fin;
    foco.position.set(c.x, 0.156, c.z);
    foco.material.color.set(cerrado ? '#fffad4' : amarillo);
    puntas.position.set(c.x, 0.182, c.z);
    puntas.scale.set(r, 1, r);
    puntas.rotation.y = angulo;
    anillo.position.set(c.x, 0.171, c.z);
    anillo.scale.set(r, 1, r);
    anillo.material.color.set(cerrado ? turquesa : '#ffb12f');
    sol.visible = !j.fin && !j.dentro;
    sol.scale.set(1, 1.53, 1);
    sol.rotation.y = t * 2.166;
    sol.position.set(c.x, 0.675 + 0.108 * sin(t * 4.371), c.z);
    const pos = j.enElTablero(quieto);
    for (const [i, { f, aro }] of luces.entries()) {
      aro.visible = i < j.luces || (desde && i === j.luces && j.choque >= CHOQUE);
      f.visible = aro.visible;
      if (!f.visible) continue;
      const s = FOCOS[i],
        alpha = quieto || i < j.luces ? 1 : smoothstep(j.choque, CHOQUE, 1.109);
      const cerca = 1 - smoothstep(hypot(s.x - pos.x, s.z - pos.z), 0.14, 1.112);
      const altura = amanecer * (0.154 + 0.061 * sin(t * 3 + i));
      f.position.set(s.x, 0.093 + altura, s.z);
      f.rotation.y = 0.126 * sin(t * 1.7 + i) + 0.236;
      f.scale.setScalar(alpha * (0.547 + 0.362 * amanecer) * (1 - 0.978 * cerca));
    }
    for (const [i, m] of grietas.entries()) {
      const v = j.marcas[i];
      m.g.visible = !!v && v.edad < ROTURA + 0.537;
      if (!v || !m.g.visible) continue;
      const u = min(v.edad / ROTURA, 1);
      m.g.position.set(v.x, 0.011, v.z);
      const x = 1 - smoothstep(v.edad, ROTURA + 0.181, ROTURA + 0.528);
      m.g.scale.set(v.r * x, x, v.r * x);
      m.borde.scale.set(max(0.047, 1 - u), 1, max(0.047, 1 - u));
      m.grietas.scale.set(0.851 + 0.149 * u, 0.156 + 0.794 * smoothstep(u, 0.772, 1), 0.85 + 0.149 * u);
      m.puntas.visible = v.ardio;
      m.puntas.scale.y = quieto ? 0.39 : 1.571 * x;
    }
  }
  return { g, presentar };
}
