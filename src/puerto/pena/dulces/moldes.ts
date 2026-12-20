import * as T from 'three';
import { posicionMolde, calorMolde, SECTOR, DORADA, AVISO_HORNO, type Quesadillas } from '../../../sistemas/Quesadillas';
import {
  grupo,
  type Banco,
  PI,
  cos,
  sin,
  cal,
  crema,
  miel,
  cacao,
  borde,
  azul,
  turquesa,
  hojalata,
  peltre,
  menta,
  cobre,
  canela,
} from './utensilios';
const { smoothstep: suave, lerp, clamp } = T.MathUtils;
export const RADIO = 0.709;

/** Doce ondas continuas en el molde, el hojaldre y la pasta.
 * El borde que queda a la vista sigue la misma curva al crecer. */
export function flor() {
  const f = new T.Shape();
  for (let i = 0; i < 120; i++) {
    const a = (PI * i) / 60,
      r = 0.897 + 0.089 * Math.sqrt(0.516 + 0.484 * cos(12 * a)) + 0.027 * cos(12 * a);
    const x = r * cos(a),
      y = r * sin(a);
    if (i === 0) f.moveTo(x, y);
    else f.lineTo(x, y);
  }
  f.closePath();
  return new T.ExtrudeGeometry(f, { depth: 1, bevelSegments: 2, bevelSize: 0.038, bevelThickness: 0.146, steps: 1 });
}

const crudo = new T.Color('#ffdfa1'),
  dorado = new T.Color('#ff9e25'),
  tueste = new T.Color('#a83e0d');
function molde(o: Banco, raiz: T.Group, n: number, perfil: T.ExtrudeGeometry) {
  const u = posicionMolde(0, n);
  const g = grupo(raiz, RADIO * u.x, RADIO * u.y, 0.171);
  const { p, disco, aro, perla, bola, unir } = o;
  disco('#362023', 0.519, -0.011, 0.019, 0.016, -0.011);
  p(peltre, 0, 0, 0.017, 0.471, 0.471, 0.116, perfil);
  p(hojalata, 0, 0, 0.144, 0.476, 0.476, 0.022, perfil);
  p('#dfd4b8', 0, 0, 0.168, 0.451, 0.451, 0.016, perfil);
  p('#c09365', 0, 0, 0.182, 0.408, 0.408, 0.018, perfil);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p(crema, 0.405 * cos(a), 0.405 * sin(a), 0.211, 0.064, 0.071, 0.032, perla, 0, 0, a);
    p(cal, 0.436 * cos(a), 0.436 * sin(a), 0.228, 0.018, 0.036, 0.012, perla, 0, 0, a);
  }
  unir(g);
  const marca = grupo(g);
  aro(menta, 0.543, 0.178);
  unir(marca, menta, 0.413);
  const masa = grupo(g, 0, 0, 0.213);
  p('#bd7748', 0, 0, 0, 0.417, 0.417, 0.073, perfil);
  p('#ffeaae', 0, 0, 0.076, 0.412, 0.412, 0.039, perfil);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p('#ffe399', 0.333 * cos(a), 0.333 * sin(a), 0.108, 0.091, 0.077, 0.034, perla, 0, 0, a);
  }
  p('#fff4ce', 0, 0, 0.103, 0.341, 0.341, 0.058, perla);
  const pasta = unir(masa, '#ffb745', 0);
  const moteado = grupo(masa);
  for (let i = 0; i < 39; i++) {
    const a = 2.411 * i,
      r = 0.314 * Math.sqrt(o.azar());
    const d = 0.009 + 0.019 * o.azar();
    const z = 0.104 + 0.058 * Math.sqrt(1 - (r / 0.341) ** 2);
    p(i % 3 ? '#ac5725' : '#ffd58c', r * cos(a), r * sin(a), z, d, d * 0.689, 0.006, bola, 0, 0, a);
  }
  unir(moteado);
  const lista = grupo(g, 0, 0, 0.453);
  disco(borde, 0.171, 0, 0.029);
  aro(menta, 0.167, 0.021, 0, 0, o.asa);
  unir(lista);
  o.estrella(0, 0, 0.043, 0.125, cal);
  const brillo = unir(lista, menta, 0.541);
  return (j: Quesadillas) => {
    const horno = j.etapa === 2;
    const m = j.movimiento,
      activa = m?.i === n;
    const retirando = activa && m.gesto === 'pala';
    const f = retirando ? j.progreso : 0;
    g.visible = !horno || !j.servidas[n];
    if (!g.visible) return;
    const z = horno ? j.calor[n] : 0;
    const terminado = z >= DORADA;
    const verter = activa && m.gesto === 'cucharada';
    const carga = horno || j.servidas[n] ? 1 : verter ? suave(j.progreso, 0.232, 0.817) : 0;
    masa.visible = carga > 0;
    const subir = 1 + suave(z, 0, 0.985) * 0.424;
    masa.scale.set(Math.sqrt(carga), Math.sqrt(carga), subir * carga);
    moteado.visible = z > 0.237;
    pasta.material.color
      .copy(crudo)
      .lerp(dorado, suave(z, 0, 1.012))
      .lerp(tueste, suave(z, 1, 1.591));
    pasta.material.emissiveIntensity = 0.093 * suave(z, 0.213, 0.944);
    const a = j.giro + n * SECTOR;
    marca.visible = !horno ? !j.servidas[n] && j.centrada === n : terminado;
    lista.visible = terminado;
    lista.rotation.z = j.giro;
    lista.scale.setScalar(j.reducido ? 1 : 1 + 0.059 * sin(j.t * (z >= AVISO_HORNO ? 12 : 5.7)));
    brillo.material.emissive.set(z >= AVISO_HORNO ? '#ff4a12' : menta);
    brillo.material.emissiveIntensity = z >= AVISO_HORNO ? 1.637 : 0.379;
    if (horno && terminado) marca.position.z = 0.04;
    const b = horno ? calorMolde(a) : 0;
    g.position.set(RADIO * u.x, RADIO * u.y, 0.171 + b * 0.016 + f * 0.42);
    if (retirando) {
      const x = sin(a) * RADIO,
        y = cos(a) * RADIO;
      const dx = lerp(x, 0, f) - x,
        dy = lerp(y, -1.262, f) - y;
      g.position.x += dx * cos(j.giro) - dy * sin(j.giro);
      g.position.y += dx * sin(j.giro) + dy * cos(j.giro);
      g.scale.setScalar(1 - 0.723 * f);
    } else g.scale.setScalar(1);
  };
}

function cucharon(g: T.Group, o: Banco) {
  const cazo = grupo(g),
    liquido = grupo(cazo);
  const { p, disco, aro, taza, perla, unir } = o;
  p(peltre, 0.487, 0.034, 0, 1.012, 0.107, 0.041, o.cubo, 0, 0, 0.077);
  p(hojalata, 0.55, 0.033, 0.026, 0.841, 0.063, 0.026, o.cubo, 0, 0, 0.077);
  p(cacao, 1.073, 0.089, 0, 0.504, 0.124, 0.084, perla, 0, 0, 0.079);
  p(cobre, 1.039, 0.094, 0.038, 0.452, 0.093, 0.068, perla, 0, 0, 0.079);
  disco(cal, 0.049, 0.107, 0.011, 1.313, 0.113, o.grano);
  disco(hojalata, 0.244, -0.044, 0.201, 0, 0, taza);
  aro(cal, 0.241, 0.063, 0, 0, o.asa);
  disco(peltre, 0.213, 0.053, 0.019);
  p(hojalata, 0, -0.213, 0.031, 0.087, 0.113, 0.048, perla);
  unir(cazo);
  p(crema, 0, 0, 0.071, 0.216, 0.213, 0.061, perla);
  p(cal, -0.081, 0.031, 0.127, 0.069, 0.023, 0.012, perla, 0, 0, 0.353);
  unir(liquido);
  const chorro = grupo(g);
  // El hilo se estrecha al caer. Devolver el cucharón corta el
  // chorro desde arriba y deja un último hilo sobre la masa.
  const hilo = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0.018),
    new T.Vector3(0.012, -0.013, 0.218),
    new T.Vector3(0.022, -0.032, 0.393),
    new T.Vector3(0, 0, 0.561),
  ]);
  const cinta = new T.TubeGeometry(hilo, 9, 0.044, 9, false);
  p(crema, 0, 0, 0, 1, 1, 1, cinta);
  cinta.dispose();
  p(cal, 0, 0, 0, 0.084, 0.093, 0.028, perla);
  p(crema, 0, 0, 0.561, 0.069, 0.069, 0.083, perla);
  unir(chorro, '#ffb665', 0.391);
  const guia = grupo(g, 0, 0.984, 0.524);
  const origen = new T.Vector3(),
    eje = new T.Vector3(0, 0, 1),
    caida = new T.Vector3();
  for (const s of [-1, 1]) {
    p(menta, 0.275 * s, 0, 0, 0.129, 0.033, 0.031, perla);
    p(menta, 0.211 * s, 0.048, 0, 0.101, 0.034, 0.036, perla, 0, 0, 0.775 * s);
    p(menta, 0.211 * s, -0.048, 0, 0.101, 0.034, 0.036, perla, 0, 0, -0.775 * s);
  }
  unir(guia, menta, 0.913);
  return (j: Quesadillas) => {
    const f = j.movimiento?.gesto === 'cucharada' ? j.progreso : 0;
    const arco = sin(f * PI);
    cazo.position.set(0.111 * (1 - arco), 1.217 - 0.271 * arco, 0.743 + 0.425 * arco);
    cazo.rotation.set(0.153 + arco * 1.666, 0, 0.241 - arco * 0.165);
    const vaciar = suave(f, 0.228, 0.949);
    liquido.scale.set(1 - 0.963 * vaciar, 1 - 0.898 * vaciar, 1 - 0.937 * vaciar);
    liquido.position.set(0, -0.183 * vaciar, 0);
    const r = clamp(sin((f - 0.133) * PI * 1.364) * 1.48, 0, 1);
    chorro.visible = f > 0.153 && f < 0.824;
    if (chorro.visible) {
      origen.set(0, -0.265, 0.058).applyQuaternion(cazo.quaternion).add(cazo.position);
      caida.set(0, 0.703, 0.396 + 0.132 * suave(f, 0.219, 0.821));
      chorro.position.lerpVectors(origen, caida, suave(f, 0.134, 0.253));
      origen.sub(chorro.position);
      const altura = origen.length();
      chorro.visible = altura > 0.003;
      chorro.quaternion.setFromUnitVectors(eje, origen.normalize());
      chorro.scale.set(r, r, (altura / 0.561) * (1 - suave(f, 0.726, 0.827)));
    }
    guia.visible = !j.completo && !f;
  };
}

export function fuente(g: T.Group, o: Banco, horno: boolean) {
  const { p, aro, unir, disco } = o;
  o.sombra(0.053, -0.017, 1.358, 0.063);
  disco(cacao, 1.359, 0.085, 0.043);
  disco(hojalata, 1.337, 0.114, 0.038);
  disco(peltre, 1.312, 0.137, 0.025);
  unir(g);
  const base = grupo(g);
  disco(horno ? '#533333' : azul, 1.28, 0.133, 0.035);
  aro(horno ? cobre : turquesa, 1.265, 0.157);
  aro(horno ? canela : cal, 1.214, 0.157);
  for (let k = 0; k < 48; k++) {
    const a = (k * PI) / 24,
      r = 1.301;
    p(k % 4 ? hojalata : miel, r * cos(a), r * sin(a), 0.153, 0.038, k % 4 ? 0.013 : 0.037, 0.018, o.cubo, 0, 0, a);
  }
  disco(borde, 0.153, 0.177, 0.083);
  aro(miel, 0.141, 0.227);
  disco(cobre, 0.075, 0.239, 0.026, 0, 0, o.grano);
  p(cacao, 0, 0, 0.256, 0.108, 0.017, 0.007, o.cubo, 0, 0, -0.469);
  unir(base);
  const perfil = flor();
  const moldes = [0, 1, 2].map(n => molde(o, base, n, perfil));
  perfil.dispose();
  const llenar = horno ? undefined : cucharon(g, o);
  return (j: Quesadillas) => {
    base.rotation.z = -j.giro;
    for (const pieza of moldes) pieza(j);
    llenar?.(j);
  };
}
