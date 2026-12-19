import * as T from 'three';
import { desmontarPiezas } from '../piezas';
import { sombrasDePaso } from './sombras';
import { camello } from './camello';
import { EJE, RADIO } from './cinta';
import { cinta } from './paso';
import { manivela } from './manivela';

type Ventana = { x: number; y: number; w: number; h: number };
const { cos, sin, abs, atan2 } = Math;

function tapete() {
  const geo = new T.RingGeometry(0, 5.5, 68, 12);
  const c = new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3);
  const fondo = new T.Color('#113b46'), luz = new T.Color('#23938b');
  const vertice = new T.Vector3(), tono = new T.Color();
  for (let i = 0; i < c.count; i++) {
    const r = vertice.fromBufferAttribute(geo.attributes.position, i).length();
    tono.lerpColors(luz, fondo, r / 5.5);
    c.setXYZ(i, tono.r, tono.g, tono.b);
  }
  geo.setAttribute('color', c);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.864;
  const marca = new T.CircleGeometry(1, 48);
  const alpha = new T.BufferAttribute(new Float32Array(marca.attributes.position.count * 4), 4);
  for (let i = 0; i < alpha.count; i++) alpha.setXYZW(i, 0.011, 0.019, 0.018, i ? 0 : 0.92);
  marca.setAttribute('color', alpha);
  const sombra = new T.Mesh(marca, new T.MeshBasicMaterial({ vertexColors: true, transparent: true }));
  sombra.position.set(-0.2, 0.115, 0.002);
  sombra.scale.set(2.612, 1.85, 1);
  m.add(sombra);
  return m;
}

export function escenaTalla() {
  const escena = new T.Scene(), raiz = new T.Group();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  escena.background = new T.Color('#113b46');
  const sol = new T.DirectionalLight('#fff1cb', 2.042);
  sol.position.set(4.5, 6.72, 4.82);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.normalBias = 0.006;
  sol.shadow.radius = 1.65;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -2.35, right: 2.35, top: 3.2, bottom: -2, far: 20 });
  sol.shadow.camera.updateProjectionMatrix();
  const borde = new T.DirectionalLight('#ffda86', 1.745);
  borde.position.set(-2.39, 3.74, -5);
  const cielo = new T.HemisphereLight('#fff5ec', '#f1f3ff', 1.72);
  escena.add(sol, sol.target, borde, cielo, raiz, tapete());
  const girar = manivela(raiz);
  const apoyar = sombrasDePaso(raiz, 5, cinta.suelo);
  let avance = 0, w = 0, h = 0, escala = 1, lado = 1, ultimo = -1;
  const figura = camello(true, (x, z, a, l, f) => apoyar(x - avance, z, a, l, f), cinta);
  raiz.add(figura.raiz);

  function pintar(d: number, t: number, angulo: number, ancho: number, alto: number, v: Ventana, quieto: boolean) {
    w = ancho;
    h = alto;
    escala = Math.min(v.w / 4.037, v.h / 4.27);
    avance = d;
    girar(d);
    figura.mover(d, t, 0, 0, quieto);
    figura.raiz.position.x = 0;
    camara.left = -v.x / escala;
    camara.right = (w - v.x) / escala;
    camara.top = v.y / escala;
    camara.bottom = (v.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(9 * sin(angulo), 3.365, 9 * cos(angulo));
    camara.lookAt(0, 0.686, 0);
    camara.updateMatrixWorld();
    lado = Math.sign(camara.position.z);
    if (quieto || ultimo < 0 || t - ultimo > 0.06) {
      sol.shadow.needsUpdate = true;
      ultimo = t;
    }
  }

  const ray = new T.Raycaster(), cursor = new T.Vector2(), punto = new T.Vector3();
  const plano = new T.Plane(new T.Vector3(0, 0, 1));
  /** Medir el ángulo en el plano del pomo aunque se observe de lado.
   * De canto queda disponible el gesto de girar el conjunto. */
  function rueda(x: number, y: number, tomando = false) {
    if (!w || abs(camara.position.z) < 3.87) return;
    cursor.set(2 * x / w - 1, 1 - 2 * y / h);
    ray.setFromCamera(cursor, camara);
    plano.constant = -1.047 * lado;
    if (!ray.ray.intersectPlane(plano, punto)) return;
    const dx = punto.x + EJE, dy = punto.y + RADIO;
    const r = Math.hypot(dx, dy);
    if (tomando && r > Math.max(0.407, 26 / escala)) return;
    if (r < 0.051) return;
    return atan2(dy, dx);
  }

  return {
    escena, camara, pintar, rueda, fase: figura.fase,
    destruir() {
      sol.shadow.dispose();
      borde.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
