import type { WebGLRenderer } from 'three';
import { RAYO_CALETA as t, DISCO as b } from '../../../data/dialogos';
import { RayoDeLaCaleta } from '../../../sistemas/RayoDeLaCaleta';
import type { Atuendo } from '../../../sistemas/Viajero';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { tableroDisco } from '../../teide/disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { orilla } from './escena';
import { ventana } from './ventana';
import { controles } from './mandos';
import { BRILLOS, oleaje } from './sonido';
import './juego.css';

function explicar(j: RayoDeLaCaleta, tactil: boolean) {
  if (j.pausa) return t.pausa;
  if (j.etapa === 'ventana') return t.historia[j.momento];
  if (j.etapa === 'relieve') return t.detalles[j.nivel];
  if (j.apartado) return t.sombra;
  if (j.resuelto) return t.alumbrado;
  if (j.guia) return t.pista;
  if (j.nivel === 0 && j.cercano >= 0 && j.sombra < 0) return t.cerca;
  if (j.nivel === 0) return tactil ? t.toque : t.primera;
  if (j.sombra >= 0 && !j.enMarcha && j.cercano < 0) return t.falta;
  return j.nivel === 1 ? t.salto : t.cruces;
}
function tecla(j: RayoDeLaCaleta) {
  if (j.etapa === 'ventana') return t.hasta[Math.round(j.destino)];
  if (j.etapa === 'relieve') return j.completo ? t.premio : t.siguiente;
  if (j.enMarcha || j.giro) return t.andando;
  if (j.apartado) return t.apartar;
  if (j.resuelto) return t.alumbrado;
  return j.guia ? t.paso : j.cercano >= 0 ? t.girar : t.irAlBrillo;
}
export function iluminar(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  ropa: Atuendo,
  desde: number | undefined,
  guardar: (n?: number) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  } = tableroDisco(libro ? t.regalo : t.titulo, t.otra, t.teclado);
  panel.classList.add('espejos');
  const pie = panel.querySelector('footer small')!;
  const reloj = document.createElement('input');
  reloj.type = 'range';
  reloj.min = '0';
  reloj.max = '2';
  reloj.step = '0.02';
  reloj.value = '0';
  reloj.setAttribute('aria-label', t.tiempo);
  aviso.after(reloj);
  const j = new RayoDeLaCaleta(desde, reducido.matches, !!libro);
  const sonidoRayo = oleaje(salida);
  const tactil = window.matchMedia('(pointer: coarse)');
  let juego = libro ? undefined : orilla(ropa),
    premio = libro ? ventana() : undefined;
  let medir = true,
    sucio = true,
    ancho = 0,
    alto = 0,
    anterior = '',
    avance = j.nivel,
    eco = 0;
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  function ajustar() {
    medir = sucio = true;
  }
  function pintar() {
    if (!libro && j.etapa === 'relieve' && j.nivel + 1 > avance) {
      avance = j.nivel + 1;
      guardar(j.completo ? undefined : avance);
    }
    const final = j.etapa === 'ventana';
    if (final && !premio) {
      juego?.cerrar();
      juego = undefined;
      premio = ventana();
      panel.setAttribute('aria-label', t.regalo);
    }
    if (final) reloj.value = String(j.fecha);
    const desc = explicar(j, tactil.matches),
      accion = tecla(j);
    const pieTexto = final
      ? t.reloj
      : j.etapa === 'relieve'
        ? t.alumbrar
        : j.guia
          ? t.ayuda
          : tactil.matches
            ? t.tactil
            : t.teclado;
    const clave = [desc, accion, pieTexto, j.etapa, j.nivel, j.pausa, j.guia, j.apartado].join('|');
    if (clave === anterior) return;
    anterior = clave;
    ajustar();
    nombre.textContent = final ? t.tiempos[j.momento] : t.titulos[j.nivel];
    cuenta.textContent = final ? t.costa : t.cuenta(j.nivel);
    aviso.textContent = desc;
    pie.textContent = pieTexto;
    reloj.hidden = !final || j.pausa;
    if (final) reloj.setAttribute('aria-valuetext', t.tiempos[j.momento]);
    pausa.textContent = j.pausa ? b.continuar : b.pausa;
    principal.hidden = j.pausa;
    principal.textContent = accion;
    principal.setAttribute('aria-disabled', String(j.jugando && (j.ocupado || j.resuelto)));
    guia.hidden = !j.jugando || j.pausa;
    guia.textContent = j.guia ? t.libre : t.guia;
    guia.setAttribute('aria-pressed', String(j.guia));
    reinicio.hidden = !j.jugando || j.pausa;
    panel.classList.toggle('lectura', !j.jugando);
    panel.classList.toggle('ayudando', j.guia && j.jugando);
    panel.classList.toggle('cruzar', j.apartado && j.jugando);
    panel.classList.toggle('pausado', j.pausa);
  }
  function emitir() {
    for (const n of j.notas.splice(0)) {
      if (n === 'metal') eco = 0;
      const ok = sonidoRayo.sonar(n === 'luz' ? BRILLOS[eco++ % BRILLOS.length] : n);
      if (!ok && (n === 'concha' || n === 'metal')) sonido(n === 'concha');
    }
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    sonidoRayo.callar();
    juego?.cerrar();
    premio?.cerrar();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden && (!libro || libro.open)) origen.focus({ preventScroll: true });
  }
  function actualizar() {
    sucio = true;
    emitir();
    pintar();
  }
  function enfocar() {
    actualizar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function pausar() {
    if (!abierto()) return;
    mando.soltar();
    j.pausar();
    sonidoRayo.callar();
    enfocar();
  }
  function ayudar() {
    if (!abierto() || guia.hidden) return;
    mando.soltar();
    j.ayudar();
    enfocar();
  }
  function volver() {
    if (!abierto() || reinicio.hidden) return;
    mando.soltar();
    sonidoRayo.callar();
    j.repetir();
    eco = 0;
    enfocar();
  }
  function accion() {
    if (!abierto() || j.pausa || j.ocupado) return;
    mando.soltar();
    j.accion();
    enfocar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  reloj.oninput = () => {
    j.epoca(reloj.valueAsNumber, true);
    actualizar();
  };
  const mando = controles(panel, campo, principal, control.signal, j, {
    accion,
    pausar,
    cerrar,
    guia: ayudar,
    volver,
    marco: () => marco,
    leer: (x, y) => juego?.leer(j.charco, x, y),
    actualizar,
  });
  observar(
    puerto,
    () => j.pausa,
    pausar,
    mando.soltar,
    activo => {
      j.reducido = activo;
      if (activo && j.etapa === 'ventana') j.epoca(j.destino, true);
      ajustar();
    },
    ajustar,
  );
  pintar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!medir && !sucio && w === ancho && h === alto && (j.pausa || (!j.jugando && j.reducido))) return;
      j.actualizar(dt);
      emitir();
      pintar();
      if (medir || w !== ancho || h !== alto) {
        ancho = w;
        alto = h;
        medir = false;
        marco = ventanaDiorama(campo, w, h);
      }
      const mundo = premio ?? juego;
      if (mundo) {
        mundo.presentar(j, w, h, marco);
        renderer.render(mundo.escena, mundo.camara);
      }
      sucio = false;
    },
  };
}
