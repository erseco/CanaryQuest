import * as T from 'three';
import { ANCHO, FONDO, OJALES, POZO } from '../../sistemas/Colada';
import { CHARCOS } from '../sitios/maceta-plano';

const { sin, cos, PI } = Math;
const lino = '#ffe4ad', tinta = '#362e54', coral = '#b1334c';

/** Las mismas tres siluetas del solárium a escala del pañuelo.
 * Las hebras solo se vuelven a pintar al pasar por un ojal nuevo. */
export function bordado(tamano: number) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = tamano;
  const c = lienzo.getContext('2d')!;
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  c.scale(tamano / (2 * ANCHO), tamano / (2 * FONDO));
  c.translate(ANCHO, FONDO);
  c.lineCap = c.lineJoin = 'round';
  let marca = '';

  function hilo(color: string, ancho: number, tramos: number[] = []) {
    c.strokeStyle = color;
    c.lineWidth = ancho;
    c.setLineDash(tramos);
    c.stroke();
  }

  function fondo() {
    c.fillStyle = lino;
    c.fillRect(-ANCHO, -FONDO, ANCHO * 2, FONDO * 2);
    c.beginPath();
    c.rect(-ANCHO + 0.051, -FONDO + 0.052, ANCHO * 2 - 0.102, FONDO * 2 - 0.104);
    hilo(tinta, 0.162);
    hilo(coral, 0.096);
    hilo('#ffd274', 0.049, [0.02, 0.091]);
    hilo('#ffeeb9', 0.012);
    // Espuma, tres festones a punto de cadeneta sobre la parte del mar.
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      for (let i = 0; i <= 105; i++) {
        const x = -1.279 + i * 0.0193;
        c.lineTo(x, -1.32 + j * 0.061 - 0.037 * cos(0.624 * i));
      }
      hilo(['#378aa1', '#1d596e', '#e8793c'][j], 0.03, [0.039, 0.013]);
    }
    for (const [x, z, s] of [[-1.071, 1.233, 0.88], [1.124, 0.84, 1.165], [1.086, 1.175, 0.734], [-0.704, 1.295, 0.54]]) {
      c.save();
      c.translate(x, z);
      c.scale(s, s);
      for (let i = 0; i < 6; i++) {
        c.rotate(PI / 3);
        c.beginPath();
        c.ellipse(0, -0.084, 0.044, 0.086, 0, 0, PI * 2);
        c.fillStyle = i % 2 ? '#ee6631' : coral;
        c.fill();
        hilo('#903047', 0.01);
      }
      c.beginPath();
      c.arc(0, 0, 0.049, 0, PI * 2);
      c.fillStyle = '#ffca41';
      c.fill();
      hilo(tinta, 0.015);
      c.restore();
    }
  }

  function charco(i: number, hecho: boolean) {
    const contorno = () => {
      c.beginPath();
      for (const [x, z] of CHARCOS[i]) c.lineTo((x + 82.8) * 0.194, (z - 2.37) * 0.193);
      c.closePath();
    };
    contorno();
    c.fillStyle = hecho ? '#0da896' : '#337699';
    c.fill();
    c.save();
    c.clip();
    for (let k = -13; k <= 13; k++) {
      c.beginPath();
      for (let j = -65; j <= 65; j++)
        c.lineTo(j * 0.02, k * 0.098 + 0.015 * sin(j * 0.52 + k));
      hilo(hecho ? '#9aebbb' : '#6cc5ce', 0.017, [0.096, 0.031]);
    }
    c.restore();
    contorno();
    hilo(hecho ? '#075e58' : '#183357', 0.088);
    hilo(hecho ? '#f6df5c' : '#a9dbcb', 0.026, [0.049, 0.04]);
  }

  function pintar(puntadas: number[], fin: boolean) {
    const clave = puntadas.join(',') + fin;
    if (clave === marca) return;
    marca = clave;
    fondo();
    for (let i = 0; i < CHARCOS.length; i++) charco(i, puntadas.includes(i));
    for (const [i, { x, z }] of [...OJALES, POZO].entries()) {
      const pozo = i === OJALES.length, abierto = !pozo || puntadas.length === i;
      const hecho = pozo ? fin : puntadas.includes(i);
      c.beginPath();
      c.arc(x, z, pozo ? 0.182 : 0.205, 0, PI * 2);
      c.fillStyle = hecho ? '#10524e' : abierto ? '#142747' : '#9d7070';
      c.fill();
      hilo(tinta, 0.078);
      hilo(hecho ? '#b9ffb8' : abierto ? '#ffce4d' : '#ecd4ab', 0.036, pozo ? [0.054, 0.047] : []);
      if (hecho) {
        c.beginPath();
        c.moveTo(x - 0.105, z);
        c.lineTo(x - 0.031, z + 0.085);
        c.lineTo(x + 0.109, z - 0.085);
        hilo('#fff4b5', 0.055);
      }
    }
    c.fillStyle = '#5c354b22';
    for (let i = -150; i < 150; i++) {
      c.fillRect(i * 0.011, -FONDO, 0.003, FONDO * 2);
      c.fillRect(-ANCHO, i * 0.011, ANCHO * 2, 0.003);
    }
    mapa.needsUpdate = true;
  }
  return { mapa, pintar };
}
