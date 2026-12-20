import * as T from 'three';
import type { Merienda } from '../../sistemas/Merienda';
import type { Atuendo } from '../../sistemas/Viajero';
import type { AspectoCan } from '../../sistemas/Chispa';
import { probarChapa } from '../chispa';
import { crearGatito } from '../sitios/gatito';
import { persona, SEMICADERA, type Apoyo } from '../persona';
import { CADERA, TOBILLO } from '../marcha';
import { prepararRopa } from '../ropa';
import { luchadora } from '../joapira/brega/cuerpos';
import { sombra } from '../teide/disco/chispas';
import { desmontarPiezas } from '../piezas';
import { posicionReparto } from './camino';
import { camaraDePunta, type Marco } from './camara';
import { bandeja } from './bandeja';
import { pardelaDePapel } from './papel';

const { PI, sin, cos, min } = Math;
const { lerp, smoothstep } = T.MathUtils;
export type Muelle = {
  escena: T.Scene;
  ropa: Atuendo;
  can?: AspectoCan;
  viajero: T.Group;
  perro?: T.Group;
  gato?: T.Group;
  animar(dt: number, t: number, v: T.Group, camara: T.PerspectiveCamera, reducir: boolean): void;
  volver(t: number): void;
};

function botas(v: ReturnType<typeof persona>) {
  const pies: [Apoyo, Apoyo] = [
    { posicion: new T.Vector3(), giro: new T.Quaternion() },
    { posicion: new T.Vector3(), giro: new T.Quaternion() },
  ];
  /** El pie en apoyo retrocede en el marco del cuerpo tantos centímetros
   * como avanzó el viajero. El otro describe un arco con la misma velocidad
   * horizontal en ambos extremos para evitar el patinaje al pisar. */
  return (d: number, peso: number, t: number) => {
    const paso = d / 0.393;
    v.bracear(PI * paso, peso * 0.61, 0, t);
    for (const [i, p] of pies.entries()) {
      const u = (paso + i + 0.5) % 2;
      const a = sin(PI * (u - 1));
      const altura = u > 1 ? 0.119 * a * a : 0;
      const z = u < 1 ? 0.5 - u : -0.5 + 2 * smoothstep(u, 1, 2) - (u - 1);
      p.posicion.set((i ? 1 : -1) * SEMICADERA, TOBILLO + altura * peso, 0.393 * z * peso);
    }
    v.apoyar(pies, CADERA - 0.022 * peso * (1 + 0.58 * cos(2 * PI * paso)));
  };
}

function recibir() {
  const y = luchadora(false),
    p = new T.Vector3();
  y.raiz.scale.setScalar(0.924);
  y.raiz.position.set(79.252, 0.422, 12.284);
  y.raiz.rotation.y = 1.338;
  const base = sombra(0.439);
  base.position.y = 0.008;
  y.raiz.add(base);
  function saludar(j: Merienda, t: number, f: number) {
    const gesto = j.reducido ? 0 : 1;
    y.cuerpo.position.set(0.017 * sin(t * 3) * gesto, 0.711 - 0.072 * f, 0.02);
    y.cuerpo.rotation.x = 0.072 + 0.237 * f;
    y.cabeza.rotation.set(-0.017 - 0.185 * f + 0.046 * gesto * sin(t * 3), -0.397 * (1 - f), -0.092 * f);
    for (const l of y.lados) {
      l.pisar(p.set(0.151 * l.s, 0.072, -0.157 * l.s), 0);
      const arriba = Number(l.s < 0) * (1 - f);
      const ondear = arriba * gesto;
      l.coger(
        p.set(
          l.s * (0.352 - 0.135 * f + 0.112 * arriba) + 0.144 * ondear * sin(7.43 * t),
          0.593 + 0.883 * arriba + 0.247 * f + 0.05 * ondear * cos(7 * t),
          0.125 + 0.072 * arriba + 0.544 * f,
        ),
      );
    }
  }
  return { raiz: y.raiz, saludar };
}

export function escenaMerienda(m: Muelle) {
  const raiz = new T.Group();
  const personaReal = m.viajero.visible,
    canReal = m.perro?.visible,
    gatoReal = m.gato?.visible;
  m.viajero.visible = false;
  if (m.perro) m.perro.visible = false;
  if (m.gato) m.gato.visible = false;
  m.escena.add(raiz);
  const v = persona(0, 0, false);
  prepararRopa(v)(m.ropa);
  const pasos = botas(v),
    suelo = sombra(0.384);
  suelo.material.opacity = 0.32;
  suelo.position.y = 0.033;
  v.add(suelo);
  const perro = m.can ? probarChapa() : undefined;
  if (m.can && perro) {
    perro.poner(m.can);
    const sombraCan = sombra(0.292);
    sombraCan.position.y = 0.031;
    sombraCan.material.opacity = 0.273;
    perro.grupo.add(sombraCan);
    raiz.add(perro.grupo);
  }
  const bizcocho = m.gato && crearGatito();
  if (bizcocho) {
    const apoyo = sombra(0.255);
    apoyo.position.y = 0.027;
    bizcocho.gato.add(apoyo);
    raiz.add(bizcocho.gato);
  }
  const mesa = bandeja(),
    amiga = recibir(),
    papel = pardelaDePapel();
  const { camara, colocar } = camaraDePunta(!!perro || !!bizcocho);
  raiz.add(v, amiga.raiz, papel.raiz);
  let ultimo = 0;
  function presentar(j: Merienda, w: number, h: number, margen: Marco, dt: number) {
    const t = j.reducido ? 0 : j.reloj;
    const { x, z, rumbo } = posicionReparto(j);
    const compartir = j.fin ? smoothstep(j.descanso, 0.287, 1.648) : 0;
    const peso = j.reducido ? 0 : min(1, j.ritmo / j.calle.paso);
    v.position.set(x, 0.418, z);
    v.rotation.y = lerp(rumbo, PI * 1.392, compartir);
    pasos(j.distancia, peso, t);
    const altura = 0.798 + 0.047 * compartir + 0.024 * Number(j.resguardo > 0);
    v.sujetar(altura, -0.317 * j.inclinacion, 0.302, j.caja, mesa.raiz);
    mesa.situar(j, t);
    v.cabeza.rotation.x -= 0.113 + 0.175 * compartir;
    if (perro) {
      const l = rumbo,
        a = -0.799,
        b = -0.328;
      perro.grupo.position.set(x + a * cos(l) + b * sin(l), 0.418, z - a * sin(l) + b * cos(l));
      perro.grupo.rotation.y = l + 0.846 * Number(!peso);
      perro.animar(t, j.distancia * 6.37, peso, j.fin ? 1 : 0);
    }
    if (bizcocho) {
      const lado = perro ? 0.7 : -0.799;
      bizcocho.gato.position.set(x + lado * cos(rumbo) - 0.328 * sin(rumbo), 0.418, z - lado * sin(rumbo) - 0.328 * cos(rumbo));
      bizcocho.gato.rotation.y = rumbo - Math.sign(lado) * 0.846 * (1 - peso);
      bizcocho.animar(dt, t, j.ritmo * dt, 0, false, false, j.reducido);
    }
    amiga.saludar(j, t, compartir);
    papel.raiz.visible = j.fin;
    if (j.fin) {
      const volar = smoothstep(j.descanso, 1.491, 2.896);
      papel.raiz.position.set(
        80.045 + 0.085 * volar * cos(3 * t),
        1.467 + 0.725 * volar + 0.068 * volar * sin(t * 3),
        12.74 + 0.39 * volar,
      );
      papel.raiz.scale.setScalar(volar * 0.937);
      papel.raiz.rotation.set(0.046, 0.318 + sin(t * 1.72) * 0.461, 0.133 * sin(t * 2.85));
      papel.batir(0.15 + 0.537 * sin(t * 6.09));
    }
    colocar(j, v.position, w, h, margen);
    if (!j.pausa) ultimo = t;
    m.animar(j.pausa ? 0 : dt, ultimo, v, camara, j.reducido);
  }
  return {
    camara,
    viajero: v,
    amiga: amiga.raiz,
    perro: perro?.grupo,
    gato: bizcocho?.gato,
    mesa,
    papel: papel.raiz,
    presentar,
    cerrar() {
      m.escena.remove(raiz);
      desmontarPiezas(raiz);
      m.viajero.visible = personaReal;
      if (m.perro && canReal !== undefined) m.perro.visible = canReal;
      if (m.gato && gatoReal !== undefined) m.gato.visible = gatoReal;
      m.volver(ultimo);
    },
  };
}
