import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { NIVEL_MAR } from '../oleaje';
import { GARZAS, PICO, type pescar, type PuntoPesca } from './pesca';

type Postura = ReturnType<typeof pescar>;
const blanco = '#fffcf3',
  plata = '#dce6e6',
  sombra = '#bdcbd3',
  negro = '#232330',
  oro = '#ffc533';

/** Pico hacia +x. La barriga se solapa con el arranque de la S y
 * las dos plumas de la nuca acompañan la inclinación de la cabeza. */
function plumaje(raiz: T.Group) {
  const cuerpo = new T.Group(),
    cabeza = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const ovalo = new T.SphereGeometry(0.5, 12, 8);
  const pluma = new T.SphereGeometry(0.5, 8, 5);
  p(plata, 0, 0, 0, 0.512, 0.254, 0.243, ovalo, 0, 0, 0.135);
  p(blanco, 0.107, 0.035, 0, 0.293, 0.277, 0.236, ovalo);
  for (const s of [-1, 1]) {
    p(sombra, -0.101, 0.022, s * 0.064, 0.436, 0.152, 0.156, ovalo, 0, 0, 0.215);
    p(blanco, -0.067, 0.057, s * 0.067, 0.391, 0.181, 0.143, ovalo, 0, 0, 0.227);
    for (let i = 0; i < 5; i++) {
      p(
        i % 2 ? plata : blanco,
        -0.172 + 0.026 * i,
        0.076 - 0.023 * i,
        s * (0.092 + 0.01 * i),
        0.368 - 0.035 * i,
        0.058,
        0.044,
        pluma,
        0,
        s * 0.081,
        0.25 + 0.012 * i,
      );
    }
    for (let i = 0; i < 3; i++)
      p(plata, 0.19 - 0.022 * i, 0.021, s * (0.046 + 0.016 * i), 0.049, 0.276, 0.037, pluma, 0, 0, -0.377);
    // Cola corta y plumas finas sobre el ala recogida.
    p(plata, -0.255, -0.026, s * 0.04, 0.225, 0.066, 0.073, pluma, 0, 0.12 * s, 0.127);
    p(blanco, -0.194, 0.101, s * 0.077, 0.379, 0.025, 0.023, pluma, 0, -0.17 * s, 0.239);
  }
  reunir(cuerpo, false);
  p(blanco, 0, 0, 0, 0.228, 0.151, 0.146, ovalo);
  p(plata, 0.028, -0.028, 0, 0.141, 0.097, 0.123, ovalo);
  const pico = new T.ConeGeometry(0.5, 1, 7);
  const raizPico = 0.071;
  p(negro, (PICO + raizPico) / 2, 0, 0, 0.067, PICO - raizPico, 0.053, pico, 0, 0, -Math.PI / 2);
  p('#59616b', 0.161, 0.013, 0, 0.023, 0.173, 0.038, pico, 0, 0, -Math.PI / 2 - 0.056);
  for (const s of [-1, 1]) {
    p('#9aa366', 0.073, -0.003, s * 0.043, 0.081, 0.033, 0.025, pluma, 0, s * 0.39, 0.112);
    p(oro, 0.038, 0.007, s * 0.065, 0.043, 0.045, 0.02, ovalo);
    p('#241924', 0.041, 0.008, s * 0.072, 0.025, 0.029, 0.012, ovalo);
    p('#fff', 0.046, 0.014, s * 0.078, 0.009, 0.009, 0.004, pluma);
    p(blanco, -0.146, 0.079, s * 0.034, 0.246, 0.012, 0.014, pluma, 0, 0.211 * s, -0.174);
    p(plata, -0.278, 0.086, s * 0.065, 0.164, 0.009, 0.009, pluma, 0, 0.087 * s, 0.149);
  }
  reunir(cabeza, false);
  pico.dispose();
  pluma.dispose();
  ovalo.dispose();
  raiz.add(cuerpo, cabeza);
  return { cuerpo, cabeza };
}

/** Dos tramos de longitud fija hasta el pie. La articulación visible
 * retrocede cuando el ave recoge la pata. */
function pata(raiz: T.Group) {
  const { pieza: p, reunir } = tallerDePiezas();
  const muslo = new T.Group(),
    cana = new T.Group(),
    pie = new T.Group();
  const palo = new T.CylinderGeometry(0.41, 0.5, 1, 6);
  p(negro, 0, 0.5, 0, 0.028, 1, 0.028, palo);
  p('#3d3843', 0, 1, 0, 0.041, 0.174, 0.041, palo);
  reunir(muslo, false);
  p(negro, 0, 0.5, 0, 0.023, 1, 0.023, palo);
  p('#afa13e', 0, 0.965, 0, 0.025, 0.087, 0.025, palo);
  reunir(cana, false);
  for (const a of [-0.67, 0.04, 0.68, Math.PI]) {
    const l = a === Math.PI ? 0.04 : 0.112;
    p(oro, Math.cos(a) * l * 0.48, 0.006, -Math.sin(a) * l * 0.48, l, 0.015, 0.013, undefined, 0, a);
  }
  reunir(pie, false);
  palo.dispose();
  raiz.add(muslo, cana, pie);
  function hueso(m: T.Group, x: number, y: number, u: number, v: number, z: number) {
    m.position.set(x, y, z);
    m.rotation.z = Math.atan2(x - u, v - y);
    m.scale.y = Math.hypot(u - x, v - y);
  }
  return {
    muslo,
    cana,
    pie,
    colocar(q: Postura, f: Postura['derecha'], longitud: number) {
      const a = q.x - 0.038,
        b = q.y - 0.089;
      const dx = f.x - a,
        dy = f.y - b;
      const d = Math.hypot(dx, dy);
      const m = Math.sqrt(Math.max(0, longitud * longitud - d * d * 0.25)) / d;
      const x = (a + f.x) * 0.5 + dy * m,
        y = (b + f.y) * 0.5 - dx * m;
      hueso(muslo, a, b, x, y, f.z);
      hueso(cana, x, y, f.x, f.y, f.z);
      pie.position.set(f.x, f.y, f.z);
      pie.rotation.z = -f.levanta * 0.452;
    },
  };
}

/** La sección del cuello sigue la tangente de una curva de Bézier entre
 * el pecho y la nuca. Mantener el mismo tubo y mover sólo sus vértices. */
function cuello(raiz: T.Group, g: PuntoPesca) {
  const n = 19,
    lados = 9;
  const geo = new T.BufferGeometry();
  const posicion = new T.BufferAttribute(new Float32Array((n + 1) * lados * 3), 3).setUsage(T.DynamicDrawUsage);
  const normal = new T.BufferAttribute(new Float32Array(posicion.array.length), 3).setUsage(T.DynamicDrawUsage);
  const indices: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < lados; j++) {
      const a = i * lados + j,
        b = i * lados + ((j + 1) % lados);
      indices.push(a, b, a + lados, b, b + lados, a + lados);
    }
  geo.setAttribute('position', posicion);
  geo.setAttribute('normal', normal);
  geo.setIndex(indices);
  geo.boundingSphere = new T.Sphere(new T.Vector3(0.29, 0.446, 0), 0.688);
  const tubo = new T.Mesh(geo, new T.MeshStandardMaterial({ color: blanco, roughness: 0.897 }));
  tubo.position.set(g.x, NIVEL_MAR, g.z);
  tubo.rotation.y = g.giro;
  raiz.add(tubo);
  const coseno = Array.from({ length: lados }, (_, j) => Math.cos((j * 2 * Math.PI) / lados));
  const seno = Array.from({ length: lados }, (_, j) => Math.sin((j * 2 * Math.PI) / lados));
  function mover(q: Postura) {
    const ax = q.x + 0.146,
      ay = q.y + 0.038;
    const bx = ax + 0.141 + 0.059 * q.ataque,
      by = ay + 0.207 - 0.255 * q.ataque - 0.049 * q.rasca;
    const dx = q.cabeza.x - 0.033,
      dy = q.cabeza.y - 0.008;
    const cx = dx - 0.201 + 0.081 * q.ataque,
      cy = dy - 0.057 + 0.19 * q.ataque;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = 1 - u;
      const x = v * v * v * ax + 3 * u * v * v * bx + 3 * u * u * v * cx + u * u * u * dx;
      const y = v * v * v * ay + 3 * u * v * v * by + 3 * u * u * v * cy + u * u * u * dy;
      const tx = v * v * (bx - ax) + 2 * u * v * (cx - bx) + u * u * (dx - cx);
      const ty = v * v * (by - ay) + 2 * u * v * (cy - by) + u * u * (dy - cy);
      const inv = 1 / Math.hypot(tx, ty),
        r = 0.037 + 0.063 * v ** 4 + 0.014 * u ** 5;
      for (let j = 0; j < lados; j++) {
        const k = i * lados + j,
          a = -ty * inv * coseno[j],
          b = tx * inv * coseno[j];
        posicion.setXYZ(k, x + r * a, y + r * b, r * seno[j]);
        normal.setXYZ(k, a, b, seno[j]);
      }
    }
    posicion.needsUpdate = normal.needsUpdate = true;
  }
  return { tubo, mover };
}

/** Una tirada para todos los cuerpos, otra para las cabezas y tres
 * para las seis patas. La pose se calcula en el eje de cada ave. */
export function garcetas(raiz: T.Group) {
  const modelo = new T.Group();
  const { cuerpo, cabeza } = plumaje(modelo);
  const { muslo, cana, pie, colocar } = pata(modelo);
  const cuellos = GARZAS.map(g => cuello(raiz, g));
  function copias(grupo: T.Group, n: number = GARZAS.length) {
    const base = grupo.children[0] as T.Mesh;
    const m = new T.InstancedMesh(base.geometry, base.material, n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.receiveShadow = true;
    // Las tres garcetas sólo dan dos pasos a lo largo de la orilla.
    m.boundingSphere = new T.Sphere(new T.Vector3(-31.5, -0.4, 17), 7.569);
    raiz.add(m);
    return m;
  }
  const plumas = copias(cuerpo),
    caras = copias(cabeza),
    altos = copias(muslo, 6),
    bajos = copias(cana, 6),
    pies = copias(pie, 6);
  const partes = [plumas, caras, altos, bajos, pies];
  function mover(i: number, q: Postura) {
    const g = GARZAS[i];
    modelo.position.set(g.x, NIVEL_MAR, g.z);
    modelo.rotation.y = g.giro;
    cuerpo.position.set(q.x, q.y, 0);
    cuerpo.rotation.z = q.giro;
    cabeza.position.set(q.cabeza.x, q.cabeza.y, 0);
    cabeza.rotation.z = q.cabeza.giro;
    modelo.updateMatrixWorld(true);
    plumas.setMatrixAt(i, cuerpo.matrixWorld);
    caras.setMatrixAt(i, cabeza.matrixWorld);
    for (let j = 0; j < 2; j++) {
      colocar(q, j === 0 ? q.derecha : q.izquierda, i === 0 ? 0.243 : 0.281);
      muslo.updateMatrixWorld(true);
      cana.updateMatrixWorld(true);
      pie.updateMatrixWorld(true);
      altos.setMatrixAt(2 * i + j, muslo.matrixWorld);
      bajos.setMatrixAt(2 * i + j, cana.matrixWorld);
      pies.setMatrixAt(2 * i + j, pie.matrixWorld);
    }
    cuellos[i].mover(q);
    for (const m of partes) m.instanceMatrix.needsUpdate = true;
  }
  return { superficies: [...partes, ...cuellos.map(c => c.tubo)], mover };
}
