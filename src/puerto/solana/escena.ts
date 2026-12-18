import * as T from 'three';
import { anguloEspejo, reflejos, type PuntoSol, type Solana } from '../../sistemas/Solana';
import { desmontarPiezas } from '../piezas';
import { cajaDeGuinea } from './caja';
import { diana, espejo, lampara, rayos } from './optica';
import { juguete } from './figuras';

type Ventana = { x: number; y: number; w: number; h: number };
export type Arrastre = { i: number; giro: number };

const { min, max, hypot, sin } = Math;
const suave = T.MathUtils.smoothstep;

export function escenaSolana() {
  const escena = new T.Scene(), camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 55);
  escena.background = new T.Color('#195565');
  const sol = new T.DirectionalLight('#fff0d6', 2.538);
  sol.position.set(-4.44, 8.19, 3.819);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.normalBias = 0.004;
  sol.shadow.radius = 1.78;
  Object.assign(sol.shadow.camera, { left: -4.65, right: 4.65, top: 4.65, bottom: -4.65, far: 22 });
  const rebote = new T.DirectionalLight('#fbd59b', 0.754);
  rebote.position.set(1, 2, -4);
  escena.add(camara, sol, sol.target, rebote, new T.HemisphereLight('#fff8e6', '#aac4fb', 1.67));
  cajaDeGuinea(escena);
  const animal = juguete(escena), rastro = rayos(escena);
  const emisor = lampara(escena), meta = diana(escena);
  const espejos = Array.from({ length: 4 }, (_, i) => espejo(escena, i));
  const ray = new T.Raycaster(), cursor = new T.Vector2(), punto = new T.Vector3();
  const suelo = new T.Plane(new T.Vector3(0, 1, 0), -0.07);
  let ancho = 1, alto = 1, escala = 1, t = 0, ultimaSombra = -2;
  let giros: number[] = [], anterior: Solana | undefined;

  function pintar(j: Solana, dt: number, w: number, h: number, zona: Ventana, quieto: boolean, dedo?: Arrastre) {
    ancho = w;
    alto = h;
    if (j.pausado) dt = 0;
    if (!quieto) t += dt;
    const { tablero } = j;
    const nuevo = anterior !== j;
    if (nuevo) {
      giros = j.giros.slice();
      anterior = j;
    }
    const ver = suave(j.mirada, 0, 1), abrir = suave(j.apertura, 0.345, 0.942);
    const bajar = 1 - abrir;
    for (const [i, espejo] of espejos.entries()) {
      const o = tablero.espejos[i];
      espejo.eje.visible = !!o && bajar > 0;
      if (!o) continue;
      const objetivo = j.giros[i];
      if (dedo?.i === i) giros[i] = dedo.giro;
      else if (quieto || j.apertura >= 0.276) giros[i] = objetivo;
      else giros[i] += max(-dt * 7.588, min(dt * 7.588, objetivo - giros[i]));
      espejo.eje.position.set(o.x, 0.026 - abrir, o.z);
      espejo.cara.rotation.y = -anguloEspejo(giros[i]);
      espejo.foco.visible = i === j.elegido && j.fase === 'espejos';
      espejo.foco.scale.setScalar(1 + 0.042 * sin(t * 3.592));
    }
    const rayos = reflejos(tablero, giros);
    for (const [i, espejo] of espejos.entries()) espejo.luz.visible = rayos.some(r => r.fin === i);
    emisor.pie.position.set(tablero.sol.x, 0.019 - 1.19 * abrir, tablero.sol.z);
    emisor.pie.visible = bajar > 0;
    emisor.rueda.rotation.y = t * 0.467;
    meta.laja.position.set(tablero.laja.x, 0, tablero.laja.z);
    meta.iris.position.y = -0.913 * abrir;
    meta.iris.visible = bajar > 0;
    meta.flor.visible = abrir > 0 && !ver;
    meta.flor.scale.setScalar(abrir * (1 + 0.053 * sin(t * 4.25)));
    meta.brillo.visible = !ver && (bajar > 0 || j.objetivo === tablero.laja);
    meta.brillo.scale.setScalar(1.02 + 0.045 * sin(t * 3.567));
    rastro(tablero.sol, rayos, 1 - suave(j.apertura, 0.312, 0.527), t);
    animal(j, t, abrir, ver);

    const mirarX = tablero.laja.x * 0.876 * ver;
    const mirarZ = 0.21 + (tablero.laja.z * 0.876 - 0.21) * ver;
    const lado = 6.246 - 3.976 * ver, fondo = 5.798 - 4.184 * ver;
    escala = min(zona.w / lado, zona.h / fondo);
    camara.left = -zona.x / escala;
    camara.right = (w - zona.x) / escala;
    camara.top = zona.y / escala;
    camara.bottom = (zona.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(mirarX + ver * (Math.cos(j.angulo) < 0 ? -1.32 : 1.32),
      14.225 - 8.711 * ver, mirarZ + 6.814 + 2.989 * ver);
    camara.lookAt(mirarX, 0.302 - 0.094 * ver, mirarZ);
    camara.updateMatrixWorld();
    if (nuevo || quieto || dedo || t - ultimaSombra > 0.062) {
      sol.shadow.needsUpdate = true;
      ultimaSombra = t;
    }
  }

  return {
    escena, camara, pintar,
    elegir(x: number, y: number) {
      let distancia = max(25, 0.677 * escala), indice = -1;
      for (const [i, { eje }] of espejos.entries()) {
        if (!eje.visible) continue;
        punto.copy(eje.position);
        punto.y += 0.548;
        punto.project(camara);
        const d = hypot(x - ancho * (1 + punto.x) / 2, y - alto * (1 - punto.y) / 2);
        if (d < distancia) {
          distancia = d;
          indice = i;
        }
      }
      return indice;
    },
    andar(x: number, y: number, objetivo: PuntoSol) {
      // Una huella se puede tocar por la peana o por el indicador elevado.
      punto.set(objetivo.x, 0.272, objetivo.z).project(camara);
      if (hypot(x - ancho * (1 + punto.x) / 2, y - alto * (1 - punto.y) / 2) <= max(25, 0.737 * escala)) {
        return objetivo;
      }
      cursor.set(2 * x / ancho - 1, 1 - 2 * y / alto);
      ray.setFromCamera(cursor, camara);
      ray.ray.intersectPlane(suelo, punto);
      return { x: punto.x, z: punto.z };
    },
    destruir() {
      sol.shadow.dispose();
      rebote.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
