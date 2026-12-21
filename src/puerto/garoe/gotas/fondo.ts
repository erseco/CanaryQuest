import * as T from 'three';
const { cos, sin, PI } = Math;
/** Fondo desenfocado al otro lado de la hoja o del corte en la roca.
 * Un lienzo pequeño basta para el segundo plano de la lupa. */
export function fondo(n: number) {
  const a = document.createElement('canvas');
  a.width = 184;
  a.height = 138;
  const c = a.getContext('2d')!;
  c.scale(a.width / 560, a.height / 420);
  let k = 7543;
  const azar = () => (k = (Math.imul(k, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tonos = [
    ['#619177', '#254c48', '#113238', '#103231', '#3e7960', '#26524a', '#7f9951'],
    ['#925136', '#492535', '#200f23', '#512e32', '#74393e', '#40232d', '#a15f43'],
    ['#6b6e6e', '#284654', '#102631', '#2b4959', '#408b8b', '#373b41', '#8c6955'],
  ][n];
  const luz = c.createLinearGradient(46, 8, 303, 432);
  luz.addColorStop(0, tonos[0]);
  luz.addColorStop(0.456, tonos[1]);
  luz.addColorStop(1, tonos[2]);
  c.fillStyle = luz;
  c.fillRect(0, 0, 560, 420);
  for (let j = 0; j < 78; j++) {
    const x = azar() * 632 - 41,
      y = azar() * 516 - 43;
    const d = 23 + azar() * 66;
    c.save();
    c.translate(x, y);
    c.rotate(3.41 * azar());
    c.beginPath();
    if (!n) {
      c.moveTo(-d, 0);
      c.bezierCurveTo(-d * 0.28, -d * 0.842, d * 0.438, -d * 0.38, d, 0);
      c.bezierCurveTo(d * 0.21, d * 0.64, -d * 0.17, d * 0.72, -d, 0);
    } else {
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        const h = d * (0.418 + 0.336 * azar());
        c.lineTo(h * cos(a), h * sin(a) * 0.624);
      }
    }
    c.fillStyle = tonos[3 + (j % 4)] + (n ? '42' : '39');
    c.fill();
    c.restore();
  }
  const haz = c.createLinearGradient(0, 172, 545, 0);
  haz.addColorStop(0, '#ffc85e00');
  haz.addColorStop(0.18, '#ffec971f');
  haz.addColorStop(0.24, '#ffeca700');
  haz.addColorStop(0.387, '#ffeca71a');
  haz.addColorStop(0.574, '#ffeca700');
  c.fillStyle = haz;
  c.fillRect(0, 0, 560, 420);
  for (let i = 0; i < 81; i++) {
    const x = azar() * 560,
      y = azar() * 420,
      r = 2 + azar() ** 2 * 24;
    const h = c.createRadialGradient(x, y, 0, x, y, r);
    h.addColorStop(0, n === 1 ? '#ffc77533' : '#d6ffc631');
    h.addColorStop(0.76, n === 1 ? '#ffcd7012' : '#cdffde15');
    h.addColorStop(1, '#ffdd8a00');
    c.fillStyle = h;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const o = c.createRadialGradient(286, 240, 40, 277, 236, 327);
  o.addColorStop(0, '#020a116b');
  o.addColorStop(0.578, '#020a1157');
  o.addColorStop(0.844, '#020a1105');
  o.addColorStop(1, '#020a114d');
  c.fillStyle = o;
  c.fillRect(0, 0, 560, 420);
  const textura = new T.CanvasTexture(a);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}
export function polen(g: T.Group) {
  const motas = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshBasicMaterial({ color: '#fff6b8', transparent: true, opacity: 0.532, depthWrite: false }),
    39,
  );
  const p = new T.Object3D();
  motas.frustumCulled = false;
  g.add(motas);
  return (t: number) => {
    for (let i = 0; i < 39; i++) {
      const a = 2.391 * i,
        r = 5.463 + 2.771 * cos(i * 4.3);
      const v = i * 3.295 + t * 0.615;
      p.position.set(
        5 + cos(a) * r + 0.519 * sin(v),
        -2.116 + 0.353 * cos(v),
        4 + 0.751 * r * sin(a) + 0.328 * sin(v),
      );
      p.scale.setScalar(0.038 + 0.093 * (0.5 + 0.5 * cos(i * 3.91 + t * 0.734)) ** 2);
      p.updateMatrix();
      motas.setMatrixAt(i, p.matrix);
    }
    motas.instanceMatrix.needsUpdate = true;
  };
}
