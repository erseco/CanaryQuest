import * as T from 'three';
import { ABRIR, PAGINAS, recogida, type PaseoDePapel } from '../../sistemas/Libro';
import { persona } from '../persona';
import { desmontarPiezas } from '../piezas';
import { serin } from '../serin';
import { garganta } from '../sitios/trino';
import { BORDE, caminos, punto, NORMAL, VERTICAL } from './caminos';
import { figuras } from './figuras';
import { pluma, marcas } from './marcas';
import { tapas, pliego } from './tapas';

const { PI, sin, cos } = Math;
const { smoothstep, lerp, clamp } = T.MathUtils;
type Ventana = { x: number; y: number; w: number; h: number };

function desplegable(pagina: number, separacion: number) {
  const calles = caminos(pagina, separacion),
    casas = figuras(pagina, separacion - NORMAL);
  const grupo = new T.Group();
  grupo.add(calles.grupo, casas.grupo);
  return { grupo, pagina, calles, casas };
}

export function escenaLibro(pagina: number) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  escena.background = new T.Color('#9c6647');
  const sol = new T.DirectionalLight('#fff0d9', 2.147);
  sol.position.set(-4, 8.3, 2.6);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.normalBias = 0.005;
  sol.shadow.radius = 1.75;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 23 });
  camara.position.set(0, 11.67, 9.79);
  camara.lookAt(0, 0.347, 0);

  const libro = tapas(),
    hoja = pliego(libro.pagina);
  const viajero = persona(0, 0, false),
    ave = serin(),
    ficha = pluma(),
    ayuda = marcas();
  viajero.scale.setScalar(0.684);
  ave.raiz.scale.setScalar(2.492);
  ave.raiz.traverse(o => {
    if (o instanceof T.Mesh && o !== ave.sombraPie) o.castShadow = true;
  });
  let separacion = NORMAL;
  let plaza = desplegable(pagina, separacion);
  const paginaAbierta = new T.Group();
  paginaAbierta.add(viajero, ave.raiz, ficha, ayuda.grupo);
  escena.add(
    camara,
    sol,
    sol.target,
    new T.HemisphereLight('#fff6ef', '#b4ccff', 1.73),
    libro.fondo,
    libro.grupo,
    hoja.hoja,
    paginaAbierta,
    plaza.grupo,
  );
  const rayo = new T.Raycaster(),
    cursor = new T.Vector2();
  let tiempo = 0,
    ultimaSombra = -1,
    canto = 9,
    alzado = 0,
    angulo = 0.66;
  let ancho = 1,
    alto = 1,
    escala = 0;
  let antes = 0,
    conPluma = false;

  function mover(juego: PaseoDePapel, dt: number, quieto: boolean) {
    const { j, hacia, fraccion } = juego,
      { pagina, lugar } = j;
    const mapa = PAGINAS[pagina];
    const a = punto(pagina, lugar, separacion);
    const pie = (i: number) => (mapa.ruedas[i] ? 0.102 : 0.016);
    const andar = juego.moviendo && hacia !== ABRIR;
    const paso = andar ? sin(PI * fraccion) : 0;
    viajero.position.copy(a);
    viajero.position.y += pie(lugar);
    if (andar) {
      const b = punto(pagina, hacia, separacion);
      const largo = Math.hypot(b.x - a.x, b.z - a.z);
      const t = fraccion - 0.058 * sin(2 * PI * fraccion);
      const pendiente = clamp((largo * t - BORDE) / (largo - 2 * BORDE), 0, 1);
      viajero.position.lerpVectors(a, b, t);
      viajero.position.y = lerp(a.y, b.y, pendiente) + lerp(pie(lugar), pie(hacia), t) + 0.276 * paso;
      angulo = Math.atan2(b.x - a.x, b.z - a.z);
    } else if (recogida(j)) angulo = 0.698;
    else if (juego.moviendo) angulo += (dt * 2 * PI) / 0.573;
    const delta = angulo - viajero.rotation.y;
    viajero.rotation.y += Math.atan2(sin(delta), cos(delta)) * (quieto ? 1 : 1 - Math.exp(-22 * dt));
    viajero.caminar(fraccion * PI * 3, 0.588 * paso, 0, tiempo);

    const nido = punto(pagina, mapa.destino, separacion);
    const llegada = smoothstep(1 - viajero.position.distanceTo(nido) / 1.31, 0, 0.88);
    const vuelo = sin(PI * llegada);
    const cerca = viajero.position.distanceTo(nido) < 1.02;
    ave.raiz.position.copy(nido);
    ave.raiz.position.x += 0.785 * llegada;
    ave.raiz.position.z += 0.276 + 0.464 * llegada;
    ave.raiz.position.y = lerp(nido.y + 0.019, 0.014, llegada) + vuelo * 0.871;
    ave.raiz.rotation.y = -1.108 - 0.976 * llegada + 0.178 * sin(1.563 * tiempo);
    ave.sombraPie.visible = vuelo < 0.025;
    ave.postura(
      tiempo,
      vuelo,
      cerca ? 0 : Math.max(0, cos(1.437 * tiempo)) ** 19,
      quieto ? 0 : garganta(canto),
      0.417 * sin(3.43 * tiempo),
      0.51 * vuelo * llegada,
    );

    if (conPluma !== j.pluma || antes !== pagina) alzado = 0;
    alzado = quieto ? 1 : Math.min(1, alzado + dt * 2.88);
    antes = pagina;
    conPluma = j.pluma;
    ficha.visible = !recogida(j);
    const origen = punto(pagina, mapa.pluma, separacion);
    origen.y += 0.449 + 0.119 * sin(tiempo * 3.2);
    ficha.position.copy(origen);
    ficha.rotation.set(-0.783, 0.199 * sin(tiempo * 1.891), -0.537 + 0.06 * cos(tiempo * 2.114), 'YXZ');
    ficha.scale.setScalar(0.916);
    if (j.pluma) {
      const k = smoothstep(alzado, 0, 1);
      const destino = new T.Vector3(-0.237, 0.816, -0.139).applyQuaternion(viajero.quaternion).add(viajero.position);
      ficha.position.lerp(destino, k);
      ficha.position.y += sin(PI * k) * 0.673;
      ficha.rotation.z += 1.233 * k;
      ficha.scale.setScalar(lerp(0.916, 0.466, k));
    }
  }

  function pintar(
    juego: PaseoDePapel,
    dt: number,
    w: number,
    h: number,
    zona: Ventana,
    quieto: boolean,
    ruta: readonly number[],
    pliegue: number,
  ) {
    const { j } = juego;
    // En vertical el libro gana papel entre filas, sin deformar las ruedas
    // ni las figuras. Al girar el móvil se conserva la misma casilla.
    const vertical = zona.h > 0.97 * zona.w,
      tramo = vertical ? VERTICAL : NORMAL;
    if (j.pagina !== plaza.pagina || tramo !== separacion) {
      separacion = tramo;
      escena.remove(plaza.grupo);
      desmontarPiezas(plaza.grupo);
      plaza = desplegable(j.pagina, separacion);
      libro.grupo.scale.z = hoja.hoja.scale.z = 1 + (2 * (tramo - NORMAL)) / 6.968;
      libro.lapiz.position.set(vertical ? 2.161 : 6.068, -0.423, vertical ? -6.161 : 0.138);
      libro.lapiz.rotation.set(-PI / 2, vertical ? 0.224 : 0.334, vertical ? 1.472 : 0);
      viajero.scale.setScalar(vertical ? 0.817 : 0.684);
      ave.raiz.scale.setScalar(vertical ? 2.86 : 2.492);
      escena.add(plaza.grupo);
      angulo = 0.66;
    }
    ancho = w;
    alto = h;
    escala = Math.min(zona.w / 10.43, zona.h / (vertical ? 9.289 : 6.827));
    camara.left = -zona.x / escala;
    camara.right = (w - zona.x) / escala;
    camara.top = zona.y / escala;
    camara.bottom = (zona.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    if (!quieto) tiempo += dt;
    canto += dt;

    const abrir = 1 - smoothstep(Math.min(pliegue, 1 - pliegue), 0, 0.187);
    paginaAbierta.visible = plaza.grupo.visible = abrir > 0;
    plaza.casas.abrir(abrir);
    paginaAbierta.scale.y = plaza.calles.grupo.scale.y = Math.max(0.002, abrir);
    hoja.pasar(pliegue);
    ayuda.indicar(j, ruta, tiempo, separacion);
    plaza.calles.actualizar(juego);
    mover(juego, dt, quieto);
    if (quieto || tiempo - ultimaSombra > 0.055 || pliegue > 0) {
      sol.shadow.needsUpdate = true;
      ultimaSombra = tiempo;
    }
  }

  function tocar(x: number, y: number, juego: PaseoDePapel) {
    if (escala === 0 || juego.moviendo) return;
    const { j } = juego,
      pagina = j.pagina;
    cursor.set((2 * x) / ancho - 1, 1 - (2 * y) / alto);
    rayo.setFromCamera(cursor, camara);
    if (!j.pluma && rayo.intersectObject(ficha, true).length) return PAGINAS[pagina].pluma;
    if (rayo.intersectObject(ave.raiz, true).length) return PAGINAS[pagina].destino;
    if (rayo.intersectObject(viajero, true).length) return j.lugar;
    let mejor = Infinity,
      elegido: number | undefined;
    for (const i of plaza.calles.lugares) {
      const q = punto(pagina, i, separacion);
      q.y += 0.122;
      q.project(camara);
      const dx = (((1 + q.x) * ancho) / 2 - x) / escala,
        dy = (((1 - q.y) * alto) / 2 - y) / escala;
      const d = Math.hypot(dx, dy * 1.155);
      if (d < mejor && d < 0.961) {
        mejor = d;
        elegido = i;
      }
    }
    if (elegido !== undefined) return elegido;

    // Un toque entre dos losetas contiguas al personaje cruza el paso.
    for (const [a, b] of PAGINAS[pagina].caminos) {
      if (a !== j.lugar && b !== j.lugar) continue;
      const p = punto(pagina, a, separacion)
        .lerp(punto(pagina, b, separacion), 0.5)
        .project(camara);
      if (
        Math.hypot(((1 + p.x) * ancho) / 2 - x, ((1 - p.y) * alto) / 2 - y) <
        (a % 4 === b % 4 && separacion === VERTICAL ? 0.781 : 0.486) * escala
      )
        return a === j.lugar ? b : a;
    }
  }

  return {
    escena,
    camara,
    pintar,
    tocar,
    cantar() {
      canto = 0;
    },
    destruir() {
      libro.pagina.dispose();
      libro.madera.dispose();
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
