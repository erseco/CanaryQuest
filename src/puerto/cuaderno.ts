import { VENTANA_DE_LAVA } from '../sistemas/VentanaDeLava';
import { PLUMA_PLATA } from '../sistemas/PlumaDePlata';
import { CAMPANA_BAJON } from '../sistemas/Campana';
import { MOLINO } from '../sistemas/Salinas';
import { NUBE } from '../sistemas/Nube';
import { CORREILLO } from '../sistemas/Flete';
import { MOVIL_CALMAS } from '../sistemas/EscamaTacoron';
import { TAMBOR_POZO } from '../sistemas/Coplas';
import { VELETA } from '../sistemas/PlumaDelGolfo';
import { PARDELA_PAPEL } from '../sistemas/PapelDeRegalo';
import { CAJA_DACIL } from '../sistemas/FloresDeDacil';
import { VISOR } from '../sistemas/Reflejos';
import { CAMINERO } from '../sistemas/Picoteos';
import { cuantasLuces } from '../sistemas/AgujaTeide';
import { CESTO } from '../sistemas/Cesteria';
import { TRIO } from '../sistemas/VozBarro';
import { CARTA_POLAR } from '../sistemas/RumboNorte';
import { CESTERIA, NORTE, CORO, PICOTEO, ESTRELLA, QUESADILLAS, CERNIDO, MERIENDA, RESPUESTA, GUELDES, RAYO_CALETA, REMOS, SALINAS, PLATA, BAJON, VIAJE_GOTA } from '../data/dialogos';
import { JARRILLO } from '../sistemas/Surcos';
import { BANDERIN } from '../sistemas/Apoyos';
import { CAJA_SARO } from '../sistemas/TablasDomingo';
import { PASAJE_TRIANA } from '../sistemas/Tranvia';
import { TIRA } from '../sistemas/Rafagas';
import { DOMINGO, TRANVIA, AGUJA, RAFAGAS, MIREYA, TINO, CAJA, BIZCOCHO, LIBRO, CANTERIA, CUADERNO, GUARDADO, PESCANTE, OFICIOS, OBJETIVOS, PUERTO, TRAMO } from '../data/dialogos';
import { MISIONES } from '../data/misiones';
import { SaveManager, type Partida } from '../sistemas/SaveManager';
import { inicioOficio, reanudar, terminado } from '../sistemas/OficiosMogan';
import { BILLETE } from '../sistemas/RutaVolcanes';
import { FICHA } from '../sistemas/Grietas';
import { estampa } from './tubo/lamina';
import { MARCAPAGINAS } from '../sistemas/Libro';
import { VAPOR } from '../sistemas/Remolque';
import { CAMELLO } from '../sistemas/Hilera';
import { FAROL } from '../sistemas/Linterna';
import { RELOJ } from '../sistemas/Reloj';
import { LAMINA } from '../sistemas/TuboGuinea';
import { MANIFIESTO } from '../sistemas/Pescante';
import { PREMIOS_TRAMO, siguienteTramo } from '../sistemas/TramoCanario';
import './tramo/tramo.css';

export function nombreObjeto(id: string) {
  return CUADERNO.objetos[id] ?? Object.entries(TRAMO.objetos).find(([clave]) => clave === id)?.[1]
    ?? id.replaceAll('-', ' ');
}

type VerRecuerdo = (cuaderno: HTMLDialogElement, boton: HTMLButtonElement) => void;
export function crearCuaderno(partida: Partida, reintentar: () => void, verTalla?: VerRecuerdo, verVapor?: VerRecuerdo, rumboTeide?: () => void, verAves?: VerRecuerdo, verTranvia?: VerRecuerdo, verDomingo?: VerRecuerdo, verNorte?: VerRecuerdo, verTrio?: VerRecuerdo, verCaminero?: VerRecuerdo, verVisor?: VerRecuerdo, verCajaDacil?: VerRecuerdo, verVeleta?: VerRecuerdo, verTambor?: VerRecuerdo, verGueldes?: VerRecuerdo, verLava?: VerRecuerdo, verCorreillo?: VerRecuerdo, verNube?: VerRecuerdo, verMolino?: VerRecuerdo, verCampana?: VerRecuerdo, verPluma?: VerRecuerdo) {
  const dialogo = document.createElement('dialog');
  dialogo.className = 'tramo cuaderno';
  dialogo.setAttribute('aria-labelledby', 'titulo-cuaderno');
  dialogo.innerHTML = `<header><h1 id="titulo-cuaderno"></h1><form method="dialog"><button autofocus>${PUERTO.cerrar}</button></form></header><div class="tramo-contenido"></div>`;
  const titulo = dialogo.querySelector('h1')!;
  const contenido = dialogo.querySelector('.tramo-contenido')!;

  function lista(textos: string[], encabezado?: string) {
    if (!textos.length) return;
    if (encabezado) {
      const h = document.createElement('h2');
      h.textContent = encabezado;
      contenido.append(h);
    }
    const ul = document.createElement('ul');
    for (const texto of textos) {
      const li = document.createElement('li');
      li.textContent = texto;
      ul.append(li);
    }
    contenido.append(ul);
    return ul;
  }

  return {
    dialogo,
    abrir(tipo: 'inventario' | 'misiones') {
      titulo.textContent = CUADERNO[tipo];
      contenido.replaceChildren();
      if (SaveManager.temporal()) {
        const aviso = document.createElement('p');
        aviso.className = 'guardado-pendiente';
        const texto = document.createElement('span'), boton = document.createElement('button');
        texto.setAttribute('role', 'status');
        texto.textContent = GUARDADO.temporal;
        boton.textContent = GUARDADO.reintentar;
        boton.onclick = () => {
          reintentar();
          boton.hidden = !SaveManager.temporal();
          texto.textContent = boton.hidden ? GUARDADO.recuperado : GUARDADO.breve;
        };
        aviso.append(texto, boton);
        contenido.append(aviso);
      }
      if (tipo === 'inventario') {
        if (partida.inventario.includes(JARRILLO)) {
          const figura = document.createElement('figure');
          contenido.append(figura);
          void import('./barba/alcogida').then(({ alcogida }) => {
            if (dialogo.open && figura.isConnected) alcogida(figura);
          }).catch(() => figura.remove());
        }
        if (partida.inventario.includes(BANDERIN)) {
          const figura = document.createElement('figure');
          contenido.append(figura);
          void import('./joapira/banderin').then(({ deJoapira }) => {
            if (dialogo.open && figura.isConnected) deJoapira(figura);
          }).catch(() => figura.remove());
        }
        if (partida.inventario.includes(BILLETE)) {
          const marco = document.createElement('figure');
          contenido.append(marco);
          void import('./timanfaya/billete').then(({ billete }) => {
            if (dialogo.open && marco.isConnected) billete(marco);
          }).catch(() => marco.remove());
        }
        if (partida.inventario.includes(FICHA)) {
          const dibujo = document.createElement('figure');
          contenido.append(dibujo);
          void import('./jameos/dibujo').then(({ dibujoDeNira }) => {
            if (dialogo.open && dibujo.isConnected) dibujoDeNira(dibujo);
          }).catch(() => dibujo.remove());
        }
        if (partida.inventario.includes(FAROL)) {
          const figura = document.createElement('figure');
          contenido.append(figura);
          void import('./linterna/farol').then(({ deOrchilla }) => {
            if (dialogo.open && figura.isConnected) deOrchilla(figura);
          }).catch(() => figura.remove());
        }
        if (partida.inventario.includes(RELOJ)) {
          const figura = document.createElement('figure');
          contenido.append(figura);
          void import('./reloj/bolsillo').then(({ deBolsillo }) => {
            if (dialogo.open && figura.isConnected) deBolsillo(dialogo, figura);
          }).catch(() => figura.remove()); // El texto del recuerdo sigue en la lista sin conexión.
        }
        if (partida.inventario.length) {
          const objetos = lista(partida.inventario.map(id => {
            const nota = CUADERNO.recuerdos[id];
            return nota ? `${nombreObjeto(id)} · ${nota}` : nombreObjeto(id);
          }));
          for (const [id, campo, sacar, guardar] of [
            [CESTO, 'cestoEnMano', CESTERIA.llevar, CESTERIA.quitar],
            [PARDELA_PAPEL, 'pardelaFuera', MERIENDA.sacar, MERIENDA.guardar],
          ] as const) {
            const fila = objetos?.children[partida.inventario.indexOf(id)];
            if (!fila) continue;
            const boton = document.createElement('button');
            boton.className = 'ver-talla';
            boton.dataset.recuerdo = id;
            const texto = () => partida[campo] ? guardar : sacar;
            boton.textContent = texto();
            boton.onclick = () => {
              if (!dialogo.open || !boton.isConnected) return;
              if (partida[campo]) delete partida[campo];
              else partida[campo] = true;
              boton.textContent = texto();
              reintentar();
            };
            fila.append(boton);
          }
          const marca = objetos?.children[partida.inventario.indexOf(MARCAPAGINAS)];
          if (marca) void import('./libro/marca').then(({ marcaDePapel }) => {
            if (dialogo.open && marca.isConnected) marcaDePapel(marca);
          }).catch(() => undefined);
          for (const [id, abrir, nombre, detalle] of [
            [CAMELLO, verTalla, CANTERIA.mirar, CANTERIA.jugarTalla],
            [VAPOR, verVapor, CAJA.mirar, CAJA.cuaderno],
            [TIRA, verAves, RAFAGAS.lamina, RAFAGAS.cuaderno],
            [PASAJE_TRIANA, verTranvia, TRANVIA.pasaje, TRANVIA.abrir],
            [CAJA_SARO, verDomingo, DOMINGO.feria, DOMINGO.juguete],
            [TRIO, verTrio, CORO.tocar, CORO.cuaderno],
            [CAMINERO, verCaminero, PICOTEO.cuerda, PICOTEO.cuaderno],
            [PLUMA_PLATA, verPluma, PLATA.ver, PLATA.cuaderno],
            [CAMPANA_BAJON, verCampana, BAJON.ver, BAJON.cuaderno],
            [MOLINO, verMolino, SALINAS.ver, SALINAS.cuaderno],
            [NUBE, verNube, VIAJE_GOTA.ver, VIAJE_GOTA.cuaderno],
            [CORREILLO, verCorreillo, REMOS.ver, REMOS.cuaderno],
            [MOVIL_CALMAS, verGueldes, GUELDES.ver, GUELDES.cuaderno],
            [VENTANA_DE_LAVA, verLava, RAYO_CALETA.ver, RAYO_CALETA.cuaderno],
            [TAMBOR_POZO, verTambor, RESPUESTA.tocar, RESPUESTA.cuaderno],
            [VELETA, verVeleta, CERNIDO.ver, CERNIDO.cuaderno],
            [CAJA_DACIL, verCajaDacil, QUESADILLAS.caja, QUESADILLAS.cuaderno],
            [VISOR, verVisor, ESTRELLA.abrirVisor, ESTRELLA.cuaderno],
            [CARTA_POLAR, verNorte, NORTE.abrirCarta, NORTE.verCarta],
          ] as const) {
            const fila = objetos?.children[partida.inventario.indexOf(id)];
            if (!fila || !abrir) continue;
            const boton = document.createElement('button');
            boton.className = 'ver-talla';
            boton.textContent = nombre;
            boton.dataset.recuerdo = id;
            boton.setAttribute('aria-label', detalle);
            boton.onclick = () => {
              if (dialogo.open && boton.isConnected) abrir(dialogo, boton);
            };
            fila.append(boton);
          }
        } else {
          const p = document.createElement('p');
          p.textContent = CUADERNO.vacio;
          contenido.append(p);
        }
        if (partida.inventario.includes(LAMINA)) contenido.append(estampa());
        const oficios: string[] = [];
        for (const id of ['lonja', 'red', 'barro'] as const) {
          const pasos = reanudar(id, partida.oficios?.[id]);
          if (pasos.length > inicioOficio(id).length)
            oficios.push(`${OFICIOS[id].titulo} · ${terminado(id, pasos) ? OFICIOS.hecho : OFICIOS.aMedias}`);
        }
        if (partida.arepas && partida.arepas.pedido < MIREYA.pedidos.length) oficios.push(MIREYA.guardada(partida.arepas.pedido));
        if (partida.domino?.jugadas.length) oficios.push(TINO.guardada(partida.domino.mesa + 1));
        if (partida.lectura && !partida.inventario.includes(MARCAPAGINAS))
          oficios.push(`${LIBRO.titulo} · ${LIBRO.hoja(partida.lectura.pagina + 1)}`);
        if (partida.fletes && !partida.inventario.includes(MANIFIESTO))
          oficios.push(`${PESCANTE.nombre} · ${PESCANTE.cuenta(partida.fletes)}`);
        lista(oficios, OFICIOS.enCurso);
      } else {
        if (rumboTeide) {
          const luces = document.createElement('p'), boton = document.createElement('button');
          luces.textContent = AGUJA.resumen(cuantasLuces(partida.simbolos)) + ' ';
          boton.className = 'ver-talla';
          boton.dataset.rumbo = 'teide';
          boton.textContent = AGUJA.regresar;
          boton.onclick = () => {
            if (!dialogo.open || !boton.isConnected) return;
            dialogo.close();
            rumboTeide();
          };
          luces.append(boton);
          contenido.append(luces);
        }
        const grupos = { activa: [] as string[], completada: [] as string[], pendiente: [] as string[] };
        const rutaCompleta = Object.values(PREMIOS_TRAMO).every(id => partida.inventario.includes(id));
        grupos[rutaCompleta ? 'completada' : 'activa'].push(
          rutaCompleta ? TRAMO.nombre : `${TRAMO.nombre} · ${TRAMO.destinos[siguienteTramo(partida.inventario)]}`,
        );
        for (const mision of Object.values(MISIONES)) {
          const estado = partida.misiones[mision.id];
          const pista = estado?.estado !== 'activa' ? undefined
            : mision.id === 'bizcocho' && estado.paso === 1 ? BIZCOCHO.rastro[partida.refugio ?? 0]
            : OBJETIVOS[mision.id]?.pasos[estado.paso];
          grupos[estado?.estado ?? 'pendiente'].push(estado?.estado === 'activa'
            ? `${mision.titulo} · ${Math.min(estado.paso + 1, mision.pasos.length)}/${mision.pasos.length}${pista ? ' · ' + pista : ''}`
            : mision.titulo);
        }
        lista(grupos.activa, CUADERNO.activas);
        lista(grupos.completada, CUADERNO.terminadas);
        lista(grupos.pendiente, CUADERNO.pendientes);
      }
      dialogo.showModal();
    },
  };
}
