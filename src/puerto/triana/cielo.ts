import * as T from 'three';
import type { Taller } from '../maqueta';
import { TRIANA } from '../../data/dialogos';
import { ROSA } from '../sitios/triana-plano';

function lienzo(w: number, h: number) {
  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  return b.getContext('2d')!;
}

function textura(c: CanvasRenderingContext2D) {
  const mapa = new T.CanvasTexture(c.canvas);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}

export function cieloTriana() {
  const c = lienzo(2048, 512);
  const fondo = c.createLinearGradient(0, 0, 0, 484);
  fondo.addColorStop(0, '#4f9fd8');
  fondo.addColorStop(0.64, '#afd6e0');
  fondo.addColorStop(1, '#ffdea8');
  c.fillStyle = fondo;
  c.fillRect(0, 0, 2048, 512);
  for (const [x, y] of [
    [225, 224],
    [418, 338],
    [839, 317],
    [1229, 266],
    [1458, 312],
    [1736, 181],
    [1833, 279],
  ]) {
    c.fillStyle = '#fffbec75';
    c.beginPath();
    for (let i = -6; i <= 6; i++) {
      const alto = Math.max(1, 13 + 10 * Math.cos(i * 0.422) + 9 * Math.sin(i * 1.63));
      c.moveTo(x + i * 21 + 47, y - i * 2.7 - alto);
      c.ellipse(x + i * 21, y - i * 2.7 - alto, 47, alto, -0.013, 0, Math.PI * 2);
    }
    c.fill();
  }
  // Azoteas en primer término. Hacia el oeste, casas escalonadas de los riscos.
  for (let k = 0; k < 4; k++) {
    const color = ['#a77b70', '#c4977b', '#c0a796', '#998e84'][k];
    for (let i = 0; i < 128; i++) {
      const x = i * 16,
        loma = Math.max(0, Math.cos(((x - 1557) * Math.PI) / 720)) * Math.max(0, 1 - Math.abs(x - 1557) / 578);
      const y = 412 + k * 23 - (105 - k * 29) * loma + Math.cos(i * 0.348 + k) * 8 + 9 * Math.sin(i * 3.761 + k * 0.732);
      c.fillStyle = color;
      c.fillRect(x, y, 16, 130);
      c.fillStyle = i % 3 ? '#f9d2a7' : '#98b1ac';
      c.fillRect(x, y, 13, 16);
      c.fillRect(x + 4, y - 4, 9, 6);
      c.fillStyle = '#716c76';
      c.fillRect(x + 2, y + 3, 3, 6);
      c.fillRect(x + 8, y + 3, 3, 6);
    }
  }
  return textura(c);
}

export function enlosar(t: Taller) {
  const c = lienzo(512, 512);
  c.fillStyle = '#7d746a';
  c.fillRect(0, 0, 512, 512);
  const tonos = ['#cbbca8', '#d2c2ad', '#c4b8aa', '#cdbfae', '#c0b4a8'];
  for (let j = 0; j < 8; j++)
    for (let i = -1; i < 4; i++) {
      const x = i * 128 + 64 * (j % 2),
        y = j * 64;
      c.fillStyle = tonos[Math.floor(t.azar() * tonos.length)];
      c.fillRect(x + 1, y + 1, 126.5, 62.5);
      c.fillStyle = '#eee2cc';
      c.fillRect(x + 2, y + 1, 125, 1);
    }
  for (let i = 0; i < 14500; i++) {
    c.fillStyle = i % 2 ? '#76695842' : '#fffde964';
    c.fillRect(t.azar() * 512, t.azar() * 512, 1 + t.azar() * 3, 1.56);
  }
  const map = textura(c);
  map.wrapT = T.RepeatWrapping;
  const suelo = new T.MeshStandardMaterial({ map, roughness: 1 });
  const plano = new T.PlaneGeometry(1, 1, 16, 28);
  t.superficie(plano, suelo, 0, -0.013, 0, 10.48, 71.5, 1, 5.25, -Math.PI / 2);
  t.superficie(plano, suelo, 10.66, -0.018, 8.739, 11.38, 4.427, 1, 5.25, -Math.PI / 2);
  t.superficie(plano, suelo, 17.822, -0.018, 28.789, 25.41, 12.58, 1, 5.25, -Math.PI / 2);
  for (const lado of [-1, 1]) {
    t.pieza(t.formas.caja, '#968578', lado * 3.299, -0.01, 0, 1.165, 0.019, 71);
    for (const n of [2.632, 3.966]) t.pieza(t.formas.caja, '#786661', lado * n, -0.007, 0, 0.108, 0.022, 71);
    t.pieza(t.formas.caja, '#8e8477', 18, -0.007, 28.72 + lado * 3.103, 26, 0.017, 0.127);
  }
  t.superficie(plano, suelo, 9.25, -0.02, -49.94, 40, 28.72, 1, 5.25, -Math.PI / 2);
  // Mosaico de terrazo original, girado nueve grados al oeste respecto del eje.
  const b = lienzo(512, 512);
  b.translate(256, 256);
  b.rotate(-Math.PI / 20);
  const disco = (r: number, color: string) => {
    b.fillStyle = color;
    b.beginPath();
    b.arc(0, 0, r, 0, Math.PI * 2);
    b.fill();
  };
  disco(251, '#725742');
  disco(244, '#e1bd81');
  disco(235, '#965041');
  disco(219, '#eed7ad');
  disco(212, '#35596a');
  disco(203, '#f4e3bf');
  for (let i = 0; i < 16; i++) {
    const l = i % 2 ? 124 : i % 4 ? 163 : 206;
    for (const lado of [-1, 1]) {
      b.fillStyle = lado === 1 ? (i % 2 ? '#99845f' : '#bd774e') : i % 2 ? '#656e6d' : '#234555';
      b.beginPath();
      b.moveTo(0, -l);
      b.lineTo(32 * lado, -42);
      b.lineTo(0, 0);
      b.fill();
    }
    b.rotate(Math.PI / 8);
  }
  disco(44, '#79523e');
  disco(36, '#dea05b');
  disco(23, '#f9d586');
  b.font = 'bold 33px Georgia, serif';
  b.fillStyle = '#fff5cf';
  b.textAlign = 'center';
  b.fillText(TRIANA.rosa.norte, 0, -213);
  const piso = new T.MeshStandardMaterial({ map: textura(b), alphaTest: 0.5 });
  const rosa = new T.Mesh(new T.PlaneGeometry(4.941, 4.941, 2, 2), piso);
  rosa.position.set(ROSA.x, 0.009, ROSA.z);
  rosa.rotation.x = -Math.PI * 0.5;
  rosa.receiveShadow = true;
  t.escena.add(rosa);
  plano.dispose();
  return rosa;
}
