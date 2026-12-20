import * as T from 'three';
import { type Brega, SALUDO } from '../../../sistemas/Brega';
import { cuenta } from '../../teide/disco/chispas';
import { tallerDePiezas } from '../../piezas';

const { PI, cos, sin, hypot, min, max } = Math;

/** La marca del suelo combina forma, contorno y dos plantas. No depende
 * de distinguir el color de un equipo del otro. */
function siluetas() {
  const g = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  for (const s of [-1, 1]) {
    const x = s * 0.158,
      z = 0.039 * s;
    p('#fff4c4', x, 0.006, z + 0.146, 0.151, 0.009, 0.155, disco);
    p('#fffbe5', x + s * 0.021, 0.006, z - 0.026, 0.214, 0.009, 0.254, disco);
    p('#fffbe5', x - s * 0.01, 0.006, z + 0.061, 0.123, 0.009, 0.178, disco);
    for (let i = 0; i < 4; i++)
      p(
        '#fffada',
        x + s * (i * 0.065 - 0.062),
        0.007,
        z - 0.221 + 0.011 * i * i,
        0.071 - i * 0.0101,
        0.009,
        0.085 - i * 0.012,
        disco,
      );
  }
  disco.dispose();
  reunir(g, false);
  return g;
}
function aro(p: T.Group, a: number, b: number, y: number, color: string, inicio = 0, amplitud = PI * 2) {
  const m = new T.Mesh(new T.RingGeometry(a, b, 64, 1, inicio, amplitud), new T.MeshBasicMaterial({ color }));
  m.position.y = y;
  m.rotation.x = -PI / 2;
  p.add(m);
  return m;
}

export function arena() {
  const grupo = new T.Group(),
    marca = new T.Group(),
    anillo = new T.Group();
  grupo.add(marca, anillo);
  marca.name = 'huella';
  aro(marca, 0, 0.603, 0.012, '#183951');
  const centro = aro(marca, 0, 0.519, 0.015, '#086890');
  aro(marca, 0.469, 0.531, 0.017, '#9bfffc');
  const paso = siluetas();
  paso.position.y = 0.019;
  marca.add(paso);
  const camino = cuenta(16, '#134951'),
    polvo = cuenta(64, '#ffe7a7'),
    chispas = cuenta(28, '#fff78b');
  grupo.add(polvo.g, chispas.g, camino.g);
  const avance = aro(anillo, 0.778, 0.866, 0.02, '#ffe847', PI / 2);
  const base = aro(anillo, 0.763, 0.884, 0.016, '#723d39');
  const borde = aro(anillo, 0.8, 0.838, 0.017, '#ffe9b0');
  const guia = aro(grupo, 0.11, 0.158, 0.029, '#ffd342');
  const linea = aro(grupo, 0.162, 0.204, 0.028, '#47172d');
  let ultimo = -1;
  const rastros = Array.from({ length: 6 }, () => ({ x: 0, z: 0, a: 0, t: -2 }));
  const destello = { x: 0, z: 0, t: -2 };
  let anterior = 0;
  function presentar(j: Brega) {
    const t = j.reducir ? 0 : j.t;
    const h = j.huella,
      p = j.pareja;
    const d = hypot(h.x - p.x, h.z - p.z);
    anillo.position.set(p.x, 0, p.z);
    anillo.visible = marca.visible = j.saludo >= SALUDO - 0.103 && !j.completa && !j.ayuda;
    marca.position.set(h.x, 0, h.z);
    paso.rotation.y = 0.172 * sin(3.627 * t);
    centro.material.color.set(j.apoyo ? '#157653' : '#086890');
    borde.material.color.set(j.apoyo ? '#fff5b4' : j.cerca ? '#75fff3' : '#fffacd');
    base.material.color.set(hypot(p.x, p.z) > 2.24 ? '#b32336' : '#722e1e');
    avance.geometry.setDrawRange(0, 6 * Math.floor(64 * j.firme));
    avance.visible = !!j.apoyo;
    guia.visible = linea.visible = !!j.objetivo && !j.guiada && j.libre && hypot(j.objetivo.x - h.x, j.objetivo.z - h.z) > 0.618;
    if (guia.visible && j.objetivo) {
      guia.position.set(j.objetivo.x, 0.029, j.objetivo.z);
      linea.position.set(j.objetivo.x, 0.028, j.objetivo.z);
    }
    if (d > 1.622 && marca.visible) {
      const n = Math.floor((d - 1.543) / 0.193) + 1;
      for (let i = 0; i < n; i++) {
        const u = (0.925 + ((d - 1.641) * (i + 0.5)) / n) / d;
        const r = 0.041 + 0.018 * cos(5.942 * t - 0.98 * i);
        camino.poner(p.x + (h.x - p.x) * u, 0.014, p.z + (h.z - p.z) * u, r);
      }
    }
    camino.presentar();
    if (j.hechos !== anterior) {
      if (j.hechos > anterior && anterior >= 0 && !j.reducir) {
        destello.x = p.x;
        destello.z = p.z;
        destello.t = t;
      }
      anterior = j.hechos;
    }
    if (j.fuerza > 0.2 && !j.reducir) {
      const n = Math.floor(j.viaje / 0.361);
      if (ultimo !== n) {
        ultimo = n;
        const s = n % 2 ? 1 : -1;
        Object.assign(rastros[n % rastros.length], {
          x: p.x - 0.203 * sin(j.giro) + s * 0.335 * cos(j.angulo),
          z: p.z - 0.203 * cos(j.giro) - s * 0.335 * sin(j.angulo),
          a: j.giro,
          t,
        });
      }
    }
    if (!j.reducir) {
      for (const f of rastros) {
        const v = (t - f.t) * 2.19;
        if (v < 0 || v >= 1) continue;
        for (let i = 0; i < 9; i++) {
          const a = f.a + sin(7.014 * i) * 1.655;
          const r = (0.234 + 0.026 * i) * v;
          polvo.poner(
            f.x - r * sin(a),
            0.018 + (0.063 + 0.111 * (i % 3)) * sin(PI * v),
            f.z - r * cos(a),
            (0.02 + 0.011 * (i % 4)) * (1 - v),
          );
        }
      }
      const u = (t - destello.t) / 0.818;
      if (u >= 0 && u < 1)
        for (let k = 0; k < 23; k++) {
          const a = (k * 2 * PI) / 23;
          const r = 0.454 + u * (0.68 + 0.107 * (k % 3));
          chispas.poner(
            destello.x + r * sin(a),
            0.045 + (0.662 + 0.112 * (k % 4)) * sin(u * PI),
            destello.z + r * cos(a),
            0.058 * min(1, 4 * u) * max(0, 1 - u * u),
          );
        }
    }
    chispas.presentar();
    polvo.presentar();
  }
  return {
    grupo,
    presentar,
    reiniciar(j: Brega) {
      anterior = j.hechos;
      ultimo = -1;
      destello.t = -2;
      for (const r of rastros) r.t = -2;
    },
  };
}
