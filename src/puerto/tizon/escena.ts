import * as T from 'three';
import {
  DIBUJOS,
  completadoTizon,
  iluminado,
  opciones,
  recorrido,
  mismaLinea,
  type Trazado,
  type Grabado,
} from '../../sistemas/Tizon';
import { tizonDeCuerda } from '../julan/tizon';
import { tallerDePiezas, desmontarPiezas } from '../piezas';
import { banco, plancha, luzDeBrazo } from './mesa';

type Ventana = { x: number; y: number; w: number; h: number };
const { cos, sin, PI, atan2, hypot, min, max } = Math;
const PICADO = 0.599,
  ALTO = 0.154;
const corto = (a: number) => atan2(sin(a), cos(a));
const liso = (color: string) => new T.MeshBasicMaterial({ color });
const blanco = '#fff5bf',
  luz = '#5feacc',
  oro = '#ffc748';

function indicadores(m: Grabado) {
  const raiz = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  raiz.add(plancha(m));
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    aro = new T.TorusGeometry(0.221, 0.031, 7, 24).rotateX(-PI * 0.5);
  const centro = new T.OctahedronGeometry(0.106);
  const clavos = m.puntos.map(([x, z]) => {
    p('#42241e', x, 0.067, z, 0.521, 0.096, 0.521, disco);
    p('#b57737', x, 0.123, z, 0.418, 0.061, 0.418, disco);
    p('#273e3d', x, 0.151, z, 0.314, 0.048, 0.314, disco);
    const anillo = new T.Mesh(aro, liso('#c18d54'));
    const gema = new T.Mesh(centro, liso(blanco));
    gema.position.set(x, 0.212, z);
    anillo.position.set(x, 0.158, z);
    raiz.add(anillo, gema);
    return { anillo, gema };
  });
  reunir(raiz);
  disco.dispose();
  const viga = new T.BoxGeometry();
  const lineas = m.surcos.map(([a, b]) => {
    const [x, z] = m.puntos[a],
      [u, v] = m.puntos[b],
      r = hypot(u - x, v - z);
    const linea = new T.Mesh(viga, liso(luz));
    linea.rotation.y = atan2(z - v, u - x);
    const flecha = new T.Group();
    // Las dos ramas se juntan en +X. El eje local se orienta hacia el
    // extremo libre del surco, incluso si se llega desde el último clavo.
    for (const l of [-1, 1]) p('#fffcc2', 0, 0, l * 0.081, 0.294, 0.058, 0.084, viga, 0, 0.677 * l);
    reunir(flecha, false);
    raiz.add(linea, flecha);
    return { linea, flecha, a, b, x, z, u, v, r };
  });
  const sugerido = new T.Group();
  const giro = new T.TorusGeometry(0.336, 0.033, 6, 32).rotateX(-PI / 2);
  const foco = new T.Mesh(giro, liso('#fff8c7'));
  sugerido.add(foco);
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.5 * i;
    p('#fff4ab', 0.418 * cos(a), 0, 0.418 * sin(a), 0.106, 0.037, 0.059, viga, 0, -a);
  }
  reunir(sugerido, false);
  raiz.add(sugerido);
  return { raiz, clavos, lineas, sugerido };
}

export function escenaTizon(inicial: Trazado) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 49);
  camara.position.set(0, 23 * cos(PICADO) + ALTO, 23 * sin(PICADO));
  camara.lookAt(0, ALTO, 0);
  const sol = new T.DirectionalLight('#ffdf9a', 2.147);
  sol.castShadow = true;
  sol.shadow.bias = -0.00033;
  sol.shadow.normalBias = 0.012;
  sol.shadow.mapSize.set(768, 768);
  Object.assign(sol.shadow.camera, { left: -5.366, right: 5.366, bottom: -4.6, top: 4.6, far: 24 });
  const borde = new T.DirectionalLight('#b9e3ff', 0.795);
  borde.position.set(-2.141, 6.926, -6.431);
  const brazo = luzDeBrazo();
  const halo = new T.PointLight('#ffae52', 1.944, 3.98);
  halo.position.set(0, 0.657, 0.743);
  brazo.add(halo);
  const tizon = tizonDeCuerda();
  tizon.grupo.scale.setScalar(0.994);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.304, 18).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#361b1f', transparent: true, opacity: 0.359, depthWrite: false }),
  );
  const chispas = new T.Group();
  const destello = new T.OctahedronGeometry(0.068);
  const tonos = [liso('#fff4a8'), liso('#fcca46'), liso('#65ebd9')];
  for (let i = 0; i < 18; i++) chispas.add(new T.Mesh(destello, tonos[i % 3]));
  escenario();
  function escenario() {
    escena.background = new T.Color('#194548');
    escena.add(
      camara,
      sol,
      sol.target,
      borde,
      new T.HemisphereLight('#fff7e2', '#f8b882', 1.537),
      banco(),
      brazo,
      sombra,
      tizon.grupo,
      chispas,
    );
  }
  let pagina = inicial.pagina,
    mesa = indicadores(DIBUJOS[pagina]);
  escena.add(mesa.raiz);
  let escala = 0,
    ventana: Ventana = { x: 0, y: 0, w: 1, h: 1 };
  let tiempo = 0,
    angulo = (inicial.luz * PI) / 2,
    ronza = 0,
    rumbo = -0.339,
    recorridoPatas = 0,
    impacto = 2;
  let salto: { desde: number; hasta: number; giro: number; fase: number; atras: boolean; largo: number } | undefined;
  let rechazo = -1;

  function cambiar(nuevo: Trazado) {
    escena.remove(mesa.raiz);
    desmontarPiezas(mesa.raiz);
    pagina = nuevo.pagina;
    mesa = indicadores(DIBUJOS[pagina]);
    escena.add(mesa.raiz);
    salto = undefined;
    angulo = (nuevo.luz * PI) / 2;
    impacto = 2;
    recorridoPatas = 0;
    rumbo = -0.339;
    rechazo = -1;
  }

  function mover(desde: number, hasta: number, atras: boolean) {
    const m = DIBUJOS[pagina],
      [x, z] = m.puntos[desde],
      [u, v] = m.puntos[hasta];
    salto = { desde, hasta, giro: rumbo, fase: 0, atras, largo: hypot(x - u, z - v) };
    rumbo = atan2(z - v, u - x);
    rechazo = -1;
  }
  function presentar(t: Trazado, dt: number, w: number, h: number, rect: Ventana, fijo: boolean, pista: number) {
    ventana = rect;
    escala = max(0.001, min(rect.w / 7.943, rect.h / 5.518));
    camara.left = -rect.x / escala;
    camara.right = (w - rect.x) / escala;
    camara.top = rect.y / escala;
    camara.bottom = (rect.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    if (pagina !== t.pagina) cambiar(t);
    if (!fijo) tiempo += dt;
    const m = DIBUJOS[pagina],
      viaje = t.viaje,
      actual = viaje.at(-1)!,
      siguientes = opciones(m, viaje);
    const completo = completadoTizon(t);
    const rad = (t.luz * PI) / 2,
      delta = corto(rad - angulo);
    angulo = fijo || Math.abs(delta) < 0.002 ? rad : angulo + delta * (1 - Math.exp(-dt * 13.9));
    brazo.position.set(3.464 * sin(angulo), 0, -2.678 * cos(angulo));
    brazo.rotation.y = -angulo;
    sol.position.set(sin(angulo) * 9.772, 4.173, -cos(angulo) * 9.772);
    const pulso = fijo ? 0 : sin(tiempo * 5.143);
    const v = salto;
    let avance = 1,
      brinco = 0,
      ritmo = 0,
      cuerpo = rumbo,
      patas = 0;
    let [x, z] = m.puntos[actual];
    if (v) {
      v.fase = fijo ? 1 : min(1, v.fase + dt / (0.183 + 0.099 * v.largo));
      const u = v.fase,
        a = T.MathUtils.smoothstep(u, 0, 0.365);
      avance = T.MathUtils.smoothstep(u, 0.141, 1);
      cuerpo = v.giro + corto(rumbo - v.giro) * a;
      const [px, pz] = m.puntos[v.desde];
      x = px + (x - px) * avance;
      z = pz + (z - pz) * avance;
      brinco = 4 * avance * (1 - avance);
      ritmo = min(1, brinco * 4);
      patas = avance * v.largo * 8.112;
    }
    ronza = max(0, ronza - dt);
    impacto += dt;
    const queja = fijo ? 0 : sin(ronza * 39) * ronza * 0.206;
    const peso = 0.227 * brinco;
    tizon.grupo.position.set(x + queja, 0.184 + peso, z);
    tizon.grupo.rotation.set(0, cuerpo, brinco * (0.31 - 0.578 * avance), 'YXZ');
    tizon.actualizar(tiempo, recorridoPatas + patas, ritmo, fijo);
    sombra.position.set(x, 0.183, z);
    sombra.scale.set(1.48 - 0.426 * brinco, 1, 0.778);
    sombra.rotation.y = cuerpo;
    for (const [i, { anillo, gema }] of mesa.clavos.entries()) {
      const disponible = siguientes.includes(i),
        activo = disponible && iluminado(m, [actual, i], t.luz);
      const hecho = viaje.includes(i);
      const acento = !fijo && ronza > 0 && rechazo === i;
      anillo.material.color.set(acento ? '#ff7850' : activo ? luz : hecho ? oro : disponible ? '#ffdcbc' : '#9e7d63');
      anillo.scale.setScalar(activo ? 1.154 + pulso * 0.137 : 1);
      gema.visible = i !== actual || !!v;
      gema.material.color.set(activo ? blanco : hecho ? oro : disponible ? '#b49777' : '#7b664e');
      gema.scale.setScalar(activo ? 1.146 : 0.694);
      gema.rotation.y = tiempo * 1.126 + i;
      gema.position.y = activo ? 0.259 + 0.055 * pulso : 0.206;
    }
    for (const k of mesa.lineas) {
      const { a, b, linea, flecha, x, z, u, v: fin, r } = k;
      const paso = v && mismaLinea([a, b], v.desde, v.hasta) ? v : undefined;
      const usado = recorrido(viaje, [a, b]);
      const nueva = iluminado(m, [a, b], t.luz);
      const cerca = !usado && (a === actual || actual === b);
      const p = paso ? (paso.atras ? 1 - avance : avance) : 1;
      const primero = paso && (paso.atras ? paso.hasta : paso.desde) === b;
      const mitad = primero ? 1 - p * 0.5 : p * 0.5;
      linea.position.set(x + (u - x) * mitad, usado || paso ? 0.088 : 0.058, z + (fin - z) * mitad);
      linea.scale.set(max(0.003, p * r), 0.022, usado || paso ? 0.102 : nueva && cerca ? 0.069 : nueva ? 0.044 : 0.021);
      linea.material.color.set(usado || paso ? oro : nueva ? (cerca ? luz : '#81a994') : '#423536');
      flecha.visible = cerca && nueva && !v;
      if (flecha.visible) {
        const f = 0.5 + (a === actual ? 1 : -1) * 0.059 * pulso;
        flecha.position.set(x + (u - x) * f, 0.113, z + (fin - z) * f);
        flecha.rotation.y = linea.rotation.y + (a === actual ? 0 : PI);
      }
    }
    mesa.sugerido.visible = pista >= 0 && !v;
    if (mesa.sugerido.visible) {
      const [s, f] = m.puntos[pista];
      mesa.sugerido.position.set(s, 0.282, f);
      mesa.sugerido.rotation.y = 0.72 * tiempo;
      mesa.sugerido.scale.setScalar(1.089 + 0.082 * pulso);
    }
    chispas.visible = !fijo && !v && impacto < (completo ? 1.68 : 0.434);
    if (chispas.visible) {
      const f = impacto / (completo ? 1.68 : 0.434);
      for (const [i, c] of chispas.children.entries()) {
        const a = i * 2.39,
          r = (0.36 + f * (completo ? 1.384 : 0.28)) * (0.86 + 0.132 * cos(i));
        c.position.set(
          x + r * sin(a),
          0.138 + 4 * f * (1 - f) * (completo ? 1.381 : 0.552) * (0.72 + 0.31 * sin(3.57 * i)),
          z + r * cos(a),
        );
        c.scale.setScalar((1 - f) * (completo ? 1.453 : 0.756));
      }
    }
    if (v && v.fase >= 1) {
      salto = undefined;
      recorridoPatas += patas;
      impacto = v.atras ? 2 : 0;
    }
  }

  function tocar(x: number, y: number, t: Trazado) {
    if (!escala) return -1;
    const a = (x - ventana.x) / escala,
      b = (y - ventana.y) / escala;
    const puntos = DIBUJOS[t.pagina].puntos;
    const clavo = t.viaje.at(-1)!;
    let cerca = max(0.431, 21 / escala),
      elegido = -1;
    // Elegir primero el clavo, incluso en apaisado con zonas de toque
    // vecinas. Admitir también la mitad del trazo bajo la flecha.
    for (const [i, [u, v]] of puntos.entries()) {
      const d = hypot(a - u, b - v * cos(PICADO));
      if (d < cerca) {
        cerca = d;
        elegido = i;
      }
    }
    const dx = a - brazo.position.x,
      dy = b - (brazo.position.z * cos(PICADO) - 0.224);
    if (hypot(dx, dy) < min(max(0.488, 22 / escala), cerca)) return -2;
    if (elegido >= 0) return elegido;
    const [px, pz] = puntos[clavo];
    for (const i of opciones(DIBUJOS[t.pagina], t.viaje)) {
      const [u, v] = puntos[i],
        d = hypot(a - (px + u) * 0.5, b - (pz + v) * 0.5 * cos(PICADO));
      if (d < max(0.476, cerca)) return i;
    }
    return -1;
  }
  return {
    escena,
    camara,
    presentar,
    mover,
    tocar,
    cambiar,
    get enSalto() {
      return !!salto;
    },
    negar(punto: number) {
      rechazo = punto;
      ronza = 0.327;
    },
    destruir() {
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
