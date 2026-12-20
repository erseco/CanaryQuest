import * as T from 'three';
import { BIZCOCHO } from '../../data/dialogos';
import { avanzarGato, caminoGato, CESTA, esperarAlGato, REFUGIOS, ULTIMO, type PuntoGato } from '../../sistemas/Bizcocho';
import type { Partida } from '../../sistemas/SaveManager';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { cesta, patitas } from './cesta';
import { crearGatito } from './gatito';
import { vozDeGato } from './maullido';
import { crearRetratosDialogo } from '../retratosDialogo';
import { atuendo } from '../../sistemas/Viajero';

export interface GuiaGato {
  modelo: ReturnType<typeof crearGatito>;
  readonly deViaje: boolean;
  preparar: (partida: Partida, guardar: () => void) => void;
  destino: () => PuntoGato;
  cama: typeof CESTA;
  pista: string;
  cerca: boolean;
  readonly enMarcha: boolean;
  vuelve: boolean;
  enCasa: boolean;
  ronronear: () => void;
}

const entrada = [{ x: 30.72, z: -10.67 }, { x: 14.5, z: -10.67 }, REFUGIOS[0]];
const calle = (p: PuntoGato) => alturaPaseo(p.x, p.z, 'risco-san-nicolas');

export function ofrecerAdopcion(root: HTMLElement, partida: Partida, adoptar: () => void) {
  const panel = document.createElement('dialog');
  panel.className = 'menu-paseo adopcion';
  panel.setAttribute('aria-labelledby', 'adoptar-bizcocho');
  panel.setAttribute('aria-describedby', 'propuesta-bizcocho');
  panel.innerHTML = `<h2 id="adoptar-bizcocho">${BIZCOCHO.pregunta}</h2>
    <p id="propuesta-bizcocho">${BIZCOCHO.propuesta}</p>
    <button class="seguir">${BIZCOCHO.adoptar}</button>
    <button>${BIZCOCHO.esperar}</button>`;
  panel.prepend(crearRetratosDialogo('bizcocho', BIZCOCHO.nombre, atuendo(partida)));
  const [si, luego] = panel.querySelectorAll('button');
  si.onclick = () => {
    partida.bizcocho = true;
    adoptar();
    panel.close();
  };
  luego.onclick = () => panel.close();
  panel.onclose = () => panel.remove();
  root.append(panel);
  panel.showModal();
  return panel;
}

export function seguirABizcocho(t: Taller): Sitio {
  cesta(t);
  const modelo = crearGatito();
  const { gato, animar } = modelo;
  const rastro = patitas(t);
  const voz = vozDeGato(t.audio);
  t.escena.add(gato);
  // Volumen de toque que se mueve con el gatito, incluso entre dos huellas.
  const tocar = new T.Mesh(new T.SphereGeometry(0.407, 8, 6), new T.MeshBasicMaterial());
  tocar.position.y = 0.259;
  tocar.visible = false;
  gato.add(tocar);
  let etapa = 0,
    confianza = 0,
    metros = Infinity;
  let partida: Partida | undefined, guardar: (() => void) | undefined;
  let camino: PuntoGato[] = [];
  const anterior = new T.Vector3(),
    pos: PuntoGato = { x: REFUGIOS[0].x, z: REFUGIOS[0].z };
  const buscando = () => partida?.misiones.bizcocho?.estado === 'activa' && partida.misiones.bizcocho.paso === 1;
  const reunidos = () => partida?.misiones.bizcocho?.estado === 'completada';
  const distancia = (otro: PuntoGato) => Math.hypot(pos.x - otro.x, pos.z - otro.z);
  function colocar() {
    // Saltar por encima del borde de mimbre y acabar con las cuatro patas en la manta.
    const k = guia.vuelve ? 1 - T.MathUtils.smoothstep(distancia(CESTA), 0, 1.15) : Number(guia.enCasa);
    const salto = 0.235 * k + 0.314 * Math.sin(k * Math.PI);
    gato.position.set(pos.x, calle(pos) + salto, pos.z);
  }
  const guia: GuiaGato = {
    modelo,
    get deViaje() { return !!partida?.bizcocho; },
    pista: '',
    cerca: false,
    get enMarcha() { return camino.length > 0; },
    vuelve: false,
    enCasa: false,
    cama: CESTA,
    destino: () => (guia.vuelve || guia.enCasa ? CESTA.espera : REFUGIOS[etapa].espera),
    ronronear: () => voz.llamar(true),
    preparar(p, guardarPartida) {
      partida = p;
      guardar = guardarPartida;
      etapa = buscando() ? (p.refugio ?? 0) : 0;
      guia.enCasa = reunidos();
      const desde = guia.enCasa ? CESTA : REFUGIOS[etapa];
      pos.x = desde.x;
      pos.z = desde.z;
      gato.rotation.y = guia.enCasa ? -Math.PI / 2 : Math.PI / 2;
      colocar();
      if (!guia.enCasa) {
        if (etapa === 0) rastro.preparar({ x: 30.72, z: 4.22 }, entrada);
        else rastro.preparar(REFUGIOS[etapa - 1], caminoGato(etapa - 1));
        rastro.mostrar(buscando() ? Infinity : 0);
      }
    },
  };
  colocar();
  function irACalle() {
    camino = caminoGato(etapa);
    rastro.preparar(REFUGIOS[etapa], camino);
    metros = 0;
    confianza = 0;
    if (etapa === ULTIMO) guia.vuelve = true;
    else if (partida) {
      partida.refugio = ++etapa;
      guardar?.();
    }
    voz.llamar();
  }

  return {
    amarres: [],
    enSeco: [],
    bizcocho: guia,
    callar: voz.callar,
    hitos: [{ nombre: BIZCOCHO.nombre, superficies: [tocar] }],
    puntoHablante: npc => (npc === 'bizcocho' ? gato.position.clone() : undefined),
    actualizar(dt, tiempo, jugador, hablando, hablar, reducir, _fase, _viajero, detalle, _noche, reverso) {
      if (guia.deViaje) {
        if (!guia.enCasa) {
          camino = [];
          guia.vuelve = guia.cerca = false;
          confianza = 0;
          guia.enCasa = true;
          pos.x = CESTA.x;
          pos.z = CESTA.z;
          rastro.mostrar(0);
        }
        tocar.layers.disable(0);
        guia.pista = BIZCOCHO.contigo;
        return;
      }
      tocar.layers.enable(0);
      gato.visible = true;
      gato.rotation.x = gato.rotation.z = 0;
      const paso = anterior.distanceTo(jugador);
      anterior.copy(jugador);
      const activo = buscando();
      if (!hablando && !guia.vuelve && !guia.enCasa && reunidos()) irACalle();
      let recorrido = 0;
      let rumbo = Math.atan2(jugador.x - pos.x, jugador.z - pos.z);
      if (camino.length && (!hablando || guia.vuelve)) {
        const avance = avanzarGato(pos, camino, (guia.vuelve ? 4.7 : 4.92) * dt);
        recorrido = avance.recorrido;
        metros += recorrido;
        rumbo = avance.giro ?? rumbo;
        if (guia.vuelve && !camino.length) {
          guia.enCasa = true;
          guia.vuelve = false;
          voz.llamar(true);
        }
      }
      guia.cerca = !!activo && !camino.length && distancia(jugador) <= 1.94;
      if (!hablando && activo && !camino.length) {
        confianza = esperarAlGato(confianza, distancia(jugador), paso, dt);
        if (confianza === 1) {
          if (etapa === ULTIMO) hablar('bizcocho');
          else irACalle();
        }
      }
      guia.pista = guia.enCasa
        ? partida?.bizcocho === undefined ? BIZCOCHO.invitacion : BIZCOCHO.juntos
        : guia.vuelve
          ? BIZCOCHO.llegada
          : !activo
            ? reunidos()
              ? BIZCOCHO.encuentro
              : ''
            : guia.cerca
              ? etapa === ULTIMO
                ? BIZCOCHO.cerca
                : BIZCOCHO.espera
              : BIZCOCHO.rastro[etapa];
      rastro.mostrar(activo || guia.vuelve ? metros : 0);
      if (guia.enCasa) rumbo = -1.46;
      const dif = rumbo - gato.rotation.y;
      gato.rotation.y += Math.atan2(Math.sin(dif), Math.cos(dif)) * (1 - Math.exp(-14 * dt));
      colocar();
      if (!reducir && guia.cerca && confianza > 0) {
        const asomar = Math.min(0.47, Math.max(0, distancia(jugador) - 0.58)) * Math.sin(confianza * Math.PI) ** 2;
        gato.position.x += asomar * Math.sin(rumbo);
        gato.position.z += asomar * Math.cos(rumbo);
        gato.position.y = calle(gato.position);
      }
      const acostado = guia.enCasa && detalle?.tema === 'bizcocho' && !!reverso;
      animar(dt, tiempo, recorrido, confianza, guia.enCasa, acostado, reducir);
    },
  };
}
