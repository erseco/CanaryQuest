import * as T from 'three';
import { type Enemigo, type Mazmorra } from '../../sistemas/Mazmorra';
import type { Atuendo } from '../../sistemas/Viajero';
import { persona } from '../persona';
import { prepararRopa } from '../ropa';
import { desmontarPiezas } from '../piezas';
import { cuenta, sombra } from '../teide/disco/chispas';
import { caverna } from './caverna';
import { armaEnMano, criatura } from './figuras';

const { sin, cos, PI } = Math;

export function escenario(ropa: Atuendo) {
  const escena = new T.Scene();
  const cueva = caverna(escena);
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, .1, 90);
  const cuerpo = persona(0, 0, false);
  prepararRopa(cuerpo)(ropa);
  const mano = new T.Vector3();
  const armas = { hoja: armaEnMano('hoja'), pica: armaEnMano('pica'), honda: armaEnMano('honda') };
  const enemigos = new Map<Enemigo, ReturnType<typeof criatura>>();
  const oro = cuenta(200, '#ffb536'), hielo = cuenta(90, '#77fff6');
  const aro = (r: number, tono: string, amplitud = PI * 2) => new T.Mesh(
    new T.RingGeometry(r - .048, r, 52, 1, -PI / 2 - amplitud / 2, amplitud).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: tono, transparent: true, depthWrite: false }));
  const corte = aro(1.87, '#fdf9af', 2.74), foco = aro(.62, '#79fff4'), destino = aro(.29, '#ffdf86');
  const estela = new T.Mesh(new T.PlaneGeometry(.12, 3.35).rotateX(-PI / 2).translate(0, 0, 1.67), corte.material);
  const sombraHeroe = sombra(.56);
  escena.add(cuerpo, sombraHeroe, foco, destino, estela, corte, ...Object.values(armas), hielo.g, oro.g);
  const rayo = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function tocar(j: Mazmorra, x: number, y: number) {
    // Comprobar la silueta proyectada antes de proyectar el puntero al suelo.
    const cerca = new T.Vector3();
    for (const e of j.enemigos) {
      cerca.set(e.x, e.tipo === 'guardian' ? 1.55 : e.tipo === 'ascua' ? 1.13 : .57, e.z).project(camara);
      if (Math.hypot((cerca.x - x) * camara.right, (cerca.y - y) * camara.top) < (e.tipo === 'guardian' ? 1.7 : .94))
        return j.fijar(e);
    }
    rayo.setFromCamera(new T.Vector2(x, y), camara);
    const suelo = rayo.ray.intersectPlane(plano, cerca);
    if (suelo) j.ir(suelo);
  }

  function presentar(j: Mazmorra, w: number, h: number, quieto: boolean) {
    const aspecto = w / h;
    camara.right = Math.max(aspecto < .85 ? 7.32 : 8.19, aspecto * (h < 500 ? 6.12 : 7.09));
    camara.left = -camara.right;
    camara.top = camara.right / aspecto;
    camara.bottom = -camara.top;
    camara.position.set(0, 21, 17);
    camara.lookAt(0, .31, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    const t = quieto ? 0 : j.tiempo;
    cueva(t, j.despejada || j.estado === 'victoria', j.camara);
    for (const [e, modelo] of enemigos) if (!j.enemigos.includes(e)) {
      modelo.raiz.removeFromParent();
      desmontarPiezas(modelo.raiz);
      enemigos.delete(e);
    }
    for (const e of j.enemigos) {
      let modelo = enemigos.get(e);
      if (!modelo) {
        modelo = criatura(e);
        enemigos.set(e, modelo);
        escena.add(modelo.raiz);
      }
      modelo.animar(t, j.furia);
    }
    // Presentar al viajero mirando al jugador antes de que arranque el reloj.
    const p = j.estado === 'inicio' ? { x: .46, z: h < 640 ? -1.12 : -.36, giro: -.25 } : j.heroe;
    const u = 1 - j.golpe / .26, ataque = sin(PI * u);
    cuerpo.position.set(p.x, j.esquiva * .84, p.z);
    cuerpo.rotation.set(0, p.giro, j.estado === 'derrota' ? 1.24 : 0);
    cuerpo.caminar(j.pasos, j.andando ? .46 : 0, 0, t);
    cuerpo.updateMatrixWorld();
    cuerpo.soltarDisco(mano, .42 + .58 * ataque, ataque);
    sombraHeroe.position.set(p.x, .026, p.z);
    foco.position.set(p.x, .041, p.z);
    foco.material.color.set(j.herida > .37 ? '#ff3922' : '#79fff4');
    destino.visible = !!j.destino;
    if (j.destino) destino.position.set(j.destino.x, .038, j.destino.z);
    for (const arma of Object.values(armas)) arma.visible = arma === armas[j.arma];
    const arma = armas[j.arma];
    arma.position.copy(mano);
    const lado = j.arma === 'hoja' ? (u - .5) * 2.7 * ataque : 0;
    arma.rotation.set(j.arma === 'pica' ? 1.06 + ataque * .5 : .31 + ataque * 1.16, p.giro + lado, .22, 'YXZ');
    corte.visible = j.golpe > 0 && j.arma === 'hoja';
    estela.visible = j.golpe > 0 && j.arma === 'pica';
    corte.material.opacity = ataque;
    for (const r of [corte, estela]) {
      r.position.set(p.x, .73, p.z);
      r.rotation.y = p.giro;
      r.scale.setScalar(.68 + .32 * ataque);
    }
    for (const b of j.proyectiles) {
      const luz = b.aliado ? hielo : oro;
      for (let i = 0; i < 4; i++) luz.poner(b.x - i * .12 * sin(b.giro), .72, b.z - i * .12 * cos(b.giro), .2 - i * .042);
    }
    for (const f of j.efectos) {
      const k = f.edad / .36, onda = f.tipo === 'onda';
      const n = onda ? 36 : f.tipo === 'ceniza' ? 22 : 9;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, r = f.radio * (onda ? .45 + .55 * k : k);
        const y = onda ? .13 : .58 + (1 + sin(i)) * k * (1 - k) * 2.4;
        (f.tipo === 'esquiva' ? hielo : oro).poner(f.x + sin(a) * r, y, f.z + cos(a) * r, .13 * (1 - k));
      }
    }
    oro.presentar();
    hielo.presentar();
  }
  return { escena, camara, presentar, tocar, destruir: () => desmontarPiezas(escena) };
}
