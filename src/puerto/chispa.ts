import * as T from 'three';
import type { CasaPuerto, Pueblo } from '../data/pueblos';
import type { Partida } from '../sistemas/SaveManager';
import { aspectoCan, paseoConChispa, type AspectoCan } from '../sistemas/Chispa';
import { alturaInterior, alturaPaseo, rutaPuerto, sueloInterior, sueloParaBotas, transitable } from './paseo';
import { canDeRonda } from './vegueta/lumbre';
import { crearGatito } from './sitios/gatito';
import { desmontarPiezas, tallerDePiezas } from './piezas';

/** Patas diagonales al trote, peto blanco, collar azul y cola con la punta clara. */
function chispaDePlaya() {
  const { pieza, reunir, bola } = tallerDePiezas();
  const grupo = new T.Group(),
    cuerpo = new T.Group(),
    cabeza = new T.Group(),
    cola = new T.Group();
  const pelo = '#b85f29',
    canela = '#da873c',
    blanco = '#fff1cb',
    negro = '#271d21';
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  grupo.add(cuerpo);
  cuerpo.add(cabeza, cola);
  pieza(pelo, 0, 0.338, -0.035, 0.369, 0.348, 0.641, redondo);
  pieza(blanco, 0, 0.32, 0.136, 0.337, 0.35, 0.36, redondo);
  pieza('#146c85', 0, 0.46, 0.18, 0.384, 0.086, 0.358, new T.CylinderGeometry(0.5, 0.5, 1, 10));
  pieza('#ffbc37', 0, 0.414, 0.367, 0.09, 0.093, 0.037, bola);
  reunir(cuerpo);
  cola.position.set(0, 0.384, -0.297);
  pieza(pelo, 0, 0.087, -0.093, 0.09, 0.289, 0.092, redondo, -0.793);
  pieza(blanco, 0, 0.189, -0.17, 0.091, 0.158, 0.099, bola, -0.243);
  reunir(cola);
  cabeza.position.set(0, 0.611, 0.215);
  pieza(canela, 0, 0.01, 0, 0.421, 0.392, 0.425, redondo);
  pieza(blanco, 0, -0.066, 0.176, 0.245, 0.17, 0.23, redondo);
  pieza(negro, 0, -0.021, 0.282, 0.101, 0.074, 0.066, bola);
  pieza('#e87479', 0, -0.138, 0.242, 0.069, 0.092, 0.051, bola);
  for (const l of [-1, 1]) {
    pieza('#844223', l * 0.19, 0.178, -0.019, 0.152, 0.286, 0.161, bola, -0.147, 0, -l * 0.33);
    pieza('#e4a178', l * 0.187, 0.188, 0.038, 0.079, 0.156, 0.063, bola, -0.147, 0, -l * 0.33);
    pieza(negro, l * 0.097, 0.039, 0.177, 0.063, 0.079, 0.064, redondo);
    pieza('#ffffff', l * 0.097 - 0.009, 0.048, 0.204, 0.02, 0.022, 0.016, bola);
  }
  reunir(cabeza);
  const patas: T.Group[] = [];
  for (const l of [-1, 1])
    for (const f of [-1, 1]) {
      const pata = new T.Group();
      pata.position.set(l * 0.111, 0.315, f * 0.192 - 0.025);
      pieza(canela, 0, -0.111, 0, 0.132, 0.341, 0.155, redondo);
      pieza(blanco, 0, -0.265, 0.023, 0.136, 0.111, 0.175, redondo);
      reunir(pata);
      grupo.add(pata);
      patas.push(pata);
    }
  function animar(t: number, fase: number, peso: number) {
    const trote = Math.sin(fase) * peso;
    patas.forEach((pata, i) => {
      const s = i === 0 || i === 3 ? 1 : -1;
      pata.rotation.x = s * trote * 0.717;
      pata.position.y = 0.315 + 0.031 * Math.max(0, Math.cos(fase) * s) * peso;
    });
    cuerpo.position.y = 0.033 * Math.abs(trote);
    cabeza.rotation.z = 0.091 * Math.sin(t * 2.26) * (1 - peso);
    cabeza.rotation.y = 0.119 * Math.sin(t * 1.63) * (1 - peso);
    cabeza.rotation.x = -0.072 * Math.abs(trote);
    cola.rotation.y = 0.91 * Math.sin(t * 12.5);
    cola.rotation.x = 0.122 * Math.sin(7.31 * t);
  }
  return { raiz: grupo, animar };
}

/** La chapa cambia de cara en la misma peana y en el paseo. Conservar
 * el grupo permite mantener la posición y el rastro al cambiar de modelo. */
export function probarChapa() {
  const grupo = new T.Group();
  grupo.name = 'chispa';
  let modelo: ReturnType<typeof canDeRonda> | ReturnType<typeof chispaDePlaya> | undefined;
  function poner(aspecto: AspectoCan) {
    if (modelo?.raiz.name === aspecto) return;
    if (modelo) desmontarPiezas(grupo);
    modelo = aspecto === 'playa' ? chispaDePlaya() : canDeRonda(aspecto === 'luna');
    modelo.raiz.name = aspecto;
    modelo.raiz.traverse(o => {
      if (o instanceof T.Mesh) o.castShadow = true;
    });
    grupo.add(modelo.raiz);
  }
  function animar(t: number, fase: number, peso: number, alegria = 0) {
    modelo?.animar(t, fase, peso, 0, 0, alegria);
  }
  return { grupo, poner, animar };
}

export function crearChispa(pueblo: Pueblo, p: Partida, playa?: { x: number; z: number }) {
  const { grupo, poner, animar } = probarChapa();
  let cara = aspectoCan(p);
  poner(cara);
  const seguir = paseoMascota(pueblo, grupo);
  let fase = 0, peso = 0;
  function actualizar(jugador: T.Group, casa: CasaPuerto | undefined, t: number, dt: number, reducir: boolean) {
    const espera = p.chispa === undefined && !casa ? playa : undefined;
    grupo.visible = jugador.visible && (!!p.chispa || !!espera);
    if (cara !== (p.chapa ?? 'playa')) {
      cara = aspectoCan(p);
      poner(cara);
    }
    const paso = seguir(jugador, casa, dt, reducir, espera);
    if (!grupo.visible) return;
    fase += Math.min(paso * 5.4, dt * 30);
    peso = T.MathUtils.damp(peso, paso > 0.001 ? 1 : 0, 26, dt);
    animar(reducir ? 0 : t, fase, reducir ? 0 : peso);
  }
  return { grupo, actualizar };
}

/** En el Risco es el mismo gato que salta a la cesta al terminar el rescate. */
export function crearBizcocho(pueblo: Pueblo, p: Partida, modelo = crearGatito()) {
  const { gato: grupo, animar } = modelo;
  const seguir = paseoMascota(pueblo, grupo);
  function actualizar(jugador: T.Group, casa: CasaPuerto | undefined, t: number, dt: number, reducir: boolean, perro?: T.Group) {
    if (pueblo === 'risco-san-nicolas' && !p.bizcocho) return;
    grupo.visible = jugador.visible && !!p.bizcocho;
    const guia = p.chispa && perro?.visible ? perro : jugador;
    const paso = seguir(guia, casa, dt, reducir, undefined, guia === jugador ? undefined : jugador.position);
    if (grupo.visible) animar(dt, t, paso, 0, false, false, reducir);
  }
  return { grupo, actualizar };
}

function paseoMascota(pueblo: Pueblo, grupo: T.Group) {
  const suelo = sueloParaBotas(pueblo);
  grupo.rotation.order = 'YXZ';
  const paseo = paseoConChispa((de, a) => (anterior ? [] : rutaPuerto(de, a, pueblo)));
  let anterior: CasaPuerto | undefined;
  let guia: T.Group | undefined;
  return (jugador: T.Group, casa: CasaPuerto | undefined, dt: number, reducir: boolean,
    playa?: { x: number; z: number }, viajero?: T.Vector3) => {
    const pos = grupo.position;
    if (!grupo.visible) {
      guia = undefined;
      return 0;
    }
    const { x, z } = jugador.position;
    let paso = 0;
    if (playa) {
      pos.set(playa.x + 0.92, 0, playa.z + 0.34);
      grupo.rotation.y = Math.hypot(x - pos.x, z - pos.z) < 3 ? Math.atan2(x - pos.x, z - pos.z) : -0.714;
    } else {
      const libre = (a: number, b: number, huella: { x: number; z: number }) =>
        casa
          ? sueloInterior(a, b, casa)
          : transitable(a, b, pueblo) &&
            Math.abs(alturaPaseo(a, b, pueblo) - alturaPaseo(huella.x, huella.z, pueblo)) < 0.38;
      const llegada = jugador !== guia || casa !== anterior;
      if (llegada) {
        paseo.empezar(jugador.position, libre, viajero);
        anterior = casa;
        guia = jugador;
      }
      const meta = paseo.seguir(jugador.position, dt, libre, viajero);
      if (llegada || Math.hypot(pos.x - meta.x, pos.z - meta.z) > 2) {
        pos.set(meta.x, 0, meta.z);
        grupo.rotation.y = Math.atan2(x - pos.x, z - pos.z);
      }
      const dx = meta.x - pos.x,
        dz = meta.z - pos.z;
      paso = Math.hypot(dx, dz);
      const giro = paso ? Math.atan2(dx, dz) : Math.atan2(x - pos.x, z - pos.z);
      const dif = giro - grupo.rotation.y;
      grupo.rotation.y += Math.atan2(Math.sin(dif), Math.cos(dif)) * (reducir ? 1 : 1 - Math.exp(-dt * 11));
      pos.set(meta.x, 0, meta.z);
    }
    pos.y = casa ? alturaInterior(pos.z, casa) : alturaPaseo(pos.x, pos.z, pueblo);
    // Orientar el eje de los hombros y el lomo sobre la pendiente.
    // Una muestra tras un pretil o en otro piso no cuenta como apoyo.
    if ((!casa || casa.interior === 'santuario' || casa.interior === 'comedor' || casa.interior === 'estacion') && !playa) {
      const s = Math.sin(grupo.rotation.y),
        c = Math.cos(grupo.rotation.y);
      const desnivel = (dx: number, dz: number) => {
        const h = (casa ? alturaInterior(pos.z + dz, casa) : suelo(pos.x + dx, pos.z + dz)) - pos.y;
        return Math.abs(h) > 0.255 ? 0 : h;
      };
      const largo = (desnivel(0.195 * s, 0.195 * c) - desnivel(-0.195 * s, -0.195 * c)) / 0.39;
      const ancho = (desnivel(0.123 * c, -0.123 * s) - desnivel(-0.123 * c, 0.123 * s)) / 0.246;
      grupo.rotation.x = -Math.atan(T.MathUtils.clamp(largo, -1, 1));
      grupo.rotation.z = Math.atan(T.MathUtils.clamp(ancho, -0.831, 0.831) * Math.cos(grupo.rotation.x));
    } else grupo.rotation.x = grupo.rotation.z = 0;
    return paso;
  };
}
