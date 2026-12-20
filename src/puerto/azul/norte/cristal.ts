import * as T from 'three';
import { HORIZONTE, type PuntoCielo } from '../../../sistemas/CartaPolar';
import { NORTE as t } from '../../../data/dialogos';

const { PI, hypot, cos, sin } = Math;
export const LATON = '#ffcb6e',
  HIELO = '#c3f6ff',
  MENTA = '#69ffcf',
  COBRE = '#da8266';
function textura(w: number, h: number) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  const mapa = new T.CanvasTexture(a);
  mapa.colorSpace = T.SRGBColorSpace;
  return { mapa, c: a.getContext('2d')! };
}
function resplandor() {
  const { mapa, c } = textura(96, 96);
  const haz = c.createRadialGradient(48, 48, 1, 48, 48, 47);
  for (const [u, color] of [
    [0, '#ffffff'],
    [0.139, '#fff'],
    [0.164, '#ffffffca'],
    [0.28, '#ffffff72'],
    [0.59, '#ffffff26'],
    [1, '#ffffff00'],
  ] as const)
    haz.addColorStop(u, color);
  c.fillStyle = haz;
  c.fillRect(0, 0, 96, 96);
  c.fillStyle = '#fffd';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(44, 48);
    c.lineTo(48, 14);
    c.lineTo(52, 48);
    c.fill();
    c.translate(48, 48);
    c.rotate(PI / 2);
    c.translate(-48, -48);
  }
  return mapa;
}
/** Agrupa trazos, estrellas y aros. La carta conserva el grosor en
 * píxeles aunque se acerque al extremo del Carro para medir el ángulo. */
export function cristal(escena: T.Scene) {
  const luces = resplandor(),
    cuadro = new T.PlaneGeometry();
  function serie(g: T.BufferGeometry, cantidad: number, z: number, map: T.Texture | null = null) {
    const m = new T.InstancedMesh(
      g,
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map,
        blending: map ? T.AdditiveBlending : T.NormalBlending,
      }),
      cantidad,
    );
    m.renderOrder = z;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    escena.add(m);
    return m;
  }
  const rectas = serie(cuadro, 640, 4);
  const aros = serie(new T.RingGeometry(0.836, 1, 36), 50, 5);
  const faros = serie(cuadro, 60, 6, luces);
  const series = [rectas, aros, faros];
  const matriz = new T.Matrix4(),
    tono = new T.Color();
  let unidad = 0.002;
  const textos = new Map<string, T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>>();
  function emitir(m: T.InstancedMesh, color: string) {
    m.setColorAt(m.count, tono.set(color));
    m.setMatrixAt(m.count++, matriz);
  }
  function borrar(k: number) {
    unidad = 1 / k;
    for (const s of series) s.count = 0;
    for (const nombre of textos.values()) nombre.visible = false;
  }
  function linea(a: PuntoCielo, b: PuntoCielo, color: string, grosor = 1.5, mar = false) {
    let x = a.x,
      y = a.y,
      fin = b.x,
      hasta = b.y;
    if (!mar) {
      if (y > HORIZONTE && hasta > HORIZONTE) return;
      if (y > HORIZONTE) {
        x += ((fin - x) * (HORIZONTE - y)) / (hasta - y);
        y = HORIZONTE;
      }
      if (hasta > HORIZONTE) {
        fin = x + ((fin - x) * (HORIZONTE - y)) / (hasta - y);
        hasta = HORIZONTE;
      }
    }
    const u = fin - x,
      v = hasta - y,
      d = hypot(u, v);
    if (d < 1e-7) return;
    const g = (grosor * unidad) / d;
    matriz.set(u, v * g, 0, (x + fin) / 2, -v, u * g, 0, -(y + hasta) / 2, 0, 0, 1, -0.74, 0, 0, 0, 1);
    emitir(rectas, color);
  }
  function arco(p: PuntoCielo, r: number, desde: number, hasta: number, n: number, color: string, grosor = 1.5) {
    let a = { x: p.x + r * cos(desde), y: p.y + r * sin(desde) };
    for (let i = 1; i <= n; i++) {
      const ang = desde + ((hasta - desde) * i) / n;
      const b = { x: p.x + r * cos(ang), y: p.y + r * sin(ang) };
      linea(a, b, color, grosor);
      a = b;
    }
  }
  function aro(p: PuntoCielo, r: number, color: string) {
    if (p.y > HORIZONTE + 0.001) return;
    matriz.makeScale(r * unidad, r * unidad, 1).setPosition(p.x, -p.y, -0.713);
    emitir(aros, color);
  }
  function estrella(p: PuntoCielo, r: number, color: string) {
    if (p.y > HORIZONTE) return;
    matriz.makeScale(r * unidad, r * unidad, 1).setPosition(p.x, -p.y, -0.72);
    emitir(faros, color);
  }
  function rotulo(txt: string, p: PuntoCielo, dx: number, dy: number, k = 1) {
    let m = textos.get(txt);
    if (!m) {
      const w = txt.length > 1 ? 240 : 58;
      const { mapa, c } = textura(w, 58);
      c.font = 'bold 30px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const mitad = Math.ceil(Math.min(w / 2 - 2, c.measureText(txt).width / 2 + 14));
      c.beginPath();
      c.roundRect(w / 2 - mitad, 5, mitad * 2, 48, 15);
      c.fillStyle = '#071330e8';
      c.fill();
      c.fillStyle = txt === t.norte ? '#ffe9a4' : '#fff9e2';
      c.fillText(txt, w / 2, 31, w - 18);
      m = new T.Mesh(cuadro, new T.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false }));
      m.renderOrder = 9;
      textos.set(txt, m);
      escena.add(m);
    }
    m.visible = true;
    m.position.set(p.x + dx * unidad, -p.y - dy * unidad, 0.224);
    m.scale.set((txt.length > 1 ? 120 : 29) * unidad * k, 29 * unidad * k, 1);
  }
  function fijar() {
    for (const m of series) {
      if (!m.count) continue;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  return {
    borrar,
    linea,
    arco,
    aro,
    estrella,
    rotulo,
    fijar,
    soltar() {
      luces.dispose();
      for (const r of textos.values()) r.material.map?.dispose();
    },
  };
}
