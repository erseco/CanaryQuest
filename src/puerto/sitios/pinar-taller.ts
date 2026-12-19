import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Sitio, Taller } from '../maqueta';

/** Conservar en una misma malla los paños de cal y las tejas de las dos
 * calles. Las puertas, rótulos y piezas que se pueden tocar van aparte. */
export function obras(t: Taller) {
  const { caja, poste } = t.formas;
  const hitos: NonNullable<Sitio['hitos']> = [];
  const recortables: T.MeshStandardMaterial[] = [];
  const paredes: T.BufferGeometry[] = [], faldones: T.BufferGeometry[] = [];
  function anadir(g: T.BufferGeometry, color: string, grupo = paredes) {
    const m = g.index ? g.toNonIndexed() : g;
    if (m !== g) g.dispose();
    m.deleteAttribute('uv');
    const rgb = new T.Color(color);
    const c = new T.BufferAttribute(new Float32Array(m.attributes.position.count * 3), 3);
    for (let i = 0; i < c.count; i++) c.setXYZ(i, rgb.r, rgb.g, rgb.b);
    m.setAttribute('color', c);
    grupo.push(m);
  }
  function cal(x: number, y: number, z: number, w: number, h: number, d: number, color = '#fffdf5') {
    anadir(new T.BoxGeometry(w, h, d).translate(x, y, z), color);
  }
  function cerrar() {
    for (const [grupo, origen, escala] of [[paredes, t.materiales.cal, 2.45], [faldones, t.materiales.teja, 1.935]] as const) {
      if (!grupo.length) continue;
      const material = origen.clone();
      material.vertexColors = true;
      material.side = T.DoubleSide;
      if (grupo === paredes) material.color.setRGB(1.37, 1.38, 1.46);
      const g = mergeGeometries(grupo);
      recortables.push(material);
      t.superficie(g, material, 0, 0, 0, 1, 1, 1, escala);
      g.dispose();
      grupo.forEach(m => m.dispose());
      grupo.length = 0;
    }
  }
  const bloque = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    t.pieza(caja, color, x, y, z, w, h, d);
  function barra(color: string, p: number[], q: number[], grueso: number) {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
    t.pieza(poste, color, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2,
      grueso, Math.hypot(dx, dy, dz), grueso, Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz)));
  }
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number, dos = false, tinte = '#fff4db', nombre?: string) {
    const largo = w >= d, a = Math.max(w, d) / 2, b = Math.min(w, d) / 2;
    const c = dos ? a : a - b;
    function pt(u: number, h: number, v: number) {
      return largo ? [x + u, y + h, z + v] : [x + v, y + h, z + u];
    }
    const p = pt(-a, 0, b), q = pt(a, 0, b), r = pt(a, 0, -b), s = pt(-a, 0, -b);
    const u = pt(-c, alto, 0), v = pt(c, alto, 0);
    function caras(ps: number[][], color: string, grupo: T.BufferGeometry[]) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute((largo ? ps : ps.reverse()).flat(), 3));
      g.computeVertexNormals();
      anadir(g, color, grupo);
    }
    caras([p,q,v, p,v,u, r,s,u, r,u,v], tinte, faldones);
    caras([q,r,v, s,p,u], dos ? '#fffdf8' : tinte, dos ? paredes : faldones);
    const caballete = '#c76b42';
    if (c > 0) barra(caballete, u, v, 0.155);
    if (!dos) for (const [pie, cima] of [[p,u], [q,v], [r,v], [s,u]]) barra(caballete, pie, cima, 0.132);
    if (nombre) tocar(nombre, '#723923', x, y - 0.072, z, w, 0.137, d);
    else bloque('#723923', x, y - 0.072, z, w, 0.137, d);
  }

  function marcar(nombre: string, objeto: T.Mesh) {
    const hito = hitos.find(h => h.nombre === nombre);
    if (hito) hito.superficies.push(objeto);
    else hitos.push({ nombre, superficies: [objeto] });
    const m = objeto.material;
    if (m instanceof T.MeshStandardMaterial && !recortables.includes(m)) recortables.push(m);
    return objeto;
  }
  function tocar(nombre: string, color: string, x: number, y: number, z: number, w: number, h: number, d: number,
    forma: T.BufferGeometry = caja) {
    const m = new T.MeshStandardMaterial({ color, roughness: 0.89 });
    return marcar(nombre, t.superficie(forma, m, x, y, z, w, h, d, 1));
  }
  function rotulo(nombre: string, letras: string, x: number, y: number, z: number, w: number, h: number,
    color: string, fondo: string, giro = 0, cursiva = false) {
    const lienzo = document.createElement('canvas');
    const ancho = lienzo.width = Math.min(1024, Math.round(112 * w / h));
    lienzo.height = 112;
    const c = lienzo.getContext('2d')!;
    c.fillStyle = fondo;
    c.fillRect(0, 0, ancho, 112);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = cursiva ? 'italic bold 90px Georgia, serif' : 'bold 73px sans-serif';
    c.fillStyle = color;
    c.fillText(letras, ancho / 2, 60, ancho - 12);
    const map = new T.CanvasTexture(lienzo);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshStandardMaterial({ map, roughness: 0.9 });
    const aviso = new T.Mesh(new T.PlaneGeometry(w, h), m);
    aviso.position.set(x, y, z);
    aviso.rotation.y = giro;
    aviso.receiveShadow = true;
    t.escena.add(aviso);
    return marcar(nombre, aviso);
  }
  return { t, hitos, recortables, cal, anadir, barra, bloque, tejado, cerrar, marcar, tocar, rotulo };
}

export type Obras = ReturnType<typeof obras>;
