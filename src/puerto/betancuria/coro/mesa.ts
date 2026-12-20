import * as T from 'three';
import { MAX_ARENA, type VozBarro } from '../../../sistemas/VozBarro';
import { desmontarPiezas, tallerDePiezas } from '../../piezas';
import { banco } from './logia';
import { pajaro } from './pajaros';
import { loza, relleno } from './ceramica';

type Marco = { x: number; y: number; w: number; h: number };
const { PI, cos, sin, log, min, max, hypot } = Math;
const inclinacion = 0.214;
const paso = 1.56;
const altura = (f: number) => 0.586 + (1.414 * log(1 - f)) / log(1 - MAX_ARENA);
const eje = (i: number) => paso * (i - 1);
const ESCALON = 1.316,
  FONDO = -0.834;

function peana() {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const g = new T.Group();
  p('#643227', 0, 0.651, 0, 0.953, 1.287, 0.775);
  p('#8c492c', 0, 0.63, 0.36, 0.91, 1.123, 0.103);
  p('#4d2530', 0, 0.665, 0.398, 0.796, 0.853, 0.093);
  p('#136866', 0, 0.655, 0.422, 0.727, 0.803, 0.068);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    p(i % 2 ? '#ffcd70' : '#f89235', 0.167 * cos(a), 0.664 + 0.167 * sin(a), 0.46, 0.29, 0.098, 0.067, bola, 0, 0, a);
  }
  p('#ffcf7e', 0, 0.664, 0.489, 0.119, 0.119, 0.042, bola);
  p('#482029', 0, 0.098, 0, 1.018, 0.132, 0.908);
  p('#ffe27d', 0, 0.184, 0, 1.058, 0.032, 0.939);
  p('#f3af52', 0, 1.153, 0, 1.092, 0.039, 0.934);
  p('#8f492f', 0, 1.245, 0, 1.287, 0.142, 1.186);
  p('#115353', 0, 1.319, 0, 1.256, 0.013, 1.134);
  reunir(g, false);
  cubo.dispose();
  bola.dispose();
  g.position.z = FONDO;
  return g;
}

export function colocarBanco(afinando: boolean, m: Marco) {
  const escalon = !afinando && m.w < m.h * 1.151;
  const k = max(
    1,
    min(m.w / (afinando ? 2.894 : escalon ? 3.533 : 4.956), m.h / (afinando ? 2.784 : escalon ? 3.849 : 2.536)),
  );
  const centro = afinando ? 1.074 : escalon ? 1.619 : 0.936;
  return { ...m, k, centro, escalon };
}

export function mesa() {
  const escena = new T.Scene();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 45);
  const patio = banco(escena);
  const base = peana();
  escena.add(base);
  const azul = pajaro(true),
    dorado = pajaro(false);
  escena.add(azul.soporte, azul.cuerpo, dorado.soporte, dorado.cuerpo);
  const vasos = [0, 1, 2].map(i => {
    const a = loza(i, true),
      entero = loza(i, false);
    const llenar = relleno(i, a.grupo);
    entero.grupo.name = 'replica-' + i;
    a.grupo.position.set(0, 0.101, 0);
    escena.add(a.grupo, entero.grupo);
    const anillo = new T.Mesh(new T.TorusGeometry(0.564, 0.023, 6, 40), new T.MeshBasicMaterial({ color: '#fff4a8' }));
    anillo.rotation.x = -PI / 2;
    const marca = new T.Mesh(new T.CircleGeometry(0.483, 36), new T.MeshBasicMaterial({ color: '#0d2934' }));
    marca.rotation.x = -PI / 2;
    marca.position.x = 0.049;
    const eco = new T.Mesh(
      new T.TorusGeometry(0.263, 0.028, 5, 24),
      new T.MeshBasicMaterial({ color: '#fff3ae', transparent: true, opacity: 0.91 }),
    );
    eco.rotation.x = -PI / 2;
    escena.add(anillo, marca, eco);
    return { a, entero, llenar, anillo, marca, eco };
  });
  const linea = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1.757, 6), new T.MeshBasicMaterial({ color: '#fff5aa' }));
  linea.rotation.z = PI / 2;
  escena.add(linea);
  const polvo = new T.InstancedMesh(new T.IcosahedronGeometry(0.016, 0), new T.MeshStandardMaterial({ color: '#ffe69b' }), 42);
  polvo.frustumCulled = false;
  const transformacion = new T.Matrix4();
  escena.add(polvo);
  let marco = colocarBanco(true, { x: 0, y: 0, w: 1, h: 1 });
  let alturaGuia = 0;
  function dibujo(j: VozBarro, w: number, h: number, m: Marco, reducida: boolean) {
    const af = j.afinando;
    marco = colocarBanco(af, m);
    const { x, y, k, centro } = marco;
    camara.position.set(0, centro + 9 * sin(inclinacion), 9 * cos(inclinacion));
    camara.lookAt(0, centro, 0);
    camara.left = -x / k;
    camara.right = (w - x) / k;
    camara.top = y / k;
    camara.bottom = (y - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    const t = reducida ? 0 : j.tiempo;
    patio(t, reducida);
    base.visible = marco.escalon;
    azul.cuerpo.visible = azul.soporte.visible = dorado.cuerpo.visible = dorado.soporte.visible = af;
    linea.visible = j.coincide;
    polvo.visible = af && !reducida && j.cayendo > 0;
    if (af) {
      alturaGuia = altura(j.meta);
      const cambio = reducida ? 0 : min(1, 6 * j.cayendo);
      azul.animar(altura(j.arena), t, cambio, 0);
      dorado.animar(alturaGuia, t, reducida ? 0 : j.pulso, reducida ? 0 : j.pulso);
      linea.position.set(0, alturaGuia - 0.183, -0.833);
    }
    for (const [i, v] of vasos.entries()) {
      const { a, entero, marca, anillo, eco } = v;
      const actual = i === j.indice;
      a.grupo.visible = af && i === j.fase;
      entero.grupo.visible = !af;
      const suena = actual && j.pulso > 0 && !af;
      const guia = !af && !j.fin && j.guiada && !j.cantando && i === j.sugerencia;
      const tarima = marco.escalon && i === 1;
      const cx = af ? 0 : marco.escalon ? 0.914 * (i - 1) : eje(i);
      const cy = tarima ? ESCALON : 0;
      const cz = tarima ? FONDO : marco.escalon ? 0.471 : 0;
      marca.visible = a.grupo.visible || !af;
      marca.position.set(cx + 0.049, cy + 0.018, cz - 0.028);
      anillo.visible = af ? j.coincide && actual : guia || suena;
      anillo.position.set(cx, cy + 0.045, cz);
      anillo.material.color.set(guia ? '#5affdc' : j.aviso ? '#ff8b7e' : '#ffed82');
      const golpe = suena ? (reducida ? 1 : j.pulso) : 0;
      const vibra = reducida ? 0 : golpe * sin((1 - golpe) * PI * 2);
      entero.grupo.position.set(cx, cy + 0.101 + 0.128 * max(0, vibra), cz);
      entero.grupo.rotation.z = 0.071 * vibra;
      const mat = (entero.grupo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
      mat.emissive.set(guia ? '#146c68' : '#ff9b27');
      mat.emissiveIntensity = guia ? 0.546 : golpe * 0.61;
      eco.visible = suena || (a.grupo.visible && j.coincide);
      const pulso = af ? (reducida ? 0.55 : (t * 1.536) % 1) : 1 - golpe;
      eco.position.set(cx, cy + entero.alto + 0.182 + 0.388 * pulso, cz);
      eco.scale.setScalar(1 + pulso * 0.871);
      eco.material.opacity = reducida ? 1 : 1 - pulso;
      if (!a.grupo.visible) continue;
      const cima = v.llenar(j.arena);
      if (!polvo.visible) continue;
      for (let q = 0; q < polvo.count; q++) {
        const u = (q * 0.16267 + t * 2.345) % 1;
        const ancho = j.subir ? 0.056 : 0.071;
        const px = sin(q * 71) * ancho;
        const py = j.subir ? cima + (a.alto + 0.408 - cima) * (1 - u * u) : cima + 0.496 - 0.393 * u * u;
        const pz = j.subir ? 0.003 + ancho * cos(q * 37) : 0.512 + u * 0.284;
        const r = 0.439 + 0.811 * sin(q * 37) ** 2;
        transformacion.makeScale(r, 1.266 * r, r).setPosition(px + (j.subir ? 0 : 0.352 * u), py + 0.102, pz);
        polvo.setMatrixAt(q, transformacion);
      }
      polvo.instanceMatrix.needsUpdate = true;
    }
  }
  function enPajaro(x: number, y: number) {
    const { centro, k } = marco;
    const dx = x - (marco.x + 0.905 * k);
    const dy = y - (marco.y - ((alturaGuia - centro) * cos(inclinacion) - 0.087 * sin(inclinacion)) * k);
    // La cola sobresale hacia fuera y el pico mira a la réplica.
    return hypot(dx - 0.033 * k, dy) <= max(26, 0.373 * k);
  }
  const ray = new T.Raycaster();
  const cuerpos = vasos.map(v => v.entero.grupo.children[0]);
  function vaso(x: number, y: number) {
    const { k, centro } = marco;
    const u = (x - marco.x) / k,
      v = (marco.y - y) / k + centro * cos(inclinacion);
    if (marco.escalon) {
      // En la peana el borde de una pieza se acerca al asa de otra.
      // Resolver primero el barro bajo el dedo. En los huecos ampliar
      // el blanco hasta la base y el espacio entre las asas.
      const ax = Math.abs(u);
      if (ax < 0.859 && v > 0.085 && v < 1.891) {
        ray.setFromCamera(
          new T.Vector2((2 * x) / (k * (camara.right - camara.left)) - 1, 1 - (2 * y) / (k * (camara.top - camara.bottom))),
          camara,
        );
        for (const m of cuerpos) m.updateWorldMatrix(true, false);
        const hit = ray.intersectObjects(cuerpos, false)[0];
        if (hit) return cuerpos.indexOf(hit.object);
      }
      if (ax < 0.773 && v >= 1.356 && v < 3.502 && (ax < 0.572 || v > 1.627)) return 1;
      if (ax < 0.171 && v > 0.019 && v < 1.384) return 1;
      if (ax > 1.793 || v < -0.276 || v > 1.781) return -1;
      return u < 0 ? 0 : 2;
    }
    return Math.abs(u) < paso * 1.5 && v >= -0.176 && v <= 1.876 ? Math.round(u / paso) + 1 : -1;
  }
  return { escena, camara, dibujo, enPajaro, vaso, marco: () => marco, cerrar: () => desmontarPiezas(escena) };
}
