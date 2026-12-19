import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { tallerDePiezas } from '../piezas';
import { NIVEL_MAR } from '../oleaje';
import { arena, CHARCA } from '../sitios/dunas-plano';
import type { Taller } from '../maqueta';
import { garcetas } from './garceta';
import { salpicaduras } from './agua';
import { alevin, contactos, CICLO, GARZAS, pescar, POSTURAS, type PuntoPesca } from './pesca';

function peces(destino: T.Group) {
  const grupo = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  p('#dde3cd', 0, 0, 0, 0.137, 0.063, 0.045, bola);
  p('#62959a', -0.003, 0.016, 0, 0.133, 0.043, 0.043, bola);
  for (const s of [-1, 1]) {
    p('#354556', 0.038, 0.015, s * 0.015, 0.017, 0.017, 0.013, bola);
    p('#c77847', -0.069, 0.012 * s, 0, 0.055, 0.021, 0.015, bola, 0, 0, -s * 0.44);
  }
  reunir(grupo, false);
  const base = grupo.children[0] as T.Mesh;
  const banco = new T.InstancedMesh(base.geometry, base.material, GARZAS.length);
  banco.instanceMatrix.setUsage(T.DynamicDrawUsage);
  banco.boundingSphere = new T.Sphere(new T.Vector3(-31.5, -0.4, 17), 8);
  destino.add(banco);
  const pez = new T.Object3D();
  pez.rotation.order = 'YXZ';
  return (g: PuntoPesca, i: number, t: number) => {
    const a = alevin(t),
      s = Math.sin(g.giro),
      c = Math.cos(g.giro);
    pez.position.set(g.x + c * a.x + s * a.z, NIVEL_MAR + a.y, g.z - s * a.x + c * a.z);
    pez.rotation.set(0, g.giro + a.giro, a.cabeceo);
    pez.updateMatrix();
    banco.setMatrixAt(i, pez.matrix);
    banco.instanceMatrix.needsUpdate = true;
  };
}

function ondas(destino: T.Group, audio?: Taller['audio']) {
  const sonido = salpicaduras(audio);
  const geo = new T.RingGeometry(0.942, 1, 39, 1).rotateX(-Math.PI / 2);
  const mat = new T.MeshBasicMaterial({ transparent: true, opacity: 0.57, depthWrite: false, blending: T.AdditiveBlending });
  const anillos = new T.InstancedMesh(geo, mat, 24);
  anillos.boundingSphere = new T.Sphere(new T.Vector3(-31.5, -0.4, 17), 8.35);
  anillos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  destino.add(anillos);
  const matriz = new T.Matrix4(),
    luz = new T.Color();
  // Guardar el origen de cada onda en el instante de contacto.
  const entradas = GARZAS.map(g => contactos(g, NIVEL_MAR));
  let n = 0;
  function mover(i: number, t: number) {
    for (const o of entradas[i]) {
      const k = (t - o.t) / 1.182;
      if (k < 0 || k >= 1) continue;
      const r = 0.036 + (o.motivo === 'punta' ? 0.539 : 0.307) * k;
      const b = (1 - k) ** 1.17;
      matriz.makeScale(r, 1, r * 0.91).setPosition(o.x, NIVEL_MAR + 0.009, o.z);
      anillos.setMatrixAt(n, matriz);
      anillos.setColorAt(n++, luz.setRGB(0.54 * b, 0.843 * b, 0.76 * b));
    }
  }
  function cerrar(noche: number) {
    anillos.count = n;
    anillos.instanceMatrix.needsUpdate = true;
    if (anillos.instanceColor) anillos.instanceColor.needsUpdate = true;
    iluminar(noche);
    n = 0;
  }
  function iluminar(noche: number) {
    mat.opacity = 0.62 - 0.386 * noche;
  }
  function sonar(desde: number, hasta: number) {
    // Solo se escucha el ejemplar que se observa en primer plano.
    for (const o of entradas[0]) {
      if (o.entra && desde % CICLO < o.t && o.t <= hasta % CICLO)
        sonido.sonar(o.motivo === 'punta' ? 'pico' : o.motivo === 'pez' ? 'salto' : 'paso');
    }
  }
  return { mover, cerrar, iluminar, sonar, callar: sonido.callar };
}

/** El rayo se prueba en el nivel exacto del agua y sólo sobre el fondo
 * sumergido. La lámina que sí se dibuja es el agua común de la costa. */
function zonaDeAgua(raiz: T.Group) {
  const zona = new T.Mesh(new T.PlaneGeometry(10.3, 17.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ visible: false }));
  zona.position.set(-30.45, NIVEL_MAR, 16.9);
  const lanzar = zona.raycast.bind(zona);
  zona.raycast = (rayo, puntos) => {
    const inicio = puntos.length;
    lanzar(rayo, puntos);
    for (let i = puntos.length - 1; i >= inicio; i--) {
      const { x, z } = puntos[i].point;
      if (arena(x, z) >= NIVEL_MAR) puntos.splice(i, 1);
    }
  };
  raiz.add(zona);
  return zona;
}

export function montarCharca(escena: T.Object3D, audio?: Taller['audio']) {
  const grupo = new T.Group();
  grupo.name = 'garcetas-de-la-charca';
  escena.add(grupo);
  const aves = garcetas(grupo),
    banco = peces(grupo),
    aros = ondas(grupo, audio);
  const superficies = [zonaDeAgua(grupo), ...aves.superficies];
  let reloj = 0,
    espera = 0,
    anterior = -1;
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle: Rincon['detalle'], noche: number, reverso: boolean) {
    const mirar = detalle?.tema === 'charca' && reverso ? detalle.vuelo : undefined;
    if (mirar && detalle) {
      if (!detalle.acercamiento) reloj = 0;
      if (!mirar.pausa) detalle.acercamiento = reducir ? 1 : Math.min(1, (detalle.acercamiento ?? 0) + dt / 1.316);
    }
    const antes = reloj;
    if (reducir) reloj = POSTURAS[mirar?.pose ?? 0];
    else if (!mirar?.pausa) reloj += dt * (mirar?.lento ? 0.234 : 1);
    if (mirar && !reducir && !mirar.pausa) aros.sonar(antes, reloj);
    else aros.callar();
    if (anterior === reloj) {
      aros.iluminar(noche);
      return;
    }
    espera += dt;
    if (!mirar && !reducir && Math.hypot(pos.x + 31, pos.z - 18) > 25 && espera < 0.106 && anterior >= 0) return;
    anterior = reloj;
    espera = 0;
    for (let i = 0; i < GARZAS.length; i++) {
      const g = GARZAS[i],
        q = pescar(g, (g.ritmo * reloj + g.fase) % CICLO, NIVEL_MAR);
      aves.mover(i, q);
      banco(g, i, q.t);
      aros.mover(i, q.t);
      if (!i && mirar && !reducir) mirar.pose = q.pose;
    }
    aros.cerrar(noche);
  }
  return { superficies, actualizar, callar: aros.callar };
}

/** Hojas reunidas en macollas. El mismo viento de las palmeras mueve
 * las puntas y deja las raíces en el terreno. */
export function orilla(t: Taller) {
  const { azar, pieza, fronda } = t,
    roca = t.formas.esfera;
  const brote = new T.ConeGeometry(0.5, 1, 4, 2).translate(0, 0.5, 0);
  const pos = brote.attributes.position;
  const tallos = Array.from({ length: 6 }, (_, i) => {
    const g = brote.clone();
    const p = g.attributes.position;
    const pesos = new Float32Array(p.count);
    const h = 0.98 - 0.117 * i;
    for (let k = 0; k < p.count; k++) {
      const u = pos.getY(k);
      p.setXYZ(k, pos.getX(k) * 0.067, u * h, pos.getZ(k) * 0.047 + (0.096 + 0.037 * i) * u * u);
      pesos[k] = 0.481 * u * h;
    }
    g.setAttribute('flexion', new T.BufferAttribute(pesos, 1));
    g.computeVertexNormals();
    return g;
  });
  const color = ['#85994c', '#5e8548', '#b9ac58', '#89a54c', '#c3944a'];
  // Traer el pie del junco al talud de fango sin ocupar el sendero seco.
  for (let i = 0; i < CHARCA.length; i++) {
    const [ax, az] = CHARCA[i],
      [bx, bz] = CHARCA[(i + 1) % CHARCA.length];
    const l = Math.hypot(bx - ax, bz - az),
      u = (bx - ax) / l,
      v = (bz - az) / l;
    for (let k = 0; k < l * 2.4; k++) {
      const s = azar(),
        x = ax + (bx - ax) * s + (azar() - 0.5) * 1.4,
        z = az + (bz - az) * s + (azar() - 0.5) * 1.4;
      if (z > 23.5) continue;
      const h = azar(),
        tono = azar(),
        a = azar() * 6.28,
        r = azar();
      const xx = x - 0.292 * v,
        zz = z + 0.292 * u;
      const y = arena(xx, zz);
      const cerca = Math.hypot(xx + 32.015, zz - 21.76);
      if (y < -0.82 || cerca < 0.83) continue;
      if (cerca > 1.993 || (y < -0.57 && cerca > 1.594)) {
        for (let j = 0; j < 7; j++) {
          const theta = a + 2.42 * j;
          const hoja = tallos[Math.min(5, Math.floor(j * 0.585 + 2 * h) + (cerca < 1.6 ? 3 : 0))];
          fronda(
            hoja,
            color[(j + Math.floor(tono * 5)) % 5],
            xx + 0.12 * Math.sin(theta),
            y - 0.067,
            zz + 0.12 * Math.cos(theta),
            theta,
          );
        }
      }
      if (zz > 23.124 || cerca < 1.16) continue;
      const radio = 0.094 + 0.118 * r;
      pieza(roca, tono > 0.38 ? '#876c50' : '#a48e67', xx, y - 0.093, zz, radio * 1.234, 0.12, radio, 0.276, a);
    }
    if (az > 23.8 && bz > 23.8) continue;
    for (let k = 0; k < l * 7; k++) {
      const d = (k + 0.5) / 7;
      const f = 0.756 + 0.122 * Math.sin(12.13 * k + i);
      const x = ax + d * u - f * v,
        z = az + d * v + f * u,
        y = arena(x, z);
      if (y < -0.855 || z > 23.8 || Math.hypot(x + 32.015, z - 21.76) < 0.393) continue;
      const r = 0.084 + 0.067 * (1 + Math.sin(k * 21.2 + i * 0.64));
      pieza(roca, ['#998863', '#5e6541', '#696844', '#9b7153'][k % 4], x, y - 0.068, z, r * 1.151, r * 0.571, r, 0.379, d);
    }
  }
  for (const g of [brote, ...tallos]) g.dispose();
}
