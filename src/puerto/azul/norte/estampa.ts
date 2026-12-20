import * as T from 'three';
import { GIRO, HORIZONTE as mar } from '../../../sistemas/CartaPolar';
import { tallerDePiezas } from '../../piezas';

const { PI, sin, cos } = Math;

/** El resplandor del horizonte no acompaña al giro aparente del cielo.
 * Las motas del fondo son decorativas y las trazamos una sola vez. */
export function estampa(escena: T.Scene) {
  const texturas: T.CanvasTexture[] = [];
  const malla = new T.PlaneGeometry(1, 1, 18, 14);
  function tela(ancho: number, alto: number) {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const mapa = new T.CanvasTexture(lienzo);
    mapa.colorSpace = T.SRGBColorSpace;
    texturas.push(mapa);
    return { c: lienzo.getContext('2d')!, mapa };
  }
  function plano(mapa: T.CanvasTexture, w: number, h: number, y: number, z: number, velo = false) {
    const m = new T.Mesh(malla, new T.MeshBasicMaterial({ map: mapa, transparent: velo, depthWrite: !velo }));
    m.position.set(0, -y, z);
    m.scale.set(w, h, 1);
    escena.add(m);
    return m;
  }
  const cielo = tela(8, 512);
  const degradado = cielo.c.createLinearGradient(0, 0, 0, 512);
  for (const [u, color] of [
    [0, '#061029'],
    [0.47, '#061029'],
    [0.669, '#10204c'],
    [0.856, '#21477c'],
    [0.943, '#5668a2'],
    [0.982, '#b67b98'],
    [1, '#ffb879'],
  ] as const)
    degradado.addColorStop(u, color);
  cielo.c.fillStyle = degradado;
  cielo.c.fillRect(0, 0, 8, 512);
  plano(cielo.mapa, 19, 3.8, mar - 1.9, -2);
  let semilla = 294679;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const { c, mapa } = tela(1024, 1024);
  function halo(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, '#26214e00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 226; i++) {
    const x = azar() * 1024,
      y = 495 + 0.61 * (x - 512) + 28 * sin(0.023 * x) + (azar() - 0.5) * 208;
    const u = (x - 512) ** 2 + (y - 512) ** 2;
    if (u > 374 ** 2) continue;
    halo(x, y, 31 + azar() * 92, i % 2 ? '#ab69f709' : '#41bde20a');
  }
  for (let i = 0; i < 11800; i++) {
    const x = azar() * 1024;
    const y = i < 5800 ? azar() * 1024 : 495 + 0.61 * (x - 512) + 28 * sin(0.023 * x) + (azar() + azar() - 1) * 128;
    const r = (x - 512) ** 2 + (y - 512) ** 2;
    if (r > 460 ** 2) continue;
    const a = azar(),
      s = 0.29 + 1.127 * a ** 5;
    c.globalAlpha = (0.173 + 0.64 * a) * Math.min(1, (460 ** 2 - r) / 57000);
    c.fillStyle = ['#a9eeff', '#d9ceff', '#ffdbb0', '#ddeaf7'][i % 4];
    c.fillRect(x - s / 2, y - s / 2, s, s);
    if (a > 0.941) halo(x, y, 2.77, '#84bcff6a');
  }
  const via = plano(mapa, 3.74, 3.74, 0, -1.92, true);
  via.material.blending = T.AdditiveBlending;
  via.renderOrder = -8;

  const corte = tela(12, 512),
    banda = corte.c.createLinearGradient(0, 0, 0, 512);
  for (const [u, color] of [
    [0, '#96bacd'],
    [0.012, '#3774a0'],
    [0.065, '#114574'],
    [0.16, '#0b2b52'],
    [0.45, '#08132e'],
    [1, '#08132e'],
  ] as const)
    banda.addColorStop(u, color);
  corte.c.fillStyle = banda;
  corte.c.fillRect(0, 0, 12, 512);
  plano(corte.mapa, 19, 3, mar + 1.5, -0.51);

  const roques = new T.Group();
  escena.add(roques);
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  // Espolones basálticos en primer término. Dejar el centro del horizonte al timón.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      const u = i / 37,
        x = lado * (0.584 + u * 1.07);
      const y = 0.063 + u * 0.284 + sin(28 * u) * 0.036 + azar() * 0.065;
      pieza(
        ['#41427d', '#363561', '#3d4477'][i % 3],
        x,
        -mar - y * 0.46,
        -0.391,
        0.099,
        y * 2.7,
        0.092,
        bola,
        -0.3,
        1.3 * u,
        0.21 * lado,
      );
      pieza(
        ['#242850', '#252347', '#26305b'][i % 3],
        x,
        -mar - y * 0.62,
        -0.302,
        0.104,
        y * 2.52,
        0.1,
        bola,
        0.319,
        u,
        0.17 * lado,
      );
      if (i > 7 && azar() > 0.46)
        pieza(
          azar() > 0.52 ? '#ffde82' : '#ffd9a8',
          x,
          -mar + y * 0.21,
          -0.235,
          0.009 + azar() * 0.013,
          0.014,
          0.013,
          cubo,
        );
    }
    for (let i = 0; i < 26; i++) {
      const u = azar(),
        x = lado * (0.43 + u * 0.784),
        y = mar + 0.18 + u * 0.18;
      pieza(i % 3 ? '#1f2749' : '#222c59', x, -y, -0.194, 0.193, 0.094 + azar() * 0.172, 0.083, bola, 0.25, azar(), 0.123);
    }
  }
  reunir(roques, false);

  const marcos = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.71, depthWrite: false }),
    173,
  );
  const crestas = Array.from({ length: marcos.count }, (_, i) => {
    const reflejo = i < 41;
    const x = reflejo ? -0.418 + azar() * 0.084 : 2.22 * (azar() - 0.5),
      y = 0.008 + azar() ** 1.8 * 0.301;
    marcos.setColorAt(i, new T.Color(reflejo ? (i % 4 === 0 ? '#fed293' : '#c28692') : i % 4 ? '#4487b1' : '#9ae2f6'));
    return { x, y, largo: (reflejo ? 0.015 : 0.048) * (0.36 + azar()), fase: azar() * PI * 2 };
  });
  marcos.frustumCulled = false;
  marcos.renderOrder = 2;
  escena.add(marcos);
  const barca = new T.Group();
  escena.add(barca);
  pieza('#a84939', 0, 0, 0, 0.172, 0.051, 0.056, bola);
  pieza('#fff2cd', 0, 0.011, 0.006, 0.178, 0.016, 0.051, bola);
  pieza('#307ab4', 0, 0.003, 0.022, 0.146, 0.008, 0.017, bola);
  pieza('#935732', 0.002, 0.058, 0, 0.005, 0.117, 0.006);
  pieza('#fae2ad', 0.02, 0.024, 0, 0.042, 0.024, 0.024);
  pieza('#ff6347', 0.024, 0.039, 0, 0.054, 0.008, 0.032);
  pieza('#1e415a', 0.023, 0.024, 0.014, 0.027, 0.014, 0.008);
  pieza('#e6553b', -0.014, 0.107, 0, 0.031, 0.013, 0.008);
  pieza('#fdd867', -0.051, 0.023, 0.02, 0.012, 0.018, 0.011);
  reunir(barca, false);
  const foco = tela(64, 64);
  const luz = foco.c.createRadialGradient(32, 32, 1, 32, 32, 31);
  luz.addColorStop(0, '#fffed2');
  luz.addColorStop(0.24, '#ffd680cc');
  luz.addColorStop(1, '#ff822400');
  foco.c.fillStyle = luz;
  foco.c.fillRect(0, 0, 64, 64);
  const linterna = plano(foco.mapa, 0.083, 0.083, 0, 0.01, true);
  linterna.material.blending = T.AdditiveBlending;
  linterna.renderOrder = 3;
  const matriz = new T.Matrix4();
  return {
    actualizar(t: number, horas: number) {
      via.rotation.z = GIRO * horas + 0.932;
      barca.position.set(-0.31 + 0.085 * sin(t * 0.169), -mar - 0.066 + 0.0045 * sin(2.412 * t), -0.14);
      barca.rotation.z = 0.057 * sin(t * 2.29);
      linterna.position.set(barca.position.x - 0.051, barca.position.y + 0.025 - barca.rotation.z * 0.051, -0.063);
      for (let i = 0; i < crestas.length; i++) {
        const { x, y, largo, fase } = crestas[i],
          a = t * (1.64 + y) + fase;
        const px = i < 41 ? x + 0.057 + barca.position.x + 0.309 : x;
        matriz
          .makeScale(largo * (0.82 + 0.611 * cos(a)), 0.0013 + 0.0038 * y, 1)
          .setPosition(px + 0.02 * sin(a), -mar - (i < 41 ? y * 0.634 + 0.074 : y) - 0.005 * cos(a), -0.489);
        marcos.setMatrixAt(i, matriz);
      }
      marcos.instanceMatrix.needsUpdate = true;
    },
    soltar() {
      texturas.forEach(m => m.dispose());
      cubo.dispose();
      bola.dispose();
    },
  };
}
