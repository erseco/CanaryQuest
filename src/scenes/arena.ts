/** Dibujo fijo a medio tamaño, sobre las teselas de 32 px de las dunas.
 * Los balancones quedan en los bordes. El centro se reserva para las pisadas. */
export function pintarArena(c: CanvasRenderingContext2D) {
  let semilla = 438;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  c.save();
  c.scale(0.5, 0.5);
  const fondo = c.createLinearGradient(0, 0, 180, 704);
  fondo.addColorStop(0, '#ffdc8980');
  fondo.addColorStop(0.55, '#f4cd7888');
  fondo.addColorStop(1, '#e78d4888');
  c.fillStyle = fondo;
  c.fillRect(0, 0, 960, 704);

  function lomo(x: number, y: number, ancho: number, alto: number, giro: number) {
    c.save();
    c.translate(x, y);
    c.rotate(giro);
    c.scale(ancho, alto);
    const cima = -0.61 - azar() * 0.43;
    const punta = -0.13 + azar() * 0.59;
    const comba = azar() * 0.76;
    const cresta = () => {
      c.beginPath();
      c.moveTo(-1, 0.18);
      c.bezierCurveTo(-0.53, comba - 0.2, punta, cima, 1, punta);
    };
    cresta();
    c.bezierCurveTo(0.61, punta - 0.29, -0.24, comba + 0.8, -1, 0.18);
    const sombra = c.createLinearGradient(-0.02, -0.26, 0.16, 0.54);
    sombra.addColorStop(0, '#ca7339af');
    sombra.addColorStop(0.5, '#ea9c5482');
    sombra.addColorStop(1, '#edac5a00');
    c.fillStyle = sombra;
    c.fill();
    cresta();
    c.bezierCurveTo(punta - 0.03, cima - 0.63, -0.56, comba - 0.54, -1, 0.18);
    const luz = c.createLinearGradient(0, -0.59, 0, 0.12);
    luz.addColorStop(0, '#fff0a800');
    luz.addColorStop(0.43, '#fff1afc5');
    luz.addColorStop(1, '#ffe394');
    c.fillStyle = luz;
    c.fill();
    c.restore();
  }

  for (const [x, y, w, h, a] of [
    [34, 60, 319, 110, -0.25], [386, 91, 284, 144, -0.14],
    [782, 155, 213, 69, -0.33], [902, 270, 269, 147, -0.37],
    [7, 300, 203, 108, -0.38], [20, 473, 148, 77, -0.67],
    [676, 427, 61, 43, -0.4], [905, 506, 249, 146, -0.64],
    [140, 605, 252, 144, -0.19], [318, 680, 146, 65, -0.21],
    [887, 644, 257, 192, -0.32],
  ]) lomo(x, y, w, h, a);

  // Ondulaciones y granos de arena.
  for (let i = 0; i < 95; i++) {
    const x = azar() * 960, y = azar() * 704, largo = 10 + azar() * 38;
    for (let j = 0; j < 3; j++) {
      const px = x + j * 6, py = y + j * 7;
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + largo * 0.4, py, px + largo, py - largo * 0.3);
      c.strokeStyle = '#b773302a';
      c.lineWidth = 2;
      c.stroke();
    }
  }
  for (let i = 0; i < 1900; i++) {
    c.fillStyle = i % 2 ? '#fef0a867' : '#9a582129';
    c.fillRect(2 * Math.floor(480 * azar()), 2 * Math.floor(352 * azar()), i % 6 ? 2 : 4, 2);
  }

  function balancon(x: number, y: number, tam: number) {
    c.save();
    c.translate(x, y);
    c.scale(tam, tam);
    c.beginPath();
    c.ellipse(-11, 3, 37, 10, -0.12, 0, Math.PI * 2);
    c.fillStyle = '#934e3059';
    c.fill();
    for (let i = 0; i < 36; i++) {
      const u = Math.floor(azar() * 25 - 12) * 2;
      const v = -Math.floor((1.1 - u * u / 700) * azar() * 9) * 2;
      c.fillStyle = '#594e30';
      c.fillRect(u, v, 4, 2 - v + Math.round(azar() * 3));
      c.fillStyle = i % 3 ? '#727636' : '#6a6934';
      c.fillRect(u - 2, v - 4, 8, 8);
      c.fillStyle = i % 2 ? '#a8ad4c' : '#cfbd58';
      c.fillRect(u, v - 6, 6, 4);
      c.fillStyle = '#d7d971';
      c.fillRect(u + 2, v - 8, 2, 2);
    }
    c.restore();
  }
  for (const [x, y, tam] of [
    [87, 293, 1.04], [126, 313, 0.59], [64, 311, 0.38],
    [750, 201, 0.63], [794, 224, 1], [722, 364, 0.55],
    [834, 382, 1.1], [876, 390, 0.5], [736, 543, 0.8],
    [192, 603, 0.92], [146, 607, 0.6], [213, 624, 0.44],
  ]) balancon(x, y, tam);
  c.restore();
}
