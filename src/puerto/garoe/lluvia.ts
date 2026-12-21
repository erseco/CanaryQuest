import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { GAROE } from '../../data/dialogos';
import { TARIMA } from '../sitios/garoe-plano';

const { cos, sin, PI, min, max } = Math;
const r = T.MathUtils.smoothstep;
const ciclo = 3.786,
  libre = 2.984;
export function goteo(t: number) {
  const u = t % ciclo,
    caida = max(0, u - libre),
    peso = r(u, 0.47, libre - 0.057);
  const balanceo = 0.043 * sin(3.783 * t) + 0.021 * cos(t * 5.639);
  const bote = caida > 0 ? 0.063 * cos(caida * 25) * Math.exp(-6 * caida) : 0;
  const movimiento = balanceo + 0.063 * (caida ? 0 : peso) + bote;
  const salida = libre + t - u;
  const despegue = 0.043 * sin(3.783 * salida) + 0.021 * cos(salida * 5.639) + 0.063;
  const a = caida ? despegue : movimiento;
  const x = 10.918 - 0.563 * cos(a) + 0.246 * sin(a),
    y = 5.498 - 0.246 * cos(a) - 0.563 * sin(a);
  return { x, y: y - 0.027 - 0.017 * peso - 4.905 * caida * caida, z: 7.426, movimiento, caida, peso };
}
const v = new T.Vector3();
function superficie(u: number, w: number) {
  const ancho = (0.118 + 0.071 * u) * Math.sin(Math.PI * Math.pow(u, 0.813));
  const x = -0.563 * u + 0.022 * ancho * w;
  const y = -0.246 * u + 0.091 * sin(u * PI) - w * ancho * 0.693 - 0.29 * ancho * Math.abs(w);
  return v.set(x, y, -0.136 * u + w * ancho);
}
function lamina() {
  const p: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const claro = new T.Color('#83bf45'),
    oscuro = new T.Color('#176737'),
    tono = new T.Color();
  function vertice(u: number, w: number, nervio = false) {
    const b = superficie(u, w);
    p.push(b.x, b.y + (nervio ? 0.002 : 0), b.z);
    tono.copy(oscuro).lerp(claro, nervio ? 0.814 : 0.276 * (1 - w) + 0.111 * cos(18 * u + w));
    col.push(tono.r, tono.g, tono.b);
  }
  for (let i = 0; i < 31; i++) {
    for (let j = 0; j <= 8; j++) {
      vertice(i / 30, (j - 4) * 0.25, j === 4);
      if (i && j) {
        const q = i * 9 + j;
        idx.push(q - 10, q - 1, q, q - 10, q, q - 9);
      }
    }
  }
  for (const lado of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const u = 0.062 + i * 0.106;
      for (let j = 0; j <= 8; j++) {
        const t = j / 8,
          q = p.length / 3,
          m = u + 0.188 * t + 0.021 * sin(t * PI);
        vertice(m, lado * t * 0.937, true);
        vertice(m + 0.0092 * (1 - t), lado * t * 0.937, true);
        if (j) idx.push(q - 2, q, q - 1, q - 1, q, q + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function lluvia(o: Obras) {
  const { escena, azar } = o.t,
    nombre = GAROE.hoja.nombre;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.371 });
  const grupo = new T.Group();
  grupo.position.set(10.918, 5.498, 7.562);
  escena.add(grupo);
  const hoja = new T.Mesh(lamina(), mat);
  grupo.add(hoja);
  o.marcar(nombre, hoja);
  for (const [a, b, c, k] of [
    [-0.157, -1.23, -0.163, 0.741],
    [-0.341, 0.847, -0.152, 0.836],
    [-0.149, 1.598, -0.447, 0.568],
  ]) {
    const segunda = new T.Mesh(hoja.geometry, mat);
    segunda.rotation.set(a, b, c);
    segunda.scale.setScalar(k);
    grupo.add(segunda);
    o.marcar(nombre, segunda);
  }
  const cristal = new T.MeshStandardMaterial({ color: '#7ad9e3', emissive: '#346671', roughness: 0.173 });
  const punto = new T.MeshBasicMaterial({ color: '#fcffff' });
  const esfera = new T.SphereGeometry(1, 13, 9);
  const gota = new T.Mesh(esfera, cristal);
  const luz = new T.Mesh(esfera, punto);
  luz.scale.set(0.276, 0.189, 0.236);
  luz.position.set(0.261, 0.381, -0.857);
  gota.add(luz);
  escena.add(gota);
  o.marcar(nombre, gota);
  const motas = new T.InstancedMesh(esfera, cristal, 13);
  const brillos = new T.InstancedMesh(esfera, punto, 13);
  grupo.add(motas, brillos);
  const m = new T.Matrix4();
  const lluvia = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshStandardMaterial({ color: '#d2f3e5', emissive: '#678986', roughness: 0.193 }),
    47,
  );
  escena.add(lluvia);
  lluvia.frustumCulled = false;
  const focos = Array.from({ length: 47 }, () => {
    const a = azar() * PI * 2,
      d = 1.1 + azar() * 2.662;
    return [12.481 + d * cos(a), 5.933 + azar() * 2.734, 8.448 + d * sin(a), azar() * 0.941 + 1.228, azar() * 6.283];
  });
  return (t: number) => {
    const g = goteo(t);
    grupo.rotation.z = g.movimiento;
    gota.position.set(g.x, g.y, g.z);
    const radio = 0.006 + 0.027 * g.peso;
    gota.visible = g.y > TARIMA;
    gota.scale.set(radio, radio * (1.027 + 0.414 * g.peso + 0.53 * min(1, g.caida * 14)), radio);
    for (let i = 0; i < 13; i++) {
      const a = ((t + 0.741 * i) % ciclo) / ciclo,
        u = 0.05 + 0.914 * r(a, 0.072, 1);
      const b = superficie(u, sin(i * 3.68) * 0.83 * (1 - a));
      const d = (0.004 + 0.009 * sin(PI * a)) * (i % 3 ? 0.78 : 1);
      m.makeScale(d, d * 0.812, d).setPosition(b.x, b.y + d * 0.72, b.z);
      motas.setMatrixAt(i, m);
      m.makeScale(d * 0.28, d * 0.26, d * 0.28).setPosition(b.x + 0.26 * d, b.y + 1.147 * d, b.z - 0.728 * d);
      brillos.setMatrixAt(i, m);
    }
    motas.instanceMatrix.needsUpdate = brillos.instanceMatrix.needsUpdate = true;
    for (const [i, [x, h, z, l, f]] of focos.entries()) {
      const a = (t + f) % l,
        y = h - 4.905 * a * a;
      const d = y < TARIMA || a < 0.065 ? 0 : 0.012 + (0.009 * (i % 4)) / 3;
      m.makeScale(d, d * (1.051 + 2.617 * a), d).setPosition(x - 0.044 * a, y, z);
      lluvia.setMatrixAt(i, m);
    }
    lluvia.instanceMatrix.needsUpdate = true;
    return g;
  };
}

/** Bancos de bruma en los pliegues del norte. Las pequeñas veladuras
 * del fondo del risco dejan libres las dos ramas que se miran de cerca. */
export function alisio(o: Obras) {
  const n = document.createElement('canvas');
  n.width = 256;
  n.height = 128;
  const c = n.getContext('2d')!,
    nube = c.createImageData(256, 128);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 256; x++) {
      const j = 4 * (y * 256 + x);
      const u = x / 127.5 - 1,
        v = y / 63.5 - 1;
      const costa = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v);
      const velo =
        (0.841 + 0.141 * cos(u * 9 - v * 4) + 0.091 * sin(u * 21 + v * 5)) *
        (1 - r(Math.abs(v + 0.156 * sin(8 * u)), 0.132, 1));
      nube.data[j] = 249;
      nube.data[j + 1] = 253;
      nube.data[j + 2] = 248;
      nube.data[j + 3] = 255 * costa ** 1.254 * velo;
    }
  c.putImageData(nube, 0, 0);
  const mapa = new T.CanvasTexture(n);
  mapa.colorSpace = T.SRGBColorSpace;
  const g = new T.PlaneGeometry(1, 1);
  const bancos = Array.from({ length: 11 }, (_, i) => {
    const cerca = i > 7;
    const velo = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.32,
        side: T.DoubleSide,
        map: mapa,
        depthWrite: false,
        forceSinglePass: true,
      }),
    );
    velo.scale.set(cerca ? 9.12 : 31.46, cerca ? 3.11 : 8.245, 1);
    velo.rotation.y = cerca ? (i - 9) * 0.473 : sin(i * 1.629) * 0.615;
    o.t.escena.add(velo);
    return velo;
  });
  return (t: number, noche: number) => {
    for (const [i, v] of bancos.entries()) {
      const cerca = i > 7,
        q = 0.137 * t + i * 2.613;
      const k = cerca ? 0.113 : 0.463;
      v.material.opacity = k * (0.77 + 0.22 * sin(0.19 * t + i * 4.131)) * (1 - 0.768 * noche);
      if (cerca)
        v.position.set(12.37 + 3.26 * (i - 9) + 1.143 * cos(q), 5.921 + 1.28 * sin(q * 0.741), 10.216 + 1.37 * cos(q));
      else
        v.position.set(
          -24.718 + 8.318 * i + 8.311 * cos(q),
          8.281 + 2.18 * cos(q * 0.913),
          -25.738 - 4.682 * sin(2.917 * i) + 5.11 * sin(q),
        );
    }
  };
}

/** Un claro en la copa. Una sola luz local, sin mapa de sombras.
 * Los haces estrechos se disuelven antes de tocar el suelo. */
export function claro(o: Obras) {
  const luz = new T.PointLight(0xffe6aa, 0, 9.87, 2);
  luz.position.set(13.496, 5.593, 4.351);
  o.t.escena.add(luz);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const b = c.getContext('2d')!,
    im = b.createImageData(128, 256);
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 128; x++) {
      const j = (128 * y + x) * 4,
        v = y / 255,
        u = (x / 63.5 - 1) / (0.489 + v * 0.48);
      const centro = 1 - r(Math.abs(u), 0.09, 1);
      const fuerza = centro * r(v, 0.013, 0.284) * (1 - r(v, 0.312, 1));
      im.data[j] = 255;
      im.data[j + 1] = 243;
      im.data[j + 2] = 188;
      im.data[j + 3] = fuerza * 255;
    }
  b.putImageData(im, 0, 0);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.146,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    blending: T.AdditiveBlending,
  });
  const g = new T.PlaneGeometry(1, 1);
  for (const [x, y, z, w, l] of [
    [15.258, 7.357, 6.331, 2.38, 10.1],
    [14.373, 6.911, 6.891, 0.864, 8.05],
    [10.297, 6.724, 8.318, 0.684, 7.41],
  ]) {
    const f = new T.Mesh(g, mat);
    f.position.set(x, y, z);
    f.scale.set(w, l, 1);
    f.rotation.set(0.113, 0.084, 0.381);
    o.t.escena.add(f);
  }
  return (t: number, noche: number) => {
    const dia = (1 - noche) * (0.904 + 0.062 * sin(t * 0.718) + 0.033 * cos(t * 1.917));
    luz.intensity = 19.31 * dia;
    mat.opacity = dia * 0.164;
    luz.visible = dia > 0.008;
  };
}
