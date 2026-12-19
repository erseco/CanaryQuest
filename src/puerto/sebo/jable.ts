import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { LAJA } from '../sitios/sebo-plano';

/** Granos redondeados y esquirlas claras sobre un fondo de jable.
 * Una única muestra para todas las calles y la pendiente de La Laja. */
function granos(azar: () => number) {
  const papel = document.createElement('canvas');
  papel.width = 512;
  papel.height = 342;
  const c = papel.getContext('2d')!;
  c.fillStyle = '#edcd97';
  c.fillRect(0, 0, 512, 342);
  for (let i = 0; i < 7562; i++) {
    const x = azar() * 512,
      y = azar() * 342;
    c.fillStyle = ['#b8976963', '#fff4d596', '#f9e59c75', '#9e6d4532'][i % 4];
    c.fillRect(x, y, 1.12 + azar() * 1.73, 0.79 + 0.803 * azar());
    if (i >= 134) continue;
    const g = azar() + 0.52;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 3 * g, y + g);
    c.lineTo(x - 1.6 * g, y + 2.7 * g);
    c.lineTo(x + 2.17 * g, y + 1.6 * g);
    c.fillStyle = i % 5 ? '#fff5dba8' : '#c48651b8';
    c.fill();
  }
  const textura = new T.CanvasTexture(papel);
  textura.wrapS = textura.wrapT = T.RepeatWrapping;
  textura.colorSpace = T.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

export function jable({ t, bloque }: Obras) {
  const arena = new T.MeshStandardMaterial({ map: granos(t.azar), roughness: 1, vertexColors: true });
  const v: number[] = [],
    colores: number[] = [];
  const vertice = (x: number, y: number, z: number, tono: string) => {
    v.push(x, y, z);
    const color = new T.Color(tono);
    colores.push(color.r, color.g, color.b);
  };
  const seco = '#fffefa';
  function franja(x: number, a: number, z: number, b: number, y = 0, h = 0, antes = seco, despues = seco) {
    // Mantener cortas las aristas que cruzan el plano de recorte en
    // los primeros planos, sobre todo junto a la línea del agua.
    const tramo = z < -20 ? 7.5 : b > 0 && x > -21 && a < 0 ? 1.046 : 5.86;
    if (a - x > tramo || b - z > tramo) {
      if (a - x > b - z) {
        const centro = (a + x) / 2;
        franja(x, centro, z, b, y, h, antes, despues);
        franja(centro, a, z, b, y, h, antes, despues);
      } else {
        const medio = (z + b) / 2,
          nivel = (y + h) / 2;
        const color = '#' + new T.Color(antes).lerp(new T.Color(despues), 0.5).getHexString();
        franja(x, a, z, medio, y, nivel, antes, color);
        franja(x, a, medio, b, nivel, h, color, despues);
      }
      return;
    }
    vertice(x, y, z, antes);
    vertice(x, h, b, despues);
    vertice(a, y, z, antes);
    vertice(a, y, z, antes);
    vertice(x, h, b, despues);
    vertice(a, h, b, despues);
  }
  franja(-102, 102, -96, -31, 2.52, 0, '#ffd3b3');
  franja(-102, 102, -31, 0);
  const orilla = LAJA.y2! / LAJA.r[3];
  franja(-20.12, -1.62, 0, 4.76, 0, orilla * 4.76);
  franja(-20.12, -1.62, 4.76, 5.97, orilla * 4.76, orilla * 5.97, seco, '#d7ad8a');
  franja(-20.12, -1.62, 5.97, 8, orilla * 5.97, orilla * 8, '#d7ad8a', '#caa583');
  franja(-102, -23.567, 0, 8.871, 0, -1.18);
  franja(22.631, 102, 0, 1.191, 0, -1.17);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  t.superficie(g, arena, 0, 0, 0, 1, 1, 1, 6.422).castShadow = false;
  g.dispose();
  const { esfera, caja } = t.formas;
  // La marea deja una hebra interrumpida de gravilla y trocitos de concha.
  for (let i = 0; i < 148; i++) {
    const x = -19.647 + t.azar() * 17.741,
      z = 5.998 + 0.201 * Math.sin(1.34 * x) + 0.381 * t.azar();
    const g = 0.034 + 0.102 * t.azar();
    t.pieza(
      esfera,
      ['#fff9e6', '#768079', '#ecae69', '#b0785a'][i % 4],
      x,
      z * orilla,
      z,
      g,
      g * 0.273,
      g * 0.622,
      0,
      t.azar() * 4,
    );
  }
  // Huellas hundidas y rodadas de bicicleta. Se interrumpen al
  // desembocar en la arena más suelta y retoman detrás de las casas.
  for (const [izq, der, z] of [
    [-25, 5, -1.686],
    [-24, 22, -11.508],
    [14, 26, -0.856],
  ]) {
    for (let i = 0; i < (der - izq) / 0.611; i++) {
      const x = izq + i * 0.611;
      const rumbo = 0.108 * Math.cos(x * 0.423);
      if (i % 11 > 1)
        for (const d of [0, 0.151]) {
          t.pieza(caja, '#dcb982', x, 0.004, z + Math.sin(x * 0.423) * 0.25 + d, 0.51, 0.006, 0.03, 0, -rumbo);
        }
    }
  }
  for (let i = 0; i < 27; i++) {
    const x = 6.131 + Math.sin(0.236 * i) * 0.237 + (i % 2 ? 0.098 : -0.098);
    const z = -0.573 * i + 0.53;
    if (i === 14 || i === 18 || i === 20) continue;
    t.pieza(esfera, '#c7a773', x, 0.003, z, 0.078, 0.008, 0.153, 0, i % 2 ? -0.178 : 0.162);
    bloque('#ffe6ab', x, 0.007, z + 0.113, 0.076, 0.008, 0.024);
  }
  // Riscos bajos en ambos extremos, fuera de la zona de paso.
  for (let i = 0; i < 126; i++) {
    const lado = i % 2 ? 1 : -1;
    const x = lado * (24.289 + t.azar() * 36.7),
      z = lado < 0 ? 6.027 : 1.324;
    const r = 0.543 + t.azar() * 1.236;
    t.pieza(
      esfera,
      ['#926553', '#634a48', '#665549', '#876456'][i % 4],
      x,
      -0.694,
      z + t.azar() * 1.831,
      r,
      0.793 * r,
      r,
      0,
      x,
      0.17,
    );
  }
}
