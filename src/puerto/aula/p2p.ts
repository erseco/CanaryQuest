import { joinRoom } from 'trystero';
import { AULA as t } from '../../data/dialogos';
import { codigoSala, crearSalas, type Canal } from '../../sistemas/Salas';
import type { Conexion, Eventos } from './canal';

/** El anfitrión ejecuta las mismas reglas que Bun. Cada invitado tiene
 * un canal privado con él, incluido el billete para recuperar su plaza. */
export function conectarP2P(codigo: string, entrada: string, eventos: Eventos): Conexion {
  const local: Canal = {
    send: texto => queueMicrotask(() => eventos.recibir(texto)),
    close: () => queueMicrotask(eventos.perdida),
  };
  const clave = codigo || codigoSala();
  const salas = codigo ? undefined : crearSalas({ anfitrion: local, codigo: clave });
  salas?.conectar(local);
  salas?.recibir(local, entrada);

  const room = joinRoom({
    // Mandar las rutas ICE junto con la oferta o respuesta evita que WebKit
    // reciba candidatos sueltos, repetidos o desordenados desde varios relés.
    trickleIce: false,
    appId: 'CanaryQuest-v1', password: clave, identity: 'none', maxReceiveBytes: 4096,
  }, clave);
  const mensajes = room.makeAction<string>('paseo');
  let guia = '', cerrado = false;
  const pendientes = new Set<Promise<void>>();
  function enviar(target: string, texto: string) {
    const envio = mensajes.send(texto, { target }).catch(() => {
      if (!cerrado && target === guia) eventos.perdida();
    }).finally(() => pendientes.delete(envio));
    pendientes.add(envio);
  }
  room.onError(({ code }) => {
    if (code === 'identity-failed') eventos.error(t.sinRed);
  });
  const reloj = salas ? window.setInterval(() => salas.actualizar(), 100) : undefined;
  if (salas) {
    const invitados = new Map<string, Canal>();
    room.onPeerJoin(({ peerId }) => {
      const canal = {
        send: (texto: string) => enviar(peerId, texto),
        close: () => invitados.delete(peerId),
      };
      invitados.set(peerId, canal);
      salas.conectar(canal);
      enviar(peerId, 'guia');
    });
    mensajes.onMessage((texto, { peerId }) => {
      const canal = invitados.get(peerId);
      if (canal && typeof texto === 'string' && texto.length <= 512) salas.recibir(canal, texto);
    });
    room.onPeerLeave(({ peerId }) => {
      const canal = invitados.get(peerId);
      if (canal) salas.desconectar(canal);
      invitados.delete(peerId);
    });
  } else {
    mensajes.onMessage((texto, { peerId }) => {
      if (cerrado || typeof texto !== 'string') return;
      if (!guia && texto === 'guia') {
        guia = peerId;
        enviar(guia, entrada);
      } else if (peerId === guia) eventos.recibir(texto);
    });
    room.onPeerLeave(({ peerId }) => { if (peerId === guia) eventos.perdida(); });
  }
  return {
    send(texto) {
      if (salas) salas.recibir(local, texto);
      else if (guia) enviar(guia, texto);
    },
    close() {
      if (cerrado) return;
      cerrado = true;
      window.clearInterval(reloj);
      // Entregar el último «salir» o «cerrada» antes de desmontar WebRTC.
      void Promise.allSettled(pendientes).then(() => room.leave());
    },
    saturado: () => pendientes.size > 12,
  };
}
