import * as T from 'three';
import type { PuntoPuerto } from './paseo';

type Dibujo = 'ancla' | 'gancho' | 'camino' | 'pez' | 'ave' | 'huellas' | 'lugar';

function pintar(c: CanvasRenderingContext2D, texto: string, dibujo: Dibujo) {
  const marco = (x: number, y: number, w: number, h: number, radio: number, color: string) => {
    c.beginPath();
    c.roundRect(x, y, w, h, radio);
    c.fillStyle = color;
    c.fill();
  };
  const circulo = (x: number, y: number, r: number, color: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const cal = '#fff2d6', tinta = '#18464b', oro = '#ffcb77', borde = '#713f2b';
  marco(129, 10, 508, 114, 28, borde);
  marco(129, 5, 508, 114, 28, oro);
  marco(134, 10, 498, 104, 24, tinta);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = cal;
  c.font = 'bold 42px Georgia, serif';
  const largo = c.measureText(texto).width;
  const corte = Math.round(texto.length / 2);
  const a = texto.lastIndexOf(' ', corte), b = texto.indexOf(' ', corte);
  const i = b > 0 && (a < 0 || b - corte < corte - a) ? b : a;
  if (largo > 540 && i > 0) {
    c.font = 'bold 39px Georgia, serif';
    c.fillText(texto.slice(0, i), 383, 42, 470);
    c.fillText(texto.slice(i + 1), 383, 86, 470);
  } else c.fillText(texto, 383, 64, 470);

  circulo(64, 66, 59, borde);
  circulo(64, 61, 59, oro);
  circulo(64, 61, 53, tinta);
  c.lineWidth = 9;
  c.strokeStyle = cal;
  c.lineJoin = c.lineCap = 'round';
  if (dibujo === 'ancla') {
    circulo(64, 34, 15, cal);
    circulo(64, 34, 6, tinta);
    c.stroke(new Path2D('M64 46V94 M47 56H81 M30 70Q64 115 98 70 M30 70L30 83 M98 70V83'));
  } else if (dibujo === 'gancho') {
    c.stroke(new Path2D('M64 40V55 C64 65 88 64 88 81 C88 106 40 104 40 75 L50 84'));
    circulo(64, 36, 16, oro);
    circulo(64, 36, 6, tinta);
  } else if (dibujo === 'pez') {
    c.fillStyle = cal;
    c.fill(new Path2D('M22 61Q48 23 85 57L104 41V84L85 66Q48 99 22 61Z'));
    circulo(42, 57, 5, tinta);
    c.strokeStyle = oro;
    c.lineWidth = 6;
    c.stroke(new Path2D('M57 49Q51 61 57 73'));
  } else if (dibujo === 'ave') {
    c.strokeStyle = oro;
    c.lineWidth = 6;
    c.stroke(new Path2D('M61 74L56 94H65 M74 75L76 94H85'));
    c.fillStyle = oro;
    c.fill(new Path2D('M89 36L113 42L88 47Z'));
    c.fillStyle = cal;
    c.fill(new Path2D('M15 52Q44 59 64 41L91 43Q84 86 55 80Q43 78 35 66L20 65Z'));
    circulo(78, 42, 16, cal);
    circulo(81, 41, 5, tinta);
    c.fillStyle = tinta;
    c.fill(new Path2D('M33 59L72 51Q56 74 33 59Z'));
  } else if (dibujo === 'huellas') {
    c.fillStyle = cal;
    c.fill(new Path2D('M37 78Q20 78 46 38Q60 78 37 78Z M56 80Q49 59 56 39Q84 81 56 80Z M84 58Q68 57 82 24Q97 55 84 58Z M98 54L90 22Q117 48 98 54Z'));
  } else if (dibujo === 'camino') {
    c.stroke(new Path2D('M62 88L92 61L62 34 M32 61H89'));
  } else {
    c.stroke(new Path2D('M29 56L64 30L99 56 M40 56V89H88V56 M64 86V70'));
  }
}

/** En la distancia solo se ve el dibujo. Al acercarse se lee el nombre.
 * Las dos versiones comparten una textura y una llamada de dibujo. */
export function crearCartel(texto: string, dibujo: Dibujo, punto: PuntoPuerto, base: number) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 640;
  lienzo.height = 128;
  pintar(lienzo.getContext('2d')!, texto, dibujo);
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  const cartel = new T.Sprite(new T.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false }));
  const sitio = new T.Vector3(punto.x, base + 2.36, punto.z);
  const rotulo = new T.Vector3(), cabeza = new T.Vector3();
  let cerca = false;
  function colocar(camara: T.PerspectiveCamera, pos: T.Vector3, alto: number, oculto: boolean) {
    if (oculto || !cartel.visible) {
      cartel.material.opacity = 0;
      return;
    }
    const distancia = Math.hypot(sitio.x - pos.x, sitio.z - pos.z);
    cerca = distancia < (cerca ? 8.5 : 7.5);
    rotulo.copy(sitio).applyMatrix4(camara.matrixWorldInverse);
    if (rotulo.z > -0.5) {
      cartel.material.opacity = 0;
      return;
    }
    const escala = -rotulo.z / camara.projectionMatrix.elements[5];
    const h = T.MathUtils.clamp((2 * escala * 34) / alto, 0.75, 1.24);
    // Al borde de una pantalla estrecha mostrar el símbolo entero,
    // sin partir el nombre del lugar ni extender su zona de toque.
    const semiancho = escala * camara.aspect;
    const ancho = Math.min(h * 5, semiancho * 1.32);
    cartel.position.copy(sitio);
    // El ancla del muelle quedaba sobre la cara del viajero al empezar.
    // Subir la tabla lo justo para dejar libre la silueta vista por la cámara.
    cabeza.copy(pos).y += 1.78;
    cabeza.applyMatrix4(camara.matrixWorldInverse);
    const d = rotulo.z / cabeza.z;
    const lateral = Math.abs(rotulo.x - cabeza.x * d);
    const subida = cabeza.y * d + h / 2 - rotulo.y;
    const alzar = (w: number) => (1 - T.MathUtils.smoothstep(lateral - w / 2, 0.47, 1.12))
      * Math.max(0, subida) / camara.matrixWorldInverse.elements[5];
    // Al subir el letrero también se acerca al objetivo, en especial
    // con la cámara en picado. Comprobar el hueco a esa profundidad.
    const altoNombre = alzar(ancho);
    const fondo = -rotulo.z - Math.min(1.65, altoNombre) * camara.matrixWorldInverse.elements[6];
    const espacio = fondo / camara.projectionMatrix.elements[0];
    const margen = espacio - Math.abs(rotulo.x);
    const cabe = cerca && margen > ancho / 2 + 0.016 * espacio;
    const altura = cabe ? altoNombre : alzar(h);
    mapa.repeat.x = cabe ? 1 : 0.2;
    cartel.scale.set(cabe ? ancho : h, h, 1);
    cartel.position.y += Math.min(1.65, altura);
    cartel.material.opacity = (cabe ? 1 : T.MathUtils.smoothstep(margen, h * 0.5, h * 0.868))
      * (1 - T.MathUtils.smoothstep(altura, 1.25, 1.7))
      * (1 - T.MathUtils.smoothstep(distancia, 18, 30))
      * (dibujo === 'gancho' ? T.MathUtils.smoothstep(distancia, 1.65, 3.2) : 1);
  }
  return { cartel, colocar };
}

// En la bifurcación de García Escámez hay dos salidas contiguas. Si las
// tablas se cruzan, mantener el nombre más próximo y reducir la otra a
// su flecha. La zona de toque sigue el tamaño que queda en pantalla.
const primero = new T.Vector3(), segundo = new T.Vector3();
export function separarCarteles(camara: T.PerspectiveCamera, pos: T.Vector3, a: T.Sprite, b: T.Sprite) {
  if (!a.material.opacity || !b.material.opacity) return;
  primero.copy(a.position).applyMatrix4(camara.matrixWorldInverse);
  segundo.copy(b.position).applyMatrix4(camara.matrixWorldInverse);
  const k = primero.z / segundo.z;
  if (Math.abs(primero.y - k * segundo.y) > (a.scale.y + k * b.scale.y) * .542) return;
  const dx = Math.abs(primero.x - k * segundo.x);
  if (dx > (a.scale.x + k * b.scale.x) * .514) return;
  const d = (s: T.Sprite) => (s.position.x - pos.x) ** 2 + (s.position.z - pos.z) ** 2;
  const lejos = d(a) < d(b) ? b : a;
  if (lejos.material.map) lejos.material.map.repeat.x = .2;
  lejos.scale.x = lejos.scale.y;
  if (dx < (a.scale.x + k * b.scale.x) * .51) lejos.material.opacity = 0;
}
