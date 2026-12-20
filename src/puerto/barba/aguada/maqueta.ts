import * as T from 'three';
import type { Atuendo } from '../../../sistemas/Viajero';
import type { Aguadas } from '../../../sistemas/Aguadas';
import { desmontarPiezas } from '../../piezas';
import { jarrillo } from './jarrillo';
import { macetas } from './plantas';
import { acequias } from './acequias';
import { CANAL, eje, PASO, suelo, tablado } from './tablado';

type Marco = { x: number; y: number; w: number; h: number };
const { cos, sin, min, max, round } = Math;
const PICADO = 1.032;
export function montarAguada(estilo: Atuendo) {
  const escena = new T.Scene(),
    grupo = new T.Group();
  escena.background = new T.Color('#106679');
  escena.add(grupo);
  const sol = new T.DirectionalLight('#fff1d2', 2.13);
  sol.position.set(-5.4, 9.81, 3.8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 26 });
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.00043;
  sol.shadow.normalBias = 0.021;
  sol.shadow.radius = 2;
  escena.add(sol, sol.target, new T.HemisphereLight('#fff9ec', '#f2ac91', 1.72));
  tablado(grupo);
  const plantar = macetas(grupo, estilo),
    fluir = acequias(grupo);
  const jarro = jarrillo(grupo);
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  let px = 0,
    py = 0,
    k = 0;
  const rombo = new T.Vector3();
  let sugerencia: { i: number; x: number; y: number } | undefined;
  function presentar(j: Aguadas, w: number, h: number, m: Marco) {
    plantar.mostrar(j);
    fluir(j);
    const premio = j.fin ? T.MathUtils.smoothstep(j.lluvia, 0.723, 2.317) : 0;
    jarro(T.MathUtils.smoothstep(premio, 0.237, 0.92));
    const angulo = PICADO - 0.514 * premio;
    const lado = CANAL * premio;
    const altura = 1.143 * premio;
    const ancho = T.MathUtils.lerp(9.768, 4.136, premio);
    const alto = T.MathUtils.lerp(9.126, 3.066, premio);
    k = max(0.001, min(m.w / ancho, m.h / alto));
    px = m.x;
    py = m.y + 0.343 * k * (1 - premio);
    camara.position.set(lado, altura + 18 * sin(angulo), lado + 18 * cos(angulo));
    camara.lookAt(lado, altura, lado);
    camara.left = -px / k;
    camara.right = (w - px) / k;
    camara.top = py / k;
    camara.bottom = (py - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    sugerencia = undefined;
    if (j.guiada && j.activa && !j.andando) {
      // Un rombo sobre un mato alto se proyecta en la fila anterior.
      plantar.estrella.getWorldPosition(rombo).project(camara);
      sugerencia = { i: j.foco, x: (1 + rombo.x) * w / 2, y: (1 - rombo.y) * h / 2 };
    }
  }
  function tocar(x: number, y: number) {
    if (!k) return;
    if (sugerencia && Math.hypot(sugerencia.x - x, sugerencia.y - y) < 0.404 * k) return sugerencia.i;
    const a = ((x - px) / k - eje(0)) / PASO;
    const b = (((y - py) / k + (suelo + 0.156) * cos(PICADO)) / sin(PICADO) - eje(0)) / PASO;
    const i = round(a),
      d = round(b);
    if (i >= 0 && i < 4 && d >= 0 && d < 4) return d * 4 + i;
  }
  function cerrar() {
    desmontarPiezas(escena);
    sol.shadow.dispose();
  }
  return { escena, camara, presentar, tocar, cerrar };
}
