import * as T from 'three';
import { grupo, cal, caoba, junco } from '../../pena/madera';
import { figuraVencejo, vuelo } from '../vencejos';
import type { Salero } from './rocas';
import { PISOS } from '../../../sistemas/PasosDeSal';
const { sin, cos, PI, atan2, hypot } = Math;

function verode(o: Salero, x: number, y: number, z: number, r: number) {
  const { p, bola, azar } = o;
  p('#423535', x, y, z, 1.129 * r, 0.175 * r, 1.132 * r, bola);
  for (let i = 0; i < 12; i++) {
    const a = 2.3999 * i,
      altura = 0.414 + 0.092 * azar();
    const d = i > 7 ? 0.129 : 0.29;
    p(
      i % 3 === 0 ? '#62a54d' : i > 7 ? '#bce058' : '#307747',
      x + d * r * cos(a),
      y + (i > 7 ? 0.381 : 0.196) * r,
      z + d * r * sin(a),
      0.279 * r,
      0.285 * r,
      altura * r * 1.584,
      bola,
      -0.449 - (i > 7 ? 0.734 : 0),
      PI / 2 - a,
    );
  }
  p('#ff8038', x, y + 0.686 * r, z, 0.16 * r, 0.261 * r, 0.144 * r, bola);
}
export function riscos(o: Salero, g: T.Group) {
  const { p, azar, bola, roca, unir, cilindro } = o;
  const costa = grupo(g);
  const macizo = new T.DodecahedronGeometry(0.5, 0);
  // Risco en el lado de tierra y callaos junto a la toma de agua.
  for (let i = 0; i < 37; i++) {
    const x = -1.263 + i * 0.656;
    const techo = x < 5.396 ? 0.796 : 1.524;
    const h = techo + 0.19 + 0.456 * sin(x * 1.353) + 0.28 * azar();
    const z = -5.271 - 0.668 * azar();
    p(roca(), x, (h - 0.8) * 0.5, z, 1.634, h + 0.742, 2.273, macizo, 0.035, 3.728 * x, 0.098);
    for (const lado of [-1, 1]) {
      for (let l = 0; l < 4; l++) {
        const a = x + 0.661 * azar() - 0.12,
          b = lado * (4.929 + 0.933 * azar());
        const altura = lado < 0 ? h - 0.516 * azar() : -0.578 + 0.573 * azar();
        const r = 0.311 + 0.782 * azar();
        p(roca(), a, altura - 0.179, b, r, 0.73 * r, r * 1.152, l % 3 ? bola : macizo, 0, azar() * 6);
        if (l === 1 && i % 3 === 1) verode(o, a, altura + 0.111 * r, b, 0.469 + azar() * 0.427);
      }
    }
  }
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      const z = i * 0.318 - 4.817;
      const x = lado < 0 ? -1.27 - azar() * 0.452 : 21.847 + azar() * 0.748;
      if (lado < 0 && Math.abs(z + 1.106) < 1.164) continue;
      const h = 0.292 + 0.78 * azar();
      p(
        roca(),
        x,
        lado < 0 ? -0.325 : 0.541,
        z,
        1.427 * h,
        lado < 0 ? 1.293 * h : 2.887 * h,
        1.474 * h,
        macizo,
        0.117,
        i,
      );
      if (i % 6 === 1) verode(o, x, lado < 0 ? -0.362 + 0.57 * h : 0.371 + 1.412 * h, z, 0.786);
    }
  }
  macizo.dispose();
  for (const [x, k] of [
    [0.147, 0],
    [4.721, 0],
    [7.229, 1],
    [10.742, 1],
    [15.622, 1],
    [19.392, 1],
  ]) {
    const y = PISOS[k + 1];
    for (let l = 0; l < 3; l++) {
      const a = x + (l - 1) * 0.243,
        d = 0.843 + 0.46 * azar(),
        z = -4.891;
      p('#336848', a, y + d * 0.27, z, 0.211, d, 0.247, o.rama, 0.076, 0.124, 0.085 * (1 - l));
      p('#8bb84b', a, y + d * 0.644, z, 0.209, d * 0.354, 0.242, o.rama, 0.076, 0.124, 0.085 * (1 - l));
      p('#cee46e', a, y + d * 0.83, z, 0.181, 0.091, 0.229, bola);
      if (l !== 1) p('#e54530', a, y + d * 0.916, z, 0.121, 0.189, 0.104, bola);
    }
    verode(o, x, y - 0.107, -4.571, 0.625);
  }
  // Piedras de la rampa y dos estachas, a la altura de las rodillas.
  for (const l of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = l * 0.688,
        z = 1.469 + 1.242 * i;
      p(caoba, x, 0.207, z, 0.151, 0.647, 0.151, cilindro);
      p(junco, x, 0.536, z, 0.158, 0.044, 0.158, cilindro);
      if (i !== 2)
        for (let k = 0; k < 4; k++) {
          const n = (j: number) => [x, 0.407 - 0.12 * sin((j * PI) / 4), z + j * 0.311];
          o.viga(cal, n(k), n(k + 1), 0.048, 0.042, o.rama);
        }
    }
  }
  unir(costa);
  const { cuerpo, volar } = figuraVencejo();
  cuerpo.scale.setScalar(0.971);
  g.add(cuerpo);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.377, 9),
    new T.MeshBasicMaterial({ color: '#153547', transparent: true, opacity: 0.234, depthWrite: false }),
  );
  sombra.rotation.x = -PI / 2;
  sombra.scale.x = 0.546;
  g.add(sombra);
  return (t: number, reducido: boolean) => {
    cuerpo.visible = sombra.visible = !reducido;
    if (reducido) return;
    // El ave ciñe el vuelo a la borda de mar y vira por fuera del cuadro.
    const a = t * 0.403 + 0.263,
      dx = 14.937 * cos(a),
      dz = -6.029 * sin(a) + 1.126 * cos(2 * a);
    const x = 10.251 + 14.937 * sin(a),
      z = 6.029 * cos(a) + 0.563 * sin(2 * a) + 0.14;
    const y = 2.613 + 0.463 * sin(3 * a);
    const v = vuelo(t);
    cuerpo.position.set(x, y, z);
    volar({
      ...v,
      rumbo: -atan2(dz, dx),
      picado: atan2(1.389 * cos(3 * a), hypot(dx, dz)),
      alabeo: 0.087 + 0.861 * sin(a) ** 6,
    });
    sombra.position.set(x + 0.127, -0.525, z - 0.082);
    sombra.rotation.z = cuerpo.rotation.y;
  };
}
