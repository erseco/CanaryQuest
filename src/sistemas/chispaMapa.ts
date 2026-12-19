import type Phaser from 'phaser';
import { seguirHuellas } from './Chispa';

function dibujar(texturas: Phaser.Textures.TextureManager) {
  if (texturas.exists('chispa')) return;
  const hoja = texturas.createCanvas('chispa', 44, 18)!;
  const colores: Record<string, string> = {
    x: '#422623', c: '#b7642b', p: '#e39848', b: '#fff3d4', a: '#217a8a', n: '#241c22', r: '#dc6050',
  };
  const cuerpo = [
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
  const patas = [
    ['....c.c....b.b', '....c.c....c.b', '....b.b....b.b', '....bbbx...bbbx'],
    ['....c.c....b.b', '...c...c..c...b', '..b.....bbb....b', '..bb...........bb'],
  ];
  for (const [i, pose] of patas.entries()) {
    [...cuerpo, ...pose].forEach((fila, y) => [...fila].forEach((tono, x) => {
      if (tono === '.') return;
      hoja.context.fillStyle = colores[tono];
      hoja.context.fillRect(i * 22 + x, y + 1 - i, 1, 1);
    }));
  }
  hoja.refresh();
  texturas.addSpriteSheet('chispa', hoja, { frameWidth: 22, frameHeight: 18 });
}

export function perroMapa(escena: Phaser.Scene, x: number, y: number) {
  dibujar(escena.textures);
  const perro = escena.add.image(x, y, 'chispa', 0).setName('chispa').setOrigin(0.5, 1).setScale(1.5);
  const huellas = seguirHuellas(34);
  huellas.empezar(x, y);
  let fase = 0;
  return (a: number, b: number, fondo: number) => {
    const meta = huellas.seguir(a, b);
    const paso = Math.hypot(meta.x - perro.x, meta.z - perro.y);
    if (paso) {
      fase += paso;
      if (meta.x !== perro.x) perro.setFlipX(meta.x < perro.x);
    }
    const pose = paso ? Math.floor(fase / 11) % 2 : 0;
    if (Number(perro.frame.name) !== pose) perro.setFrame(pose);
    if (perro.depth !== fondo - 0.1) perro.setDepth(fondo - 0.1);
    perro.setPosition(meta.x, meta.z);
    perro.setVisible(Math.hypot(a - meta.x, b - meta.z) >= 13);
  };
}
