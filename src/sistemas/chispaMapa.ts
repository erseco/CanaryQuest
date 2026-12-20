import type Phaser from 'phaser';
import { poseCan, seguirHuellas, type AspectoCan } from './Chispa';

const CUERPO = [
  '...........x.....x',
  '...........cx...cx',
  '...........cpxxccx',
  '...........cpppppcx',
  '...........cpppnbpx',
  '.bb.......xcpppnbbbnn',
  '.xbb......xcppcbbbbb',
  '..cc......xaacbbbbbr',
  '...cpppppcxxaaax',
  '...cppppppcppcbx',
  '...cpppppppppbbx',
  '...xccccccbbbbb',
  '....xccxxxbbbx',
];
const GATO = [
  '...........x.....x',
  '...........px...xp',
  '...........prxxxrp',
  '..........xppocoppcx',
  '..........xcpcppppcx',
  '..........xoppppgnpx',
  '..........xcpbbbnbrx',
  '...xx.....xaabbbbbx',
  '..xppcococxaaaadx',
  '...cppcpcooaaaabx',
  '...cpcppcpppabbbx',
  '...xppppppppabbbx',
  '....xccxxxbbbx',
];
const ANCHO = 22,
  ALTO = 18;
const MANTOS = {
  playa: ['#422623', '#b7642b', '#e39848', '#fff3d4', '#217a8a', '#241c22', '#dc6050', '#a33d29', '#ffc650'],
  sol: ['#572535', '#c75422', '#f58a32', '#fff0bd', '#ffce21', '#231c27', '#df5557', '#863023', '#ffe089'],
  luna: ['#192242', '#292d5f', '#475797', '#cdedfa', '#43e7de', '#19152b', '#ec7589', '#24244d', '#81ffff'],
  bizcocho: ['#4e2c29', '#e47728', '#ffa943', '#fff0d6', '#177da9', '#231c27', '#ed7d75', '#ac4820', '#43bee6'],
};

/** Una pose quieta y ocho de trote. La base del hocico y el lomo se
 * desplazan a la vez. Los apoyos se quedan en la fila inferior. */
function dibujar(texturas: Phaser.Textures.TextureManager, aspecto: AspectoCan | 'bizcocho') {
  const gato = aspecto === 'bizcocho';
  const clave = gato ? aspecto : aspecto === 'playa' ? 'chispa' : 'chispa-' + aspecto;
  if (texturas.exists(clave)) return clave;
  const hoja = texturas.createCanvas(clave, ANCHO * 9, ALTO)!;
  const [x, c, p, b, a, n, r, o, d] = MANTOS[aspecto],
    colores: Record<string, string> = { x, c, p, b, a, n, r, o, d, g: '#387456' };
  for (let i = 0; i < 9; i++) {
    const fase = ((i - 1) * Math.PI) / 4;
    const subir = i ? Math.round(Math.abs(Math.cos(fase))) : 0;
    const base = 1 - subir;
    const pixel = (u: number, v: number, t: string) => {
      hoja.context.fillStyle = colores[t];
      hoja.context.fillRect(i * ANCHO + u, v, 1, 1);
    };
    const fila = (u: number, v: number, s: string) => {
      for (let k = 0; k < s.length; k++) if (s[k] !== '.') pixel(u + k, v, s[k]);
    };
    const alzar = i ? Math.round(Math.sin(fase) * 1.12) : 0;
    if (gato) {
      for (const [z, s] of GATO.entries()) fila(0, z + base, s);
      for (let j = 0; j < 6; j++) fila(1 + Math.round((5 - j) * alzar / 5), j + base + 2, ['bb', 'bb', 'pp', 'oc', 'pp', 'co'][j]);
    } else {
      for (const [z, s] of CUERPO.entries()) {
        const saltar = aspecto === 'sol' && z < 3;
        if (!saltar) fila(z <= 7 ? 4 : 0, z + base, z <= 7 ? s.slice(4) : s);
      }
      fila(2, 7 + base, 'cc');
      fila(1, 6 + base - alzar, 'x' + (aspecto === 'luna' ? 'dd' : 'bb'));
      fila(1, 5 + base - alzar, aspecto === 'luna' ? 'dd' : 'bb');
      if (alzar > 0) fila(2, 6 + base, aspecto === 'luna' ? 'dc' : 'bc');
      if (aspecto !== 'playa') {
        fila(10, 8 + base, 'xaaad');
        fila(8, 7 + base, 'aaa');
        fila(7, 6 + base, 'aaa');
        fila(6, 6 + base + alzar, 'ra');
        pixel(15, 4 + base, 'n');
        if (aspecto === 'sol') {
          fila(13, 1 + base, 'xxxx');
          fila(11, 2 + base, 'xpppppx');
          fila(10, 3 + base, 'xooop');
          for (let j = 0; j < 3; j++) fila(10, 4 + j + base, 'xooo');
          fila(11, 7 + base, 'oo');
        } else {
          fila(12, 2 + base, 'dcc');
          fila(14, 3 + base, 'pdb');
          fila(14, 4 + base, 'bnb');
          pixel(12, 1 + base, 'a');
        }
      }
    }
    if (!i) {
      ['....c.c....b.b', '....c.c....c.b', '....b.b....b.b', '....bbbx...bbbx'].forEach((s, j) => fila(0, j + 14, s));
      continue;
    }
    // Al trotar avanza la pata próxima al mismo tiempo que la opuesta de atrás.
    for (const [u, signo] of [
      [4, -1],
      [11, 1],
      [6, 1],
      [13, -1],
    ]) {
      const apoyar = Math.max(0, signo * Math.cos(fase));
      const dz = Math.round(2.49 * signo * Math.sin(fase));
      const pie = 17 - Math.round(1.86 * apoyar);
      const lejos = u === 4 || u === 11;
      const muslo = u < 10 ? 'c' : lejos ? 'p' : 'b';
      for (let v = 13 + base; v < pie; v++) {
        const t = (v - 13 - base) / (pie - 13 - base);
        pixel(u + Math.round(dz * t), v, t < 0.5 ? muslo : lejos ? 'c' : 'b');
      }
      fila(u + dz, pie, lejos ? 'bx' : 'bbx');
    }
  }
  hoja.refresh();
  texturas.addSpriteSheet(clave, hoja, { frameWidth: ANCHO, frameHeight: ALTO });
  return clave;
}

export function mascotaMapa(escena: Phaser.Scene, x: number, y: number, aspecto: AspectoCan | 'bizcocho', separacion: number) {
  const clave = dibujar(escena.textures, aspecto);
  const gato = aspecto === 'bizcocho';
  const figura = escena.add.image(x, y, clave, 0).setName(gato ? 'bizcocho' : 'chispa').setOrigin(0.5, 1).setScale(gato ? 1.3 : 1.5);
  const huellas = seguirHuellas(separacion);
  huellas.empezar(x, y);
  let fase = 0;
  function actualizar(a: number, b: number, fondo: number) {
    const meta = huellas.seguir(a, b);
    const paso = Math.hypot(meta.x - figura.x, meta.z - figura.y);
    if (paso) {
      fase += paso;
      if (meta.x !== figura.x) figura.setFlipX(meta.x < figura.x);
    }
    const pose = poseCan(fase, paso > 0);
    if (Number(figura.frame.name) !== pose) figura.setFrame(pose);
    if (figura.depth !== fondo - 0.1) figura.setDepth(fondo - 0.1);
    figura.setPosition(meta.x, meta.z);
    figura.setVisible(Math.hypot(a - meta.x, b - meta.z) >= 13);
  }
  return { actualizar, figura };
}
