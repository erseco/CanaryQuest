import * as T from 'three';
import { pintarOceano } from '../horizonte';

const { sin, cos, exp, PI } = Math;

/** Una vuelta completa. La costura cae al sur, la abertura hacia el
 * Atlántico al nordeste. Los caseríos de cerca son volúmenes del terreno. */
export function horizonteVilla() {
  const cielo = document.createElement('canvas');
  const w = cielo.width = 2048;
  cielo.height = 544;
  const c = cielo.getContext('2d')!;
  pintarOceano(c);
  function mancha(color: string, ...p: number[][]) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  // Silueta de La Gomera en la neblina y reflejos a contraluz.
  mancha('#9f9baa', [593,419], [613,415], [619,411], [639,410], [654,405],
    [661,407], [670,405], [691,408], [704,413], [721,416], [731,419]);
  c.fillStyle = '#fdddb540';
  for (let k = 0; k < 107; k++)
    c.fillRect(512 + 287 * sin(k * 61), 423 + (k * 17) % 79, 3 + 7 * (1 + sin(k)), 1.26);
  for (const [x, y, d] of [[307,261,40], [621,336,19], [983,183,36], [1293,236,36], [1688,126,56]]) {
    for (let i = 0; i < 17; i++) {
      const px = x + d * (i * 0.39 - 2.8);
      const py = y - d * 0.37 * cos(i * 0.35);
      c.fillStyle = i % 2 ? '#f6eedc8c' : '#f7ecdb68';
      c.beginPath();
      c.ellipse(px, py, d * 1.04, d * (0.25 + 0.075 * cos(i * 2.31)), -0.084, 0, PI * 2);
      c.fill();
    }
  }
  const perfil = (x: number) => 437
    + 124 * (1 - T.MathUtils.smoothstep(x, 758, 859) + T.MathUtils.smoothstep(x, w + 230, w + 377))
    - 173 * exp(-(((x - 1020) / 212) ** 2))
    - 229 * exp(-(((x - 1560) / 380) ** 2))
    - 129 * exp(-(((x - 2048) / 252) ** 2))
    + 6 * cos(x / 45) - 6 * sin(x / 21) + 2.62 * cos(x / 8.51);
  // Dos pasadas del mismo perfil evitan una junta en el extremo de la textura.
  for (const origen of [-w, 0]) {
    c.save();
    c.translate(origen, 0);
    // Al seguir a un vencejo se ve el pie del lomo desde arriba.
    // El cabo se pierde en el mar en lugar de acabar en un corte vertical.
    c.beginPath();
    c.moveTo(751, 0);
    for (let x = 751; x <= w + 404; x += 8) {
      const costa = T.MathUtils.smoothstep(x, 756, 1146)
        * (1 - T.MathUtils.smoothstep(x, w + 92, w + 372));
      c.lineTo(x, 417.4 + costa * (162 + 9 * sin(x / 23) + 3 * cos(x / 7.6)));
    }
    c.lineTo(w + 409, 0);
    c.closePath();
    c.clip();
    for (let x = 758; x < w + 392; x += 16) {
      const a = perfil(x), b = perfil(x + 16), d = 17 + 27 * sin(x / 41);
      mancha('#99919f', [x - 2,a + 1], [x + 16,b], [x + 20,543], [x - 3,543]);
      mancha(b < a ? '#a097a0' : '#958c9b', [x,a], [x + 17,b], [x + d,a + 57]);
    }
    const loma = (x: number) => perfil(x) + 33 - 17 * sin(x / 48) - 10 * cos(x / 56);
    for (let x = 758; x < w + 392; x += 19) {
      const y = loma(x), b = loma(x + 19);
      mancha('#8d8a80', [x - 1,y], [x + 20,b], [x + 21,544], [x - 1,544]);
      mancha(b < y ? '#a9997e' : '#838171', [x,y], [x + 19,b], [x + 24 * sin(x / 33),y + 53]);
    }
    for (let k = 0; k < 600; k++) {
      const x = 803 + (k * 127) % 1547, y = loma(x) + 2 + (k * 51) % 113;
      c.fillStyle = ['#5b756e','#999661','#858d62','#8b7b68'][k % 4];
      c.beginPath();
      c.ellipse(x, y, 4 + k % 8, 2 + k % 3, 0.1 * sin(k), 0, PI * 2);
      c.fill();
    }
    for (let k = 0; k < 199; k++) {
      const x = 824 + (k * 127) % 1517;
      const y = loma(x) + 15 + k * 23 % 89, lado = 4 + k % 6;
      if (y > 430 || cos(x / 34) < -0.64) continue;
      c.fillStyle = k % 5 ? '#ded3bf' : '#cab68b';
      c.fillRect(x, y, lado, 4 + k % 3);
      c.fillStyle = '#887878';
      c.fillRect(x - 2, y, 3, 4 + k % 3);
      c.fillRect(x + 2, y + 2, 1, 2);
      if (k % 3) mancha('#a5664e', [x - 3,y], [x,y - 2], [x + lado - 2,y - 2], [x + lado + 1,y]);
    }
    c.restore();
  }
  for (const x of [1004, 1019, 1026]) {
    const h = x === 1004 ? 25 : 16;
    c.fillStyle = '#6e6470';
    c.fillRect(x, perfil(x) - h, 1.56, h + 2);
    for (const d of [5, 10]) c.fillRect(x - 2, perfil(x) - h + d, 5, 1);
  }
  const textura = new T.CanvasTexture(cielo);
  textura.colorSpace = T.SRGBColorSpace;
  textura.wrapS = T.RepeatWrapping;
  return textura;
}
