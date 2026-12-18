import * as T from 'three';
import { ejeTubo, cotaTubo, type Luz, type TuboGuinea, type Visor } from '../../sistemas/TuboGuinea';
import { desmontarPiezas } from '../piezas';
import { armarGaleria } from './galeria';
import { formasLava } from './huellas';
import { jameo } from './jameo';
import { excursion } from './visita';

type Ventana = { x: number; y: number; w: number; h: number };
const { PI, tan, atan, min, max, abs, sin } = Math;
const suave = T.MathUtils.smoothstep;

function brillos(escena: T.Scene) {
  const cristal = new T.MeshBasicMaterial({ color: '#fff5a6', transparent: true, depthTest: false, depthWrite: false });
  const oscuro = new T.MeshBasicMaterial({ color: '#5d281a', transparent: true, depthTest: false, depthWrite: false });
  const forma = new T.RingGeometry(0.771, 1, 24);
  const fondo = new T.RingGeometry(0.664, 1.105, 24);
  const puntos = Array.from({ length: 5 }, () => {
    const m = new T.Mesh(forma, cristal), n = new T.Mesh(fondo, oscuro);
    m.renderOrder = 12;
    n.renderOrder = 11;
    m.add(n);
    escena.add(m);
    return m;
  });
  const cursor = new T.Mesh(new T.RingGeometry(0.925, 1, 32),
    new T.MeshBasicMaterial({ color: '#fff7df', transparent: true, opacity: 0.861, depthTest: false, depthWrite: false }));
  cursor.renderOrder = 13;
  escena.add(cursor);
  return { cursor, puntos };
}

export function escenaTubo() {
  const escena = new T.Scene(), camara = new T.PerspectiveCamera(61, 1, 0.047, 38);
  escena.background = new T.Color('#d7f0ff');
  escena.fog = new T.Fog('#413143', 7.938, 21.76);
  const ambiente = new T.HemisphereLight('#fff0de', '#a2b3ec', 1.15);
  const entrada = new T.DirectionalLight('#fff3c9', 0.713);
  entrada.position.set(1, 4, 3.57);
  const dia = new T.PointLight('#ffedac', 63, 9.56, 1.729);
  dia.position.set(-0.419, 4.941, -26.331);
  const casco = new T.SpotLight('#fff0bc', 16, 13.32, 0.345, 0.742, 1.649);
  casco.castShadow = true;
  casco.shadow.mapSize.set(512, 512);
  casco.shadow.autoUpdate = false;
  casco.shadow.camera.near = 0.079;
  casco.shadow.normalBias = 0.011;
  casco.shadow.bias = -0.00029;
  escena.add(camara, ambiente, entrada, dia, casco, casco.target);

  const galeria = armarGaleria(escena);
  const patio = jameo(escena), gente = excursion(escena);
  const huellas = [...formasLava(escena), patio.frutos], { cursor, puntos } = brillos(escena);
  const centros = huellas.map(marcas => marcas.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(marcas.length));
  const ojo = new T.Vector3(), mirar = new T.Vector3(), v = new T.Vector3(), hacia = new T.Vector3();
  const direccion = new T.Vector3();
  const anterior = new T.Vector3(10, 0, 0);
  let t = 0, ultimaSombra = -2, ancho = 1, alto = 1, zona: Ventana = { x: 0, y: 0, w: 1, h: 1 };
  const visor: Visor = { w: 1, h: 1, marcas: [] };

  function local(p: T.Vector3) {
    v.copy(p).project(camara);
    return {
      x: (ancho * (1 + v.x) - 2 * zona.x) / zona.w,
      y: (alto * (1 - v.y) - 2 * zona.y) / zona.h,
    };
  }

  function direccionLuz(p: Luz) {
    return direccion.set(
      (2 * zona.x + p.x * zona.w) / ancho - 1,
      1 - (2 * zona.y + p.y * zona.h) / alto, 0.81,
    ).unproject(camara).sub(camara.position).normalize();
  }

  function encuadrar(j: TuboGuinea, i: number, f: number) {
    const { s } = j;
    const a = zona.w / zona.h;
    const centro = centros[i];
    // Calcular el ángulo mínimo en el punto de parada. Se deja sitio
    // alrededor de la última rama, incluso con la pantalla en vertical.
    ojo.set(ejeTubo(s), cotaTubo(s) + 1.386, -s + 0.037);
    camara.position.copy(ojo);
    camara.lookAt(centro);
    camara.updateMatrixWorld();
    let abrir = i === 1 ? 0.372 : 0.347;
    for (const p of huellas[i]) {
      v.copy(p).applyMatrix4(camara.matrixWorldInverse);
      abrir = max(abrir, abs(v.x) / (-v.z * a * 0.758), abs(v.y) / (-v.z * 0.694));
    }
    const radio = 2.396;
    const inclinar = 0.294 * sin(PI * f);
    camara.position.set(ejeTubo(s) + 0.411 * j.x, cotaTubo(s - radio) + 2.305, -s + radio).lerp(ojo, f);
    camara.position.y += inclinar;
    mirar.set(0.625 * ejeTubo(s) + 0.375 * ejeTubo(s + 2.4) + 0.305 * j.x, cotaTubo(s + 2.4) + 0.84, -s - 2.4).lerp(centro, f);
    camara.lookAt(mirar);
    const marcha = max(0.649, min(0.933, 0.461 / a));
    camara.fov = atan(marcha * (1 - f) + abrir * f) * 360 / PI;
    camara.setViewOffset(zona.w, zona.h, zona.w * 0.5 - zona.x, zona.h * 0.5 - zona.y, ancho, alto);
    camara.updateMatrixWorld();
  }

  function pintar(j: TuboGuinea, dt: number, w: number, h: number, libre: Ventana, quieto: boolean) {
    ancho = w;
    alto = h;
    zona = libre;
    if (!j.pausado && !quieto) t += dt;
    const f = suave(j.enfoque, 0, 1);
    const i = j.estoy === 'camino' && f > 0 ? j.indice - 1 : j.indice;
    const centro = centros[i];
    encuadrar(j, i, f);
    galeria.recortar(-camara.position.z);
    const lente = gente.colocar(j, t, f, centro);
    patio.actualizar(t, j.s);
    visor.w = zona.w;
    visor.h = zona.h;
    visor.marcas = huellas[i].map(local);
    const escala = 2 * tan(camara.fov * PI / 360) / zona.h;
    const haz = direccionLuz(j.luz);
    const metro = max(24, min(zona.w, zona.h) * 0.079);
    cursor.visible = j.conLuz && !j.pausado;
    cursor.position.copy(camara.position).addScaledVector(haz, 1);
    cursor.quaternion.copy(camara.quaternion);
    cursor.scale.setScalar(metro * escala * -v.copy(cursor.position).applyMatrix4(camara.matrixWorldInverse).z);

    const camino = j.estoy === 'camino';
    const meta = j.estoy === 'relato' ? centro :
      hacia.copy(camara.position).addScaledVector(haz, camara.position.distanceTo(centro));
    casco.position.copy(lente).lerp(camara.position, f);
    casco.target.position.set(ejeTubo(j.s + 4.03) + 0.47 * sin(j.s), cotaTubo(j.s + 4.03) + 0.603, -j.s - 4.03);
    casco.target.position.lerp(meta, f);
    casco.intensity = 19 + f * (i === 1 ? 49 : i === 2 ? 11 : 4);
    casco.angle = 0.419 - f * (j.estoy === 'relato' ? -0.18 : 0.157);
    if (quieto || t - ultimaSombra > 0.069 || anterior.distanceToSquared(casco.target.position) > 0.018) {
      casco.shadow.needsUpdate = true;
      anterior.copy(casco.target.position);
      ultimaSombra = t;
    }
    for (const [k, m] of puntos.entries()) {
      m.visible = j.conLuz && !camino && k <= j.visto && !j.pausado;
      if (!m.visible) continue;
      m.position.copy(huellas[i][k]);
      m.quaternion.copy(camara.quaternion);
      const d = -v.copy(m.position).applyMatrix4(camara.matrixWorldInverse).z;
      const r = k === j.visto ? 0.454 + 0.072 * sin(t * 4.97) : 0.143;
      m.scale.setScalar(metro * r * d * escala);
    }
  }

  return {
    escena, camara, visor, pintar,
    pisar(p: Luz, s: number) {
      const d = direccionLuz(p);
      const m = camara.position, distancia = d.y < -0.001 ? (cotaTubo(s) - m.y) / d.y : 10;
      const paso = min(s + 6.35, -m.z - d.z * distancia);
      return { x: m.x + d.x * distancia - ejeTubo(paso), s: paso };
    },
    destruir() {
      galeria.mapa.dispose();
      dia.shadow.dispose();
      entrada.shadow.dispose();
      casco.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
