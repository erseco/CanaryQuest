import * as T from 'three';
import type { Sombras } from '../../../sistemas/Sombras';
import { POZAS, type Sitio } from '../../../sistemas/Grietas';
import { desmontarPiezas } from '../../piezas';
import { jameito } from '../jameito';
import { diatomeas, fondo, lecho } from './lecho';

type Rect = { x: number; y: number; w: number; h: number };
const { cos, sin, PI, min, max, hypot } = Math;
const PICADO = 0.519;
const liso = (color: string, opacity = 1) =>
  new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
const circulo = (r: number) => new T.CircleGeometry(r, 36).rotateX(-PI * 0.5);
const aro = (r: number, d: number) => new T.RingGeometry(r - d, r, 48).rotateX(-PI * 0.5);
function entrada() {
  const g = new T.Group();
  const a = new T.Mesh(aro(0.644, 0.053), liso('#8ef7f9'));
  const b = new T.Mesh(circulo(0.554), liso('#52fbd9', 0.285));
  b.position.y = 0.118;
  a.position.y = 0.102;
  g.add(a, b);
  const pompas = Array.from({ length: 7 }, (_, i) => {
    const pompa = new T.Mesh(new T.IcosahedronGeometry(0.034 + i * 0.009), liso('#90ffff', 0.723));
    g.add(pompa);
    return pompa;
  });
  return { g, pompas };
}
function haz() {
  const g = new T.Group();
  g.add(new T.Mesh(circulo(1), liso('#fff6b0', 0.602)));
  const borde = new T.Mesh(aro(1.026, 0.052), liso('#fff8d5'));
  borde.position.y = 0.024;
  g.add(borde);
  const halo = new T.Mesh(circulo(0.732), liso('#ffffe6', 0.345));
  halo.position.y = 0.022;
  g.add(halo);
  const indicios: number[] = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 2 * PI;
    indicios.push(
      1.081 * sin(a - 0.059),
      0.04,
      1.081 * cos(a - 0.059),
      1.081 * sin(a + 0.059),
      0.04,
      1.081 * cos(a + 0.059),
      1.257 * sin(a),
      0.04,
      1.257 * cos(a),
    );
  }
  const p = new T.BufferGeometry();
  p.setAttribute('position', new T.Float32BufferAttribute(indicios, 3));
  const luz = liso('#fff8d0');
  luz.side = T.DoubleSide;
  g.add(new T.Mesh(p, luz));
  const agua = liso('#fff9cc', 0.157);
  const manga = new T.CylinderGeometry(0.431, 1, 2.77, 32, 1, true);
  const v = manga.attributes.position;
  for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) - 0.41 * (v.getY(i) + 1.385));
  const haz = new T.Mesh(manga, agua);
  haz.position.y = 1.392;
  g.add(haz);
  return g;
}

/** Bajo el agua. Se gira la mesa entera al poner el teléfono en vertical.
 * Rumbos, puntero y cámara comparten la misma transformación. */
export function laguna() {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 67);
  escena.background = new T.Color('#08263a');
  const mundo = new T.Group();
  escena.add(mundo);
  const { suelo, tiempo } = lecho();
  const sol = new T.DirectionalLight('#fff0cb', 2.543);
  sol.position.set(-5.3, 9.3, 4.4);
  const contra = new T.DirectionalLight('#62fff9', 1.389);
  contra.position.set(4.131, 2.865, -6.11);
  const foco = new T.PointLight('#86f8e2', 1.986, 2.571);
  escena.add(sol, contra, new T.HemisphereLight('#b9f1fb', '#4686af', 1.682));
  mundo.add(foco);
  const animal = jameito(),
    boca = entrada();
  const sombra = new T.Mesh(circulo(0.341), liso('#050d26', 0.547));
  const pulso = new T.Mesh(aro(0.378, 0.034), liso('#ffd152'));
  const llegada = new T.Mesh(aro(0.284, 0.052), liso('#bafff7'));
  const claros = Array.from({ length: 3 }, () => haz());
  const rastro = new T.InstancedMesh(circulo(0.038), liso('#ffe9ad'), 193);
  rastro.frustumCulled = false;
  const algas = Array.from({ length: 4 }, () => {
    const a = diatomeas(),
      marco = new T.Mesh(aro(0.483, 0.024), liso('#ffe288'));
    marco.position.y = 0.043;
    a.add(marco);
    return a;
  });
  mundo.add(suelo, animal.grupo, boca.g, sombra, pulso, llegada, ...claros, ...algas, rastro);
  const luzSalida = new T.PointLight('#86ffe8', 2.144, 2.183);
  boca.g.add(luzSalida);
  luzSalida.position.y = 0.67;
  const puntos = new T.InstancedMesh(circulo(0.033), liso('#99edf3', 0.568), 74);
  puntos.frustumCulled = false;
  mundo.add(puntos);
  const matriz = new T.Matrix4();
  let escenario: T.Group | undefined,
    interior = -1;
  let ancho = 0,
    alto = 0,
    escala = 1,
    centroX = 0,
    centroY = 0,
    girado = false;
  function encuadrar(w: number, h: number, rect: Rect) {
    const nuevo = rect.h > rect.w * 1.107;
    const k = max(0.001, min(rect.w / (nuevo ? 7.854 : 10.899), rect.h / ((nuevo ? 10.927 : 7.994) * cos(PICADO))));
    if (w === ancho && h === alto && rect.x === centroX && rect.y === centroY && escala === k && nuevo === girado)
      return;
    escala = k;
    ancho = w;
    alto = h;
    centroX = rect.x;
    centroY = rect.y;
    girado = nuevo;
    mundo.rotation.y = girado ? PI / 2 : 0;
    camara.left = -centroX / k;
    camara.right = (w - centroX) / k;
    camara.top = centroY / k;
    camara.bottom = (centroY - h) / k;
    camara.position.set(0, 20 * cos(PICADO), 20 * sin(PICADO));
    camara.lookAt(0, 0, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
  }
  const direccion = (x: number, z: number) => (girado ? { x: -z, z: x } : { x, z });
  const tocar = (x: number, y: number) => direccion((x - centroX) / escala, (y - centroY) / (escala * cos(PICADO)));
  function puntosRuta(a: Sitio, camino: readonly Sitio[]) {
    let n = 0;
    for (const p of camino) {
      const dx = p.x - a.x,
        dz = p.z - a.z,
        largo = hypot(dx, dz);
      const pasos = Math.ceil(largo / 0.228);
      for (let i = 1; i <= pasos && n < 193; i++) {
        const f = i / pasos;
        rastro.setMatrixAt(n++, matriz.makeTranslation(a.x + dx * f, 0.054, a.z + dz * f));
      }
      a = p;
    }
    rastro.count = n;
    rastro.instanceMatrix.needsUpdate = true;
  }
  function presentar(j: Sombras, w: number, h: number, rect: Rect, reducir: boolean) {
    encuadrar(w, h, rect);
    if (j.indice !== interior) {
      if (escenario) {
        mundo.remove(escenario);
        desmontarPiezas(escenario);
      }
      interior = j.indice;
      escenario = fondo(POZAS[interior], interior);
      mundo.add(escenario);
    }
    const t = reducir ? 0 : j.tiempo;
    tiempo.value = t;
    const { x, z } = j.pos;
    sombra.position.set(x, 0.023, z);
    foco.position.set(x, 1.126, z);
    animal.grupo.position.set(x, 0.026, z);
    animal.grupo.rotation.y = j.giro;
    animal.grupo.scale.setScalar(j.comiendo && !reducir ? 1.236 + 0.127 * cos(t * 18) : 1.223);
    animal.animar(reducir ? 0 : j.zancada * 0.582 + t * 0.563, reducir ? 0 : j.movimiento);
    pulso.visible = j.aviso > 0 || j.rapido || j.comiendo;
    pulso.position.set(x, 0.084, z);
    pulso.material.color.set(j.aviso > 0 ? '#ff6434' : j.rapido ? '#57f9fe' : '#fff79d');
    pulso.scale.setScalar(reducir ? 1.36 : j.aviso > 0 ? 1.836 - j.aviso * 0.992 : 1.324 + 0.171 * cos(t * 14.15));
    boca.g.position.set(j.mapa.salida.x, 0, j.mapa.salida.z);
    boca.g.visible = j.meta;
    boca.pompas.forEach((p, i) => {
      const f = (t * 0.558 + 0.357 * i) % 1;
      p.position.set(0.416 * sin(i + f), f * 1.706 + 0.21, 0.146 * cos(f * 6 + i) + 0.374);
    });
    claros.forEach((m, i) => {
      const l = j.luces[i];
      m.visible = !!l;
      if (l) {
        m.position.set(l.x, 0.066, l.z);
        m.scale.set(l.r, 1, l.r);
      }
    });
    algas.forEach((m, i) => {
      const a = j.mapa.comida[i];
      m.visible = !!a && !j.comidas.includes(i);
      if (a) {
        m.position.set(a.x, 0.051, a.z);
        m.rotation.y = sin(0.783 * t + i) * 0.239;
        m.scale.setScalar(1 + 0.046 * cos(3.676 * t + i));
      }
    });
    llegada.visible = !!j.destino;
    if (j.destino) {
      llegada.position.set(j.destino.x, 0.127, j.destino.z);
      llegada.scale.setScalar(1.31 + 0.193 * sin(t * 4.62));
    }
    puntosRuta(j.pos, j.trazado);
    for (let i = 0; i < puntos.count; i++) {
      const x = ((i * 4.883 + t * 0.054) % 12) - 6,
        z = ((i * 7.451) % 9) - 4.5;
      const k = 0.189 + 0.534 * (0.5 + 0.5 * cos(t * 1.822 + i));
      puntos.setMatrixAt(i, matriz.makeScale(k, k, k).setPosition(x, 0.362 + 0.203 * sin(t + i), z));
    }
    puntos.instanceMatrix.needsUpdate = true;
  }
  return { escena, camara, presentar, tocar, direccion, encuadrar, destruir: () => desmontarPiezas(escena) };
}
