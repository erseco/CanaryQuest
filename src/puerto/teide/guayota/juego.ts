import type { WebGLRenderer } from 'three';
import { DISCO as d, GUAYOTA as t } from '../../../data/dialogos';
import { ISLAS } from '../../../data/islas';
import { dSol } from '../../../sistemas/Galerias';
import { Guayota, CHOQUE } from '../../../sistemas/Guayota';
import { mandosDelDisco } from '../disco/mandos';
import { tableroDisco } from '../disco/tablero';
import type { SalidaSilbo } from '../../vozSilbo';
import { mostrarDiorama, ventanaDiorama } from '../../diorama';
import { corazon } from './corazon';
import { tambores } from './tambores';
import './juego.css';

export function abrirGuayota(
  puerto: HTMLElement,
  desde: number,
  practica: boolean,
  guardar: (n: number) => void,
  oir: () => void,
  sonido: (fin: boolean) => void,
  canal?: () => SalidaSilbo | undefined,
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
  } = tableroDisco(t.nombre, t.volverInicio, t.mandos);
  panel.classList.add('guayota');
  const j = new Guayota(practica ? 0 : desde, reducido.matches);
  const modelo = corazon(j),
    musica = tambores(() => canal?.(), sonido);
  let ancho = 0,
    alto = 0,
    medir = true,
    cambio = true,
    interfaz = '';
  let rect = { x: 0, y: 0, w: 0, h: 0 };
  const isla = () => ISLAS[j.meta.isla].nombre;
  function mensaje() {
    if (j.pausa) return t.pausa;
    if (j.fin) return practica ? t.repetir : t.libre;
    if (j.estado === 'rebote') return j.choque < CHOQUE ? t.reflejo : t.eco(isla());
    if (j.protegida) return t.protegido;
    if (j.guia) return j.dentro ? t.preparada : t.ayuda;
    if (j.estado === 'entrada') return t.pista;
    if (j.dolor > 0.361) return t.dano;
    if (j.lista && j.dentro) return t.ahora;
    if (j.marcas.some(g => !g.ardio && dSol(j.pos, g) < g.r + 0.139)) return t.huir;
    if (j.intento && j.compas < 1.236) return t.fallo;
    if (j.desviado && j.dentro) return t.temprano;
    return j.dentro ? t.proteger : t.ir;
  }
  function rotulo() {
    if (j.fin) return t.oir;
    if (j.estado === 'rebote' || j.salto) return t.cruzando;
    if (j.protegida) return t.cubierto;
    if (j.dentro) return t.alzar;
    return j.guia ? t.andar : t.saltar;
  }
  function indicar() {
    const msg = mensaje(),
      boton = rotulo();
    const clave = [msg, boton, j.luces, j.guia, j.pausa].join('|');
    if (clave === interfaz) return;
    interfaz = clave;
    cuenta.textContent = j.fin ? t.jornada : t.cuenta(j.luces, isla());
    nombre.textContent = j.fin ? t.sol : t.nombre;
    aviso.textContent = msg;
    pausa.textContent = j.pausa ? d.continuar : d.pausa;
    guia.textContent = j.guia ? d.libre : d.ayuda;
    principal.textContent = boton;
    guia.setAttribute('aria-pressed', String(j.guia));
    principal.setAttribute('aria-disabled', String(boton === t.cruzando || j.protegida));
    panel.classList.toggle('cruzar', j.fin || msg === t.ahora);
    panel.classList.toggle('escapar', msg === t.huir);
    panel.classList.toggle('pausado', j.pausa);
    panel.classList.toggle('ayudando', j.guia);
    pausa.hidden = j.fin;
    guia.hidden = reinicio.hidden = j.fin || j.pausa;
    principal.hidden = j.pausa;
    medir = cambio = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    musica.callar();
    modelo.destruir();
    restaurar();
  }
  function accion() {
    if (!abierto() || j.pausa) return;
    if (j.fin) {
      cerrar();
      oir();
      return;
    }
    j.accion();
    cambio = true;
    indicar();
  }
  function volver() {
    if (!j.jugando || j.estado === 'rebote') return;
    soltar();
    musica.callar();
    j.reiniciar();
    indicar();
  }
  function pausar() {
    if (j.fin) return;
    soltar();
    musica.callar();
    j.detener();
    indicar();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function ayudar(b = !j.guia) {
    soltar();
    j.ayuda(b);
    indicar();
  }
  vincular(cerrar, pausar, accion, ayudar, volver);
  const soltar = mandosDelDisco({
    panel,
    campo,
    control,
    partida: () => j,
    activo: () => !!ancho,
    tocar: modelo.tocar,
    cambiar: () => {
      cambio = true;
    },
    cerrar,
    pausar,
    accion,
    volver,
    ayudar,
  });
  observar(
    puerto,
    () => j.pausa,
    pausar,
    soltar,
    ayudar,
    () => {
      medir = cambio = true;
    },
  );
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (!cambio && !medir && w === ancho && h === alto && (j.pausa || (quieto && (j.fin || j.estado === 'entrada'))))
        return;
      const luces = j.luces;
      j.actualizar(dt);
      if (luces !== j.luces) {
        soltar();
        if (!practica) guardar(j.luces);
        if (j.fin) principal.focus({ preventScroll: true });
      }
      for (const n of j.sonidos.splice(0)) musica.sonar(n, j.luces);
      indicar();
      if (medir || ancho !== w || alto !== h) {
        ancho = w;
        alto = h;
        rect = ventanaDiorama(campo, w, h);
        medir = false;
      }
      modelo.presentar(dt, w, h, rect, quieto);
      renderer.render(modelo.escena, modelo.camara);
      cambio = false;
    },
  };
}
