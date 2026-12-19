import * as T from 'three';
import { BANDEJAS, apoyada, caraPiedra, type Mamposteria, type PasoCasa } from '../../sistemas/Mamposteria';
import { desmontarPiezas } from '../piezas';
import { casita } from './casita';
import { tablero, bandeja } from './mesa';
import { roca, encastre } from './piedras';

type Ventana = { x: number; y: number; w: number; h: number };
const { smoothstep, lerp } = T.MathUtils;
const { PI, sin, cos } = Math;

/** La maqueta descansa en un soporte giratorio. Cuando se deja una
 * piedra, se interpola su posición real entre bandeja y pared. */
export function escenaCasa() {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  camara.position.set(0, 0, 24);
  escena.background = new T.Color('#895637');
  const sol = new T.DirectionalLight('#fff0d4', 2.229);
  sol.castShadow = true;
  sol.position.set(-5.264, 8.48, 14.379);
  sol.shadow.autoUpdate = false;
  sol.shadow.normalBias = 0.011;
  sol.shadow.bias = -0.0002;
  sol.shadow.radius = 1.65;
  sol.shadow.mapSize.set(768, 768);
  Object.assign(sol.shadow.camera, { left: -8.81, right: 8.81, top: 8.837, bottom: -8.837, far: 34 });
  const casa = casita(),
    soporte = new T.Group(),
    base = tablero();
  soporte.rotation.x = 0.179;
  soporte.add(casa.raiz);
  escena.add(camara, sol, sol.target, new T.HemisphereLight('#fff6ef', '#b3caf3', 1.967), soporte, base.grupo);
  const piezas = caraPiedra.map((_, i) => roca(i));
  const giros = caraPiedra.map(p => (-p.giro * PI) / 2);
  const moldes = caraPiedra.map(({ x, y }, i) => {
    const m = encastre(i);
    m.grupo.position.set(x, y, 0);
    casa.casa.add(m.grupo);
    return m;
  });
  const sitios = Array.from({ length: 4 }, () => bandeja());
  escena.add(...piezas, ...sitios.map(b => b.grupo));
  const dimensiones = caraPiedra.map(p => Math.max(...p.contorno.flat().map(n => Math.abs(n))));
  const rotacion = new T.Quaternion(),
    eje = new T.Vector3(0, 0, 1);
  const rayo = new T.Raycaster(),
    punto = new T.Vector2();
  let vista = { x: 0, y: 0, w: 0, h: 0 },
    escala = 0,
    w = 0,
    h = 0;
  let tiempo = 0,
    final = -1,
    ultimo = -1,
    rumbo = -0.242,
    rechazo = 0;
  let alzar: { paso: PasoCasa; inicio: T.Vector3; giro: T.Quaternion; escala: number; t: number } | undefined;
  let mano: { x: number; y: number } | undefined;

  function pantalla(x: number, y: number) {
    return new T.Vector2((x - vista.x) / escala, (vista.y - y) / escala);
  }
  function situar(j: Mamposteria, ventana: Ventana, ancho: number, alto: number, terminada: number) {
    vista = ventana;
    w = ancho;
    h = alto;
    const lateral = vista.w > 1.498 * vista.h;
    const doble = !lateral && vista.h > 1.174 * vista.w;
    const normal = Math.min(vista.w / (lateral ? 16.65 : 10.376), vista.h / (lateral ? 7.823 : doble ? 13.134 : 10.141));
    const completa = Math.min(vista.w / 11.992, vista.h / 9.75);
    escala = Math.max(0.001, lerp(normal, completa, terminada));
    camara.left = -vista.x / escala;
    camara.right = (w - vista.x) / escala;
    camara.top = vista.y / escala;
    camara.bottom = (vista.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    base.grupo.position.set(0, 0, -0.415);
    base.tapete.scale.set(lateral ? 1.011 : 0.618, doble ? 1.105 : lateral ? 0.678 : 0.837, 1);
    soporte.position.set(
      lerp(lateral ? -2.91 : 0, 0, terminada),
      lerp(lateral ? 0.035 : doble ? 3.04 : 1.793, 0.39, terminada),
      0,
    );
    soporte.rotation.x = lerp(0.179, 0.382, terminada);
    const tanda = BANDEJAS[j.tramo];
    for (let i = 0; i < 4; i++) {
      const grupo = sitios[i].grupo;
      const baja = tanda.length === 3 && i === 2;
      const f = lateral ? 1.179 : doble ? 1.068 : 0.984;
      grupo.scale.setScalar(f);
      grupo.position.set(
        lateral
          ? baja
            ? 5.17
            : 3.655 + (i % 2) * 3.03
          : doble
            ? baja
              ? 0
              : (i % 2) * 3.46 - 1.73
            : (i - (tanda.length - 1) / 2) * 2.384,
        lateral ? 1.663 - Math.floor(i / 2) * 3.185 : doble ? -2.232 - Math.floor(i / 2) * 2.856 : -3.739,
        3.713,
      );
    }
  }
  function presentar(
    j: Mamposteria,
    dt: number,
    ancho: number,
    alto: number,
    ventana: Ventana,
    reducir: boolean,
    ayuda: boolean,
  ) {
    if (!reducir) tiempo += dt;
    rechazo = Math.max(0, rechazo - (reducir ? 1 : dt));
    if (alzar) {
      alzar.t += reducir ? 1 : dt / 0.429;
      if (alzar.t >= 1) alzar = undefined;
    }
    if (!j.lista) {
      final = -1;
      rumbo = -0.242;
    } else if (!alzar) final = reducir ? 3 : Math.max(0, final) + dt;
    const listo = smoothstep(final, 0, 1.128);
    situar(j, ventana, ancho, alto, listo);
    casa.raiz.rotation.y = rumbo - 0.682 * listo;
    casa.terminar(final, reducir, Math.max(0, final - 1.87));
    soporte.updateMatrixWorld(true);
    const tanda = BANDEJAS[j.tramo];
    const paleta = j.bandeja;
    for (let i = 0; i < 4; i++) {
      const n = tanda[i];
      const { grupo, marcar } = sitios[i];
      grupo.visible = paleta.includes(n);
      if (!grupo.visible) continue;
      marcar(j.piedra === n, reducir ? 0 : tiempo);
      const pieza = piezas[n];
      const angulo = (-j.giro(n) * PI) / 2;
      const diferencia = Math.atan2(sin(angulo - giros[n]), cos(angulo - giros[n]));
      giros[n] = reducir || Math.abs(diferencia) < 0.006 ? angulo : giros[n] + diferencia * (1 - Math.exp(-19 * dt));
      pieza.rotation.set(0, 0, giros[n]);
      const elegida = j.piedra === n;
      if (mano && elegida) {
        const p = pantalla(mano.x, mano.y);
        pieza.position.set(p.x, p.y, 5.715);
        pieza.scale.setScalar(0.881);
      } else {
        pieza.position.copy(grupo.position);
        pieza.position.z += 0.868;
        pieza.position.y += elegida && !reducir ? 0.047 * cos(4.861 * tiempo) : 0;
        pieza.position.x += elegida ? (0.104 * sin(71.64 * rechazo) * rechazo) / 0.313 : 0;
        pieza.scale.setScalar((grupo.scale.x * (elegida ? 0.777 : 0.698)) / dimensiones[n]);
      }
    }
    for (const [i, pieza] of piezas.entries()) {
      const paso = j.pasos.find(p => p.piedra === i);
      pieza.visible = !!paso || paleta.includes(i);
      const m = moldes[i];
      m.grupo.visible = !j.pasos.some(p => p.hueco === i) || alzar?.paso.hueco === i;
      if (m.grupo.visible) m.marcar(!j.lista && i === j.hueco, apoyada(j.pasos, i), ayuda);
      if (!paso) continue;
      const { x, y } = caraPiedra[paso.hueco];
      pieza.position.set(x, y, 0).applyMatrix4(casa.casa.matrixWorld);
      casa.casa.getWorldQuaternion(pieza.quaternion);
      pieza.quaternion.multiply(rotacion.setFromAxisAngle(eje, (-paso.giro * PI) / 2));
      pieza.scale.setScalar(1);
      if (alzar && i === alzar.paso.piedra) {
        const k = smoothstep(alzar.t, 0, 1);
        pieza.position.lerp(alzar.inicio, 1 - k);
        pieza.position.y += 0.493 * sin(k * PI);
        pieza.position.z += 1.187 * sin(k * PI);
        pieza.scale.setScalar(lerp(alzar.escala, 1, k));
        pieza.quaternion.slerp(alzar.giro, 1 - k);
      }
    }
    if (reducir || tiempo - ultimo > 0.143 || alzar || (final >= 0 && final < 2.31)) {
      sol.shadow.needsUpdate = true;
      ultimo = tiempo;
    }
    escena.updateMatrixWorld();
  }
  function piedraEn(x: number, y: number, j: Mamposteria) {
    if (!escala) return;
    const p = pantalla(x, y);
    let elegido: number | undefined,
      mejor = Infinity;
    for (const n of j.bandeja) {
      const b = sitios[BANDEJAS[j.tramo].indexOf(n)].grupo;
      const dx = Math.abs(p.x - b.position.x),
        dy = Math.abs(p.y - b.position.y);
      const alcance = Math.max(b.scale.x * 1.218, 22 / escala);
      const d = Math.hypot(dx, dy);
      if (dx <= alcance && dy <= alcance && d < mejor) {
        mejor = d;
        elegido = n;
      }
    }
    return elegido;
  }
  function huecoEn(x: number, y: number) {
    if (!escala) return;
    punto.set((2 * x) / w - 1, 1 - (2 * y) / h);
    rayo.setFromCamera(punto, camara);
    let mejor = Infinity,
      elegido: number | undefined;
    for (const [i, m] of moldes.entries()) {
      // Un hueco cubierto conserva su silueta y bloquea el margen
      // táctil de sus vecinos. Tocar el muro no coloca otra piedra.
      if (rayo.intersectObject(m.cara).length) return m.grupo.visible ? i : undefined;
      if (!m.grupo.visible) continue;
      const p = m.cara.getWorldPosition(new T.Vector3()).project(camara);
      const d = Math.hypot(((p.x + 1) * w) / 2 - x, ((1 - p.y) * h) / 2 - y);
      if (d < Math.max(22, escala * 0.688) && d < mejor) {
        mejor = d;
        elegido = i;
      }
    }
    return elegido;
  }
  return {
    escena,
    camara,
    presentar,
    piedraEn,
    huecoEn,
    get moviendo() {
      return !!alzar;
    },
    get enTejado() {
      return final >= 1.87;
    },
    girar(rad: number) {
      rumbo += rad;
      sol.shadow.needsUpdate = true;
    },
    arrastrar(x: number, y: number) {
      mano = { x, y };
    },
    soltar() {
      mano = undefined;
    },
    sacudir() {
      rechazo = 0.313;
    },
    colocar(paso: PasoCasa) {
      const o = piezas[paso.piedra];
      alzar = { paso, inicio: o.position.clone(), giro: o.quaternion.clone(), escala: o.scale.x, t: 0 };
      mano = undefined;
    },
    destruir() {
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
