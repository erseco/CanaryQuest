import * as T from 'three';
import type { Taller } from '../maqueta';
import { alturaPaseo, transitable } from '../paseo';

type Punto = [number, number, number];

/** Tierra apisonada, musgo y hojas entre la Laguna Grande y el til. La trocha
 * clara dibuja el recorrido y deja la anchura del suelo jugable intacta. */
export function sotobosque(t: Taller, altura: (x: number, z: number) => number) {
  let semilla = 3737;
  const azar = () => (semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0) / 4294967296;
  const vertices: number[] = [], colores: number[] = [];
  const color = (s: string) => new T.Color(s);
  function cara(a: Punto, b: Punto, c: Punto, uno: T.Color, dos = uno, tres = uno) {
    vertices.push(...a, ...b, ...c);
    colores.push(uno.r, uno.g, uno.b, dos.r, dos.g, dos.b, tres.r, tres.g, tres.b);
  }
  const hojaSeca = ['#d58437', '#c69943', '#ad5b34', '#e3b954', '#ba532b'].map(color);
  const hojarasca = color('#674433'), camino = color('#c98e58'), bosque = color('#a57254');
  const sombra = color('#426036'), hierba = color('#9aa54c'), luz = color('#f4bd6f');
  const cota = (x: number, z: number) => alturaPaseo(x, z, 'garajonay');
  const suave = T.MathUtils.smoothstep;
  function colorSuelo([x, , z]: Punto) {
    const claro = z >= -8;
    const grano = Math.sin(x * 2.4 + z) + Math.cos(z * 2.2 - x) + 1.4 * (azar() - 0.5);
    const mancha = Math.sin(x * 0.75 + z * 0.54) + Math.cos(x * 0.3 - z * 0.85);
    const sol = suave(mancha + grano * 0.27, 0.6, 2.6);
    let hierbas: number, senda: number;
    if (claro) {
      // Desde el aparcamiento hasta la maestra y la bajada al norte.
      const borde = Math.max(Math.abs(x + 23) / 11, Math.abs(z + 1) / 7);
      const giro = Math.min(1, Math.max(0, (-x - 15) / 6));
      const paso = Math.abs(z + 1.2 + giro * giro * 5.1) / (1 + giro);
      senda = Math.min(paso, Math.hypot(x + 22.1, z + 6.5), Math.abs(x + 20.25) + Math.max(0, z + 6));
      hierbas = suave(borde + mancha * 0.13 + grano * 0.07, 0.41, 0.92);
    } else if (z < -24) {
      senda = Math.min(Math.abs(z + 28 + Math.sin(x * 0.5) * 0.6),
        Math.abs(x + 20.25) + Math.max(0, -z - 28));
      hierbas = suave(senda + mancha * 0.4 + grano * 0.23, 1, 3.2);
    } else {
      senda = Math.abs(x + 20.25 + 0.24 * Math.sin(z));
      hierbas = suave(senda + grano * 0.13, 1.1, 2);
    }
    const margen = suave(senda + 0.18 * grano, 0.4, claro ? 2.4 : 1.8);
    const tono = (claro ? camino : bosque).clone().lerp(hojarasca, margen * (claro ? 0.52 : 0.7));
    tono.lerp(claro ? hierba : sombra, hierbas * margen);
    const alPie = suave(Math.hypot(x + 11, z + 29), 1.1, 3);
    return tono.lerp(luz, sol * 0.39).multiplyScalar((0.89 + 0.055 * grano) * (0.54 + 0.46 * alPie));
  }
  function suelo(x0: number, x1: number, z0: number, z1: number, nx: number, nz: number) {
    let antes: { p: Punto; c: T.Color }[] = [];
    for (let j = 0; j <= nz; j++) {
      const fila: typeof antes = [];
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (x1 - x0) * (i + (i && i < nx ? (azar() - 0.5) * 0.44 : 0)) / nx;
        const z = z0 + (z1 - z0) * (j + (j && j < nz ? (azar() - 0.5) * 0.44 : 0)) / nz;
        const p: Punto = [x, cota(x, z) + 0.006, z];
        const d = { p, c: colorSuelo(p) };
        if (j && i) {
          const a = antes[i - 1], b = antes[i], c = fila[i - 1];
          cara(a.p, c.p, b.p, a.c, c.c, b.c);
          cara(d.p, b.p, c.p, d.c, b.c, c.c);
        }
        fila.push(d);
      }
      antes = fila;
    }
  }
  suelo(-34, -12, -8, 6, 38, 24);
  suelo(-22, -18.5, -24, -8, 8, 28);
  suelo(-26, -8, -32, -24, 32, 16);

  // Las hojas conservan una arista a lo largo del nervio central.
  for (let i = 0; i < 510; i++) {
    const x = -34 + azar() * 26, z = -32 + azar() * 38;
    if (!transitable(x, z, 'garajonay')) continue;
    const a = azar() * Math.PI * 2, l = 0.056 + azar() * 0.1;
    const p = (u: number, v: number, dy: number): Punto => {
      const xp = x + l * (Math.cos(a) * u - Math.sin(a) * v);
      const zp = z + l * (Math.sin(a) * u + Math.cos(a) * v);
      return [xp, cota(xp, zp) + 0.016 + dy, zp];
    };
    const c = hojaSeca[i % hojaSeca.length];
    const raiz = p(-1, 0, 0.005), punta = p(1, 0, 0.025);
    cara(raiz, p(0, 0.42, 0), punta, c);
    cara(raiz, punta, p(0, -0.42, 0), c.clone().multiplyScalar(0.68));
  }

  // Frondas de helecho a ambos lados de la baranda y bajo las raíces del til.
  const env = color('#397043'), haz = color('#8cbd44'), brote = color('#c3d95a');
  function helecho(x: number, y: number, z: number, s: number) {
    for (let j = 0; j < 5; j++) {
      const ang = j * 1.257 + azar() * 0.72, h = s * (0.69 + azar() * 0.45);
      const dx = Math.cos(ang) * s, dz = Math.sin(ang) * s;
      const p = (u: number, v = 0): Punto =>
        [x + dx * u - dz * v, y + h * (1.66 * u - 1.36 * u * u + Math.abs(v) * 0.19), z + dz * u + dx * v];
      const tono = j % 2 ? env : haz;
      for (let k = 0; k < 4; k++) {
        const u = k * 0.19, w = (1 - 0.15 * k) * 0.17;
        const a = p(u), b = p(u + 0.2);
        for (const lado of [1, -1]) {
          cara(a, p(u + 0.24, w * lado), b, env, k === 3 ? brote : haz, tono);
        }
      }
      cara(p(0.71), p(0.82, 0.06), p(1), tono, haz, brote);
    }
  }
  for (let i = 0; i < 56; i++) {
    const z = -24.3 + azar() * 16;
    const x = i % 2 ? -22.45 - azar() * 1.4 : -18.05 + azar() * 1.4;
    helecho(x, altura(x, z), z, 0.6 + azar() * 0.67);
  }
  for (let i = 0; i < 42; i++) {
    const x = -26 + azar() * 18, z = i % 2 ? -32 - azar() * 1.2 : -23.6 + azar() * 0.6;
    if (x > -23 && x < -17.5 && z > -26) continue;
    helecho(x, altura(x, z), z, 0.69 + azar() * 0.87);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    helecho(-11 + Math.sin(a) * 1.08, -1.5, -29 + Math.cos(a) * 1.08, 0.72 + azar() * 0.35);
  }

  // Taludes vistos entre los troncos, sobre el mar de nubes. Sólo se elevan
  // al norte del corazón, dejando abierta la vista desde el Alto al Teide.
  const { pieza, formas: { esfera, caja, poste } } = t;
  const verdes = ['#377252', '#43674e', '#214838', '#4b7742', '#668c4b'];
  for (let fila = 0; fila < 3; fila++) {
    for (let i = 0; i < 32; i++) {
      const x = -46 + i * 1.99 + azar(), z = -36.3 - fila * 5 - azar() * 2;
      const y = -1.6 + 1.9 * fila + 1.2 * Math.cos(x * 0.4) + 1.4 * azar();
      pieza(esfera, verdes[(i + 2 * fila) % 4], x, y - 4.5, z, 3.4, 6, 4.2, 0, azar());
      pieza(esfera, verdes[(i + fila) % 5], x, y + 0.48, z, 2.4, 1.55, 2.2, 0, azar());
    }
  }

  // Ribera irregular de matas y piedras en las transiciones de la explanada.
  for (let i = 0; i < 134; i++) {
    const lado = i % 2 ? 1 : -1;
    const x = i < 85 ? -34 + azar() * 22 : -23 + lado * (11.26 + azar() * 0.42);
    const z = i < 85 ? -1 + lado * (7.21 + azar() * 0.45) : -8 + azar() * 14;
    if (transitable(x, z, 'garajonay') || Math.abs(z + 1.25) < 2.2 && x > -14) continue;
    const r = 0.33 + azar() * 0.64;
    const tono = i % 4 ? verdes[2 + i % 3] : '#8b8263';
    pieza(esfera, tono, x, altura(x, z) - 0.03, z, r, r * 0.38, r * 0.82, 0, azar() * 3);
    if (i % 5 === 0) helecho(x, altura(x, z), z, r);
  }
  for (const z of [-5.9, 3.9]) {
    for (const s of [-1, 1]) {
      const x = -13.5 + s * 0.48;
      pieza(caja, '#f2dab0', x, 0.48, z + 1.3, 0.24, 0.14, 0.05);
      pieza(caja, '#d5573b', x, 0.48, z - 1.3, 0.24, 0.14, 0.05);
      for (const u of [-0.85, 0.85]) {
        pieza(poste, '#a9987a', -13.5 + s * 0.706, 0.22, z + u, 0.2, 0.03, 0.2, 0, 0, Math.PI / 2);
      }
    }
    pieza(caja, '#39303a', -13.5, 0.27, z + 1.314, 1.25, 0.115, 0.07);
    pieza(caja, '#f7e5cd', -13.5, 0.3, z + 1.36, 0.34, 0.09, 0.016);
    pieza(caja, '#49605d', -13.5, 0.815, z + 0.848, 1.04, 0.29, 0.05);
    pieza(caja, '#49605d', -13.5, 0.815, z - 0.55, 1.04, 0.29, 0.05);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide });
  const firme = t.superficie(geo, material, 0, 0, 0, 1, 1, 1, 1);
  firme.name = 'Hojarasca y helechos';
  firme.castShadow = false;
  geo.dispose();

  // Una sola malla móvil. Las hojas se mecen, dan media vuelta y se pierden
  // entre la hojarasca. Al reaparecer arriba aún tienen tamaño cero.
  const copos = Array.from({ length: 34 }, (_, i) => {
    const x = i < 10 ? -27 + 10 * azar() : i < 20 ? -23 + azar() * 5 : -24 + azar() * 15;
    const z = i < 10 ? -8 + 5.5 * azar() : i < 20 ? -24 + azar() * 16 : -32 + azar() * 8;
    return { x, z, y: cota(x, z), inicio: azar(), periodo: 6 + azar() * 7, largo: 0.08 + azar() * 0.115 };
  });
  const a = new T.BufferAttribute(new Float32Array(copos.length * 18), 3);
  const c = new T.BufferAttribute(new Float32Array(copos.length * 18), 3);
  copos.forEach((_, i) => {
    const tono = hojaSeca[i % hojaSeca.length];
    for (let j = 0; j < 6; j++) c.setXYZ(i * 6 + j, tono.r, tono.g, tono.b);
  });
  const hojas = new T.BufferGeometry();
  hojas.setAttribute('position', a);
  hojas.setAttribute('color', c);
  const vuelo = new T.Mesh(hojas, material);
  vuelo.name = 'Hojas en el aire';
  vuelo.frustumCulled = false;
  t.escena.add(vuelo);
  return (tiempo: number, pos: T.Vector3, reducir: boolean) => {
    vuelo.visible = !reducir && pos.x < 4 && pos.z < 11;
    if (!vuelo.visible) return;
    copos.forEach((hoja, i) => {
      const u = (tiempo / hoja.periodo + hoja.inicio) % 1;
      const giro = 2 * tiempo + i * 0.71;
      const l = hoja.largo * suave(Math.min(u, 1 - u), 0, 0.13);
      const x = hoja.x + Math.cos(giro * 0.55) * 0.61 + 2.2 * u;
      const y = hoja.y + (1 - u) * 6.1 + 0.14 * Math.sin(giro * 1.48);
      const z = hoja.z + 0.86 * Math.sin(giro * 0.41);
      const dx = Math.cos(giro) * l, dz = Math.sin(giro) * l, dy = Math.sin(2.4 * giro) * l * 0.58;
      const k = i * 6;
      a.setXYZ(k, x - dx, y - dy, z - dz);
      a.setXYZ(k + 1, x - dz * 0.4, y - l * 0.14, z + dx * 0.4);
      a.setXYZ(k + 2, x + dx, y + dy, z + dz);
      a.setXYZ(k + 3, x + dx, y + dy, z + dz);
      a.setXYZ(k + 4, x + dz * 0.4, y - l * 0.14, z - dx * 0.4);
      a.setXYZ(k + 5, x - dx, y - dy, z - dz);
    });
    a.needsUpdate = true;
    hojas.computeVertexNormals();
  };
}
