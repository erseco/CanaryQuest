import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { COTA as y, RAMPA } from '../sitios/timanfaya-plano';

export function explanada(o: Obras) {
  const { t, barra, bloque } = o;
  const {
    pieza,
    formas: { caja, esfera },
    azar,
  } = t;
  const [x0, z0, x1, z1] = RAMPA.r;
  const mortero = '#463f44',
    acantonado = '#b4784c',
    acero = '#423437';
  const pizarra = ['#4f4547', '#483f46', '#624b46', '#312c34', '#544343', '#5b4743'];
  bloque(mortero, -5.27, y - 1.855, -1.23, 23.84, 3.588, 20.44);
  // Lajas de distintas anchuras. El zócalo recoge los intersticios.
  const juntas = ['#9c7d68', '#a58369', '#ae8b70', '#997968', '#a38370', '#907567'];
  for (let fila = 0; fila < 17; fila++) {
    let x = -17.19;
    while (x < x0 - 0.004) {
      const tramo = 1.065 + azar() * 1.264;
      const w = x0 - x < tramo + 0.396 ? x0 - x : tramo;
      bloque(
        juntas[Math.floor(azar() * juntas.length)],
        x + w / 2,
        y - 0.053,
        -11.45 + (fila + 0.5) * 1.2,
        w - 0.012,
        0.106,
        1.184,
      );
      x += w;
    }
  }
  bloque('#62585a', 16.287, -0.913, 1.56, 19.274, 1.812, 19.73);
  bloque('#575258', 16.719, -0.065, -3.882, 18.397, 0.127, 8.48);
  bloque('#b28e75', 16.484, -0.092, 4.049, 10.574, 0.184, 7.44);
  bloque('#f9c778', 16.513, 0.007, 0.443, 10.626, 0.017, 0.089);
  const base = (x: number) => Math.max(0, Math.min(y, (y * (x1 - x)) / (x1 - x0)));
  const a = Math.atan2(y, x1 - x0);
  const ancho = Math.hypot(x1 - x0, y);
  const rampa = new T.BoxGeometry(ancho, 0.158, z1 - z0 + 0.812).translate(0, -0.079, 0).rotateZ(-a);
  pieza(rampa, '#c79870', (x1 + x0) / 2, y / 2, (z1 + z0) / 2, 1, 1, 1);
  rampa.dispose();
  for (let i = 0; i < 11; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / 11;
    pieza(caja, '#9b6b52', x, base(x) + 0.001, (z1 + z0) / 2, 0.027, 0.014, z1 - z0 + 0.79, 0, 0, -a);
  }
  function pasamanos(x: number, z: number, v: number, w: number, h: number, b = h) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - v, z - w) / 1.767));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const px = x + (v - x) * u,
        pz = z + (w - z) * u,
        py = h + (b - h) * u;
      barra(acero, [px, py - 0.072, pz], [px, py + 0.952, pz], 0.083);
      bloque(acantonado, px, py + 0.838, pz, 0.104, 0.126, 0.104);
    }
    for (const c of [0.46, 0.976]) barra(c > 0.5 ? '#b56533' : acero, [x, h + c, z], [v, b + c, w], c > 0.5 ? 0.116 : 0.065);
  }
  for (const z of [z0 - 0.374, z1 + 0.374]) pasamanos(x0 - 0.08, z, x1 + 0.088, z, y, 0);
  pasamanos(x0 + 0.45, -5.428, x0 + 0.45, z0 - 0.374, y);
  pasamanos(x0 + 0.45, z1 + 0.374, x0 + 0.45, 7.364, y);
  pasamanos(10.815, -0.293, 10.815, z0 - 0.374, 0);
  pasamanos(10.815, z1 + 0.374, 10.815, 7.364, 0);
  pasamanos(-6.304, 3.758, -0.036, 3.758, y);
  pasamanos(-6.306, 3.758, -6.306, 7.346, y);
  pasamanos(-0.036, 3.758, -0.036, 7.346, y);
  for (let i = 0; i < 11; i++) {
    const x = -6.271 + i * 0.62;
    bloque('#efc47e', x, y + 0.009, 3.577, 0.373, 0.02, 0.063);
  }
  function muro(x: number, z: number, v: number, w: number, h: number) {
    const l = Math.hypot(v - x, w - z);
    const n = Math.ceil(l / 0.714);
    const giro = -Math.atan2(w - z, v - x);
    pieza(caja, mortero, (x + v) / 2, h + 0.317, (z + w) / 2, l, 0.73, 0.452, 0, giro);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        const u = (i + 0.5) / n;
        const px = x + (v - x) * u,
          pz = z + (w - z) * u;
        pieza(
          caja,
          j === 2 ? '#73635b' : pizarra[Math.floor(azar() * 6)],
          px,
          h + 0.15 + 0.303 * j,
          pz,
          l / n - 0.022,
          j === 2 ? 0.2 : 0.292,
          j === 2 ? 0.648 : 0.519 + azar() * 0.057,
          0,
          giro,
        );
      }
  }
  muro(-16.741, -8.84, -16.741, 7.516, y);
  muro(-16.741, 7.516, -6.306, 7.516, y);
  muro(-0.036, 7.516, 6.634, 7.516, y);
  muro(11.262, 7.516, 21.72, 7.516, 0);
  muro(21.72, 7.516, 21.72, 0.46, 0);
  muro(-16.74, -4.41, -13.37, -4.41, y);
  muro(-2.481, -4.41, 0.138, -4.41, y);
  muro(5, -4.41, 6.29, -4.41, y);
  suelo(o, -5.27, y, -1.23, 23.769, 20.309, true);
  suelo(o, 16.484, 0, 0.231, 10.48, 15.123, false);
  // Bordes del picón metidos bajo la coronación de la terraza.
  const grana = ['#904027', '#bc552a', '#ba6536', '#65372f', '#aa4520', '#873c2c'];
  for (let i = 0; i < 366; i++) {
    const r = 0.155 + azar() * 0.506;
    const lado = azar() < 0.54;
    const x = lado ? -17.32 - azar() * 2.148 : -16.61 + azar() * 23.16;
    const z = lado ? -10.62 + azar() * 18.93 : 8.327 + azar() * 1.723;
    const alt = lado ? Math.min(y + 0.447, 1.23 - 0.541 * (-17.4 - x)) : Math.min(y + 0.383, 1.426 - (z - 8.72) * 0.511);
    pieza(esfera, grana[i % 6], x, alt - 0.505, z, r, 0.462 + r, r * 1.45, azar(), azar(), azar());
  }
}

/** Oclusión junto a la piedra y el picón de las juntas, sobre las mismas
 * losas que pisa el viajero. Una textura para la terraza y otra para el andén. */
function suelo(o: Obras, centroX: number, h: number, centroZ: number, ancho: number, fondo: number, arriba: boolean) {
  const lienzo = document.createElement('canvas'),
    escala = arriba ? 39 : 45;
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(fondo * escala);
  const c = lienzo.getContext('2d')!;
  c.scale(lienzo.width / ancho, lienzo.height / fondo);
  c.translate(ancho / 2 - centroX, fondo / 2 - centroZ);
  function sombra(x: number, z: number, r: number, d: number, opacidad: number) {
    c.save();
    c.translate(x, z);
    c.scale(r, d);
    const v = c.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    v.addColorStop(0, 'rgba(40,24,46,' + opacidad + ')');
    v.addColorStop(0.71, 'rgba(43,27,42,' + opacidad * 0.67 + ')');
    v.addColorStop(1, 'rgba(51,26,32,0)');
    c.fillStyle = v;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  const azar = o.t.azar;
  for (let i = 0; i < ancho * fondo * 23; i++) {
    const u = centroX + ancho * (azar() - 0.5),
      v = centroZ + fondo * (azar() - 0.5),
      w = 0.022 + azar() * 0.057;
    c.fillStyle = i % 3 ? 'rgba(75,41,21,.14)' : 'rgba(255,244,154,.25)';
    c.fillRect(u, v, w, 0.032);
  }
  if (arriba) {
    sombra(-7.91, -4.77, 6.608, 6.473, 0.797);
    sombra(2.66, -2.95, 4.291, 3.98, 0.723);
    sombra(-16.744, 0.824, 1.229, 11.761, 0.555);
    sombra(-11.527, 7.526, 7.26, 1.194, 0.523);
    sombra(3.017, 7.526, 4.932, 1.168, 0.435);
    sombra(-3.2, 3.803, 4.595, 0.841, 0.374);
    for (const [x, z, r, inicio, fin] of [
      [-7.91, -4.77, 6.164, 0.632, 2.533],
      [2.66, -2.95, 3.453, 0.571, 2.739],
    ]) {
      for (const d of [r, r + 0.127]) {
        c.strokeStyle = '#4b3232';
        c.lineWidth = 0.046;
        c.beginPath();
        c.arc(x, z, d, inicio, fin);
        c.stroke();
      }
      for (let a = inicio; a < fin; a += 0.212) {
        c.beginPath();
        c.fillStyle = '#ffce78';
        c.arc(x + (r + 0.061) * Math.cos(a), z + (r + 0.061) * Math.sin(a), 0.045, 0, Math.PI * 2);
        c.fill();
      }
    }
  } else {
    sombra(15.243, -2.31, 6.841, 2.252, 0.888);
    sombra(19.713, 0.423, 2.132, 1.319, 0.423);
    sombra(16.187, 7.41, 7.273, 1.401, 0.482);
    sombra(21.884, 4.191, 1.664, 5.416, 0.503);
    c.strokeStyle = '#685556';
    c.lineWidth = 0.022;
    for (let i = 0; i < 12; i++) {
      const v = 0.323 + i * 1.382;
      c.beginPath();
      c.moveTo(11.203, v);
      c.lineTo(22, v);
      c.stroke();
      c.beginPath();
      c.moveTo(11.203 + i * 1.683, 0.336);
      c.lineTo(11.203 + i * 1.683, 7.754);
      c.stroke();
    }
  }
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(
    new T.PlaneGeometry(ancho, fondo).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  );
  m.position.set(centroX, h + 0.003, centroZ);
  o.t.escena.add(m);
}
