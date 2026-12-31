import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { cargarRecursos } from './recursos';
import { recordarPaseo } from '../sistemas/PasoLitoral';
import { ACCESO_MACETA, escaleraHotel } from './sitios/frontera-plano';
import { GestosPaseo } from './gestos';
import { MIRADA_INICIAL as ORCHILLA } from './sitios/orchilla-plano';
import { horizonteMogan } from './sitios/mogan';
import { ALTO_MAR, RADIO_MAR, SEMIARCO_MAR, SOLAPE_COSTA, perfilMarino, horizonteOceano } from './horizonte';
import { crearMaqueta, trazados } from './maqueta';
import { crearFauna } from './fauna';
import { crearBizcocho, crearChispa } from './chispa';
import { ofrecerAdopcion } from './sitios/bizcocho';
import type { Panorama } from '../data/panoramas';
import { DISTANCIA_INICIAL, dejarHuecoAlPie, encajarEnPantalla, marcoPanorama, mirarDetalle, mirarPanorama, seguirPaseo } from './encuadre';
import { paredRecortada } from './visibilidad';
import { persona } from './persona';
import { crearCartel, separarCarteles } from './carteles';
import { ANCHO_COSTA, aguaEnCaleta, colorAgua, huellaCosta, mecerBarcos, NIVEL_MAR, verticeAgua } from './oleaje';
import { pasosLibres, type Pisada } from './zancada';
import { oirPuerto } from './sebo/cabos';
import { ANDAR, CORRER, girar, pasoViajero } from './marcha';
import { prepararFaena } from './faena';
import { cargarJuego, type Diorama } from './cargarJuego';
import './diorama.css';
import { CUADERNO_ORILLA } from '../sistemas/Bajamar';
import { PIEZAS, POSTAL, type PiezaNaval } from '../sistemas/Postal';
import { MARCAPAGINAS } from '../sistemas/Libro';
import { CAMELLO } from '../sistemas/Hilera';
import { FAROL } from '../sistemas/Linterna';
import { RELOJ } from '../sistemas/Reloj';
import { LAMINA } from '../sistemas/TuboGuinea';
import { LAGARTO } from '../sistemas/Solana';
import { PANUELO } from '../sistemas/Colada';
import { VAPOR } from '../sistemas/Remolque';
import { CASA } from '../sistemas/Mamposteria';
import { estadoBalanza, MUESTRAS, pesar, type Ensayo } from '../sistemas/Balanza';
import { CAMPANA } from '../sistemas/Correo';
import { CAMION } from '../sistemas/Camion';
import { ALBUM } from '../sistemas/Fotosub';
import { FLETES, MANIFIESTO } from '../sistemas/Pescante';
import { CALCO, ID_QUESO, PASOS_QUESO } from '../sistemas/Queso';
import { PEDIDOS, RECETA } from '../sistemas/Arepas';
import { DOMINO } from '../sistemas/Domino';
import { ID_LENTE, LENTE } from '../sistemas/Buscador';
import { CARGAS, turnoCarro } from '../sistemas/Reparto';
import type { SalidaSilbo } from './vozSilbo';
import { CLARO, ECO, ID_SILBO, MAESTRA, leccion, turnoSilbo } from '../sistemas/Silbo';
import { reunirCabras } from './rebano';
import {
  alturaPaseo,
  sueloParaBotas,
  tocarPaseo,
  alturaInterior, enPuertaInterior, juntoALaMesa,
  camino,
  muelle,
  umbral,
  rutaPuerto,
  transitable,
  plantaInterior,
  type PuntoPuerto,
} from './paseo';
import { SOL } from '../sistemas/Galerias';
import { sieteLuces } from '../sistemas/AgujaTeide';
import { ENTRADA_TEIDE, ESPIRITU, RAYOS, SOMBRA_TEIDE, turnoTeide } from '../sistemas/CorazonTeide';
import { siguienteVega } from './betancuria/pasos';
import { indiceCercano } from './alcance';
import { MESAS, proyectarComedor, rutaComedor } from './pena/comedor-plano';
import { MESAS_ESTACION, rutaEstacion, tocarEstacion } from './estaca/terminal-plano';
import { RINCONES_FONDA, rutaFonda } from './pozo/fonda-plano';
import { siguienteEstaca } from './sitios/estaca-plano';
import { siguienteTacoron } from './sitios/tacoron-plano';
import { siguientePozo } from './sitios/pozo-plano';
import { siguientePena } from './sitios/pena-plano';
import { siguienteReyes } from './sitios/reyes-plano';
import { siguientePlayas } from './sitios/playas-plano';
import { siguienteBonanza } from './sitios/bonanza-plano';
import { siguienteTimijiraque } from './sitios/timijiraque-plano';
import { siguienteGaroe, DISTANCIA_GAROE, MINIMA_GAROE } from './sitios/garoe-plano';
import { siguienteSabina } from './sitios/sabinar-plano';
import { siguienteAzul, TARIMAS } from './sitios/azul-plano';
import { siguienteTeide } from './sitios/teide-plano';
import { POSTALES as POSTALES_TEIDE } from '../sistemas/Cabinas';
import { destinoHilario, enElMirador } from './sitios/timanfaya-plano';
import { destinoJameos, MISION as AGUA, REFLEJO } from './sitios/jameos-plano';
import { MAREA_BAJA, siguienteCala } from './sitios/barba-plano';
import { siguientePez } from './sitios/sebo-plano';
import { proximoJulan } from './sitios/julan-plano';
import { siguienteMirador } from './sitios/espigon-plano';
import {
  ID_JULAN, DIBUJO, DIBUJOS, LAGARTO_JULAN, empezarTizon, recuperarTrazado,
  completadoTizon, paginaPendiente, origenDibujo,
} from '../sistemas/Tizon';
import { ID_APAREJOS, AMARRE, CESTOS, alAgua as alAguaFelo, cestosABordo, origenCesto, recuperarBarquilla } from '../sistemas/Barquilla';
import { VISTAS_GTC, rutaGtc } from './gtc/pasarela';
import { PIEZAS_REYES, rutaReyes } from './reyes/nave-plano';
import { PIEZAS_CARMEN, rutaCarmen } from './sebo/carmen-plano';
import { FICHA as DIBUJO_NIRA } from '../sistemas/Grietas';
import { BILLETE } from '../sistemas/RutaVolcanes';
import { PASAJE_TRIANA, sellar } from '../sistemas/Tranvia';
import { TIRA, TIRADA } from '../sistemas/Rafagas';
import { ACABADO, CESTO } from '../sistemas/Cesteria';
import { TRIO, FIN_TRIO } from '../sistemas/VozBarro';
import { CARTA_POLAR, FIN_NORTE } from '../sistemas/RumboNorte';
import { orientarPardela } from './merienda/guia';
import { cestoDeMano } from './azul/recuerdo';
import { AGUADAS, JARRILLO } from '../sistemas/Surcos';
import { CAMINERO } from '../sistemas/Picoteos';
import { VENTANA_DE_LAVA } from '../sistemas/VentanaDeLava';
import { MOLINO } from '../sistemas/Salinas';
import { PLUMA_PLATA } from '../sistemas/PlumaDePlata';
import { CAMPANA_BAJON } from '../sistemas/Campana';
import { NUBE } from '../sistemas/Nube';
import { CORREILLO } from '../sistemas/Flete';
import { MOVIL_CALMAS } from '../sistemas/EscamaTacoron';
import { TAMBOR_POZO } from '../sistemas/Coplas';
import { VELETA } from '../sistemas/PlumaDelGolfo';
import { CAJA_DACIL } from '../sistemas/FloresDeDacil';
import { PARDELA_PAPEL } from '../sistemas/PapelDeRegalo';
import { aspectoCan } from '../sistemas/Chispa';
import { VISOR } from '../sistemas/Reflejos';
import { BANDERIN } from '../sistemas/Apoyos';
import { CAJA_SARO } from '../sistemas/TablasDomingo';
import { CHAPA } from '../sistemas/ParejasSantaAna';
import { Repique, MAX_GOLPES, type Campana } from '../sistemas/Repique';
import { MERIENDA, CERNIDO, QUESADILLAS, RESPUESTA, FONDA, COMEDOR, PASEO_PENA, PASEO_POZO, GUELDES, REMOS, RAYO_CALETA, PASEO_ESTACA, ESTACA, ESTACION, TACORON, PASEO_TACORON, ESTRELLA, CUPULA, NAVE_REYES, REYES, PASEO_REYES, SABINAR, PICOTEO, PASEO_SABINAR, BONANZA, PASEO_BONANZA, PLAYAS, PASEO_PLAYAS, TIMIJIRAQUE, PASEO_TIMIJIRAQUE, GAROE, PASEO_GAROE, SALINAS, VIAJE_GOTA, CORO, VEGA, NORTE, CESTERIA, AZUL, PASEO_AZUL, AGUADA, BARBA, PASEO_BARBA, BREGA, JOAPIRA, PASEO_JOAPIRA, OBRADOR, DOMINGO, REPIQUE, TEROR, MASPALOMAS, RONDA, VEGUETA, TRANVIA, TRIANA, RAFAGAS, PARDELAS, GUAYOTA, DISCO, AGUJA, TEIDE, ALISIOS, HILARIO, SOMBRAS, JAMEOS, CARMEN, FELO, SEBO, CERNICALO, TIZON, JULAN, SELENE, GRAJA, ESPIGON, MIREYA, TINO, REPARTO, BETANCURIA, CAJA, BRAZADAS, OBRA, BALANZA, BIZCOCHO, LIBRO, PINAR, CANTERIA, ORCHILLA as TORREROS, PRIMERA_LUZ, HORARIO, GUINEA, TUBO, SOLANA, COLADA, BAJAMAR, COLECCION, CORREO, MUDADA, TAMADUSTE, CALETA, FOTOSUB, RESTINGA, BAJON, PLATA, GOLFO, PESCANTE, QUESERIA, SILBO, OFICIOS, DIALOGOS, CUADERNO, PUERTO as t, PASEO as guia, TRAMO } from '../data/dialogos';
import { PUEBLOS, type Pueblo, type CasaPuerto, type Rincon } from '../data/pueblos';
import { ISLAS } from '../data/islas';
import { destinosDesde } from '../sistemas/viajes';
import { crearInterior, sueloInterior } from './interior';
import { CURSOR, type Gesto } from '../cursores';
import { abrirLugares } from '../lugares';
import type { Partida } from '../sistemas/SaveManager';
import { esLugarTramo } from '../sistemas/TramoCanario';
import { crearVistaTramo } from './tramo/vista';
import { abrirLance } from './tramo/lance';
import { crearRetratosDialogo } from './retratosDialogo';
import { crearCuaderno, nombreObjeto } from './cuaderno';
import { menuPaseo, type AjustesPaseo } from './menuPaseo';
import { prepararRopa } from './ropa';
import { paraPasear, PREMIOS } from '../sistemas/Viajero';
import { VIAJERO } from '../data/dialogos';
import { abrirPostales } from './postales';
import { entregas, reanudar, terminado } from '../sistemas/OficiosMogan';
import { abrirOficio } from './oficios';
import { crearMedidor } from './rendimiento';
import './puerto.css';

/**
 * Perfil gráfico central del puerto: toda la configuración de renderizado pasa
 * por aquí para ajustarla desde un solo sitio. Los valores por defecto
 * reproducen exactamente el comportamiento anterior (sin cambio de aspecto).
 */
const PERFIL = {
  /** Tope del `devicePixelRatio`: la resolución nunca sube de 1.6×. */
  maxPixelRatio: 1.6,
  antialias: true,
  /** 'none' deja la salida lineal actual; 'aces' aplica ACES Filmic. */
  toneMapping: 'none' as 'none' | 'aces',
  toneMappingExposure: 1.0,
  /** Factor de resolución de las sombras: 1 mantiene los 1024/2048 actuales. */
  sombras: 1,
  /** Forzar la resolución dinámica también fuera de los grupos grandes. */
  adaptativo: false,
  /** Reflejo del agua: 0 = Reflector cada fotograma (comportamiento actual);
   * N > 0 = refrescar la textura del reflejo solo cada N fotogramas (el shader de
   * agua —olas, costa, tiempo, oscuridad— sigue animándose cada frame). */
  reflejoFrecuencia: 0,
};

export async function abrirPuerto(
  hablar: (npc?: string) => void,
  salir: () => void,
  objetivo: () => string,
  pueblo: Pueblo,
  viajar: (destino: Pueblo | 'ferry', porMar?: boolean, entrada?: { escala?: string }) => void,
  llegada?: PuntoPuerto,
  /** Mientras la misión del pastor pasa por aquí: lleva al mapa de tiles tras el rastro de las cabras. */
  seguirRastro?: () => void,
  /** Eventos de misión de los rincones: hablar con el personaje que espera en uno, o llegar a él. */
  avisar?: (evento: 'npc-hablar' | 'llegar' | 'derrotado' | 'reparto-quesos' | 'objeto-conseguido' | 'recoger', datos?: { npc: string } | { poi: string } | { enemigo: string } | { item: string; origen?: string }) => void,
  /** Fondo de la portada: sin interfaz ni viajero, la cámara gira despacio alrededor del lugar. */
  escaparate: Panorama | false = false,
  datosPartida?: AjustesPaseo & {
    partida: Partida;
    grupo?: string;
    guardar: () => void;
    sonido: (fin: boolean) => void;
    enRastro?: () => boolean;
    salidaSilbo?: () => SalidaSilbo | undefined;
  },
  viaje?: AbortSignal,
) {
  const barrio = PUEBLOS[pueblo];
  const { plano, salidas } = barrio;
  /** Con playa o tercer barrio, la cámara, las sombras y el horizonte abarcan más. */
  const litoral = pueblo === 'frontera';
  const estaca = pueblo === 'la-estaca';
  const tacoron = pueblo === 'tacoron';
  const pozo = pueblo === 'pozo-de-la-salud';
  const pena = pueblo === 'la-pena';
  const reyes = pueblo === 'los-reyes';
  const bonanza = plano.sitio === 'bonanza';
  const timijiraque = pueblo === 'timijiraque';
  const playas = plano.sitio === 'playas';
  const surValverde = playas || bonanza || timijiraque;
  const garoe = pueblo === 'garoe';
  const sabinar = pueblo === 'el-sabinar';
  const joapira = pueblo === 'joapira';
  const guinea = pueblo === 'guinea';
  const vega = pueblo === 'betancuria';
  const azul = pueblo === 'charco-azul';
  const golfoAlto = guinea || joapira || azul || pozo;
  const costasAltas = golfoAlto || tacoron || estaca || playas;
  const villa = pueblo === 'valverde', pinar = pueblo === 'el-pinar';
  const rambleta = pueblo === 'teide';
  const hilario = pueblo === 'timanfaya';
  const jameos = pueblo === 'jameos';
  const sebo = pueblo === 'caleta-de-sebo';
  const barba = pueblo === 'pedro-barba', chinijo = barba || sebo;
  const costaLarga = litoral || barba;
  const julan = pueblo === 'el-julan';
  const triana = pueblo === 'triana';
  const vegueta = plano.sitio === 'vegueta';
  const teror = pueblo === 'teror';
  const medianias = garoe || pena || reyes || sabinar || teror || vegueta || triana || villa || pinar || julan || plano.sitio === 'risco' || pueblo === 'betancuria';
  let apertura = surValverde ? 2.337 : garoe ? 2.17 : estaca ? 2.419 : tacoron ? 2.329 : pozo ? 2.517 : pena ? 2.64 : reyes ? 2.691 : sabinar ? 2.023 : azul ? 2.45 : barba ? 2.44 : joapira ? 2.378 : pueblo === 'dunas' ? 1.935 : vegueta ? 2.371 : triana ? 1.764 : rambleta ? 1.434 : hilario ? 1.736 : jameos ? 1.425 : sebo ? 1.21 : plano.sitio === 'risco' ? 2.834 : julan ? 1.386 : 1;
  const roque = plano.sitio === 'roque';
  const orchilla = pueblo === 'orchilla';
  const grande = !!plano.playa || plano.orillas.length > 2 || !!plano.suelos;
  /** Un lugar sin casas (un faro, unas piscinas) no es un pueblo: sus textos hablan de rincones. */
  const textoLugares = barrio.casas.length ? guia.lugares : guia.rincones;
  const pintar = pueblo === 'mogan' ? horizonteMogan
    : playas ? async () => (await import('./playas/circo')).horizontePlayas()
    : bonanza ? async () => (await import('./bonanza/anfiteatro')).horizonteBonanza()
    : timijiraque ? async () => (await import('./timijiraque/honduras')).horizonteTimijiraque()
    : estaca ? async () => (await import('./estaca/barrio')).horizonteEstaca()
    : tacoron ? async () => (await import('./tacoron/laderas')).horizonteCalmas()
    : pueblo === 'la-restinga' ? async () => (await import('./sitios/malpaisRestinga')).horizonteRestinga()
    : pueblo === 'el-tamaduste' ? async () => (await import('./sitios/tamaduste')).horizonteTamaduste()
    : garoe ? async () => (await import('./garoe/monte')).cieloVentejis()
    : pena || reyes || sabinar ? async () => (await import('./sabinar/dehesa')).cieloDehesa()
    : orchilla ? async () => (await import('./sitios/orchilla-costa')).horizonteOrchilla()
    : pueblo === 'betancuria' ? async () => (await import('./sitios/cielo-betancuria')).cieloBetancuria()
    : roque ? async () => (await import('./sitios/cielo-roque')).cieloRoque()
    : rambleta ? async () => (await import('./teide/pilon')).horizonteTeide()
    : hilario ? async () => (await import('./timanfaya/relieve')).cieloDeFuego()
    : jameos ? async () => (await import('./sitios/jameos')).cieloMalpais()
    : chinijo ? async () => (await import('./sebo/risco')).panoramaChinijo()
    : julan ? async () => (await import('./sitios/julan-horizonte')).horizonteJulan()
    : teror ? async () => (await import('./teror/medianias')).horizonteTeror()
    : triana || vegueta ? async () => (await import('./triana/cielo')).cieloTriana()
    : pinar ? async () => (await import('./sitios/pinar-horizonte')).horizontePinar()
    : villa ? async () => (await import('./sitios/villa-horizonte')).horizonteVilla()
    : litoral || golfoAlto ? async () => (await import('./sitios/escarpe')).horizonteGolfo() : undefined;
  const [recursos, trazar, exposicion, montarNave, panaderia] = await Promise.all([
    cargarRecursos(pintar, !plano.sinMar && !plano.sinBarcos),
    plano.sitio ? trazados[plano.sitio]() : undefined,
    julan ? import('./julan/exposicion') : undefined,
    estaca ? import('./estaca/terminal').then(m => m.montarEstacion)
      : roque ? import('./gtc/interior').then(m => m.montarGtc)
      : pozo ? import('./pozo/fonda').then(m => (sala: T.Group) => m.montarFonda(sala, datosPartida?.salidaSilbo))
      : pena ? import('./pena/comedor').then(m => m.montarComedor)
      : reyes ? import('./reyes/nave').then(m => m.montarReyes)
      : sebo ? import('./sebo/carmen').then(m => m.montarCarmen) : undefined,
    teror ? import('./teror/obrador') : undefined,
  ]);
  // Si el viajero ya cambió de lugar, ni siquiera pedir un contexto a la GPU.
  if (viaje?.aborted) throw viaje.reason;
  const renderer = new T.WebGLRenderer({ antialias: PERFIL.antialias, powerPreference: 'high-performance' });
  // El tone mapping ACES exige reequilibrar `sol.intensity`/`ambiente.intensity`
  // a ojo en el navegador; por eso esas intensidades no se tocan aquí.
  if (PERFIL.toneMapping === 'aces') {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = PERFIL.toneMappingExposure;
  }
  const debug = new URLSearchParams(location.search).has('debug');
  const medidor = crearMedidor(debug);
  const root = document.createElement('section');
  root.className = escaparate ? 'puerto escaparate' : 'puerto';
  const pausaConP = surValverde || estaca || garoe;
  if (playas) root.classList.add('playas');
  if (bonanza) root.classList.add('bonanza');
  if (timijiraque) root.classList.add('timijiraque');
  if (garoe) root.classList.add('garoe');
  if (estaca) root.classList.add('estaca');
  root.innerHTML = `<header><div class="marca"><span class="rosa" aria-hidden="true">✥</span>${t.marca}</div>
    <div class="acciones">
      <button data-accion="mapa" aria-keyshortcuts="M" aria-label="${t.mapa}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16"/></svg>${t.mapaCorto}<kbd>M</kbd>
      </button>
      <button data-accion="menu" aria-keyshortcuts="Escape" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>${t.menu}<kbd>Esc</kbd>
      </button>
    </div>
    <aside><small>${barrio.municipio} · ${ISLAS[barrio.isla].nombre}</small><h1>${barrio.nombre}</h1></aside>
    <div class="orientacion"><select class="destinos" aria-label="${textoLugares}"><option value="">${textoLugares}</option></select>
    ${litoral ? '<button data-accion="sendero"></button>' : ''}</div></header>
    <footer><article aria-live="polite"><small>${t.jornada}</small><h2>${barrio.personaje?.encargo ?? ''}</h2><p></p><button data-accion="recoger" hidden></button><button data-accion="vecina" hidden></button><button data-accion="buscador" aria-keyshortcuts="J" hidden></button><button data-accion="sol" aria-keyshortcuts="B" hidden></button><button data-accion="aguja" aria-keyshortcuts="J" hidden></button><button data-accion="cabina" aria-keyshortcuts="V" hidden></button><button data-accion="azul" aria-keyshortcuts="J" hidden></button><button data-accion="cesteria" aria-keyshortcuts="V" hidden></button><button data-accion="norte" aria-keyshortcuts="B" hidden></button><button data-accion="coro" aria-keyshortcuts="B" hidden></button><button data-accion="joapira" aria-keyshortcuts="J" hidden></button><button data-accion="marea" aria-keyshortcuts="J" hidden></button><button data-accion="aguada" aria-keyshortcuts="V" hidden></button><button data-accion="picoteo" aria-keyshortcuts="J" hidden></button><button data-accion="brega" aria-keyshortcuts="T" hidden></button><button data-accion="domingo" aria-keyshortcuts="J" hidden></button><button data-accion="obrador" aria-keyshortcuts="J" hidden></button><button data-accion="hornada" aria-keyshortcuts="T" hidden></button><button data-accion="ronda" aria-keyshortcuts="J" hidden></button><button data-accion="tranvia" aria-keyshortcuts="J" hidden></button><button data-accion="alisios" aria-keyshortcuts="J" hidden></button><button data-accion="cuervo" aria-keyshortcuts="V" hidden></button><button data-accion="graja" aria-keyshortcuts="V" hidden>${GRAJA.ver}</button><button data-accion="cernicalo" aria-keyshortcuts="J" hidden></button><button data-accion="pausa-ave" aria-keyshortcuts="${pausaConP ? 'P' : 'T'}" hidden></button><button data-accion="volar-pena" aria-keyshortcuts="B" hidden></button><button data-accion="luz-caleta" aria-keyshortcuts="J" hidden></button><button data-accion="mapa-sal" aria-keyshortcuts="G" hidden></button><button data-accion="salinas" aria-keyshortcuts="B" hidden></button><button data-accion="plata" aria-keyshortcuts="B" hidden></button><button data-accion="bajon" aria-keyshortcuts="B" hidden></button><button data-accion="gotas" aria-keyshortcuts="B" hidden></button><button data-accion="flete" aria-keyshortcuts="B" hidden></button><button data-accion="gueldes" aria-keyshortcuts="B" hidden></button><button data-accion="coplas" aria-keyshortcuts="B" hidden></button><button data-accion="quesadillas" aria-keyshortcuts="B" hidden></button><button data-accion="merienda" aria-keyshortcuts="B" hidden></button><button data-accion="pupitre" aria-keyshortcuts="B" hidden></button><button data-accion="carmen" aria-keyshortcuts="J" hidden></button><button data-accion="sol-carmen" aria-keyshortcuts="T" hidden></button><button data-accion="barquilla" aria-keyshortcuts="J" hidden></button><button data-accion="jameito" aria-keyshortcuts="J" hidden></button><button data-accion="tizon" aria-keyshortcuts="V" hidden></button><button data-accion="centro" aria-keyshortcuts="J" hidden>${JULAN.entrar}</button><button data-accion="escalera" aria-keyshortcuts="T" hidden></button><button data-accion="anterior" aria-keyshortcuts="ArrowLeft" hidden>${JULAN.antes}</button><button data-accion="siguiente" aria-keyshortcuts="ArrowRight" hidden>${JULAN.despues}</button><button data-accion="julan" aria-keyshortcuts="T" hidden></button><button data-accion="espigon" aria-keyshortcuts="T" hidden></button><button data-accion="construir" aria-keyshortcuts="T" hidden></button><button data-accion="correo" aria-keyshortcuts="T" hidden></button><button data-accion="rafagas" aria-keyshortcuts="J" hidden></button><button data-accion="pardelas" aria-keyshortcuts="J" hidden>${PARDELAS.boton}</button><button data-accion="vapor" aria-keyshortcuts="V" hidden>${CAJA.abrir}</button><button data-accion="misi" aria-keyshortcuts="B" hidden></button><button data-accion="libro" aria-keyshortcuts="B" hidden></button><button data-accion="reparto" aria-keyshortcuts="J" hidden></button><button data-accion="hilera" aria-keyshortcuts="J" hidden></button><button data-accion="linterna" aria-keyshortcuts="F" hidden></button><button data-accion="grave" aria-keyshortcuts="1" hidden>${BETANCURIA.torre.grave}</button><button data-accion="aguda" aria-keyshortcuts="2" hidden>${BETANCURIA.torre.aguda}</button><button data-accion="repique" aria-keyshortcuts="J" hidden></button><button data-accion="deshacer" aria-keyshortcuts="T" hidden>${REPIQUE.quitar}</button><button data-accion="reloj" aria-keyshortcuts="H" hidden></button><button data-accion="tubo" aria-keyshortcuts="V" hidden></button><button data-accion="solana" aria-keyshortcuts="G" hidden></button><button data-accion="nadar" aria-keyshortcuts="N" hidden></button><button data-accion="colada" aria-keyshortcuts="L" hidden></button><button data-accion="bajamar" aria-keyshortcuts="B" hidden></button><button data-accion="accion"></button></article>
    <div class="camara"><button data-accion="ritmo" aria-pressed="false">${t.correr}</button><button aria-label="${t.izquierda}" data-accion="izq">↶</button><button aria-label="${t.derecha}" data-accion="der">↷</button>
    <button aria-label="${t.lejos}" data-accion="menos">−</button><button aria-label="${t.cerca}" data-accion="mas">+</button></div></footer>`;
  const cuaderno = datosPartida && crearCuaderno(datosPartida.partida, datosPartida.guardar, verTalla, verVapor, () => sugerirLugar('teide'), fotosDeSalmor, subirAlTranvia, cajaDeSaro, verCartaDelNorte, tocarTrio, jugarCaminero, alinearEstrella, cocinarConDacil, volarEnLaPena, contestarANela, nadarEnTacoron, iluminarCaleta, llevarCarga, seguirNiebla, entrarSalinas, zarparBajon, volarEnBonanza);
  root.prepend(renderer.domElement);
  const canvas = renderer.domElement;
  const menu = menuPaseo(datosPartida);
  root.append(menu);
  canvas.setAttribute('aria-label', barrio.nombre);
  const escena = new T.Scene(),
    camara = new T.PerspectiveCamera(37, 1, 0.5, 175);
  /** Alta montaña: aire limpio y luz fría de día; de noche, cielo oscuro de observatorio. */
  const cumbre = !!plano.cumbre;
  const tinteNoche = new T.Color(cumbre ? 0x1b2646 : 0x43567d);
  // El fondo pintado es un atardecer: en la cumbre se enfría hacia el azul.
  const tinteDia = new T.Color(cumbre && !roque && !rambleta ? 0xa2c2f0 : 0xffffff);
  const dia = new T.Color(cumbre ? '#bdd5ec' : '#efd6b9'),
    noche = new T.Color(cumbre ? '#070d1f' : '#344e70');
  const cielo = new T.Color(), fondoInterior = new T.Color('#568787');
  const brumaValle = new T.Color('#978886');
  const brumaCumbre = new T.Color('#a9cbd6');
  const puesta = new T.Color('#ff9b67');
  const brumaBosque = new T.Color(julan ? '#81949c' : '#a1c9b9');
  const cenit = new T.Color(rambleta ? '#2e6aaa' : roque ? '#4279bf' : litoral || orchilla || costasAltas || medianias ? '#4f9fd8' : pintar ? '#4993bc' : '#3f98ca');
  escena.background = cielo;
  escena.fog = new T.Fog(cielo, plano.bruma?.[0] ?? (grande ? 44 : 26), plano.bruma?.[1] ?? (grande ? 150 : 68));
  const ambiente = new T.HemisphereLight(cumbre ? 0xe2edff : 0xffedd4, 0x8199ae, 1.5);
  const sol = new T.DirectionalLight(cumbre ? 0xfff4e4 : 0xffdcaa, 2.4);
  sol.castShadow = true;
  if (grande) {
    // Más lejos en la misma dirección, para que la playa también quede delante del foco.
    sol.position.set(-41.6, 33.8, 20.8);
    Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 26, bottom: -26, far: 140 });
    if (plano.suelos) {
      // Un trazado propio se extiende mar adentro: el foco apunta al centro de la bahía, o al que pida el lugar.
      const [fx, fz] = plano.foco ?? [4, 12];
      sol.target.position.set(fx, 0, fz);
      // Luz de mañana desde la boca de la cala, abierta al este.
      if (playas) sol.position.set(fx + 31.7, 42.62, fz + 32.74);
      else if (bonanza) sol.position.set(fx + 38.3, 43.82, fz + 11.6);
      else if (timijiraque) sol.position.set(fx + 39.9, 40.1, fz + 18.6);
      else sol.position.set(fx - 41.6, 33.8, fz + 20.8);
      Object.assign(sol.shadow.camera, { left: -50, right: 50, top: 38, bottom: -38, far: 170 });
    }
    sol.shadow.mapSize.set(2048 * PERFIL.sombras, 2048 * PERFIL.sombras);
  } else {
    sol.position.set(-16, 13, 8);
    Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 16, bottom: -16, far: 65 });
    sol.shadow.mapSize.set(1024 * PERFIL.sombras, 1024 * PERFIL.sombras);
  }
  sol.shadow.normalBias = 0.035;
  sol.shadow.radius = 1.65;
  sol.shadow.autoUpdate = false;
  sol.shadow.needsUpdate = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  escena.add(ambiente, sol, sol.target);
  const exterior = new T.Group();
  escena.add(exterior);
  const habitacion = crearInterior(exposicion?.montarExposicion, montarNave, panaderia?.montarObrador);
  escena.add(habitacion.grupo);
  const paisaje = new T.MeshBasicMaterial({ map: recursos.horizonte, side: T.BackSide, fog: false });
  // El fondo pintado es una costa de acantilados: puesto todo alrededor, el mar parecía un lago.
  // Con mar, la pintura queda del lado de tierra y hacia el mar abierto se abre un horizonte de océano.
  const giroPintura = -0.82,
    haciaMar = plano.marAbierto ?? 0,
    // Medio arco de mar abierto, en radianes.
    medioMar = chinijo || (plano.sinMar && !golfoAlto) ? 0 : SEMIARCO_MAR,
    arcoTierra = Math.PI * 2 - medioMar * 2;
  const horizonte = new T.Mesh(
    new T.CylinderGeometry(50, 50, 44, 96, 1, true, haciaMar + medioMar - giroPintura, arcoTierra),
    paisaje,
  );
  if (!pintar) recursos.horizonte.repeat.x = (4 * arcoTierra) / (Math.PI * 2);
  horizonte.scale.setScalar(pena ? 2.92 : chinijo ? 1.95 : costasAltas ? 2.45 : medianias ? 2.17 : grande ? 1.6 : 1);
  horizonte.position.y = playas || bonanza ? 27.1 : timijiraque ? 27.578 : estaca ? 27.1 : tacoron ? 27.934 : pozo ? 25.29 : pena ? 31.651 : azul ? 24.9 : chinijo ? 17.55 : joapira ? 27.1 : guinea ? 31.317 : medianias ? 23.9 : (grande ? 24 : 15) - (plano.cuesta?.desnivel ?? plano.horizonte ?? 0);
  horizonte.rotation.y = giroPintura;
  if (medianias) {
    // Desde el pretil se mira hacia abajo. Extender el último color bajo
    // el barranco sin estirar la silueta de las lomas ni duplicar el lienzo.
    horizonte.position.y -= 22 * horizonte.scale.y;
    horizonte.scale.y *= 2;
    recursos.horizonte.repeat.y = 2;
    recursos.horizonte.offset.y = -1;
  }
  if (roque) {
    // El cilindro se centra en el ojo. La parte de abajo prolonga las
    // nubes hacia el fondo de la Caldera cuando se baja la mirada.
    horizonte.position.y = -18.18;
    horizonte.scale.set(2.58, 3.64, 2.58);
  }
  if (hilario) {
    // Dejar sitio para los conos tridimensionales entre el islote y la calima.
    horizonte.position.y = -4.861;
    horizonte.scale.set(2.773, 3.424, 2.773);
  }
  // En El Golfo se camina más allá del radio del cielo en los dos sentidos.
  if (rambleta) {
    horizonte.position.y = -7.529;
    horizonte.scale.set(2.739, 4.128, 2.739);
  }
  const fondo = rambleta || hilario || chinijo || jameos || litoral || orchilla || costasAltas || medianias || roque ? new T.Group() : exterior;
  if (fondo !== exterior) exterior.add(fondo);
  fondo.add(horizonte);
  const oceano = new T.MeshBasicMaterial({ map: horizonteOceano(), side: T.BackSide, fog: false, transparent: true, depthWrite: false });
  const lineaMar = perfilMarino(horizonte.position.y, horizonte.scale.y, NIVEL_MAR);
  if (medioMar) {
    // Se solapa un poco con la pintura y se funde en los extremos, como una punta que se pierde en la bruma.
    const arco = medioMar + SOLAPE_COSTA;
    const mar = new T.Mesh(
      new T.CylinderGeometry(RADIO_MAR, RADIO_MAR, ALTO_MAR, 64, 1, true, haciaMar - arco, arco * 2),
      oceano,
    );
    mar.scale.copy(horizonte.scale);
    mar.position.y = lineaMar.centro;
    fondo.add(mar);
  }
  // Estrellas y Vía Láctea sobre el mar de nubes, delante del fondo pintado: salen con la noche.
  let estrellas: T.PointsMaterial | undefined;
  if (cumbre || orchilla || pueblo === 'dunas') {
    const puntos: number[] = [],
      brillos: number[] = [];
    // La franja estelar conserva su posición en las visitas al mirador.
    let chispa = 9983;
    const azar = roque || rambleta || pueblo === 'dunas' ? () => (chispa = chispa * 16807 % 2147483647) / 2147483647 : Math.random;
    for (let i = 0; i < 1500; i++) {
      const a = azar() * Math.PI * 2,
        lactea = i % 5 < 2;
      const ruido = azar();
      const y = lactea ? 4 + 9 * Math.sin(a + 1) + (ruido - 0.5) * 5 : -12 + ruido * 31;
      const r = (roque ? 108 : 76) + azar() * 2;
      const alto = lactea ? 12.26 + 10.1 * Math.sin(a + 1) + (ruido - 0.5) * 5.51 : ruido * 48.48 - 0.81;
      puntos.push(Math.sin(a) * r, roque ? alto : pueblo === 'dunas' ? 5 + ruido * 38 : Math.min(19, Math.max(-12, y)), Math.cos(a) * r);
      const b = 0.45 + azar() * 0.55;
      brillos.push(b, b, b * (0.9 + azar() * 0.2));
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(brillos, 3));
    estrellas = new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    fondo.add(new T.Points(geo, estrellas));
  }
  const luces = (plano.sinFaroles ? [] : [-8.5, -3, pueblo === 'mogan' ? 2.03 : 3, 8.5]).map((x) => {
    const luz = new T.PointLight(0xffab52, 0, 6, 1.7);
    if (barba) luz.position.set(x < 0 ? 1.54 : 17.236, 1.826, x < 0 ? -5.191 : -4.96);
    else if (sebo) luz.position.set(x === 8.5 ? 13.42 : x, 2.111, x === 8.5 ? 7.964 : -.386);
    else if (joapira) luz.position.set(x < 0 ? 12.919 : 0.289, 2.08, x === -3 || x === 3 ? 7.03 : -5.23);
    else luz.position.set(x, 1.96, 3.35);
    escena.add(luz);
    return luz;
  });
  const { jugador, pastor, barcos, cristal, paisajeExterior, fachadas, hitos, despejar, descargar, abrirCofre, regarAljibe, exponerCesto, iluminarBrujula, tender, corchos, pardelas, mecer, pisar, actualizarSitio, puntoSitio, callar, repicar, vientoDeSal, gato } = crearMaqueta(
    exterior,
    recursos,
    pueblo,
    trazar,
    datosPartida?.salidaSilbo,
  );
  if (paisajeExterior) escena.add(fondo, paisajeExterior);
  if (gato && datosPartida) gato.preparar(datosPartida.partida, datosPartida.guardar);
  const conPanuelo = () => !!datosPartida?.partida.inventario.includes(PANUELO);
  tender?.(datosPartida?.partida.puntadas ?? [], conPanuelo());
  const conManifiesto = () => !!datosPartida?.partida.inventario.includes(MANIFIESTO);
  descargar?.(conManifiesto() ? FLETES.length : datosPartida?.partida.fletes ?? 0);
  const conReflejo = () => !!datosPartida?.partida.inventario.includes(REFLEJO);
  if (abrirCofre && conReflejo()) abrirCofre(true);
  let cesto: T.Group | undefined;
  let guiaPapel: ReturnType<typeof orientarPardela> | undefined;
  const conCesto = () => datosPartida?.partida.inventario.includes(CESTO);
  exponerCesto?.(!!conCesto());
  if (datosPartida) regarAljibe?.(datosPartida.partida.inventario.includes(JARRILLO)
    ? AGUADAS.length : datosPartida.partida.aguada?.ronda ?? 0);
  if (datosPartida) iluminarBrujula?.(datosPartida.partida.simbolos);
  const fauna = crearFauna(exterior, pueblo);
  const barcosVisibles = barcos.filter((barco) => barco.visible);
  escena.add(jugador);
  if (llegada) jugador.position.set(llegada.x, 0, llegada.z);
  jugador.visible = !escaparate;
  const vestir = datosPartida && prepararRopa(jugador);
  if (datosPartida) vestir?.(paraPasear(datosPartida.partida));
  const playaChispa = barrio.rincones.find(r => r.chispa);
  const chispa = datosPartida && (playaChispa || datosPartida.partida.chispa !== undefined)
    ? crearChispa(pueblo, datosPartida.partida, playaChispa) : undefined;
  if (chispa) escena.add(chispa.grupo);
  const bizcocho = datosPartida && (gato || datosPartida.partida.bizcocho !== undefined)
    ? crearBizcocho(pueblo, datosPartida.partida, gato?.modelo) : undefined;
  if (bizcocho && !gato) escena.add(bizcocho.grupo);
  // El personaje del lugar, si tiene: el pescador de Mogán, el pastor de las dunas…
  const personaje = barrio.personaje;
  const hablarCon = personaje && `${t.hablar} ${pueblo === 'mogan' || gato || roque || sebo || jameos || pueblo === 'betancuria' ? personaje.nombre : personaje.nombre.toLowerCase()}`;
  const pescaLista = () => pueblo === 'mogan' && datosPartida?.partida.misiones['pesca-de-mogan']?.estado === 'completada';
  let enFaena = pescaLista();
  pastor.visible = !!personaje && !enFaena;
  if (personaje) pastor.position.set(personaje.x, alturaPaseo(personaje.x, personaje.z, pueblo), personaje.z);
  if (sebo || jameos) pastor.rotation.y = 0.524;
  if (gato) pastor.rotation.y = -1.8;
  if (roque || pueblo === 'betancuria') pastor.rotation.y = -0.927;
  const faena = pueblo === 'mogan' && !enFaena && !escaparate ? prepararFaena(exterior, barcos[0], pastor) : undefined;
  const rebano = pueblo === 'dunas'
    ? reunirCabras(exterior, datosPartida?.partida.misiones['pastor-roque-nublo'])
    : undefined;
  // El agua refleja la escena. Con `reflejoFrecuencia: 0` (por defecto) se usa el
  // Reflector tal cual: renderiza el reflejo en cada fotograma. Con N > 0, el
  // reflejo se redibuja a un WebGLRenderTarget propio solo cada N fotogramas y el
  // shader de agua (olas, costa, tiempo, oscuridad…) sigue animándose cada frame.
  mecerBarcos(barcosVisibles, 0, true);
  const anchoCosta = costaLarga ? 286 : ANCHO_COSTA;
  const barquilla = sebo ? barcos.find(b => Math.hypot(b.position.x - AMARRE.x, b.position.z - AMARRE.z) < .028) : undefined;
  const fijos = barquilla ? barcosVisibles.filter(b => b !== barquilla) : barcosVisibles;
  const huella = plano.sinMar ? undefined : huellaCosta(exterior, fijos, anchoCosta, barba ? MAREA_BAJA : undefined);
  const geometriaAgua = azul ? aguaEnCaleta() : new T.PlaneGeometry(barba ? 396 : litoral ? 360 : 240, 240, barba ? 66 : litoral ? 60 : 40, 40);
  const shaderAgua = {
    name: 'Agua del puerto',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      huella: { value: null },
      cascoMovil: { value: new T.Vector4() },
      anchoCosta: { value: anchoCosta },
      vaciante: { value: 0 },
      centroCosta: { value: 0 },
      radioMar: { value: lineaMar.radio },
      azulDistante: { value: lineaMar.azul.clone() },
      textureMatrix: { value: null },
      tiempo: { value: 0 },
      oscuridad: { value: 0 },
      costaZ: { value: plano.costa ?? 3.7 },
      orilla: {
        // En El Golfo la profundidad la marca la huella de lava. No hay un muelle recto.
        value: surValverde || estaca || tacoron || litoral || azul || pozo ? new T.Vector2(6, -6) : barba ? new T.Vector2(-108, 27) : plano.suelos
          ? new T.Vector2(-32, 14)
          : grande
            ? new T.Vector2(-31, Math.max(...plano.orillas) + 8.1)
            : new T.Vector2(-8, 8),
      },
    },
    vertexShader: azul ? '#define CHARCO_AZUL\n' + verticeAgua : pueblo === 'dunas' ? '#define CHARCA\n' + verticeAgua : verticeAgua,
    fragmentShader: playas ? '#define LAS_PLAYAS\n' + colorAgua : bonanza ? '#define BONANZA\n' + colorAgua : timijiraque ? '#define TIMIJIRAQUE\n' + colorAgua : estaca ? '#define ESTACA\n' + colorAgua : tacoron ? '#define TACORON\n' + colorAgua : azul ? '#define CHARCO_AZUL\n' + colorAgua : barba ? '#define PEDRO_BARBA\n' + colorAgua : barquilla ? '#define BARQUILLA\n' + colorAgua
      : pueblo === 'dunas' ? '#define CHARCA\n' + colorAgua : colorAgua,
  };
  let mar: Reflector | T.Mesh;
  let aguaMaterial: T.ShaderMaterial;
  let renderTargetAgua: T.WebGLRenderTarget | undefined;
  if (PERFIL.reflejoFrecuencia > 0) {
    // Modo throttle: un Mesh plano con el MISMO ShaderMaterial de agua, cuyo
    // `onBeforeRender` redibuja el reflejo a `destino` solo cada N fotogramas.
    const destino = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType });
    renderTargetAgua = destino;
    const textureMatrix = new T.Matrix4();
    const camaraReflejo = camara.clone();
    // Matemática de cámara espejada y plano de recorte oblicuo, copiada del
    // `onBeforeRender` de three/examples/jsm/objects/Reflector.js.
    const normal = new T.Vector3(),
      posicionReflector = new T.Vector3(),
      posicionCamara = new T.Vector3(),
      matrizRotacion = new T.Matrix4(),
      mirada = new T.Vector3(0, 0, -1),
      planoRecorte = new T.Vector4(),
      vista = new T.Vector3(),
      objetivo = new T.Vector3(),
      q = new T.Vector4(),
      planoReflector = new T.Plane();
    const clipBias = 0.002;
    // Arranca “vencido” para que el primer fotograma ya dibuje el reflejo y el
    // agua no aparezca un frame sin textura; después refresca cada N fotogramas.
    let fotogramaReflejo = PERFIL.reflejoFrecuencia;
    aguaMaterial = new T.ShaderMaterial({
      name: shaderAgua.name,
      uniforms: T.UniformsUtils.clone(shaderAgua.uniforms),
      vertexShader: shaderAgua.vertexShader,
      fragmentShader: shaderAgua.fragmentShader,
    });
    aguaMaterial.uniforms.tDiffuse.value = destino.texture;
    aguaMaterial.uniforms.textureMatrix.value = textureMatrix;
    const agua = new T.Mesh(geometriaAgua, aguaMaterial);
    mar = agua;
    agua.onBeforeRender = (renderer, scene, camera) => {
      fotogramaReflejo++;
      if (fotogramaReflejo < PERFIL.reflejoFrecuencia) return;
      fotogramaReflejo = 0;
      posicionReflector.setFromMatrixPosition(agua.matrixWorld);
      posicionCamara.setFromMatrixPosition(camera.matrixWorld);
      matrizRotacion.extractRotation(agua.matrixWorld);
      normal.set(0, 0, 1).applyMatrix4(matrizRotacion);
      vista.subVectors(posicionReflector, posicionCamara);
      // Si el plano queda de espaldas a la cámara no hay reflejo que dibujar.
      if (vista.dot(normal) > 0) return;
      vista.reflect(normal).negate().add(posicionReflector);
      matrizRotacion.extractRotation(camera.matrixWorld);
      mirada.set(0, 0, -1).applyMatrix4(matrizRotacion).add(posicionCamara);
      objetivo.subVectors(posicionReflector, mirada).reflect(normal).negate().add(posicionReflector);
      camaraReflejo.position.copy(vista);
      camaraReflejo.up.set(0, 1, 0).applyMatrix4(matrizRotacion).reflect(normal);
      camaraReflejo.lookAt(objetivo);
      camaraReflejo.far = (camera as T.PerspectiveCamera).far;
      camaraReflejo.updateMatrixWorld();
      camaraReflejo.projectionMatrix.copy(camera.projectionMatrix);
      textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
      textureMatrix.multiply(camaraReflejo.projectionMatrix);
      textureMatrix.multiply(camaraReflejo.matrixWorldInverse);
      textureMatrix.multiply(agua.matrixWorld);
      // Plano de recorte oblicuo: no se refleja lo que queda bajo el agua.
      planoReflector.setFromNormalAndCoplanarPoint(normal, posicionReflector);
      planoReflector.applyMatrix4(camaraReflejo.matrixWorldInverse);
      planoRecorte.set(planoReflector.normal.x, planoReflector.normal.y, planoReflector.normal.z, planoReflector.constant);
      const proyeccion = camaraReflejo.projectionMatrix;
      q.x = (Math.sign(planoRecorte.x) + proyeccion.elements[8]) / proyeccion.elements[0];
      q.y = (Math.sign(planoRecorte.y) + proyeccion.elements[9]) / proyeccion.elements[5];
      q.z = -1.0;
      q.w = (1.0 + proyeccion.elements[10]) / proyeccion.elements[14];
      planoRecorte.multiplyScalar(2.0 / planoRecorte.dot(q));
      proyeccion.elements[2] = planoRecorte.x;
      proyeccion.elements[6] = planoRecorte.y;
      proyeccion.elements[10] = planoRecorte.z + 1.0 - clipBias;
      proyeccion.elements[14] = planoRecorte.w;
      agua.visible = false;
      const destinoActual = renderer.getRenderTarget();
      const xrActual = renderer.xr.enabled;
      const sombrasActual = renderer.shadowMap.autoUpdate;
      renderer.xr.enabled = false;
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(destino);
      renderer.state.buffers.depth.setMask(true);
      if (renderer.autoClear === false) renderer.clear();
      renderer.render(scene, camaraReflejo);
      renderer.xr.enabled = xrActual;
      renderer.shadowMap.autoUpdate = sombrasActual;
      renderer.setRenderTarget(destinoActual);
      agua.visible = true;
    };
  } else {
    // Comportamiento por defecto: el Reflector renderiza el reflejo cada fotograma.
    mar = new Reflector(geometriaAgua, {
      textureWidth: 512,
      textureHeight: 512,
      multisample: 0,
      clipBias: 0.002,
      shader: shaderAgua,
    });
    aguaMaterial = mar.material as T.ShaderMaterial;
  }
  if (tacoron) {
    // Solo se ve el fondo junto a las escalerillas. Primero el lecho
    // y los peces opacos, luego los reflejos y por último las aves.
    aguaMaterial.transparent = true;
    aguaMaterial.depthWrite = true;
    mar.renderOrder = -1;
  }
  mar.rotation.x = -Math.PI / 2;
  aguaMaterial.uniforms.huella.value = huella ?? null;
  function reflejarBote(x: number, z: number, rumbo: number) {
    aguaMaterial.uniforms.cascoMovil.value.set(x, z, Math.cos(rumbo), -Math.sin(rumbo));
  }
  mar.position.y = NIVEL_MAR;
  mar.visible = !plano.sinMar;
  exterior.add(mar);
  // Una señal suspendida distingue al personaje con el que se puede hablar.
  const marca = new T.Mesh(new T.OctahedronGeometry(0.16), new T.MeshBasicMaterial({ color: 0xffd17c }));
  marca.position.copy(pastor.position);
  exterior.add(marca);
  marca.visible = pastor.visible;
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  const teclas = new Set<string>();
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let angulo = playas ? -2.662 : bonanza ? -2.662 : timijiraque ? (llegada && llegada.z < -15.62 ? -.609 : .926) : garoe ? (llegada && llegada.z > 11 ? -.247 : -.836) : estaca ? (llegada && llegada.z > 3 ? .519 : llegada && llegada.x < -10 ? .311 : -.774) : tacoron ? 2.713 : pozo ? .676 : pena ? .957 : reyes ? (llegada && llegada.z < -25 ? -2.957 : -.121) : sabinar ? .847 : azul ? .854 : barba ? (llegada && llegada.x < -18 ? -.922 : .413) : joapira ? .803 : teror ? -.063 : vegueta ? -1.533 : triana ? -.091 : rambleta ? .548 : hilario ? .718 : jameos ? .214 : sebo ? .367 : orchilla ? ORCHILLA.angulo : litoral ? 0.21 : pueblo === 'el-tamaduste' ? -0.714 : guinea ? 0.213 : villa ? -0.824 : pinar ? -0.329 : julan ? -2.02 : gato ? -0.254 : -0.36,
    distancia = playas ? 18.014 : bonanza ? 20.183 : timijiraque ? 17.391 : garoe ? DISTANCIA_GAROE : estaca ? 18.516 : tacoron ? 17.923 : pozo ? 17.798 : pena ? 18.947 : reyes ? 18.967 : sabinar ? 16.581 : azul ? 17.91 : barba ? 17.91 : joapira ? 18.862 : teror ? 18.86 : vegueta ? 17.358 : triana ? 18.313 : rambleta ? 19.429 : hilario ? 17.174 : jameos ? 16.25 : sebo ? 18.215 : orchilla ? ORCHILLA.distancia : pueblo === 'garajonay' ? 19.5 : litoral ? 21 : guinea ? 18.614 : villa ? 21.458 : pinar ? 20.16 : julan ? 19.616 : roque ? 21.3 : gato ? 19.45 : DISTANCIA_INICIAL,
    luz = escaparate && escaparate.noche ? 1 : 0,
    destinoLuz = luz,
    animacion = 0,
    previo = performance.now(),
    tiempo = 0;
  let ruta: PuntoPuerto[] = [],
    alLlegar: (() => void) | undefined,
    quienHabla = personaje?.nombre ?? '',
    dialogo: string[] = [],
    finDialogo: (() => void) | undefined,
    /** Dónde está quien habla: su diálogo sale en un bocadillo encima. Sin él, en el panel. */
    hablante: T.Vector3 | undefined,
    /** El último personaje de rincón al que se ha ido a ver. */
    npcRincon: Rincon | undefined,
    retratos: HTMLElement | undefined;
  // Movimiento con inercia (Fase 02): velocidad escalar, peso de la animación de
  // caminar y fase que solo avanza cuando el viajero se desplaza de verdad.
  let velocidad = 0,
    pesoCaminar = 0,
    faseCaminar = 0,
    inclinacionGiro = 0,
    correr = false;
  // Resolución dinámica con histéresis: baja o sube el
  // pixel ratio un escalón tras N fotogramas seguidos fuera del presupuesto.
  let ratioMaximo = Math.min(window.devicePixelRatio, PERFIL.maxPixelRatio),
    ratioActual = ratioMaximo,
    lentas = 0,
    rapidas = 0;
  let pendiente: number | undefined;
  const centro = jugador.position.clone();
  centro.y = alturaPaseo(centro.x, centro.z, pueblo);
  const accion = root.querySelector<HTMLButtonElement>('[data-accion="accion"]')!;
  const cabecera = root.querySelector('header')!,
    pie = root.querySelector('footer')!,
    parrafo = pie.querySelector('article p')!,
    titulo = root.querySelector('h2')!;
  const bocadillo = document.createElement('div');
  bocadillo.className = 'bocadillo';
  bocadillo.hidden = true;
  bocadillo.innerHTML = '<small></small><p></p><span aria-hidden="true">▸</span>';
  const nombreBocadillo = bocadillo.querySelector('small')!,
    textoBocadillo = bocadillo.querySelector('p')!,
    siguienteBocadillo = bocadillo.querySelector('span')!;
  let semianchoBocadillo = 0,
    altoBocadillo = 0,
    margenSuperiorBocadillo = 0,
    margenInferiorBocadillo = 0;
  root.append(bocadillo);
  bocadillo.addEventListener('click', () => interactuar(), opts);
  let casaActual: CasaPuerto | undefined,
    puntoRetorno: PuntoPuerto = { x: 0, z: 0 };
  const nombre = root.querySelector('h1')!,
    selector = root.querySelector('select')!;
  const pos = jugador.position;
  const relieve = sueloParaBotas(pueblo);
  const apoyarBotas = pasosLibres(jugador, (x, z) => casaActual ? alturaInterior(z, casaActual) : relieve(x, z));
  const botas = oirPuerto(datosPartida?.salidaSilbo);
  const pisada: Pisada = (x, z, rumbo, derecha, carrera, reducir) => {
    if (pisar && !casaActual) return pisar(x, z, rumbo, derecha, carrera, reducir);
    const arena = (reyes && (x < -12 || z > 14.3)) || sabinar || garoe || (plano.playa && x < -14.5) || pueblo === 'dunas' || pueblo === 'cofete'
      || (pueblo === 'las-canteras' && relieve(x, z) <= 0)
      || (pueblo === 'las-teresitas' && relieve(x, z) < 0);
    const tablas = azul && TARIMAS.some(({ r: [a,b,c,d] }) => x >= a && x <= c && z >= b && z <= d);
    botas.sonar(casaActual || tablas ? 'tabla' : arena ? 'jable' : 'muelle', (derecha ? 1.04 : 0.96) + carrera * 0.13);
  };
  const sendero = root.querySelector<HTMLButtonElement>('[data-accion="sendero"]');
  // El nombre del barrio cambia al empezar la rampa, varios metros antes
  // de los charcos. Al parar ahí, la flecha permite terminar el paseo.
  const rumbo = litoral ? datosPartida?.partida.pasoLitoral?.destino : undefined;
  let destinoPaseo: string | undefined = rumbo ? GOLFO[rumbo] : undefined;
  const haciaPuntas = () => destinoPaseo ? destinoPaseo === GOLFO.hotel
    : zona === GOLFO.maceta || (zona !== GOLFO.hotel && datosPartida?.partida.escala === ACCESO_MACETA);
  function actualizarSendero() {
    if (!sendero) return;
    const haciaHotel = haciaPuntas();
    const rotulo = ruta.length ? GOLFO.parar : haciaHotel ? GOLFO.irPuntas : GOLFO.irMaceta;
    if (sendero.textContent === rotulo) return;
    sendero.textContent = rotulo;
    sendero.setAttribute('aria-label', ruta.length ? GOLFO.parar : haciaHotel ? GOLFO.salirPuntas : GOLFO.salirMaceta);
  }
  let zona = barrio.nombre;
  function marcarPaseo(parado: boolean) {
    if (datosPartida && !casaActual && !escaparate &&
      recordarPaseo(datosPartida.partida, pos, destinoPaseo, parado)) datosPartida.guardar();
  }
  function situarViajero(parado: boolean) {
    if (!litoral || escaparate) return;
    const sitio = pos.x >= 95.4 ? GOLFO.salmor.nombre : pos.x <= -62 ? GOLFO.maceta : pos.x >= 63 ? GOLFO.hotel
      : pos.x >= 18 ? GOLFO.aPuntas : GOLFO.paseo;
    if (sitio !== zona) {
      nombre.textContent = zona = sitio;
      canvas.setAttribute('aria-label', zona);
      refrescar();
    }
    actualizarSendero();
    marcarPaseo(parado);
  }
  const lugares: {
    nombre: string;
    punto: PuntoPuerto;
    activar: () => void;
    gesto: Gesto;
    pisar?: boolean;
  }[] = [];
  let anguloCalle = angulo,
    distanciaCalle = distancia;
  const centroCalle = new T.Vector3();
  let giroRincon: number | undefined;
  let detalle: Rincon['detalle'];
  let luzAntesDeLaVisita: number | undefined;
  function iluminar(noche: number) {
    destinoLuz = noche;
    const boton = root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!;
    boton.textContent = noche ? '☾ ' + t.noche : '☀ ' + t.dia;
    boton.setAttribute('aria-pressed', String(!!noche));
  }
  iluminar(destinoLuz);
  let vistaAnterior: { angulo: number; distancia: number } | undefined;
  const buscador = root.querySelector<HTMLButtonElement>('[data-accion="buscador"]')!;
  const conLente = () => !!datosPartida?.partida.inventario.includes(LENTE);
  const misionLente = () => datosPartida?.partida.misiones[ID_LENTE]?.estado;
  function notaSelene() {
    return misionLente() === 'completada' ? SELENE.otra : misionLente() === 'activa' ? SELENE.premio : SELENE.antes;
  }
  function mirarCielo() {
    if (!datosPartida || trabajo?.open || buscador.hidden || !roque) return;
    if (detalle?.tema !== 'buscador') {
      cerrarDialogo();
      accion.focus({ preventScroll: true });
      visitar(lugares.findIndex(l => l.nombre === SELENE.maletin.nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    buscador.focus({ preventScroll: true });
    iniciar(() => import('./buscador/juego'), ({ abrirBuscador }) => abrirBuscador(root, partida.buscador, conLente(), s => {
      if (conLente()) return;
      if (s) partida.buscador = s;
      else {
        delete partida.buscador;
        avisar?.('objeto-conseguido', { item: LENTE });
        dialogo = [notaSelene()];
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  const verNave = root.querySelector<HTMLButtonElement>('[data-accion="carmen"]')!;
  const verLuz = root.querySelector<HTMLButtonElement>('[data-accion="sol-carmen"]')!;
  const guiaNave = estaca ? ESTACION : pozo ? FONDA : pena ? COMEDOR : roque ? CUPULA : reyes ? NAVE_REYES : CARMEN;
  const paradasNave = estaca ? MESAS_ESTACION : pozo ? RINCONES_FONDA : pena ? MESAS : roque ? VISTAS_GTC : reyes ? PIEZAS_REYES : PIEZAS_CARMEN;
  const rutaNave = estaca ? rutaEstacion : pozo ? rutaFonda : pena ? rutaComedor : roque ? rutaGtc : reyes ? rutaReyes : rutaCarmen;
  const enLaNave = () => casaActual ? habitacion.nave() : undefined;
  let talla = -1, siguienteTalla = 0, giroNave = 0;
  function visitarTalla(i: number) {
    if (!enLaNave() || trabajo?.open) return;
    if (talla >= 0) cerrarDialogo();
    if (dialogo.length) return;
    const { x, z, cx, cz } = paradasNave[i];
    teclas.clear();
    ruta = rutaNave(pos, { x, z });
    alLlegar = ruta.length ? () => {
      if (!enLaNave()) return;
      const pieza = guiaNave.piezas[i];
      talla = i;
      siguienteTalla = (i + 1) % paradasNave.length;
      giroNave = angulo;
      angulo = 0;
      giroRincon = undefined;
      jugador.rotation.y = Math.atan2(cx - x, cz - z);
      jugador.visible = false;
      sol.shadow.needsUpdate = true;
      quienHabla = pieza.nombre;
      const amiga = pena && i === MESAS.length - 1 && datosPartida?.partida.inventario.includes(BANDERIN);
      dialogo = [amiga ? COMEDOR.reencuentro : pieza.texto, pieza.reverso];
      velocidad = pesoCaminar = inclinacionGiro = 0;
      refrescar();
      accion.focus({ preventScroll: true });
    } : undefined;
  }
  function visitarNave() {
    if (verNave.hidden || trabajo?.open) return;
    if (enLaNave()) visitarTalla(siguienteTalla);
    else {
      cerrarDialogo();
      visitar(barrio.casas.findIndex(c => c.interior === (estaca ? 'estacion' : pozo ? 'fonda' : pena ? 'comedor' : roque ? 'gtc' : reyes ? 'santuario' : 'carmen')));
    }
  }
  const verPupitre = root.querySelector<HTMLButtonElement>('[data-accion="pupitre"]')!;
  const conVisor = () => !!datosPartida?.partida.inventario.includes(VISOR);
  verPupitre.title = ESTRELLA.titulo;
  function alinearEstrella(libro?: HTMLDialogElement, boton = verPupitre) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conVisor() : !roque || !enLaNave() || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    boton.focus({ preventScroll: true });
    iniciar(() => import('./gtc/pupitre/juego'), ({ abrirPupitre }) => abrirPupitre(
      root, boton, partida.reflejos, conVisor(), n => {
        if (n) partida.reflejos = n;
        else {
          delete partida.reflejos;
          if (!conVisor()) partida.inventario.push(VISOR);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo, libro,
    ));
  }
  const verVuelo = root.querySelector<HTMLButtonElement>('[data-accion="volar-pena"]')!;
  const conVeleta = () => !!datosPartida?.partida.inventario.includes(VELETA);
  verVuelo.title = CERNIDO.titulo;
  function volarEnLaPena(libro?: HTMLDialogElement, boton = verVuelo) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conVeleta() : !pena || casaActual || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    boton.focus({ preventScroll: true });
    const practica = conVeleta();
    iniciar(() => import('./pena/vuelo/juego'), ({ abrirCernido }) => abrirCernido(
      root, boton, libro, { escena, fondo, actualizar: (dt, reducir) => {
        actualizarSitio?.(dt, tiempo, pos, true, () => undefined, reducir, 0, jugador, undefined, luz);
      } }, practica ? 0 : partida.cernicalo, n => {
        if (practica) return;
        if (n) partida.cernicalo = n;
        else {
          delete partida.cernicalo;
          if (!conVeleta()) partida.inventario.push(VELETA);
        }
        guardar();
        refrescar();
      }, piscinas => viajar('frontera', false, piscinas ? { escala: ACCESO_MACETA } : {}), sonido, salidaSilbo,
    ));
  }
  const verEspejos = root.querySelector<HTMLButtonElement>('[data-accion="luz-caleta"]')!;
  const conVentana = () => !!datosPartida?.partida.inventario.includes(VENTANA_DE_LAVA);
  verEspejos.title = RAYO_CALETA.titulo;
  function iluminarCaleta(libro?: HTMLDialogElement, boton = verEspejos) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conVentana() : pueblo !== 'la-caleta' || boton.hidden) return;
    if (!libro && detalle?.tema !== 'cantil') {
      visitar(lugares.findIndex(l => l.nombre === CALETA.poniente.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const repetir = conVentana();
    iniciar(() => import('./caleta/rayo/juego'), ({ iluminar }) => iluminar(
      root, boton, libro, paraPasear(partida), repetir ? undefined : partida.relieves, n => {
        if (repetir) return;
        if (n) partida.relieves = n;
        else {
          delete partida.relieves;
          if (!conVentana()) partida.inventario.push(VENTANA_DE_LAVA);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verSalinas = root.querySelector<HTMLButtonElement>('[data-accion="salinas"]')!;
  const conMolino = () => !!datosPartida?.partida.inventario.includes(MOLINO);
  const verNora = root.querySelector<HTMLButtonElement>('[data-accion="mapa-sal"]')!;
  verNora.textContent = GOLFO.mapaSal;
  const anteElMolino = () => !!vientoDeSal && !!dialogo.length && !casaActual && quienHabla === GOLFO.molino.nombre;
  function irASalinas() {
    if (verNora.hidden || trabajo?.open) return;
    callar?.();
    sugerirLugar('timijiraque');
  }
  const anteLaSalina = () => detalle?.motivo === 'salina';
  function entrarSalinas(libro?: HTMLDialogElement, boton = verSalinas) {
    if (!datosPartida || trabajo?.open) return;
    if (!libro && anteElMolino() && !boton.hidden) {
      vientoDeSal?.(movimientoReducido.matches);
      dialogo[0] = dialogo.length === 1 ? GOLFO.embolo : conMolino() ? GOLFO.molinoConSal : GOLFO.molinoViento;
      refrescar();
      return;
    }
    if (libro ? !libro.open || !conMolino() : !timijiraque || boton.hidden) return;
    if (!libro && !anteLaSalina()) {
      visitar(lugares.findIndex(l => l.nombre === TIMIJIRAQUE.salina.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    boton.focus({ preventScroll: true });
    const practica = conMolino();
    iniciar(() => import('./timijiraque/maqueta/juego'), ({ cosechar }) => cosechar(
      root, boton, libro, paraPasear(partida), practica ? undefined : partida.salinas, n => {
        if (practica) return;
        if (n) partida.salinas = n;
        else {
          delete partida.salinas;
          if (!conMolino()) partida.inventario.push(MOLINO);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo, libro ? undefined : () => sugerirLugar('frontera', null),
    ));
  }
  const verPluma = root.querySelector<HTMLButtonElement>('[data-accion="plata"]')!;
  const conPluma = () => !!datosPartida?.partida.inventario.includes(PLUMA_PLATA);
  verPluma.title = PLATA.titulo;
  function volarEnBonanza(libro?: HTMLDialogElement, boton = verPluma) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conPluma() : !bonanza || boton.hidden) return;
    if (!libro && detalle?.motivo !== 'charran') {
      visitar(lugares.findIndex(l => l.nombre === BONANZA.charran.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const practica = conPluma();
    iniciar(() => import('./bonanza/vuelo/juego'), ({ volar }) => volar(
      root, boton, libro, practica ? undefined : partida.vueloBonanza, n => {
        if (practica) return;
        if (n) partida.vueloBonanza = n;
        else {
          delete partida.vueloBonanza;
          if (!conPluma()) partida.inventario.push(PLUMA_PLATA);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verBajon = root.querySelector<HTMLButtonElement>('[data-accion="bajon"]')!;
  const conCristalBajon = () => !!datosPartida?.partida.inventario.includes(CAMPANA_BAJON);
  verBajon.title = BAJON.titulo;
  function zarparBajon(libro?: HTMLDialogElement, boton = verBajon) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conCristalBajon() : pueblo !== 'la-restinga' || boton.hidden) return;
    if (!libro && !enBuceo()) {
      visitar(barrio.casas.findIndex(c => c.interior === 'buceo'));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const practica = conCristalBajon();
    iniciar(() => import('./bajon/juego'), ({ sumergir }) => sumergir(
      root, boton, libro, practica ? undefined : partida.bajon, n => {
        if (practica) return;
        if (n) partida.bajon = n;
        else {
          delete partida.bajon;
          if (!conCristalBajon()) partida.inventario.push(CAMPANA_BAJON);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo, libro ? undefined : () => {
        volverCalle();
        visitar(lugares.findIndex(l => l.nombre === RESTINGA.pancho.nombre));
      },
    ));
  }
  const verNube = root.querySelector<HTMLButtonElement>('[data-accion="gotas"]')!;
  const conNube = () => !!datosPartida?.partida.inventario.includes(NUBE);
  verNube.title = VIAJE_GOTA.titulo;
  const enLaGota = () => detalle?.motivo === 'hoja' || detalle?.motivo === 'agua';
  function seguirNiebla(libro?: HTMLDialogElement, boton = verNube) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conNube() : !garoe || boton.hidden) return;
    if (!libro && !enLaGota()) {
      visitar(lugares.findIndex(l => l.nombre === GAROE.hoja.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const practica = conNube();
    iniciar(() => import('./garoe/gotas/juego'), ({ rodar }) => rodar(
      root, boton, libro, practica ? undefined : partida.nieblaGaroe, n => {
        if (practica) return;
        if (n) partida.nieblaGaroe = n;
        else {
          delete partida.nieblaGaroe;
          if (!conNube()) partida.inventario.push(NUBE);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verFlete = root.querySelector<HTMLButtonElement>('[data-accion="flete"]')!;
  const conCorreillo = () => !!datosPartida?.partida.inventario.includes(CORREILLO);
  verFlete.title = REMOS.titulo;
  function llevarCarga(libro?: HTMLDialogElement, boton = verFlete) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conCorreillo() : !estaca || boton.hidden) return;
    if (!libro && (!enLaNave() || talla !== MESAS_ESTACION.length - 1)) {
      const aLaMaqueta = () => visitarTalla(MESAS_ESTACION.length - 1);
      if (enLaNave()) aLaMaqueta();
      else {
        cerrarDialogo();
        visitar(barrio.casas.findIndex(c => c.interior === 'estacion'), aLaMaqueta);
      }
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const practica = conCorreillo();
    iniciar(() => import('./estaca/remos/juego'), ({ bogar }) => bogar(
      root, boton, libro, practica ? undefined : partida.escalaEstaca, n => {
        if (practica) return;
        if (n) partida.escalaEstaca = n;
        else {
          delete partida.escalaEstaca;
          if (!conCorreillo()) partida.inventario.push(CORREILLO);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verBanco = root.querySelector<HTMLButtonElement>('[data-accion="gueldes"]')!;
  const conMovil = () => !!datosPartida?.partida.inventario.includes(MOVIL_CALMAS);
  verBanco.title = GUELDES.titulo;
  function nadarEnTacoron(libro?: HTMLDialogElement, boton = verBanco) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conMovil() : !tacoron || boton.hidden) return;
    if (!libro && detalle?.motivo !== 'banco') {
      visitar(lugares.findIndex(l => l.nombre === TACORON.banco.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    enLaNave()?.callar?.();
    boton.focus({ preventScroll: true });
    const practica = conMovil();
    iniciar(() => import('./tacoron/banco/juego'), ({ nadar }) => nadar(
      root, boton, libro, practica ? undefined : partida.gueldes, n => {
        if (practica) return;
        if (n) partida.gueldes = n;
        else {
          delete partida.gueldes;
          if (!conMovil()) partida.inventario.push(MOVIL_CALMAS);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verTambor = root.querySelector<HTMLButtonElement>('[data-accion="coplas"]')!;
  const conTambor = () => !!datosPartida?.partida.inventario.includes(TAMBOR_POZO);
  verTambor.title = RESPUESTA.titulo;
  function contestarANela(libro?: HTMLDialogElement, boton = verTambor) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conTambor() : !pozo || !enLaNave() || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    enLaNave()?.callar?.();
    callar?.();
    boton.focus({ preventScroll: true });
    const practica = conTambor();
    iniciar(() => import('./pozo/respuesta/juego'), ({ responder }) => responder(
      root, boton, libro, practica ? undefined : partida.coplasPozo, practica, partida.compasPozo, n => {
        if (practica) return;
        if (n) partida.coplasPozo = n;
        else {
          delete partida.coplasPozo;
          if (!conTambor()) partida.inventario.push(TAMBOR_POZO);
        }
        guardar();
        refrescar();
      }, notas => {
        if (!conTambor()) return;
        if (notas.length) partida.compasPozo = notas.slice();
        else delete partida.compasPozo;
        guardar();
      }, sonido, salidaSilbo,
    ));
  }
  const verMoldes = root.querySelector<HTMLButtonElement>('[data-accion="quesadillas"]')!;
  const conDulces = () => !!datosPartida?.partida.inventario.includes(CAJA_DACIL);
  verMoldes.title = QUESADILLAS.titulo;
  function cocinarConDacil(libro?: HTMLDialogElement, boton = verMoldes) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conDulces() : !pena || !enLaNave() || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    boton.focus({ preventScroll: true });
    iniciar(() => import('./pena/dulces/juego'), ({ abrirCocina }) => abrirCocina(
      root, boton, partida.quesadillas, conDulces(), n => {
        if (n) partida.quesadillas = n;
        else {
          delete partida.quesadillas;
          if (!conDulces()) partida.inventario.push(CAJA_DACIL);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo, libro, () => sugerirLugar('frontera', null),
    ));
  }
  function cambiarLuzNave() {
    if (verLuz.hidden || trabajo?.open) return;
    enLaNave()?.cambiar();
    refrescar();
  }
  const remar = root.querySelector<HTMLButtonElement>('[data-accion="barquilla"]')!;
  const pasosFelo = () => datosPartida?.partida.misiones[ID_APAREJOS];
  function jugarBarquilla() {
    if (!sebo || !datosPartida || remar.hidden || trabajo?.open || casaActual) return;
    if (dialogo.length) cerrarDialogo();
    const mision = pasosFelo();
    const practica = mision?.estado === 'completada';
    if (!practica && (mision?.estado !== 'activa' || mision.paso !== 1)) {
      visitar(indicePersona);
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, salidaSilbo } = datosPartida;
    const b = practica ? alAguaFelo() : recuperarBarquilla(partida.barquilla, mision) ?? alAguaFelo(cestosABordo(mision));
    const inicio = tiempo;
    remar.focus({ preventScroll: true });
    iniciar(() => import('./barquilla/juego'), ({ abrirBarquilla }) => abrirBarquilla(root, {
      escena, sol, viajero: jugador, barcos,
      animar(dt, t, vista, reducir, x, z, giro) {
        reflejarBote(x, z, giro);
        const instante = reducir ? 0 : inicio + t;
        despejar();
        for (const rotulo of senales) rotulo.visible = false;
        aguaMaterial.uniforms.tiempo.value = reducir ? 0 : t;
        mecerBarcos(barcosVisibles, instante, reducir);
        fauna.actualizar(dt, instante, pos, reducir, vista);
        fondo.position.set(vista.position.x, 0, vista.position.z);
      },
    }, b, practica, (estado, recogido) => {
      if (practica) return;
      if (estado.recogidos === CESTOS.length) delete partida.barquilla;
      else partida.barquilla = estado;
      if (recogido !== undefined) avisar?.('recoger', { item: 'aparejo', origen: origenCesto(recogido) });
      else guardar();
      refrescar();
    }, () => visitar(indicePersona), salidaSilbo));
  }
  const tizon = root.querySelector<HTMLButtonElement>('[data-accion="tizon"]')!;
  const pasosTizon = () => datosPartida?.partida.misiones[ID_JULAN];
  function aLaTerraza() {
    if (enMuseo()) volverCalle();
    visitar(lugares.findIndex(l => l.nombre === JULAN.paradas[2].nombre));
  }
  function buscarTizon() {
    if (!julan || !datosPartida || tizon.hidden || trabajo?.open || dialogo.length) return;
    const mision = pasosTizon();
    const practica = mision?.estado === 'completada';
    const pagina = practica ? 0 : paginaPendiente(mision);
    if (pagina === DIBUJOS.length) return aLaTerraza();
    if (!enMuseo()) {
      // La llegada forma parte de la ruta. Si se cambia de rumbo a pie,
      // tampoco se abrirá la mesa al entrar más tarde por otra vía.
      visitar(barrio.casas.findIndex(c => c.interior === 'exposicion'), buscarTizon);
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    if (!practica && (mision?.estado !== 'activa' || mision.paso === 0)) {
      hablar(LAGARTO_JULAN);
      accion.focus({ preventScroll: true });
      return;
    }
    const { partida, guardar, salidaSilbo } = datosPartida;
    const inicio = recuperarTrazado(partida.trazado, mision) ?? empezarTizon(pagina);
    tizon.focus({ preventScroll: true });
    iniciar(() => import('./tizon/juego'), ({ abrirTizon }) => abrirTizon(root, inicio, practica, estado => {
      if (practica) return;
      if (completadoTizon(estado)) {
        delete partida.trazado;
        avisar?.('recoger', { item: DIBUJO, origen: origenDibujo(estado.pagina) });
      } else {
        partida.trazado = estado;
        guardar();
      }
      refrescar();
    }, aLaTerraza, salidaSilbo));
  }
  const verCernicalo = root.querySelector<HTMLButtonElement>('[data-accion="cernicalo"]')!;
  const pausaAve = root.querySelector<HTMLButtonElement>('[data-accion="pausa-ave"]')!;
  function observarAve() {
    if (verCernicalo.hidden || trabajo?.open) return;
    if (detalle?.vuelo) {
      detalle.vuelo.lento = !detalle.vuelo.lento;
      refrescar();
      return;
    }
    if (!julan && !reyes && !tacoron) return;
    cerrarDialogo();
    accion.focus({ preventScroll: true });
    const ave = tacoron ? TACORON.guincho : reyes ? REYES.tabobo : CERNICALO;
    visitar(lugares.findIndex(l => l.nombre === ave.nombre));
  }
  function detenerAve() {
    if (!detalle?.vuelo || pausaAve.hidden || trabajo?.open) return;
    const v = detalle.vuelo;
    giroRincon = undefined;
    if (movimientoReducido.matches) v.pose = (v.pose + 1) % 4;
    else v.pausa = !v.pausa;
    refrescar();
  }
  const verCentro = root.querySelector<HTMLButtonElement>('[data-accion="centro"]')!;
  const escalera = root.querySelector<HTMLButtonElement>('[data-accion="escalera"]')!;
  const anterior = root.querySelector<HTMLButtonElement>('[data-accion="anterior"]')!;
  const siguiente = root.querySelector<HTMLButtonElement>('[data-accion="siguiente"]')!;
  let enVitrina = false;
  function irAlCentro() {
    if (!julan || verCentro.hidden) return;
    cerrarDialogo();
    accion.focus({ preventScroll: true });
    visitar(barrio.casas.findIndex(c => c.interior === 'exposicion'));
  }
  function cambiarPlanta() {
    const museo = enMuseo();
    if (!museo || dialogo.length || trabajo?.open) return;
    ruta = [];
    alLlegar = undefined;
    teclas.clear();
    velocidad = pesoCaminar = inclinacionGiro = 0;
    museo.situar(museo.piso() ? 0 : 1);
    pos.set(-1.414, 0, 1.284);
    jugador.rotation.y = Math.PI * .617;
    datosPartida?.sonido(false);
    sol.shadow.needsUpdate = true;
    refrescar();
    escalera.focus({ preventScroll: true });
  }
  function verMuestra(paso = 0) {
    const museo = enMuseo();
    if (!museo || (dialogo.length && !enVitrina) || trabajo?.open) return;
    if (!enVitrina) {
      vistaAnterior = { angulo, distancia };
      enVitrina = true;
      distancia = 25.5;
      teclas.clear();
      ruta = [];
      alLlegar = undefined;
      jugador.visible = false;
    }
    const [titulo, texto] = museo.girar(paso);
    quienHabla = titulo;
    dialogo = [texto];
    angulo = 0;
    datosPartida?.sonido(false);
    sol.shadow.needsUpdate = true;
    refrescar();
    if (!paso) siguiente.focus({ preventScroll: true });
  }
  const verSol = root.querySelector<HTMLButtonElement>('[data-accion="sol"]')!;
  const conSol = () => !!datosPartida?.partida.inventario.includes(SOL);
  function textoDelVolcan() {
    const p = datosPartida?.partida;
    const turno = p && turnoTeide(p);
    if (turno === 'amanecer') return GUAYOTA.espera;
    if (turno === 'recuerdo') return GUAYOTA.termina;
    if (turno === 'guayota') return GUAYOTA.prologo;
    return GUAYOTA.dentro;
  }
  function jugarSol(salas = false) {
    if (!rambleta || !datosPartida || verSol.hidden || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    const turno = turnoTeide(partida);
    (salas ? andarHastaParada : verSol).focus({ preventScroll: true });
    if (!salas && turno !== 'galerias') {
      const oir = () => {
        cerrarDialogo();
        avisar?.('npc-hablar', { npc: ESPIRITU });
        accion.focus({ preventScroll: true });
      };
      iniciar(() => import('./teide/guayota/juego'), ({ abrirGuayota }) => {
        const panel = abrirGuayota(root, turno === 'amanecer' ? RAYOS : partida.rayos ?? 0, turno === 'recuerdo',
          n => {
            if (turno !== 'guayota') return;
            partida.rayos = n;
            if (n === RAYOS) {
              avisar?.('derrotado', { enemigo: SOMBRA_TEIDE });
              dialogo = [textoDelVolcan()];
            } else guardar();
            refrescar();
          }, oir, sonido, salidaSilbo);
        if (turno === 'guayota') avisar?.('llegar', { poi: ENTRADA_TEIDE });
        return panel;
      });
      return;
    }
    iniciar(() => import('./teide/disco/juego'), ({ abrirSol }) => abrirSol(
      root, partida.disco, conSol(), (avance, fin) => {
        if (fin) {
          delete partida.disco;
          if (!conSol()) partida.inventario.push(SOL);
          dialogo = [textoDelVolcan(), AGUJA.reverso];
        } else partida.disco = avance;
        guardar();
        refrescar();
      }, sonido, salidaSilbo, sieteLuces(partida.simbolos) ? () => jugarSol() : undefined,
    ));
  }
  const verAguja = root.querySelector<HTMLButtonElement>('[data-accion="aguja"]')!;
  function girarAguja() {
    if (!rambleta || !datosPartida || verAguja.hidden || trabajo?.open) return;
    if (detalle?.motivo !== 'aguja') {
      visitar(lugares.findIndex(l => l.nombre === AGUJA.nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, sonido, salidaSilbo } = datosPartida;
    verAguja.focus({ preventScroll: true });
    iniciar(() => import('./teide/brujula'), ({ abrirBrujula }) => abrirBrujula(root, partida, sugerirLugar, sonido, salidaSilbo, () => jugarSol(), verSol.textContent ?? DISCO.pedestal));
  }
  const verCabina = root.querySelector<HTMLButtonElement>('[data-accion="cabina"]')!;
  function seguirCabina() {
    if (!rambleta || verCabina.hidden || trabajo?.open) return;
    if (!detalle?.cabina) {
      accion.focus({ preventScroll: true });
      visitar(lugares.findIndex(l => l.nombre === TEIDE.paradas[0].nombre));
    } else if (dialogo.length > 1) interactuar();
    else {
      giroRincon = undefined;
      const c = detalle.cabina;
      if (movimientoReducido.matches) c.punto = (c.punto + 1) % POSTALES_TEIDE.length;
      else c.pausa = !c.pausa;
      refrescar();
    }
  }
  const verCoro = root.querySelector<HTMLButtonElement>('[data-accion="coro"]')!;
  const conTrio = () => !!datosPartida?.partida.inventario.includes(TRIO);
  function tocarTrio(libro?: HTMLDialogElement, boton = verCoro) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conTrio() : !vega || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    boton.focus({ preventScroll: true });
    iniciar(() => import('./betancuria/coro/juego'), ({ abrirCoro }) => abrirCoro(
      root, boton, libro, partida.afinacion, conTrio(), partida.copla, (paso, notas) => {
        if (paso === FIN_TRIO) {
          delete partida.afinacion;
          if (!conTrio()) {
            partida.inventario.push(TRIO);
            if (detalle?.motivo === 'vasija') dialogo[0] = CORO.premio;
          }
          if (notas.length) partida.copla = [...notas];
          else delete partida.copla;
        } else if (!conTrio()) partida.afinacion = paso;
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verNorte = root.querySelector<HTMLButtonElement>('[data-accion="norte"]')!;
  const conCartaPolar = () => !!datosPartida?.partida.inventario.includes(CARTA_POLAR);
  function verCartaDelNorte(libro?: HTMLDialogElement, boton = verNorte) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conCartaPolar() : !azul || boton.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    boton.focus({ preventScroll: true });
    iniciar(() => import('./azul/norte/juego'), ({ abrirCarta }) => abrirCarta(
      root, boton, libro, partida.norte, conCartaPolar(), fase => {
        if (fase < FIN_NORTE) partida.norte = fase;
        else {
          delete partida.norte;
          if (!conCartaPolar()) partida.inventario.push(CARTA_POLAR);
          if (detalle?.motivo === 'polar') dialogo[0] = NORTE.hallada;
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verCesto = root.querySelector<HTMLButtonElement>('[data-accion="cesteria"]')!;
  function irANisa() {
    if (!azul || !datosPartida || trabajo?.open || verCesto.hidden) return;
    if (detalle?.motivo !== 'varas') {
      visitar(lugares.findIndex(l => l.nombre === AZUL.varas.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    verCesto.focus({ preventScroll: true });
    iniciar(() => import('./azul/cesto/juego'), ({ abrirCesteria }) => abrirCesteria(
      root, verCesto, partida.cesteria, !!conCesto(), paso => {
        if (paso && paso < ACABADO) partida.cesteria = paso;
        else delete partida.cesteria;
        if (paso === ACABADO && !conCesto()) {
          partida.inventario.push(CESTO);
          partida.cestoEnMano = true;
          exponerCesto?.(true);
          sol.shadow.needsUpdate = true;
          if (dialogo.length) dialogo[0] = CESTERIA.completo;
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const proximaEstaca = () => siguienteEstaca(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximoTacoron = () => siguienteTacoron(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximoPozo = () => siguientePozo(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximaPena = () => siguientePena(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximaErmita = () => siguienteReyes(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximaPlaya = () => siguientePlayas(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximoRoque = () => siguienteBonanza(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximoTimijiraque = () => siguienteTimijiraque(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximoGaroe = () => siguienteGaroe(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximaSabina = () => siguienteSabina(pos.x, pos.z, detalle ? quienHabla : undefined);
  const proximaVega = () => siguienteVega(pos.x, pos.z, dialogo.length ? quienHabla : undefined);
  const proximoCharco = () => siguienteAzul(pos.x, pos.z, detalle ? quienHabla : undefined);
  const irAlArco = root.querySelector<HTMLButtonElement>('[data-accion="azul"]')!;
  const volverAlPanel = () => destinoPaseo ? destinoPaseo === AZUL.polar.nombre : detalle?.motivo === 'arco' || pos.x < -15;
  function cruzarAzul() {
    if (!azul || irAlArco.hidden || trabajo?.open) return;
    const hito = volverAlPanel() ? AZUL.polar : AZUL.arco;
    if (dialogo.length) cerrarDialogo();
    teclas.clear();
    visitar(lugares.findIndex(l => l.nombre === hito.nombre));
    accion.focus({ preventScroll: true });
  }
  const verSubida = root.querySelector<HTMLButtonElement>('[data-accion="joapira"]')!;
  function destinoJoapira() {
    if (detalle?.motivo === 'golfo' || pos.z < -34.13) return { hito: JOAPIRA.manantial, texto: PASEO_JOAPIRA.volver };
    if (detalle?.motivo === 'esquinas' || pos.z < -25.9) return { hito: JOAPIRA.golfo, texto: PASEO_JOAPIRA.mirar };
    if (detalle?.motivo === 'falda' || pos.x < -23.6) return { hito: JOAPIRA.esquinas, texto: PASEO_JOAPIRA.bronce };
    return { hito: JOAPIRA.falda, texto: PASEO_JOAPIRA.subir };
  }
  function subirJoapira() {
    if (!joapira || verSubida.hidden || trabajo?.open) return;
    const { hito } = destinoJoapira();
    if (dialogo.length) cerrarDialogo();
    teclas.clear();
    visitar(lugares.findIndex(l => l.nombre === hito.nombre));
    accion.focus({ preventScroll: true });
  }
  const marea = root.querySelector<HTMLButtonElement>('[data-accion="marea"]')!;
  let bajamar = false, vaciante = 0;
  function cambiarMarea() {
    if (!barba || marea.hidden || trabajo?.open) return;
    bajamar = !bajamar;
    refrescar();
  }
  const verAguada = root.querySelector<HTMLButtonElement>('[data-accion="aguada"]')!;
  function irAlAljibe() {
    if (!barba || !datosPartida || trabajo?.open) return;
    if (detalle?.motivo !== 'aljibe') {
      if (!dialogo.length) visitar(lugares.findIndex(l => l.nombre === BARBA.aljibe.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    verAguada.focus({ preventScroll: true });
    iniciar(() => import('./barba/aguada/juego'), ({ abrirAguada }) => abrirAguada(
      root, verAguada, paraPasear(partida), partida.aguada, partida.inventario.includes(JARRILLO), avance => {
        if (avance) partida.aguada = avance;
        else {
          delete partida.aguada;
          if (!partida.inventario.includes(JARRILLO)) partida.inventario.push(JARRILLO);
        }
        regarAljibe?.(avance?.ronda ?? AGUADAS.length);
        sol.shadow.needsUpdate = true;
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const proximaCala = () => siguienteCala(pos.x, detalle ? quienHabla : undefined, pos.z);
  const verBisbita = root.querySelector<HTMLButtonElement>('[data-accion="picoteo"]')!;
  const conCaminero = () => !!datosPartida?.partida.inventario.includes(CAMINERO);
  verBisbita.title = PICOTEO.titulo;
  function jugarCaminero(libro?: HTMLDialogElement, boton = verBisbita) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open || !conCaminero() : !sabinar || boton.hidden) return;
    if (!libro && detalle?.motivo !== 'ave') {
      visitar(lugares.findIndex(l => l.nombre === SABINAR.ave.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    callar?.();
    boton.focus({ preventScroll: true });
    if (libro) {
      iniciar(() => import('./sabinar/carrera/reloj'), ({ darCuerda }) => darCuerda(root, boton, libro, salidaSilbo));
      return;
    }
    iniciar(() => import('./sabinar/carrera/juego'), ({ abrirCarrera }) => abrirCarrera(
      root, boton, partida.picoteos, conCaminero(), n => {
        if (n) partida.picoteos = n;
        else {
          delete partida.picoteos;
          if (!conCaminero()) partida.inventario.push(CAMINERO);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verBrega = root.querySelector<HTMLButtonElement>('[data-accion="brega"]')!;
  function irAlTerrero() {
    if (!joapira || !datosPartida || verBrega.hidden || trabajo?.open) return;
    if (detalle?.motivo !== 'arena') {
      visitar(lugares.findIndex(l => l.nombre === JOAPIRA.arena.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    verBrega.focus({ preventScroll: true });
    iniciar(() => import('./joapira/brega/juego'), ({ abrirBrega }) => abrirBrega(
      root, verBrega, { escena, sol, viajero: jugador, perro: chispa?.grupo, gato: bizcocho?.grupo, noche: luz },
      partida.brega, partida.inventario.includes(BANDERIN), avance => {
        if (avance) partida.brega = avance;
        else {
          delete partida.brega;
          if (!partida.inventario.includes(BANDERIN)) partida.inventario.push(BANDERIN);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const irObrador = root.querySelector<HTMLButtonElement>('[data-accion="obrador"]')!;
  const verPan = root.querySelector<HTMLButtonElement>('[data-accion="hornada"]')!;
  const tahona = () => casaActual?.interior === 'obrador' ? habitacion.horno() : undefined;
  let obrador = -1, siguientePan = 0, giroPan = 0;
  function irAlPan(i = siguientePan) {
    const local = tahona();
    if (!local || trabajo?.open) return;
    if (obrador >= 0) cerrarDialogo();
    if (dialogo.length) return;
    const { x, z, cx, cz } = local.paradas[i];
    teclas.clear();
    ruta = [{ x: 0, z: pos.z }, { x: 0, z }, { x, z }];
    alLlegar = () => {
      if (!tahona()) return;
      obrador = i;
      siguientePan = (i + 1) % local.paradas.length;
      giroPan = angulo;
      giroRincon = undefined;
      angulo = 0;
      jugador.rotation.y = Math.atan2(cx - x, cz - z);
      jugador.visible = false;
      sol.shadow.needsUpdate = true;
      const v = OBRADOR.paradas[i];
      quienHabla = v.nombre;
      dialogo = [v.texto, v.reverso];
      velocidad = pesoCaminar = inclinacionGiro = 0;
      refrescar();
      accion.focus({ preventScroll: true });
    };
  }
  function panDeLena() {
    if (verPan.hidden || trabajo?.open) return;
    const local = tahona();
    if (local && obrador === 1) {
      if (dialogo.length === 1) dialogo.unshift(OBRADOR.paradas[1].texto);
      local.ciclo.hacer(movimientoReducido.matches);
      datosPartida?.sonido(false);
      refrescar();
      return;
    }
    cerrarDialogo();
    if (local) {
      volverCalle();
      visitar(lugares.findIndex(l => l.nombre === TEROR.horno.nombre));
    } else visitar(barrio.casas.findIndex(c => c.interior === 'obrador'));
  }
  const verDomingo = root.querySelector<HTMLButtonElement>('[data-accion="domingo"]')!;
  function cajaDeSaro(libro?: HTMLDialogElement, boton = verDomingo) {
    if (!datosPartida || trabajo?.open) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    const conCaja = partida.inventario.includes(CAJA_SARO);
    if (libro ? !libro.open || !conCaja : boton.hidden || !teror) return;
    if (!libro && !detalle) {
      visitar(lugares.findIndex(l => l.nombre === TEROR.huerta.nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    boton.focus({ preventScroll: true });
    iniciar(() => import('./teror/caja/juego'), ({ abrirCaja }) => abrirCaja(
      root, boton, libro, partida.domingo, conCaja, marca => {
        if (marca) partida.domingo = marca;
        else {
          delete partida.domingo;
          if (!partida.inventario.includes(CAJA_SARO)) partida.inventario.push(CAJA_SARO);
        }
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verRonda = root.querySelector<HTMLButtonElement>('[data-accion="ronda"]')!;
  function sonarConLosCanes() {
    if (!vegueta || !datosPartida || verRonda.hidden || trabajo?.open) return;
    if (detalle?.motivo !== 'canes') {
      visitar(lugares.findIndex(l => l.nombre === VEGUETA.canes.nombre));
      return;
    }
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    verRonda.focus({ preventScroll: true });
    iniciar(() => import('./vegueta/ronda/juego'), ({ abrirRonda }) => abrirRonda(
      root, partida.canes, partida.inventario.includes(CHAPA), (avance, fin) => {
        if (fin) {
          delete partida.canes;
          if (!partida.inventario.includes(CHAPA)) partida.inventario.push(CHAPA);
        } else partida.canes = avance;
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verTranvia = root.querySelector<HTMLButtonElement>('[data-accion="tranvia"]')!;
  function subirAlTranvia(libro?: HTMLDialogElement, boton = verTranvia) {
    if (!datosPartida || trabajo?.open) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    if (libro ? !libro.open || !partida.inventario.includes(PASAJE_TRIANA) : boton.hidden || !triana) return;
    if (!libro && !detalle) {
      visitar(lugares.findIndex(l => l.nombre === TRIANA.rosa.nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    boton.focus({ preventScroll: true });
    iniciar(() => import('./tranvia/juego'), ({ abrirTranvia }) => abrirTranvia(
      root, boton, libro, partida.tranvia, talon => {
        partida.tranvia = sellar(partida.tranvia, talon);
        if (talon.tramos === 3 && !partida.inventario.includes(PASAJE_TRIANA)) partida.inventario.push(PASAJE_TRIANA);
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verGuagua = root.querySelector<HTMLButtonElement>('[data-accion="alisios"]')!;
  const conBillete = () => !!datosPartida?.partida.inventario.includes(BILLETE);
  function subirALaGuagua() {
    if (!hilario || !datosPartida || verGuagua.hidden || trabajo?.open) return;
    if (detalle?.motivo !== 'guagua') {
      visitar(lugares.findIndex(l => l.nombre === HILARIO.paradas[4].nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    verGuagua.focus({ preventScroll: true });
    iniciar(() => import('./timanfaya/ruta/juego'), ({ abrirAlisios }) => abrirAlisios(
      root, partida.alisios, conBillete(), (pasaje, fin) => {
        if (fin) {
          delete partida.alisios;
          if (!conBillete()) partida.inventario.push(BILLETE);
        } else partida.alisios = pasaje;
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const verJameito = root.querySelector<HTMLButtonElement>('[data-accion="jameito"]')!;
  const dibujoNira = () => !!datosPartida?.partida.inventario.includes(DIBUJO_NIRA);
  function bajarAlLago() {
    if (!jameos || !datosPartida || verJameito.hidden || trabajo?.open) return;
    if (detalle?.motivo !== 'jameito') {
      visitar(lugares.findIndex(l => l.nombre === JAMEOS.paradas[2].nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    verJameito.focus({ preventScroll: true });
    iniciar(() => import('./jameos/sombras/juego'), ({ abrirSombras }) => abrirSombras(
      root, partida.jameito, dibujoNira(), (huella, fin) => {
        if (fin) {
          delete partida.jameito;
          if (!dibujoNira()) partida.inventario.push(DIBUJO_NIRA);
        } else partida.jameito = huella;
        guardar();
        refrescar();
      }, sonido, salidaSilbo,
    ));
  }
  const andarHastaParada = root.querySelector<HTMLButtonElement>('[data-accion="julan"]')!;
  const siguienteJameo = () => destinoJameos(datosPartida?.partida.misiones[AGUA], detalle ? quienHabla : undefined);
  const proximaParada = () => destinoHilario(datosPartida?.partida.misiones[AGUA], detalle ? quienHabla : undefined);
  function seguirRecorrido() {
    if ((!surValverde && !estaca && !tacoron && !pozo && !pena && !reyes && !garoe && !sabinar && !vega && !azul && !julan && !chinijo && !jameos && !hilario && !rambleta) || andarHastaParada.hidden || trabajo?.open) return;
    if (rambleta && detalle?.motivo === 'aguja') {
      jugarSol(true);
      return;
    }
    const siguiente = playas ? proximaPlaya() : bonanza ? proximoRoque() : timijiraque ? proximoTimijiraque() : estaca ? proximaEstaca() : tacoron ? proximoTacoron() : pozo ? proximoPozo() : pena ? proximaPena() : reyes ? proximaErmita() : garoe ? proximoGaroe() : sabinar ? proximaSabina() : vega ? proximaVega() : azul ? proximoCharco() : barba ? proximaCala() : rambleta ? siguienteTeide(detalle ? quienHabla : undefined) : hilario ? proximaParada() : jameos ? siguienteJameo() : sebo ? siguientePez(quienHabla) : proximoJulan(quienHabla);
    if (dialogo.length) cerrarDialogo();
    if (dialogo.length) return; // Al entregar el cuaderno queda por leer la despedida.
    accion.focus({ preventScroll: true });
    visitar(siguiente ? lugares.findIndex(l => l.nombre === siguiente.nombre) : indicePersona);
  }
  const andarEspigon = root.querySelector<HTMLButtonElement>('[data-accion="espigon"]')!;
  const verCuervo = root.querySelector<HTMLButtonElement>('[data-accion="cuervo"]')!;
  if (hilario || rambleta) movimientoReducido.addEventListener('change', () => {
    if (detalle?.cuervo || detalle?.cabina) refrescar();
  }, opts);
  function seguirAlCuervo() {
    if (!hilario || verCuervo.hidden || trabajo?.open) return;
    const c = detalle?.cuervo;
    if (!c) {
      accion.focus({ preventScroll: true });
      visitar(lugares.findIndex(l => l.nombre === HILARIO.paradas[5].nombre));
      return;
    }
    giroRincon = undefined;
    if (dialogo.length > 1) c.voz++;
    else if (movimientoReducido.matches) c.pose = (c.pose + 1) % HILARIO.poses.length;
    else c.pausa = !c.pausa;
    refrescar();
  }
  const verGraja = root.querySelector<HTMLButtonElement>('[data-accion="graja"]')!;
  function irALaGraja() {
    if (!roque || verGraja.hidden || trabajo?.open) return;
    const i = lugares.findIndex(l => l.nombre === GRAJA.nombre);
    if (i < 0) return;
    cerrarDialogo();
    accion.focus({ preventScroll: true });
    visitar(i);
  }
  function irPorElLomo() {
    if (!roque || andarEspigon.hidden || trabajo?.open) return;
    const nombre = siguienteMirador(quienHabla);
    const i = detalle?.tema === 'buscador' && misionLente() !== 'activa'
      ? indicePersona : lugares.findIndex(l => l.nombre === nombre);
    if (i < 0) return;
    cerrarDialogo();
    accion.focus({ preventScroll: true });
    visitar(i);
  }
  const construir = root.querySelector<HTMLButtonElement>('[data-accion="construir"]')!;
  const irAMaquinas = root.querySelector<HTMLButtonElement>('[data-accion="correo"]')!;
  let juntoAPilas: Rincon['colada'];
  const misi = root.querySelector<HTMLButtonElement>('[data-accion="misi"]')!;
  const leer = root.querySelector<HTMLButtonElement>('[data-accion="libro"]')!;
  const repartir = root.querySelector<HTMLButtonElement>('[data-accion="reparto"]')!;
  const hilera = root.querySelector<HTMLButtonElement>('[data-accion="hilera"]')!;
  const linterna = root.querySelector<HTMLButtonElement>('[data-accion="linterna"]')!;
  const grave = root.querySelector<HTMLButtonElement>('[data-accion="grave"]')!;
  const aguda = root.querySelector<HTMLButtonElement>('[data-accion="aguda"]')!;
  const oirRepique = root.querySelector<HTMLButtonElement>('[data-accion="repique"]')!;
  const deshacer = root.querySelector<HTMLButtonElement>('[data-accion="deshacer"]')!;
  if (reyes) {
    grave.textContent = PASEO_REYES.primera;
    aguda.textContent = PASEO_REYES.segunda;
  }
  const ritmo = teror ? new Repique(datosPartida?.partida.repique) : undefined;
  if (ritmo) {
    grave.textContent = REPIQUE.horas;
    aguda.textContent = REPIQUE.cuartos;
  }
  function guardarRepique() {
    if (datosPartida && ritmo) {
      if (ritmo.notas.length) datosPartida.partida.repique = ritmo.guardar();
      else delete datosPartida.partida.repique;
      datosPartida.guardar();
    }
    refrescar();
  }
  function pulsarCampana(voz: Campana) {
    if (grave.hidden || grave.disabled) return;
    if (!ritmo) return repicar?.(voz);
    if (!ritmo.tocar(voz)) return;
    repicar?.(voz);
    guardarRepique();
  }
  function pararRepique() {
    if (!ritmo) return;
    ritmo.parar();
    callar?.();
  }
  function tocarRepique() {
    if (oirRepique.hidden || oirRepique.disabled || !ritmo) return;
    if (detalle?.motivo === 'esfera' && !ritmo.notas.length) {
      cerrarDialogo();
      accion.focus({ preventScroll: true });
      visitar(lugares.findIndex(l => l.nombre === TEROR.bronce.nombre));
      return;
    }
    const parar = ritmo.reproduciendo;
    pararRepique();
    if (!parar) {
      const voz = ritmo.escuchar();
      if (voz !== undefined) repicar?.(voz);
    }
    refrescar();
  }
  function borrarGolpe() {
    if (deshacer.hidden || !ritmo?.deshacer()) return;
    callar?.();
    guardarRepique();
  }
  const reloj = root.querySelector<HTMLButtonElement>('[data-accion="reloj"]')!;
  const tubo = root.querySelector<HTMLButtonElement>('[data-accion="tubo"]')!;
  const solana = root.querySelector<HTMLButtonElement>('[data-accion="solana"]')!;
  const verRafagas = root.querySelector<HTMLButtonElement>('[data-accion="rafagas"]')!;
  const verPardelas = root.querySelector<HTMLButtonElement>('[data-accion="pardelas"]')!;
  const alAgua = root.querySelector<HTMLButtonElement>('[data-accion="nadar"]')!;
  const vapor = root.querySelector<HTMLButtonElement>('[data-accion="vapor"]')!;
  const conVapor = () => !!datosPartida?.partida.inventario.includes(VAPOR);
  const lola = root.querySelector<HTMLButtonElement>('[data-accion="colada"]')!;
  const hacerPalanca = root.querySelector<HTMLButtonElement>('[data-accion="bajamar"]')!;
  const recoger = root.querySelector<HTMLButtonElement>('[data-accion="recoger"]')!;
  const vecina = root.querySelector<HTMLButtonElement>('[data-accion="vecina"]')!;
  function pedirConsejo() {
    const oficio = casaActual?.oficio;
    if (!conVecina() || dialogo.length || trabajo?.open) return;
    ruta = [];
    alLlegar = undefined;
    if (oficio) {
      quienHabla = OFICIOS[oficio].vecina;
      dialogo = [OFICIOS[oficio].consejo];
    } else if (enChachi()) {
      quienHabla = MIREYA.nombre;
      dialogo = conReceta() ? [MIREYA.gracias, MIREYA.recuerdo] : [...MIREYA.saludo];
    } else if (enBar()) {
      quienHabla = TINO.nombre;
      dialogo = conDomino() ? [TINO.deVuelta] : [...TINO.saludo, TINO.vecino];
      if (conMarca()) dialogo.push(TINO.serin);
      if (conReceta()) dialogo.push(MIREYA.tino);
    } else if (enGeologia()) {
      quienHabla = BALANZA.persona;
      dialogo = conFicha() ? [...BALANZA.gracias] : [...BALANZA.consejo];
      dialogo.push(conCasa() ? OBRA.gracias : OBRA.consejo);
      if (conReceta()) dialogo.push(MIREYA.cira);
    } else if (enMudada()) {
      quienHabla = MUDADA.persona;
      dialogo = conCamion() ? [MUDADA.gracias] : [...MUDADA.consejo];
    } else if (enBuceo()) {
      quienHabla = FOTOSUB.persona;
      dialogo = tieneAlbum() ? [FOTOSUB.gracias] : [...FOTOSUB.consejo];
    } else {
      quienHabla = casaActual!.anfitrion!.nombre;
      dialogo = [...DIALOGOS[conCalco() ? 'quesera-calco' : 'quesera-taller']];
    }
    refrescar();
    accion.focus();
  }
  function objetoDisponible() {
    const id = casaActual?.objeto;
    return id && datosPartida && !datosPartida.partida.inventario.includes(id) ? id : undefined;
  }
  let trabajo: HTMLDialogElement | undefined;
  let aula: ReturnType<typeof import('./aula/sala').prepararAula> | undefined;
  const enBuceo = () => !!datosPartida && casaActual?.interior === 'buceo';
  const tieneAlbum = () => !!datosPartida?.partida.inventario.includes(ALBUM);
  const enColeccion = () => !!datosPartida && casaActual?.interior === 'coleccion';
  const conCampana = () => !!datosPartida?.partida.inventario.includes(CAMPANA);
  const conPostal = () => !!datosPartida?.partida.inventario.includes(POSTAL);
  const enMudada = () => !!datosPartida && casaActual?.interior === 'mudada';
  const conCamion = () => !!datosPartida?.partida.inventario.includes(CAMION);
  const enMuseo = () => casaActual?.interior === 'exposicion' ? habitacion.salas() : undefined;
  const enGeologia = () => !!datosPartida && casaActual?.interior === 'geologia';
  const conCasa = () => !!datosPartida?.partida.inventario.includes(CASA);
  const conFicha = () => !!datosPartida?.partida.inventario.includes(MUESTRAS);
  const enBar = () => !!datosPartida && casaActual?.interior === 'mentidero';
  const conDomino = () => !!datosPartida?.partida.inventario.includes(DOMINO);
  const enChachi = () => !!datosPartida && casaActual?.interior === 'chachi';
  const conReceta = () => !!datosPartida?.partida.inventario.includes(RECETA);
  const conVecina = () => !!casaActual?.oficio || enChachi() || enBar() || queseria() || enBuceo() || enMudada() || enGeologia();
  const queseria = () => !!datosPartida && casaActual?.interior === 'queseria';
  const conCalco = () => !!datosPartida?.partida.inventario.includes(CALCO);
  const conMesa = () => !!enMuseo() || enColeccion() || (!!datosPartida && conVecina()) || !!objetoDisponible();
  let maqueta: Diorama | undefined;
  function iniciar<M>(cargar: () => Promise<M>, abrir: (modulo: M) => Diorama) {
    trabajo = cargarJuego(abort.signal, cargar, modulo => {
      maqueta = abrir(modulo);
      trabajo = maqueta.panel;
    });
  }
  const tieneCuaderno = () => !!datosPartida?.partida.inventario.includes(CUADERNO_ORILLA);
  const conLagarto = () => !!datosPartida?.partida.inventario.includes(LAGARTO);
  const conLamina = () => !!datosPartida?.partida.inventario.includes(LAMINA);
  function situarCosta(foco: number) {
    fondo.position.x = foco;
    aguaMaterial.uniforms.centroCosta.value = foco;
    // Cambiar de sector con margen para que la sombra no tiemble a cada paso.
    if (Math.abs(sol.target.position.x - foco) > 18) {
      const x = 24 * Math.round(foco / 24);
      sol.position.x = x - 41.6;
      sol.target.position.x = x;
      sol.shadow.needsUpdate = true;
    }
  }
  const conMarca = () => !!datosPartida?.partida.inventario.includes(MARCAPAGINAS);
  function leerLibro() {
    if (!datosPartida || trabajo?.open || leer.hidden || !dialogo.length) return;
    if (detalle?.tema === 'serin') {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === PINAR.libros.nombre));
      return;
    }
    if (detalle?.tema !== 'publiteca') return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    leer.focus({ preventScroll: true });
    iniciar(() => import('./libro/juego'), ({ abrirLibro }) => abrirLibro(root, partida.lectura, conMarca(), (hoja) => {
      if (hoja) partida.lectura = hoja;
      else {
        delete partida.lectura;
        if (!conMarca()) partida.inventario.push(MARCAPAGINAS);
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  const turnoCajas = () => turnoCarro(datosPartida?.partida.misiones[ID_QUESO]);
  const conCajas = () => datosPartida?.partida.reparto?.entregas === CARGAS.length;
  function verCarro() {
    const turno = turnoCajas();
    return turno === 'final' && !conCajas() ? BETANCURIA.carro.otra : BETANCURIA.carro[turno];
  }
  function jugarReparto() {
    if (!datosPartida || trabajo?.open || repartir.hidden || !dialogo.length) return;
    if (detalle?.tema === 'santa-maria') {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === BETANCURIA.carro.nombre));
      return;
    }
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido } = datosPartida;
    repartir.focus({ preventScroll: true });
    iniciar(() => import('./reparto/juego'), ({ abrirReparto }) => abrirReparto(root, partida.reparto, (s, fin) => {
      partida.reparto = s;
      if (fin) avisar?.('reparto-quesos');
      guardar();
      dialogo = [verCarro()];
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      visitar(barrio.casas.findIndex(c => c.interior === 'queseria'));
    }));
  }
  const conCamello = () => !!datosPartida?.partida.inventario.includes(CAMELLO);
  function jugarHilera() {
    if (!datosPartida || trabajo?.open || hilera.hidden || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido } = datosPartida;
    hilera.focus({ preventScroll: true });
    const inicioMarcha = tiempo;
    iniciar(() => import('./hilera/juego'), ({ abrirHilera }) => abrirHilera(root, {
      escena, sol, viajero: jugador, noche: luz,
      animar(dt, t, vista, reducir) {
        const instante = inicioMarcha + t;
        situarCosta(pos.x);
        despejar();
        for (const rotulo of senales) rotulo.visible = false;
        aguaMaterial.uniforms.tiempo.value = reducir ? 0 : instante;
        mecerBarcos(barcosVisibles, instante, reducir);
        fauna.actualizar(dt, instante, pos, reducir, vista);
        actualizarSitio?.(dt, instante, pos, true, () => undefined, reducir, 0, jugador, undefined, luz);
      },
    }, partida.hilera, conCamello(), (parada, fin) => {
      if (fin) {
        delete partida.hilera;
        if (!conCamello()) partida.inventario.push(CAMELLO);
      } else partida.hilera = parada;
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      // El viajero ha terminado la subida junto a la torre.
      const i = lugares.findIndex(l => l.nombre === TORREROS.faro.nombre);
      if (i < 0) return;
      const { x, z } = lugares[i].punto;
      pos.set(x, alturaPaseo(x, z, pueblo), z);
      centro.copy(pos);
      visitar(i);
    }, datosPartida.salidaSilbo));
  }
  function verTalla(libro: HTMLDialogElement, boton: HTMLButtonElement) {
    if (trabajo?.open || !libro.open || !conCamello()) return;
    boton.focus({ preventScroll: true });
    iniciar(() => import('./hilera/visor'), ({ abrirTalla }) => abrirTalla(root, libro, boton));
  }
  const conFarol = () => !!datosPartida?.partida.inventario.includes(FAROL);
  function jugarLinterna() {
    if (!datosPartida || trabajo?.open || detalle?.tema !== 'linterna' || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    linterna.focus({ preventScroll: true });
    iniciar(() => import('./linterna/juego'), ({ abrirLinterna }) => abrirLinterna(root, partida.linterna, conFarol(), (ajuste) => {
      if (ajuste) partida.linterna = ajuste;
      else {
        delete partida.linterna;
        if (!conFarol()) partida.inventario.push(FAROL);
      }
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      const piedra = lugares.findIndex(l => l.nombre === TORREROS.arucas.nombre);
      if (piedra >= 0) visitar(piedra);
    }, salidaSilbo));
  }
  const conReloj = () => !!datosPartida?.partida.inventario.includes(RELOJ);
  function jugarReloj() {
    if (!datosPartida || trabajo?.open || detalle?.tema !== 'torre' || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    reloj.focus({ preventScroll: true });
    iniciar(() => import('./reloj/juego'), ({ abrirReloj }) => abrirReloj(root, partida.reloj, conReloj(), (cuerda) => {
      if (cuerda) partida.reloj = cuerda;
      else {
        delete partida.reloj;
        if (!conReloj()) partida.inventario.push(RELOJ);
      }
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      if (indiceVuelo >= 0) visitar(indiceVuelo);
    }, salidaSilbo));
  }
  function jugarTubo() {
    if (!datosPartida || trabajo?.open || detalle?.tema !== 'tubo' || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido } = datosPartida;
    tubo.focus({ preventScroll: true });
    iniciar(() => import('./tubo/juego'), ({ abrirTubo }) => abrirTubo(root, partida.tubo ?? 0, conLamina(), (n, fin) => {
      partida.tubo = n;
      if (fin && !conLamina()) partida.inventario.push(LAMINA);
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === GUINEA.lagarto.nombre));
    }));
  }
  function jugarSolana() {
    if (!datosPartida || trabajo?.open || detalle?.tema !== 'lagarto' || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido } = datosPartida;
    solana.focus({ preventScroll: true });
    iniciar(() => import('./solana/juego'), ({ abrirSolana }) => abrirSolana(root, partida.solana ?? 0, conLagarto(), (n, fin) => {
      partida.solana = n;
      if (fin && !conLagarto()) partida.inventario.push(LAGARTO);
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === GUINEA.tubo.nombre));
    }));
  }
  function fotosDeSalmor(libro?: HTMLDialogElement, boton = verRafagas) {
    if (!datosPartida || trabajo?.open) return;
    if (libro ? !libro.open : boton.hidden || !dialogo.length) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    if (libro && partida.rafagas?.length !== TIRADA) return;
    teclas.clear();
    boton.focus({ preventScroll: true });
    const costa = libro ? undefined : {
      escena,
      mar(t: number) {
        if (pardelas) pardelas.g.visible = false;
        aguaMaterial.uniforms.tiempo.value = movimientoReducido.matches ? 0 : t;
        despejar();
      },
    };
    iniciar(() => import('./salmor/visor'), ({ abrirVisor }) =>
      abrirVisor(root, boton, libro, costa, partida.rafagas ?? [], fotos => {
        const premiada = partida.inventario.includes(TIRA);
        // Un intento nuevo conserva la tira anterior hasta completar las nueve.
        if (premiada && fotos.length < TIRADA) return;
        partida.rafagas = fotos;
        const premio = !premiada && fotos.length === TIRADA;
        if (premio) partida.inventario.push(TIRA);
        guardar();
        refrescar();
        if (premio) sonido(true);
      }, salidaSilbo));
  }
  const verMerienda = root.querySelector<HTMLButtonElement>('[data-accion="merienda"]')!;
  const conPapel = () => !!datosPartida?.partida.inventario.includes(PARDELA_PAPEL);
  verMerienda.title = MERIENDA.titulo;
  function repartirEnElMuelle() {
    if (!datosPartida || !litoral || !conDulces() || trabajo?.open || verMerienda.hidden) return;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    teclas.clear();
    verMerienda.focus({ preventScroll: true });
    const inicio = tiempo;
    const practica = conPapel();
    iniciar(() => import('./merienda/juego'), ({ abrirMerienda }) => abrirMerienda(root, verMerienda, {
      escena, ropa: paraPasear(partida), can: partida.chispa ? aspectoCan(partida) : undefined,
      viajero: jugador, perro: chispa?.grupo, gato: partida.bizcocho ? bizcocho?.grupo : undefined,
      animar(dt, t, viajero, vista, reducir) {
        const instante = inicio + t;
        const punto = viajero.position;
        situarCosta(punto.x);
        despejar();
        for (const rotulo of senales) rotulo.visible = false;
        aguaMaterial.uniforms.tiempo.value = reducir ? 0 : instante;
        mecerBarcos(barcosVisibles, instante, reducir);
        fauna.actualizar(dt, instante, punto, reducir, vista);
        actualizarSitio?.(dt, instante, punto, true, () => undefined, reducir, 0, viajero);
        sol.shadow.needsUpdate = true;
      },
      volver(t) {
        tiempo = inicio + t;
        situarCosta(pos.x);
        sol.shadow.needsUpdate = true;
      },
    }, partida.merienda, partida.inventario.includes(BANDERIN), practica, n => {
      if (practica) return;
      if (n) partida.merienda = n;
      else {
        delete partida.merienda;
        if (!conPapel()) {
          partida.inventario.push(PARDELA_PAPEL);
          partida.pardelaFuera = true;
        }
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  function volarConPardelas() {
    if (!datosPartida || !pardelas || trabajo?.open || verPardelas.hidden) return;
    teclas.clear();
    verPardelas.focus({ preventScroll: true });
    const inicio = tiempo;
    const { sonido } = datosPartida;
    // Si solo se mira desde el mar, el camino a pie se queda en pausa.
    // Elegir una nueva escala sí reemplaza la ruta al volver al suelo.
    iniciar(() => import('./pardelas/vuelo'), ({ abrirVuelo }) => abrirVuelo(root, {
      escena, bando: pardelas,
      volver(t) {
        tiempo = inicio + t;
        sol.shadow.needsUpdate = true;
      },
      animar(dt, t, x, vista, reducir) {
        const instante = inicio + t;
        jugador.bracear(faseCaminar, 0, 0, reducir ? 0 : instante);
        situarCosta(x);
        despejar();
        for (const rotulo of senales) rotulo.visible = false;
        aguaMaterial.uniforms.tiempo.value = reducir ? 0 : instante;
        mecerBarcos(barcosVisibles, instante, reducir);
        fauna.actualizar(dt, instante, pos, reducir, vista);
        actualizarSitio?.(dt, instante, pos, true, () => undefined, reducir, 0, jugador);
      },
    }, pos.x, nombre => {
      if (dialogo.length) cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === nombre));
      actualizarSendero();
      accion.focus({ preventScroll: true });
    }, sonido));
  }
  function nadarEnLaMaceta() {
    if (!datosPartida || !corchos || trabajo?.open || alAgua.hidden || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    alAgua.focus({ preventScroll: true });
    const inicio = tiempo;
    iniciar(() => import('./brazadas/juego'), ({ abrirBrazadas }) => abrirBrazadas(root, {
      escena, sol, viajero: jugador, corchos,
      animar(dt, t, vista, reducir) {
        const instante = inicio + t;
        situarCosta(pos.x);
        despejar();
        for (const rotulo of senales) rotulo.visible = false;
        aguaMaterial.uniforms.tiempo.value = reducir ? 0 : instante;
        fauna.actualizar(dt, instante, pos, reducir, vista);
        actualizarSitio?.(dt, instante, pos, true, () => undefined, reducir, 0, jugador);
      },
    }, partida.amarres, conVapor(), (n, fin) => {
      if (fin) {
        delete partida.amarres;
        if (!conVapor()) partida.inventario.push(VAPOR);
      } else partida.amarres = n;
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === GOLFO.hotel));
    }, salidaSilbo));
  }
  function jugarColada() {
    if (!datosPartida || trabajo?.open || !juntoAPilas || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    giroRincon = undefined;
    if (juntoAPilas === 'visitar') {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === GOLFO.lavaderos.nombre));
      return;
    }
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido } = datosPartida;
    lola.focus({ preventScroll: true });
    iniciar(() => import('./colada/juego'), ({ abrirColada }) => abrirColada(root, partida.puntadas ?? [], conPanuelo(), (lista, fin) => {
      partida.puntadas = lista;
      if (fin && !conPanuelo()) partida.inventario.push(PANUELO);
      tender?.(lista, fin);
      sol.shadow.needsUpdate = true;
      guardar();
      refrescar();
    }, sonido, () => {
      cerrarDialogo();
      visitar(lugares.findIndex(l => l.nombre === GOLFO.abanico.nombre));
    }));
  }
  function jugarBajamar() {
    if (!datosPartida || trabajo?.open || detalle?.tema !== 'aves' || !dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    giroRincon = undefined;
    const { partida, guardar, sonido } = datosPartida;
    hacerPalanca.focus({ preventScroll: true });
    iniciar(() => import('./bajamar/juego'), ({ abrirBajamar }) => abrirBajamar(root, partida.callaos ?? 0, tieneCuaderno(), (n, fin) => {
      partida.callaos = n;
      if (fin && !tieneCuaderno()) partida.inventario.push(CUADERNO_ORILLA);
      guardar();
      refrescar();
    }, sonido));
  }
  function descargarFalua(r: Rincon) {
    if (!datosPartida || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    // El cambio de escena permite volver con el muelle de frente sin un barrido.
    giroRincon = undefined;
    angulo = r.vista ?? angulo;
    const { partida, guardar, sonido } = datosPartida;
    accion.focus({ preventScroll: true });
    iniciar(() => import('./pescante'), ({ abrirPescante }) => abrirPescante(root, partida.fletes ?? 0, conManifiesto(), (n, fin) => {
      partida.fletes = n;
      if (fin && !conManifiesto()) partida.inventario.push(MANIFIESTO);
      descargar?.(n);
      sol.shadow.needsUpdate = true;
      guardar();
      refrescar();
    }, sonido));
  }
  function verVapor(libro?: HTMLDialogElement, boton = vapor) {
    if (!datosPartida || trabajo?.open || !conVapor()) return;
    if (libro ? !libro.open : !enColeccion() || dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    boton.focus({ preventScroll: true });
    const salirAPie = (nombre: string) => {
      const i = lugares.findIndex(l => l.nombre === nombre);
      if (i < 0 || !enColeccion()) return;
      volverCalle();
      visitar(i);
    };
    iniciar(() => import('./musica/juego'), ({ abrirCaja }) =>
      abrirCaja(root, boton, libro, libro ? undefined : salirAPie, datosPartida.salidaSilbo));
  }
  function jugarCorreo() {
    if (!datosPartida || !enColeccion() || trabajo?.open || dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    irAMaquinas.focus({ preventScroll: true });
    iniciar(() => import('./correo/juego'), ({ abrirCorreo }) => abrirCorreo(root, partida.correo ?? 0, conCampana(), (n, fin) => {
      partida.correo = n;
      if (fin && !conCampana()) {
        partida.inventario.push(CAMPANA);
        habitacion.matasellos(partida.sellos ?? [], true);
        sol.shadow.needsUpdate = true;
      }
      guardar();
      refrescar();
    }, sonido, () => {
      volverCalle();
      visitar(lugares.findIndex(l => l.nombre === GOLFO.pescante));
    }, salidaSilbo));
  }
  function examinar(pieza?: PiezaNaval) {
    if (!datosPartida || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const { partida, guardar, sonido } = datosPartida;
    recoger.focus({ preventScroll: true });
    iniciar(() => import('./coleccion/juego'), ({ abrirColeccion }) => abrirColeccion(root, partida.sellos ?? [], (hechos, fin) => {
      partida.sellos = hechos;
      habitacion.matasellos(hechos, conCampana());
      sol.shadow.needsUpdate = true;
      if (fin && !conPostal()) partida.inventario.push(POSTAL);
      guardar();
      refrescar();
    }, sonido, jugarCorreo, pieza));
  }
  function jugarMudada() {
    if (!datosPartida || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    recoger.focus({ preventScroll: true });
    iniciar(() => import('./mudada/juego'), ({ abrirCamion }) => abrirCamion(root, partida.mudada ?? 0, conCamion(), (n, fin) => {
      partida.mudada = n;
      habitacion.mudarse(n);
      sol.shadow.needsUpdate = true;
      if (fin && !conCamion()) partida.inventario.push(CAMION);
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  function fotografia(indice = -1) {
    if (!datosPartida || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const { partida, guardar, sonido } = datosPartida;
    recoger.focus({ preventScroll: true });
    iniciar(() => import('./fotosub'), ({ abrirFotosub }) => abrirFotosub(root, partida.fotosub ?? [], (fotos, fin) => {
      partida.fotosub = fotos;
      habitacion.exponer(fotos);
      if (fin && !tieneAlbum()) partida.inventario.push(ALBUM);
      guardar();
      refrescar();
    }, sonido, indice));
  }
  function usarPinta() {
    if (!datosPartida || trabajo?.open) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const { partida, guardar, sonido } = datosPartida;
    recoger.focus({ preventScroll: true });
    const pasos = partida.pleita === PASOS_QUESO && !conCalco() ? 0 : partida.pleita ?? 0;
    iniciar(() => import('./queseria'), ({ abrirQueseria }) => abrirQueseria(root, pasos, conCalco(), (n, fin) => {
      partida.pleita = n;
      if (fin && !conCalco()) partida.inventario.push(CALCO);
      guardar();
      refrescar();
    }, sonido));
  }
  function cuadernoDeAda(rincon: Rincon) {
    if (pueblo !== 'garajonay' || !datosPartida || trabajo?.open) return false;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    const tipo = turnoSilbo(partida.misiones[ID_SILBO], partida.silbo);
    if (!tipo || (tipo === 'eco' ? rincon.poi !== CLARO : rincon.npc !== MAESTRA)) return false;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    const practica = tipo === 'practica';
    const inicio = practica || !partida.silbo || (tipo === 'clase' && partida.silbo.ronda >= ECO)
      ? leccion() : partida.silbo;
    accion.focus({ preventScroll: true });
    iniciar(() => import('./silbo'), ({ abrirSilbo }) => abrirSilbo(root, inicio, practica, (leccion, fin) => {
      partida.silbo = leccion;
      if (!fin) return guardar();
      // Confirmar el dibujo y el paso de misión en el mismo guardado.
      if (tipo === 'clase') {
        npcRincon = rincon;
        avisar?.('npc-hablar', { npc: MAESTRA });
      } else avisar?.('llegar', { poi: CLARO });
    }, sonido, salidaSilbo));
    return true;
  }
  function entregar() {
    if (pueblo !== 'mogan' || !datosPartida) return;
    for (const poi of entregas(datosPartida.partida, barrio.casas)) avisar?.('llegar', { poi });
  }
  let ensayo: Ensayo = 'sujeta';
  const focoMesa = new T.Vector3(), ojoMesa = new T.Vector3(), miraMesa = new T.Vector3();
  let verMesa = 0, esperaMesa = 0, breve = false;
  let tiempoPesada = 0, cambiando = false, pesando = false, fichaNueva = false;
  function jugarCasa() {
    if (!datosPartida || !enGeologia() || pesando || trabajo?.open || dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    verMesa = esperaMesa = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    construir.focus({ preventScroll: true });
    iniciar(() => import('./mamposteria/juego'), ({ abrirCasa }) => abrirCasa(root, partida.mamposteria, conCasa(), (pasos, fin) => {
      if (fin || !pasos.length) delete partida.mamposteria;
      else partida.mamposteria = pasos;
      if (fin && !conCasa()) {
        partida.inventario.push(CASA);
        habitacion.montarCasa(true);
        sol.shadow.needsUpdate = true;
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  function probarBalanza() {
    if (!datosPartida || pesando) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    cambiando = ensayo !== 'sujeta';
    ensayo = pesar(ensayo);
    breve = movimientoReducido.matches;
    tiempoPesada = breve ? 0 : -0.562 * (1 - verMesa);
    esperaMesa = 1.418;
    pesando = true;
    fichaNueva = false;
    datosPartida.sonido(false);
    refrescar();
  }
  function moverBalanza(dt: number) {
    if (!pesando || !datosPartida) return;
    if (movimientoReducido.matches) breve = true;
    tiempoPesada = breve ? Infinity : tiempoPesada + dt;
    if (tiempoPesada < 0) return;
    const estado = estadoBalanza(ensayo, tiempoPesada, cambiando);
    habitacion.mostrarPesada(estado);
    sol.shadow.needsUpdate = true;
    if (!estado.lista) return;
    pesando = false;
    if (cambiando && !conFicha()) {
      datosPartida.partida.inventario.push(MUESTRAS);
      fichaNueva = true;
      datosPartida.guardar();
    }
    datosPartida.sonido(fichaNueva);
    refrescar();
  }
  // Solo varía el punto de vista. La sala y el personaje siguen en el
  // mismo espacio y se puede interrumpir el acercamiento caminando.
  function mirarBalanza(dt: number, caminando: boolean) {
    if (!pesando) esperaMesa = Math.max(0, esperaMesa - dt);
    if (caminando || dialogo.length || movimientoReducido.matches) esperaMesa = 0;
    if (!esperaMesa && !verMesa) return;
    verMesa = movimientoReducido.matches ? 0 : T.MathUtils.clamp(verMesa + (esperaMesa > 0 ? 1 : -1) * dt * 1.74, 0, 1);
    const k = T.MathUtils.smoothstep(verMesa, 0, 1);
    ojoMesa.copy(focoMesa);
    ojoMesa.x += 0.411;
    ojoMesa.y += 1.779;
    ojoMesa.z += 3.998;
    camara.position.lerp(ojoMesa, k);
    camara.lookAt(miraMesa.copy(centro).lerp(focoMesa, k));
    const zoom = T.MathUtils.lerp(Math.min(0.86, camara.aspect * 0.78), Math.min(1.016, camara.aspect * 0.888), k);
    if (zoom !== camara.zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
  }
  function resultadoPesada() {
    if (pesando) return BALANZA.moviendo;
    if (ensayo === 'sujeta') return BALANZA.inicio;
    if (fichaNueva) return BALANZA.prueba;
    if (!cambiando) return BALANZA.cambio;
    return BALANZA[ensayo];
  }
  function verReceta() {
    if (!enChachi() || !conReceta() || dialogo.length || trabajo?.open) return;
    ruta = [];
    alLlegar = undefined;
    quienHabla = nombreObjeto(RECETA);
    dialogo = [CUADERNO.recuerdos[RECETA], MIREYA.recuerdo];
    refrescar();
    accion.focus();
  }
  function hacerArepas() {
    if (!datosPartida || !enChachi() || trabajo?.open || dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    recoger.focus({ preventScroll: true });
    iniciar(() => import('./arepas/juego'), ({ abrirBudare }) => abrirBudare(root, partida.arepas, conReceta(), s => {
      partida.arepas = s;
      if (s.pedido === PEDIDOS.length && !conReceta()) {
        partida.inventario.push(RECETA);
        habitacion.objeto.visible = true;
        sol.shadow.needsUpdate = true;
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  function jugarDomino() {
    if (!datosPartida || !enBar() || trabajo?.open || dialogo.length) return;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    const { partida, guardar, sonido, salidaSilbo } = datosPartida;
    recoger.focus({ preventScroll: true });
    iniciar(() => import('./domino/juego'), ({ abrirDomino }) => abrirDomino(root, partida.domino, conDomino(), (s, gana) => {
      partida.domino = s;
      if (gana && !conDomino()) {
        partida.inventario.push(DOMINO);
        habitacion.objeto.visible = true;
        sol.shadow.needsUpdate = true;
      }
      guardar();
      refrescar();
    }, sonido, salidaSilbo));
  }
  function recogerObjeto() {
    if (dialogo.length || trabajo?.open) return;
    if (enChachi()) return hacerArepas();
    if (enBar()) return jugarDomino();
    if (enMuseo()) return verMuestra();
    if (enGeologia()) return probarBalanza();
    if (enColeccion()) return examinar();
    if (enMudada()) return jugarMudada();
    if (enBuceo()) return fotografia();
    if (queseria()) return usarPinta();
    const casa = casaActual;
    const oficio = casa?.oficio;
    if (casa && oficio && datosPartida) {
      teclas.clear();
      ruta = [];
      alLlegar = undefined;
      const { partida, guardar, sonido } = datosPartida;
      trabajo = abrirOficio(oficio, partida.oficios?.[oficio], (pasos, fin) => {
        partida.oficios ??= {};
        partida.oficios[oficio] = pasos;
        if (fin) {
          if (casa.objeto && !partida.inventario.includes(casa.objeto)) partida.inventario.push(casa.objeto);
          habitacion.decorar(casa, false);
          sol.shadow.needsUpdate = true;
          entregar();
          refrescar();
        }
        guardar();
      }, sonido);
      return;
    }
    const id = objetoDisponible();
    if (!id || !casaActual || !datosPartida || dialogo.length) return;
    datosPartida.partida.inventario.push(id);
    datosPartida.guardar();
    habitacion.decorar(casaActual, false);
    sol.shadow.needsUpdate = true;
    quienHabla = CUADERNO.guardado;
    dialogo = [CUADERNO.recuerdos[id] ?? nombreObjeto(id)];
    refrescar();
    accion.focus();
  }
  function entrar(c: CasaPuerto) {
    if (reyes || pozo || litoral) callar?.();
    if (c.llegar && !c.oficio) avisar?.('llegar', { poi: c.llegar });
    giroRincon = undefined;
    centroCalle.copy(centro);
    centro.set(0, 0.75, 0);
    anguloCalle = angulo;
    distanciaCalle = distancia;
    angulo = -0.18;
    distancia = 28.5;
    puntoRetorno = umbral(c);
    casaActual = c;
    root.classList.add('interior');
    encuadrar();
    habitacion.decorar(c, !!objetoDisponible());
    if (enLaNave()) {
      angulo = 0;
      talla = -1;
      siguienteTalla = 0;
      root.classList.add('carmen');
    }
    if (tahona()) {
      angulo = 0;
      obrador = -1;
      siguientePan = 0;
      root.classList.add('tahona');
    }
    enMuseo()?.situar(0);
    if (enGeologia()) {
      const m = plantaInterior(c);
      focoMesa.set(m.x, 1.869, m.z - 0.118);
      verMesa = esperaMesa = 0;
      ensayo = 'sujeta';
      pesando = cambiando = fichaNueva = false;
      habitacion.mostrarPesada(estadoBalanza(ensayo, 0, false));
      habitacion.montarCasa(conCasa());
    }
    if (enColeccion()) {
      habitacion.matasellos(datosPartida?.partida.sellos ?? [], conCampana());
      habitacion.objeto.visible = conVapor();
    }
    if (enChachi()) habitacion.objeto.visible = conReceta();
    if (enBar()) habitacion.objeto.visible = conDomino();
    if (enMudada()) habitacion.mudarse(datosPartida?.partida.mudada ?? 0);
    if (enBuceo()) habitacion.exponer(datosPartida?.partida.fotosub ?? []);
    sol.shadow.needsUpdate = true;
    habitacion.grupo.visible = true;
    exterior.visible = false;
    selector.hidden = true;
    root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!.hidden = true;
    pos.set(0, alturaInterior(2.25, c), 2.25);
    jugador.rotation.y = Math.PI;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    nombre.textContent = c.nombre;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    refrescar();
    // Quien recibe en la casa habla en cuanto se entra.
    if (c.anfitrion) hablar(c.anfitrion.npc);
    else (recoger.hidden ? accion : recoger).focus({ preventScroll: true });
  }
  function volverCalle() {
    enLaNave()?.callar?.();
    angulo = anguloCalle;
    distancia = distanciaCalle;
    centro.copy(centroCalle);
    casaActual = undefined;
    root.classList.remove('interior', 'carmen', 'tahona');
    if (camara.view?.enabled) camara.clearViewOffset();
    encuadrar();
    habitacion.grupo.visible = false;
    sol.shadow.needsUpdate = true;
    exterior.visible = true;
    selector.hidden = false;
    root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!.hidden = false;
    teclas.clear();
    jugador.rotation.y = 0;
    velocidad = pesoCaminar = inclinacionGiro = 0;
    pos.set(puntoRetorno.x, alturaPaseo(puntoRetorno.x, puntoRetorno.z, pueblo), puntoRetorno.z);
    nombre.textContent = barrio.nombre;
    accion.focus({ preventScroll: true });
    ruta = [];
    alLlegar = undefined;
    refrescar();
  }
  barrio.casas.forEach((c) =>
    lugares.push({
      nombre: c.interior === 'obrador' ? OBRADOR.acceso : c.interior === 'carmen' || c.interior === 'santuario' || c.interior === 'gtc' || c.interior === 'comedor' || c.interior === 'fonda' || c.interior === 'estacion' ? guiaNave.acceso : c.interior === 'geologia' ? PINAR.casino.entrar
        : c.interior === 'chachi' ? PINAR.chachi.entrar
        : c.interior === 'mentidero' ? PINAR.bar.entrar : guia.entrar + ' ' + c.nombre,
      punto: umbral(c), activar: () => entrar(c), gesto: c.anfitrion ? 'hablar' : 'usar',
    }),
  );
  // Salidas del pueblo, cada una con su cartel: el barco del muelle y la carretera.
  const carteles: { indice: number; texto: string }[] = [];
  barrio.casas.forEach((c, indice) => {
    if (c.interior === 'geologia') carteles.push({ indice, texto: c.nombre });
  });
  let indiceBarco = -1;
  let indiceTramo = -1;
  let indiceEspigon = -1;
  let carta: HTMLDialogElement | undefined;
  function sugerirLugar(destino: Pueblo, escala?: string | null) {
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    carta = abrirLugares({ pueblo: destino, escala });
  }
  let lance: ReturnType<typeof abrirLance> | undefined;
  const tramo = datosPartida && esLugarTramo(pueblo) ? crearVistaTramo(
    pueblo,
    datosPartida.partida,
    () => { datosPartida.guardar(); refrescar(); },
    (destino) => {
      if (destino === 'agaete' && pueblo === 'mogan' && indiceBarco >= 0) visitar(indiceBarco);
      else sugerirLugar(destino);
    },
    sugerirLugar,
    () => { if (indiceEspigon >= 0) visitar(indiceEspigon); },
    (cuerpo, captura) => {
      giroRincon = undefined;
      velocidad = pesoCaminar = inclinacionGiro = 0;
      const sesion = abrirLance(cuerpo, captura, root, exterior, jugador, camara,
        datosPartida.sonido, movimientoReducido.matches);
      lance = sesion;
      sol.shadow.needsUpdate = true;
      return () => {
        sesion.cerrar();
        if (lance === sesion) lance = undefined;
        sol.shadow.needsUpdate = true;
      };
    },
  ) : undefined;
  const pistaTramo = document.createElement('p');
  const botonTramo = document.createElement('button');
  if (tramo) {
    pistaTramo.className = 'tramo-siguiente';
    botonTramo.type = 'button';
    botonTramo.dataset.accion = 'tramo';
    botonTramo.textContent = TRAMO.nombre;
    root.querySelector('article')?.append(pistaTramo, botonTramo);
  }
  const { mar: porMar, tierra } = salidas;
  if (porMar) {
    indiceBarco = lugares.length;
    // El ferry anuncia las islas a las que llevan las líneas de su terminal.
    // Cada isla una vez, y en lista: «Tenerife, La Gomera y El Hierro».
    const islas = [...new Set(destinosDesde(barrio.poi).map((d) => ISLAS[d.isla].nombre))];
    const lista = islas.length > 1 ? `${islas.slice(0, -1).join(', ')} y ${islas.at(-1)}` : (islas[0] ?? '');
    const texto = porMar === 'ferry' ? `${guia.ferry} ${lista}` : guia.lancha;
    carteles.push({ indice: indiceBarco, texto });
    lugares.push({ nombre: texto, punto: muelle(pueblo), activar: () => viajar(porMar, true), gesto: 'salir' });
  }
  for (const destino of [tierra, salidas.desvio?.destino, salidas.guagua?.destino]) {
    if (!destino) continue;
    const lugar = azul && destino === 'frontera' ? PASEO_AZUL.volver : destino === 'frontera' ? GOLFO.aPuntas : destino === 'las-palmas' ? TRIANA.vegueta : PUEBLOS[destino].nombre;
    carteles.push({ indice: lugares.length, texto: lugar });
    lugares.push({
      nombre: guia.ir + ' ' + lugar,
      punto: camino(pueblo, destino),
      activar: () => viajar(destino),
      gesto: 'salir',
    });
  }
  // Rincones a los que se pasea: al llegar se describen, como en una aventura gráfica.
  function mirarRincon(r: Rincon) {
    // Gira por el camino más corto hacia el encuadre del rincón.
    if (r.vista !== undefined)
      giroRincon = angulo + Math.atan2(Math.sin(r.vista - angulo), Math.cos(r.vista - angulo));
  }
  function contar(r: Rincon, luego?: () => void) {
    limpiarInterlocutor();
    juntoAPilas = r.colada;
    quienHabla = r.nombre;
    dialogo = r.detalle?.tema === 'carro' ? [verCarro()] : r.reverso ? [r.texto, r.reverso] : [r.texto];
    if (azul && r.detalle?.motivo === 'varas' && conCesto()) dialogo = [CESTERIA.completo, CESTERIA.tejido];
    if (r.detalle?.motivo === 'cofre' && datosPartida) {
      // Igual que en Detail, se puede descubrir el frasco antes del encargo.
      const m = datosPartida.partida.misiones[AGUA];
      if (conReflejo()) dialogo[0] = JAMEOS.cofreVacio;
      else {
        abrirCofre?.(movimientoReducido.matches);
        avisar?.('objeto-conseguido', { item: REFLEJO });
        datosPartida.sonido?.(true);
      }
      if (!m?.paso) dialogo[1] = JAMEOS.sinNira;
      else if (m.paso === 1) dialogo[1] = DIALOGOS['guardiana-lago'][0];
    }
    if (r.detalle?.tema === 'buscador' && conLente()) dialogo = [notaSelene()];
    finDialogo = luego;
    if (r.llegar) window.game.events.emit('llegar', { poi: r.llegar });
    if (r.detalle?.tema === 'santa-maria' && turnoCajas() === 'recuperar') dialogo.splice(1, 0, REPARTO.jiron);
    if (r.detalle) {
      teclas.clear();
      vistaAnterior = { angulo, distancia };
      // El ave mueve el encuadre durante el vuelo. Conservar el punto del mapa.
      detalle = { ...r.detalle };
      if (detalle.motivo === 'aguja' && datosPartida) {
        if (conSol()) dialogo[0] = textoDelVolcan();
        else if (sieteLuces(datosPartida.partida.simbolos)) dialogo[0] = AGUJA.completa;
        if (!conSol()) dialogo.splice(1, 0, DISCO.prologo);
      }
      if (detalle.motivo === 'funicular') detalle.cabina = { pausa: false, punto: 0, siguiendo: false };
      if (detalle.motivo === 'cuervo') detalle.cuervo = { amplitud: 0, pausa: false, pose: 0, voz: 0 };
      if (detalle.motivo === 'mirador') {
        detalle.reflejo = enElMirador(datosPartida?.partida.misiones[AGUA]);
        if (detalle.reflejo === 'entrega') dialogo = [HILARIO.abrir, HILARIO.destello];
        else if (detalle.reflejo) dialogo[1] = HILARIO.recuerdo;
      }
      if (detalle.tema === 'cernicalo' || detalle.tema === 'charca' || detalle.motivo === 'alpispa' || detalle.motivo === 'tabobo' || detalle.motivo === 'guincho'
        || (playas && detalle.motivo === 'vuelvepiedras')
        || (bonanza && detalle.motivo === 'charran')
        || (timijiraque && (detalle.motivo === 'lagarto' || detalle.motivo === 'vencejo'))
        || (garoe && (detalle.motivo === 'herrerillo' || detalle.motivo === 'rana')) || (estaca && detalle.motivo === 'marina'))
        detalle.vuelo = { lento: false, pausa: false, pose: 0 };
      jugador.visible = detalle.tema === 'lavapies';
      if (jugador.visible) jugador.rotation.y = -1.67;
      sol.shadow.needsUpdate = true;
      giroRincon = undefined;
      angulo = r.vista ?? 0;
      distancia = DISTANCIA_INICIAL;
    } else mirarRincon(r);
    // Su personaje responde con sus propias líneas; un punto de misión cuenta al cerrar el texto.
    const { npc, poi } = r;
    npcRincon = npc ? r : undefined;
    if (npc) avisar?.('npc-hablar', { npc });
    else if (poi)
      finDialogo = () => {
        luego?.();
        if (poi !== CLARO || !cuadernoDeAda(r)) avisar?.('llegar', { poi });
      };
    refrescar();
  }
  for (const r of barrio.rincones) {
    if (r.tramo && !tramo) continue;
    if (r.tramo === 'encargo') {
      indiceTramo = lugares.length;
    }
    if (r.cartel || r.tramo === 'encargo') carteles.push({ indice: lugares.length, texto: r.pescante ? PESCANTE.nombre : r.nombre });
    if (r.tramo === 'espigon') indiceEspigon = lugares.length;
    lugares.push({
      nombre: r.nombre,
      punto: r,
      pisar: r.pisar,
      activar: () => {
        if (r.chispa && datosPartida && datosPartida.partida.chispa === undefined) {
          datosPartida.partida.chispa = true;
          datosPartida.guardar();
          datosPartida.sonido(true);
          contar({ ...r, nombre: VIAJERO.encuentro, texto: VIAJERO.amigo, reverso: r.texto });
        } else if (r.pescante && datosPartida) descargarFalua(r);
        else if (r.tramo && tramo) {
          teclas.clear();
          ruta = [];
          alLlegar = undefined;
          accion.focus({ preventScroll: true });
          tramo.abrir(r.tramo === 'espigon');
        } else contar(r);
      },
      gesto: r.npc || r.tramo === 'encargo' ? 'hablar' : r.pescante ? 'usar' : 'mirar',
    });
  }
  // El rastro de la misión, con su cartel: al leerlo se sigue a las cabras.
  const { rastro } = barrio;
  const indiceRastro = rastro && seguirRastro ? lugares.length : -1;
  let rastroActivo = false;
  if (rastro && seguirRastro) {
    carteles.push({ indice: lugares.length, texto: rastro.nombre });
    lugares.push({ nombre: rastro.nombre, punto: rastro, activar: () => contar(rastro, seguirRastro), gesto: 'mirar' });
  }
  const indicePersona = personaje ? lugares.length : -1;
  if (personaje && hablarCon)
    lugares.push({
      nombre: hablarCon,
      punto: { x: personaje.x - 0.75, z: personaje.z },
      activar: () => hablar(),
      gesto: 'hablar',
    });
  function preguntarPorBizcocho() {
    if (!gato || !datosPartida || datosPartida.partida.bizcocho !== undefined ||
        datosPartida.partida.misiones.bizcocho?.estado !== 'completada') return;
    teclas.clear();
    trabajo = ofrecerAdopcion(root, datosPartida.partida, () => {
      datosPartida.guardar();
      gato.ronronear();
      sol.shadow.needsUpdate = true;
    });
  }
  const indiceGato = gato ? lugares.length : -1;
  if (gato) lugares.push({
    nombre: BIZCOCHO.nombre,
    get punto() { return gato.destino(); },
    activar: () => {
      if (!gato.enCasa) return;
      gato.ronronear();
      const { x, z } = gato.cama;
      contar({
        ...gato.cama.espera, nombre: BIZCOCHO.casa, vista: -1.757,
        texto: BIZCOCHO.cesta, reverso: BIZCOCHO.ronroneo,
        detalle: { tema: 'bizcocho', x, y: 0, z, segunda: -1.02 },
      }, preguntarPorBizcocho);
    },
    gesto: 'usar',
  });
  const aRincon = new Map<T.Object3D, number>();
  const rotulos = carteles.map(({ indice, texto }) => {
    const { punto, gesto } = lugares[indice];
    const dibujo = lugares[indice].nombre === GOLFO.pescante ? 'gancho'
      : lugares[indice].nombre === CALETA.aves.nombre ? 'ave'
      : indice === indiceBarco ? 'ancla' : indice === indiceTramo ? 'pez'
      : indice === indiceRastro ? 'huellas' : gesto === 'salir' ? 'camino' : 'lugar';
    // El cartel y la guía comparten sitio, a un paso de donde se detiene el viajero.
    const sitio = indice === indiceTramo ? { x: punto.x - 1, z: punto.z } : punto;
    const base = alturaPaseo(sitio.x, sitio.z, pueblo);
    if (tramo && indice === indiceTramo) {
      const guia = persona(sitio.x, sitio.z, false, tramo.personaje);
      guia.position.y = base;
      guia.rotation.y = 0.95;
      exterior.add(guia);
      aRincon.set(guia, indice);
    }
    const rotulo = crearCartel(texto, dibujo, sitio, base);
    exterior.add(rotulo.cartel);
    return rotulo;
  });
  const senales = rotulos.map(r => r.cartel);
  const ramales = estaca ? carteles.flatMap(({ indice }, i) =>
    lugares[indice].gesto === 'salir' && indice !== indiceBarco && lugares[indice].punto.z < 0 ? [senales[i]] : []) : [];
  for (const { nombre, superficies } of hitos) {
    const casa = pinar || julan || sebo || estaca ? barrio.casas.findIndex(c => c.nombre === nombre) : -1;
    const indice = casa >= 0 ? casa : lugares.findIndex(l => l.nombre === nombre);
    if (indice >= 0) for (const m of superficies) aRincon.set(m, indice);
  }
  const relieves = [...aRincon.keys()];
  const casetas = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === PINAR.libros.nombre);
  const retalRosa = relieves.find(o => o.userData.retal);
  const piezasMaletin = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === SELENE.maletin.nombre);
  const polar = azul && escena.getObjectByName('polar-del-mirador');
  const bocaCoro = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === VEGA.vasija.nombre);
  const panelPolar = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === AZUL.polar.nombre);
  const mimbres = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === AZUL.varas.nombre);
  const brocal = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === BARBA.aljibe.nombre);
  const frenteCaleta = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === CALETA.poniente.nombre);
  const aspasDelGolfo = litoral ? relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === GOLFO.molino.nombre) : [];
  const mesaDeSal = timijiraque ? relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === TIMIJIRAQUE.salina.nombre) : [];
  const lluviaGaroe = garoe ? relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === GAROE.hoja.nombre) : [];
  const albercaGaroe = garoe ? relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === GAROE.agua.nombre) : [];
  const bancoGueldes = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === TACORON.banco.nombre);
  const guincho = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === TACORON.guincho.nombre);
  const tabobo = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === REYES.tabobo.nombre);
  const bisbita = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === SABINAR.ave.nombre);
  const arenaBrega = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === JOAPIRA.arena.nombre);
  const piezasCarro = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === BETANCURIA.carro.nombre);
  const sillares = relieves.filter(o => lugares[aRincon.get(o)!]?.nombre === TORREROS.arucas.nombre);
  const lenteFaro = relieves.find(o => o.userData.linterna);
  const caratula = relieves.find(o => o.userData.pino);
  const esferaAntigua = relieves.find(o => o.userData.esferaAntigua);
  const mercados = teror ? relieves.filter(o => o.userData.puesto) : [];
  const campanas = relieves.filter(o => o.userData.campana !== undefined);
  const esferaReloj = relieves.find(o => o.userData.esferaReloj);
  const cascos = relieves.filter(o => o.userData.casco);
  lugares.forEach((l, i) => selector.add(new Option(l.nombre, String(i))));
  selector.addEventListener(
    'change',
    () => {
      const valor = selector.value;
      selector.value = '';
      if (valor === '') return;
      accion.focus({ preventScroll: true });
      visitar(Number(valor));
    },
    opts,
  );
  const disponible = (i: number) => (i !== indicePersona || !enFaena) && (i !== indiceRastro || rastroActivo)
    && (i !== indiceGato || !gato?.deViaje);
  const puntoDisponible = (l: (typeof lugares)[number], i: number) =>
    !disponible(i) || (i === indiceGato && !gato?.enCasa) ? undefined : l.punto;
  const cercano = () => indiceCercano(lugares, pos.x, pos.z, puntoDisponible);
  function refrescar() {
    if (!dialogo.length && !enFaena && pescaLista()) {
      enFaena = true;
      marca.visible = false;
      faena?.zarpar(movimientoReducido.matches);
      sol.shadow.needsUpdate = true;
    }
    if (indiceRastro >= 0) {
      rastroActivo = datosPartida?.enRastro?.() ?? true;
      senales[carteles.findIndex(c => c.indice === indiceRastro)].visible = rastroActivo;
    }
    for (const indice of [indicePersona, indiceRastro, indiceGato]) {
      if (indice < 0) continue;
      const o = selector.options[indice + 1];
      o.hidden = o.disabled = !disponible(indice);
    }
    const i = cercano();
    const id = objetoDisponible();
    const oficio = datosPartida && casaActual?.oficio;
    const listo = oficio && terminado(oficio, reanudar(oficio, datosPartida?.partida.oficios?.[oficio]));
    misi.hidden = !gato?.pista || gato.deViaje || !!dialogo.length || gato.cerca || (gato.enCasa && i === indiceGato);
    if (gato) {
      misi.textContent = gato.enCasa ? BIZCOCHO.casa : gato.vuelve ? BIZCOCHO.volver
        : datosPartida?.partida.refugio ? BIZCOCHO.paso : BIZCOCHO.buscar;
      marca.visible = !detalle && !gato.enCasa && !gato.vuelve && !gato.pista;
    }
    const alLibro = detalle?.tema === 'serin' && dialogo.length === 1;
    leer.hidden = (!alLibro && detalle?.tema !== 'publiteca') || !datosPartida || !dialogo.length;
    if (!leer.hidden) {
      leer.textContent = alLibro ? LIBRO.caseta : conMarca() ? LIBRO.releer
        : datosPartida?.partida.lectura ? LIBRO.continuar : LIBRO.jugar;
      leer.title = alLibro ? PINAR.libros.nombre : LIBRO.titulo;
    }
    const pistaCarro = detalle?.tema === 'santa-maria' && turnoCajas() === 'recuperar';
    if (retalRosa) retalRosa.visible = ['templo', 'recuperar'].includes(turnoCajas());
    repartir.hidden = !pistaCarro && (detalle?.tema !== 'carro' || !datosPartida || !dialogo.length
      || !['recuperar', 'final', 'otra'].includes(turnoCajas()));
    if (!repartir.hidden) repartir.textContent = pistaCarro ? REPARTO.seguir : conCajas() ? REPARTO.practicar
      : datosPartida?.partida.reparto ? REPARTO.retomar : REPARTO.jugar;
    hilera.hidden = !orchilla || quienHabla !== TORREROS.arucas.nombre || !datosPartida || !dialogo.length;
    if (!hilera.hidden) hilera.textContent = conCamello() ? CANTERIA.otra
      : datosPartida?.partida.hilera ? CANTERIA.continuar : CANTERIA.jugar;
    linterna.hidden = detalle?.tema !== 'linterna' || !datosPartida || !dialogo.length;
    if (!linterna.hidden) linterna.textContent = conFarol() ? PRIMERA_LUZ.otra
      : datosPartida?.partida.linterna ? PRIMERA_LUZ.continuar : PRIMERA_LUZ.jugar;
    const motivoReloj = ritmo && detalle?.tema === 'teror' && dialogo.length === 1 && repicar ? detalle.motivo : undefined;
    const alReloj = motivoReloj === 'bronce';
    const enEsfera = motivoReloj === 'esfera';
    const enTorre = detalle?.tema === 'campanario' || (reyes && detalle?.motivo === 'bronces');
    grave.hidden = aguda.hidden = !alReloj && (!enTorre || dialogo.length !== 1 || !repicar);
    oirRepique.hidden = !alReloj && !enEsfera;
    deshacer.hidden = !alReloj;
    root.classList.toggle('repicando', alReloj);
    if (enEsfera && detalle && ritmo) {
      const { indice, notas } = ritmo;
      const actual = notas[indice];
      detalle.eco = actual ? { indice, voz: actual.voz } : undefined;
      oirRepique.disabled = false;
      oirRepique.textContent = !notas.length ? REPIQUE.componer : actual ? REPIQUE.parar : REPIQUE.oir;
      dialogo[0] = !notas.length ? TEROR.esfera.reverso : actual ? REPIQUE.sonando(indice, notas.length, actual.voz) : REPIQUE.eco;
    }
    if (alReloj && ritmo) {
      const n = ritmo.notas.length;
      const oyendo = ritmo.reproduciendo;
      grave.disabled = aguda.disabled = oyendo || n === MAX_GOLPES;
      deshacer.disabled = !n || oyendo;
      oirRepique.disabled = !n;
      oirRepique.textContent = oyendo ? REPIQUE.parar : REPIQUE.oir;
      dialogo[0] = oyendo ? REPIQUE.sonando(ritmo.indice, n, ritmo.notas[ritmo.indice].voz)
        : n ? REPIQUE.silueta(n, MAX_GOLPES, ritmo.notas.map(g => g.voz + 1).join(' · ')) : TEROR.bronce.reverso;
    }
    reloj.hidden = detalle?.tema !== 'torre' || !datosPartida || !dialogo.length;
    if (!reloj.hidden) reloj.textContent = conReloj() ? HORARIO.otra
      : datosPartida?.partida.reloj ? HORARIO.continuar : HORARIO.jugar;
    tubo.hidden = detalle?.tema !== 'tubo' || !datosPartida || !dialogo.length;
    if (!tubo.hidden) tubo.textContent = conLamina() ? TUBO.repetir
      : datosPartida?.partida.tubo ? TUBO.continuar : TUBO.jugar;
    solana.hidden = detalle?.tema !== 'lagarto' || !datosPartida || !dialogo.length;
    if (!solana.hidden) solana.textContent = conLagarto() ? SOLANA.practicar
      : datosPartida?.partida.solana ? SOLANA.continuar : SOLANA.jugar;
    const pan = tahona();
    verCoro.hidden = !vega || !datosPartida || dialogo.length !== 1 || detalle?.motivo !== 'vasija';
    if (!verCoro.hidden) verCoro.textContent = conTrio() ? CORO.tocar
      : datosPartida?.partida.afinacion ? CORO.seguir : CORO.empezar;
    verNorte.hidden = !azul || !datosPartida || dialogo.length !== 1 || detalle?.motivo !== 'polar';
    if (!verNorte.hidden) verNorte.textContent = conCartaPolar() ? NORTE.abrirCarta
      : datosPartida?.partida.norte ? NORTE.seguir : NORTE.abrir;
    verCesto.hidden = !azul || !datosPartida || (!!dialogo.length && detalle?.motivo !== 'varas');
    if (!verCesto.hidden) verCesto.textContent = !detalle ? CESTERIA.buscar
      : conCesto() ? CESTERIA.repetir : datosPartida?.partida.cesteria ? CESTERIA.seguir : CESTERIA.abrir;
    irAlArco.hidden = !azul || (!!dialogo.length && (!detalle || dialogo.length > 1));
    if (!irAlArco.hidden) irAlArco.textContent = volverAlPanel() ? PASEO_AZUL.arriba : PASEO_AZUL.alArco;
    verSubida.hidden = !joapira || (!!dialogo.length && (detalle?.tema !== 'joapira' || dialogo.length > 1));
    if (!verSubida.hidden) verSubida.textContent = destinoJoapira().texto;
    marea.hidden = !barba || (!!dialogo.length && !detalle);
    if (!marea.hidden) marea.textContent = bajamar ? PASEO_BARBA.subir : PASEO_BARBA.bajar;
    verAguada.hidden = !barba || !datosPartida || detalle?.motivo !== 'aljibe' || !dialogo.length;
    if (!verAguada.hidden) verAguada.textContent = datosPartida?.partida.inventario.includes(JARRILLO)
      ? AGUADA.repetir : datosPartida?.partida.aguada ? AGUADA.seguir : AGUADA.abrir;
    verBisbita.hidden = !sabinar || !datosPartida || (!!dialogo.length && detalle?.motivo !== 'ave');
    if (!verBisbita.hidden) verBisbita.textContent = !detalle ? PICOTEO.ir : conCaminero() ? PICOTEO.repetir
      : datosPartida?.partida.picoteos ? PICOTEO.seguir : PICOTEO.abrir;
    verBrega.hidden = !joapira || !datosPartida || (!!dialogo.length && detalle?.motivo !== 'arena');
    if (!verBrega.hidden) verBrega.textContent = !detalle ? BREGA.ir
      : datosPartida?.partida.inventario.includes(BANDERIN) ? BREGA.repetir
      : datosPartida?.partida.brega ? BREGA.reanudar : BREGA.abrir;
    irObrador.hidden = !pan || (!!dialogo.length && obrador < 0);
    if (pan) irObrador.textContent = OBRADOR.pasos[siguientePan];
    verPan.hidden = !teror || !dialogo.length || (detalle?.motivo !== 'horno' && obrador !== 1 && obrador !== 2);
    if (!verPan.hidden) {
      if (pan && obrador === 1) {
        const { paso } = pan.ciclo;
        verPan.textContent = paso < 0 ? OBRADOR.meter : paso === 3 ? OBRADOR.repetir : OBRADOR.adelantar;
        if (paso >= 0 && dialogo.length > 1) dialogo[0] = OBRADOR.hornada[paso];
      } else verPan.textContent = pan ? OBRADOR.volver : OBRADOR.ir;
    }
    const alPuesto = detalle?.motivo === 'huerta' || detalle?.motivo === 'horno' || detalle?.motivo === 'miel';
    verDomingo.hidden = !teror || !datosPartida || !!casaActual || (!!dialogo.length && !alPuesto);
    if (!verDomingo.hidden) verDomingo.textContent = !alPuesto ? DOMINGO.entrar
      : datosPartida?.partida.inventario.includes(CAJA_SARO) ? DOMINGO.repetir
      : datosPartida?.partida.domingo ? DOMINGO.reanudar : DOMINGO.abrir;
    verRonda.hidden = !vegueta || !datosPartida || (!!dialogo.length && detalle?.motivo !== 'canes');
    if (!verRonda.hidden) verRonda.textContent = !detalle ? RONDA.entrar
      : datosPartida?.partida.inventario.includes(CHAPA) ? RONDA.repetir
      : datosPartida?.partida.canes ? RONDA.seguir : RONDA.jugar;
    verTranvia.hidden = !triana || !datosPartida || (!!dialogo.length &&
      detalle?.motivo !== 'rosa' && detalle?.motivo !== 'mayor' && detalle?.motivo !== 'musica');
    if (!verTranvia.hidden) verTranvia.textContent = !detalle ? TRANVIA.entrar
      : datosPartida?.partida.inventario.includes(PASAJE_TRIANA) ? TRANVIA.repetir
      : datosPartida?.partida.tranvia ? TRANVIA.reanudar : TRANVIA.jugar;
    verRafagas.hidden = !datosPartida || !dialogo.length || (detalle?.tema !== 'salmor' && detalle?.tema !== 'cantadal');
    if (!verRafagas.hidden) verRafagas.textContent = datosPartida?.partida.inventario.includes(TIRA)
      ? RAFAGAS.revelar : datosPartida?.partida.rafagas?.length ? RAFAGAS.seguir : RAFAGAS.boton;
    verMerienda.hidden = !litoral || !conDulces() || !!casaActual || !dialogo.length
      || (quienHabla !== GOLFO.hotel && quienHabla !== GOLFO.mirador);
    if (!verMerienda.hidden) verMerienda.textContent = conPapel() ? MERIENDA.repetir
      : datosPartida?.partida.merienda ? MERIENDA.seguir : MERIENDA.abrir;
    verPardelas.hidden = !pardelas || !datosPartida || !!casaActual || !!detalle || !!dialogo.length;
    alAgua.hidden = !corchos || !datosPartida || quienHabla !== GOLFO.maceta || !dialogo.length;
    if (!alAgua.hidden) alAgua.textContent = conVapor() ? BRAZADAS.practicar
      : datosPartida?.partida.amarres ? BRAZADAS.continuar : BRAZADAS.nadar;
    lola.hidden = !juntoAPilas || !datosPartida || !dialogo.length;
    if (!lola.hidden) lola.textContent = juntoAPilas === 'visitar' ? COLADA.visitar
      : conPanuelo() ? COLADA.practicar : datosPartida?.partida.puntadas?.length ? COLADA.continuar : COLADA.empezar;
    hacerPalanca.hidden = detalle?.tema !== 'aves' || !datosPartida || !dialogo.length;
    if (!hacerPalanca.hidden) {
      hacerPalanca.textContent = tieneCuaderno() ? BAJAMAR.practicar : datosPartida?.partida.callaos ? BAJAMAR.seguir : BAJAMAR.jugar;
    }
    recoger.hidden = !conMesa() || !!dialogo.length;
    recoger.setAttribute('aria-disabled', String(enGeologia() && pesando));
    construir.hidden = !enGeologia() || !!dialogo.length;
    andarHastaParada.hidden = vega ? !!casaActual || (!!dialogo.length && detalle?.tema !== 'vega'
      && quienHabla !== VEGA.convento.nombre && quienHabla !== VEGA.plaza.nombre)
      : reyes ? !!casaActual || detalle?.motivo === 'tabobo' || (!!dialogo.length && detalle?.tema !== 'reyes')
      : pozo || pena ? !!casaActual || (!!dialogo.length && !detalle)
      : tacoron && detalle?.motivo === 'guincho' ? true
      : estaca && casaActual ? true
      : surValverde || estaca || tacoron || garoe || sabinar || azul || barba || rambleta || hilario || jameos ? !!dialogo.length && !detalle
      : (detalle?.tema !== 'julan' && detalle?.tema !== 'sebo') || !dialogo.length;
    verCentro.hidden = andarHastaParada.hidden || quienHabla !== JULAN.paradas[1].nombre;
    const observando = detalle?.vuelo;
    const quieta = movimientoReducido.matches;
    const alAtril = !andarHastaParada.hidden && quienHabla === JULAN.paradas.at(-1)?.nombre;
    const alGuincho = tacoron && (!dialogo.length || (!!detalle && !observando && dialogo.length === 1));
    const alTabobo = reyes && dialogo.length === 1 && (detalle?.motivo === 'bronces' || detalle?.motivo === 'bejeques');
    pausaAve.hidden = !observando || dialogo.length !== 1;
    verCernicalo.hidden = !alGuincho && !alTabobo && !alAtril && (pausaAve.hidden || quieta);
    if (!verCernicalo.hidden) verCernicalo.textContent = alGuincho ? TACORON.guincho.atajo : alTabobo ? REYES.tabobo.atajo : alAtril ? CERNICALO.ir : observando?.lento ? CERNICALO.normal : CERNICALO.camara;
    if (observando && !pausaAve.hidden) {
      pausaAve.textContent = surValverde || garoe
        ? quieta ? PASEO_GAROE.postura : observando.pausa ? PASEO_GAROE.seguir : PASEO_GAROE.pausa
        : estaca
        ? quieta ? ESTACA.marina.postura : observando.pausa ? ESTACA.marina.seguir : ESTACA.marina.pausa
        : quieta ? CERNICALO.pose : observando.pausa ? CERNICALO.reanudar : CERNICALO.pausa;
      const charca = MASPALOMAS.charca;
      const alpispa = TEROR.alpispa;
      const animal = playas ? PLAYAS.vuelvepiedras : bonanza ? BONANZA.charran : timijiraque ? detalle?.motivo === 'lagarto' ? TIMIJIRAQUE.lagarto : TIMIJIRAQUE.vencejo
        : detalle?.motivo === 'rana' ? GAROE.rana : GAROE.herrerillo;
      dialogo[0] = surValverde || garoe
        ? quieta || observando.pausa ? animal.estados[observando.pose] : animal.reverso
        : estaca
        ? quieta || observando.pausa ? ESTACA.marina.estados[observando.pose] : ESTACA.marina.reverso
        : detalle?.motivo === 'guincho'
        ? quieta || observando.pausa ? TACORON.guincho.estados[observando.pose] : TACORON.guincho.reverso
        : detalle?.motivo === 'tabobo'
        ? quieta || observando.pausa ? REYES.tabobo.estados[observando.pose] : REYES.tabobo.reverso
        : detalle?.motivo === 'alpispa'
        ? [alpispa.reverso, alpispa.salto, alpispa.caza, alpispa.orilla][observando.pose]
        : detalle?.tema === 'charca'
          ? [charca.reverso, charca.remover, charca.lance, charca.salto][observando.pose]
          : [CERNICALO.reverso, CERNICALO.picado, CERNICALO.posarse, CERNICALO.espera, CERNICALO.descanso][observando.pose];
    }
    const museo = enMuseo();
    const expositor = museo && JULAN.salas[museo.piso()];
    const nave = enLaNave();
    const enPlaza = estaca ? !casaActual && (!dialogo.length || detalle?.motivo === 'terminal')
      : roque ? detalle?.tema === 'gran-telescopio' && dialogo.length <= 2
      : pozo ? !casaActual && (!dialogo.length || detalle?.motivo === 'rosa')
      : pena ? !casaActual && (!dialogo.length || detalle?.motivo === 'entrada')
      : reyes ? !casaActual && (!dialogo.length || detalle?.motivo === 'fachada')
      : detalle?.tema === 'sebo' && detalle.motivo === 'carmen';
    verNave.hidden = !nave && !enPlaza;
    verLuz.hidden = !nave;
    verVuelo.hidden = !datosPartida || !pena || !!casaActual || detalle?.tema !== 'pena'
      || (detalle.motivo !== 'risco' && detalle.motivo !== 'puntas' && detalle.motivo !== 'maceta');
    if (!verVuelo.hidden) verVuelo.textContent = conVeleta() ? CERNIDO.repetir
      : datosPartida?.partida.cernicalo ? CERNIDO.seguir : CERNIDO.abrir;
    verEspejos.hidden = pueblo !== 'la-caleta' || !datosPartida || !!casaActual || (!!dialogo.length && detalle?.tema !== 'cantil');
    if (!verEspejos.hidden) verEspejos.textContent = !detalle ? RAYO_CALETA.ir : conVentana() ? RAYO_CALETA.repetir
      : datosPartida?.partida.relieves ? RAYO_CALETA.seguir : RAYO_CALETA.jugar;
    verNora.hidden = !datosPartida || !anteElMolino();
    verSalinas.hidden = verNora.hidden && (!datosPartida || !timijiraque || (!!dialogo.length && !anteLaSalina()));
    if (!verSalinas.hidden) verSalinas.title = anteElMolino() ? GOLFO.molino.nombre : SALINAS.titulo;
    if (!verSalinas.hidden) verSalinas.textContent = anteElMolino() ? GOLFO.soplar : !anteLaSalina() ? SALINAS.ir : conMolino() ? SALINAS.otra
      : datosPartida?.partida.salinas ? SALINAS.volver : SALINAS.jugar;
    verPluma.hidden = !datosPartida || !bonanza || (!!dialogo.length && detalle?.motivo !== 'charran');
    if (!verPluma.hidden) verPluma.textContent = !detalle ? PLATA.ir : conPluma() ? PLATA.otra
      : datosPartida?.partida.vueloBonanza ? PLATA.volver : PLATA.jugar;
    verBajon.hidden = !datosPartida || pueblo !== 'la-restinga' || !!dialogo.length || (!!casaActual && !enBuceo());
    if (!verBajon.hidden) verBajon.textContent = !enBuceo() ? BAJON.ir : conCristalBajon() ? BAJON.otra
      : datosPartida?.partida.bajon ? BAJON.volver : BAJON.jugar;
    verNube.hidden = !datosPartida || !garoe || (!!dialogo.length && !enLaGota());
    if (!verNube.hidden) verNube.textContent = !enLaGota() ? VIAJE_GOTA.ir : conNube() ? VIAJE_GOTA.repetir
      : datosPartida?.partida.nieblaGaroe ? VIAJE_GOTA.seguir : VIAJE_GOTA.jugar;
    verFlete.hidden = !datosPartida || !estaca || (nave ? talla >= 0 && talla !== MESAS_ESTACION.length - 1 : !!dialogo.length);
    if (!verFlete.hidden) verFlete.textContent = !nave || talla < 0 ? REMOS.ir : conCorreillo() ? REMOS.repetir
      : datosPartida?.partida.escalaEstaca ? REMOS.seguir : REMOS.jugar;
    verBanco.hidden = !tacoron || !datosPartida || (!!dialogo.length && detalle?.motivo !== 'banco');
    if (!verBanco.hidden) verBanco.textContent = !detalle ? GUELDES.ir : conMovil() ? GUELDES.repetir
      : datosPartida?.partida.gueldes ? GUELDES.seguir : GUELDES.jugar;
    verTambor.hidden = !datosPartida || !pozo || !nave || talla < RINCONES_FONDA.length - 2;
    if (!verTambor.hidden) verTambor.textContent = conTambor() ? RESPUESTA.practicar
      : datosPartida?.partida.coplasPozo ? RESPUESTA.continuar : RESPUESTA.empezar;
    verMoldes.hidden = !datosPartida || !pena || !nave || talla !== MESAS.length - 1;
    if (!verMoldes.hidden) verMoldes.textContent = conDulces() ? QUESADILLAS.repetir
      : datosPartida?.partida.quesadillas ? QUESADILLAS.seguir : QUESADILLAS.abrir;
    verPupitre.hidden = !datosPartida || !roque || !nave || talla !== CUPULA.piezas.length - 1;
    if (!verPupitre.hidden) verPupitre.textContent = conVisor() ? ESTRELLA.repetir
      : datosPartida?.partida.reflejos ? ESTRELLA.seguir : ESTRELLA.abrir;
    if (nave) {
      verLuz.textContent = guiaNave.luces[nave.luz()];
      verNave.textContent = talla === guiaNave.piezas.length - 1 ? guiaNave.otro
        : siguienteTalla === 0 ? guiaNave.ver : guiaNave.siguiente;
    } else if (enPlaza) verNave.textContent = guiaNave.entrar;
    const felo = sebo ? pasosFelo() : undefined;
    const desdeLaLaja = detalle?.tema === 'sebo' && detalle.motivo === 'laja';
    remar.hidden = !sebo || !datosPartida || !!casaActual || (!!dialogo.length && !desdeLaLaja);
    if (!remar.hidden) {
      remar.title = FELO.detalles;
      remar.textContent = felo?.estado === 'completada' ? FELO.practicar
        : felo?.estado !== 'activa' || !felo.paso ? FELO.buscar
        : felo.paso === 2 ? FELO.entrega : datosPartida?.partida.barquilla || felo.progreso ? FELO.volver : FELO.jugar;
    }
    const pasos = julan ? pasosTizon() : undefined;
    const entregado = pasos?.estado === 'completada';
    const listoJulan = paginaPendiente(pasos) === DIBUJOS.length && !entregado;
    const dibujando = pasos?.estado === 'activa' && pasos.paso === 1;
    tizon.hidden = !julan || !datosPartida || !!dialogo.length || (!museo && entregado);
    if (!tizon.hidden) {
      tizon.textContent = entregado ? TIZON.repetir : listoJulan ? TIZON.terraza
        : !museo ? TIZON.buscar : !dibujando ? TIZON.hablar
        : datosPartida?.partida.trazado || pasos.progreso ? TIZON.seguir : TIZON.dar;
      tizon.title = entregado ? TIZON.titulo : listoJulan ? TIZON.entrega : dibujando ? TIZON.encargo : TIZON.entrada;
    }
    escalera.hidden = !museo || !!dialogo.length;
    anterior.hidden = siguiente.hidden = !enVitrina;
    if (expositor) {
      escalera.textContent = museo.piso() ? JULAN.subir : JULAN.bajar;
      recoger.textContent = expositor.abrir;
    }
    if (jameos) {
      verJameito.hidden = !datosPartida || (!!dialogo.length && detalle?.motivo !== 'jameito');
      verJameito.textContent = !detalle ? SOMBRAS.paseo : dibujoNira() ? SOMBRAS.practicar
        : datosPartida?.partida.jameito ? SOMBRAS.reanudar : SOMBRAS.jugar;
      marca.visible = !detalle;
      const destino = siguienteJameo();
      const objetivo = destino?.detalle?.motivo;
      andarHastaParada.textContent = !destino ? JAMEOS.guia
        : objetivo === 'chico' ? detalle ? JAMEOS.volver : JAMEOS.paseo
        : objetivo === 'lago' ? detalle ? JAMEOS.empezar : JAMEOS.ver
        : objetivo === 'cofre' ? JAMEOS.abrir : JAMEOS.seguir;
    } else if (rambleta) {
      verSol.hidden = !datosPartida || detalle?.motivo !== 'aguja';
      if (!verSol.hidden) {
        const turno = datosPartida ? turnoTeide(datosPartida.partida) : 'galerias';
        andarHastaParada.hidden = turno === 'galerias';
        const punto = datosPartida?.partida.disco;
        verSol.textContent = turno === 'guayota' ? GUAYOTA.abrir : turno === 'amanecer' ? GUAYOTA.hablar
          : turno === 'recuerdo' ? GUAYOTA.volver : conSol() ? DISCO.vuelta
          : punto ? DISCO.reanudar(punto.sala) : DISCO.pedestal;
      }
      verAguja.hidden = !datosPartida || (!!dialogo.length && detalle?.motivo !== 'aguja');
      verAguja.textContent = detalle ? AGUJA.leer : AGUJA.ir;
      const c = detalle?.cabina;
      verCabina.hidden = !!dialogo.length && !c;
      verCabina.textContent = !c ? TEIDE.cabina : dialogo.length > 1 ? TEIDE.viajar
        : quieta ? TEIDE.pasos : c.pausa ? TEIDE.reanudar : TEIDE.pausa;
      andarHastaParada.textContent = !detalle ? TEIDE.empezar : detalle.motivo === 'aguja' ? GUAYOTA.salas
        : detalle.motivo === 'viejo' ? TEIDE.volver : TEIDE.seguir;
    } else if (hilario) {
      const c = detalle?.cuervo;
      verGuagua.hidden = !datosPartida || (!!dialogo.length && detalle?.motivo !== 'guagua');
      verGuagua.textContent = !detalle ? ALISIOS.ir : conBillete() ? ALISIOS.repetir
        : datosPartida?.partida.alisios ? ALISIOS.seguir : ALISIOS.jugar;
      verCuervo.hidden = !!dialogo.length && !c;
      verCuervo.textContent = !c ? HILARIO.ave : dialogo.length > 1 ? HILARIO.escuchar
        : quieta ? HILARIO.postura : c.pausa ? HILARIO.volar : HILARIO.parar;
      if (c && dialogo.length === 1) dialogo[0] = quieta ? HILARIO.poses[c.pose] : HILARIO.paradas[5].reverso;
      const motivo = proximaParada().detalle?.motivo;
      andarHastaParada.textContent = motivo === 'mirador' ? HILARIO.alFrasco
        : motivo === 'guagua' ? HILARIO.guiar : motivo === 'cuervo' ? HILARIO.veAlAve : !detalle ? HILARIO.empezar
        : motivo === 'vapor' ? HILARIO.volver : HILARIO.seguir;
    } else if (surValverde || estaca || tacoron || pozo || pena || reyes || garoe || sabinar) {
      const paso = playas ? proximaPlaya() : bonanza ? proximoRoque() : timijiraque ? proximoTimijiraque() : estaca ? proximaEstaca() : tacoron ? proximoTacoron() : pozo ? proximoPozo() : pena ? proximaPena() : reyes ? proximaErmita() : garoe ? proximoGaroe() : proximaSabina();
      andarHastaParada.textContent = paso.atajo;
      andarHastaParada.title = PASEO_SABINAR.siguiente + ' ' + paso.nombre;
    } else if (vega) {
      const paso = proximaVega();
      andarHastaParada.textContent = paso.atajo;
      andarHastaParada.title = VEGA.viaje + ' ' + paso.nombre;
    } else if (azul) {
      const paso = proximoCharco();
      andarHastaParada.textContent = paso.atajo;
      andarHastaParada.title = PASEO_AZUL.siguiente + ' ' + paso.nombre;
    } else if (barba) {
      const cala = proximaCala();
      andarHastaParada.textContent = cala.atajo;
      andarHastaParada.title = PASEO_BARBA.proxima + ' ' + cala.nombre;
    } else if (!andarHastaParada.hidden) {
      const paseo = sebo ? SEBO : JULAN;
      andarHastaParada.textContent = quienHabla === paseo.paradas[0].nombre ? paseo.empezar
        : quienHabla === paseo.paradas.at(-1)?.nombre ? sebo ? SEBO.cerrar : JULAN.volver : paseo.seguir;
    }
    const alFinal = quienHabla === ESPIGON.paradas.at(-1)?.nombre;
    const conGraja = detalle?.tema === 'graja';
    const conMaletin = detalle?.tema === 'buscador';
    const irASelene = conMaletin && conLente() && misionLente() !== 'completada';
    const irAlMaletin = roque && !casaActual && !dialogo.length && !conLente() && misionLente() === 'activa';
    buscador.hidden = !datosPartida || (!irAlMaletin && !conMaletin);
    if (!buscador.hidden) buscador.textContent = irAlMaletin ? SELENE.seguir : conLente() ? SELENE.repetir
      : datosPartida?.partida.buscador ? SELENE.retomar : SELENE.mirar;
    verGraja.hidden = !roque || !dialogo.length || !alFinal;
    andarEspigon.hidden = !roque || !dialogo.length || (!irASelene && !conGraja && quienHabla !== ESPIGON.cumbre && detalle?.tema !== 'espigon-roque');
    if (!andarEspigon.hidden) {
      andarEspigon.textContent = irASelene ? misionLente() === 'activa' ? SELENE.volver : SELENE.contar
        : quienHabla === ESPIGON.cumbre ? ESPIGON.empezar
        : alFinal || conGraja ? ESPIGON.volver : ESPIGON.siguiente;
    }
    if (enGeologia()) {
      construir.disabled = pesando;
      construir.textContent = conCasa() ? OBRA.ver : datosPartida?.partida.mamposteria?.length ? OBRA.continuar : OBRA.construir;
      vecina.textContent = BALANZA.hablar;
      recoger.textContent = pesando ? BALANZA.pesando : ensayo === 'sujeta' ? BALANZA.soltar : BALANZA.mover;
    }
    vecina.hidden = !conVecina() || !!dialogo.length;
    irAMaquinas.hidden = !enColeccion() || !!dialogo.length;
    vapor.hidden = irAMaquinas.hidden || !conVapor();
    if (enColeccion()) {
      recoger.textContent = conPostal() ? COLECCION.abrir : COLECCION.ver;
      irAMaquinas.textContent = conCampana() ? CORREO.otra : datosPartida?.partida.correo ? CORREO.continuar : CORREO.jugar;
    }
    if (enChachi()) {
      vecina.textContent = MIREYA.hablar;
      const turno = datosPartida?.partida.arepas;
      recoger.textContent = turno && turno.pedido < PEDIDOS.length ? MIREYA.seguir : conReceta() ? MIREYA.otra : MIREYA.jugar;
    }
    if (enBar()) {
      vecina.textContent = TINO.hablar;
      recoger.textContent = datosPartida?.partida.domino?.jugadas.length ? TINO.seguir : conDomino() ? TINO.otra : TINO.jugar;
    }
    if (enMudada()) {
      vecina.textContent = MUDADA.hablar;
      recoger.textContent = conCamion() ? MUDADA.repetir : datosPartida?.partida.mudada ? MUDADA.continuar : MUDADA.abrir;
    }
    if (enBuceo()) {
      vecina.textContent = FOTOSUB.hablar;
      recoger.textContent = tieneAlbum() ? FOTOSUB.ver : FOTOSUB.abrir;
    }
    if (queseria()) {
      vecina.textContent = QUESERIA.rosa;
      recoger.textContent = (conCalco() ? OFICIOS.practicar + ' · ' : '') + QUESERIA.trabajo;
    }
    if (oficio) vecina.textContent = `${t.hablar} ${OFICIOS[oficio].vecina.split(',')[0]}`;
    if (oficio) recoger.textContent = (listo ? OFICIOS.practicar + ' · ' : '') + OFICIOS[oficio].titulo;
    else if (id) recoger.textContent = `${CUADERNO.recuerdos[id] ? CUADERNO.ver : CUADERNO.recoger} · ${nombreObjeto(id)}`;
    root.classList.toggle('leyendo', dialogo.length > 0);
    root.classList.toggle('museo', !!museo);
    root.classList.toggle('observando', !!detalle || !lola.hidden);
    root.classList.toggle('de-paseo', !escaparate && !casaActual && !dialogo.length && !detalle && lola.hidden);
    if (!dialogo.length) hablante = undefined;
    const enBocadillo = !!hablante;
    root.classList.toggle('dialogo-en-bocadillo', enBocadillo);
    bocadillo.hidden = !enBocadillo;
    if (enBocadillo) {
      nombreBocadillo.textContent = quienHabla;
      textoBocadillo.textContent = dialogo[0];
      siguienteBocadillo.hidden = dialogo.length < 2;
    }
    const enBosque = pueblo === 'garajonay', enValle = pueblo === 'betancuria';
    titulo.textContent = dialogo.length && !enBocadillo
      ? quienHabla
      : casaActual
        ? expositor?.titulo ?? casaActual.nombre
        : personaje
          ? gato?.deViaje ? BIZCOCHO.viaje : gato?.enCasa || gato?.vuelve ? BIZCOCHO.aCasa : personaje.encargo
          : enBosque ? SILBO.titulo : enValle ? QUESERIA.titulo : plano.sitio
            ? zona
            : guia.muelle;
    titulo.classList.toggle('localidad', titulo.textContent === nombre.textContent);
    parrafo.textContent =
      (enBocadillo ? undefined : dialogo[0]) ??
      (casaActual
        ? pan ? OBRADOR.inicio : nave ? guiaNave.inicio : expositor ? listoJulan ? TIZON.entrega : dibujando ? TIZON.encargo : expositor.pista
          : casaActual.interior === 'colmo' ? id ? GUINEA.hogar : GUINEA.hogarVisto
          : enChachi() ? conReceta() ? MIREYA.hecho : MIREYA.bar
          : enBar() ? conDomino() ? TINO.listo : TINO.bar
          : enGeologia() ? resultadoPesada()
          : enColeccion() ? conPostal() ? COLECCION.postal : COLECCION.buscar
          : enMudada() ? conCamion() ? MUDADA.hecho : MUDADA.mesa
          : enBuceo() ? tieneAlbum() ? FOTOSUB.logro : FOTOSUB.mesa
          : queseria() ? conCalco() ? objetivo() : QUESERIA.mesa : oficio ? listo ? (objetivo() || OFICIOS.listo) : OFICIOS[oficio].inicio : guia.enCasa
        : personaje
          ? gato?.pista || objetivo() || personaje.buscar
          : enBosque ? objetivo() || SILBO.buscar : enValle ? objetivo() || QUESERIA.buscar : rastroActivo && objetivo()
            ? objetivo()
            : julan ? listoJulan ? TIZON.entrega : dibujando ? TIZON.encargo : JULAN.bienvenida
            : barba ? pos.x < -67 ? PASEO_BARBA.venir : PASEO_BARBA.bienvenida
            : sebo ? SEBO.bienvenida
            : playas ? PASEO_PLAYAS.bienvenida
            : bonanza ? PASEO_BONANZA.bienvenida
            : timijiraque ? PASEO_TIMIJIRAQUE.bienvenida
            : estaca ? PASEO_ESTACA.bienvenida
            : tacoron ? PASEO_TACORON.bienvenida
            : pozo ? PASEO_POZO.bienvenida
            : pena ? PASEO_PENA.bienvenida
            : reyes ? pos.z < -29.8 ? PASEO_REYES.llegadaSabinar
              : pos.x < -24 && pos.z > 5 ? PASEO_REYES.llegadaOrchilla : PASEO_REYES.bienvenida
            : garoe ? PASEO_GAROE.bienvenida
            : sabinar ? PASEO_SABINAR.bienvenida
            : azul ? PASEO_AZUL.bienvenida
            : joapira ? PASEO_JOAPIRA.bienvenida
            : guinea ? GUINEA.bienvenida
            : pueblo === 'el-tamaduste' ? TAMADUSTE.bienvenida
              : litoral ? zona === GOLFO.salmor.nombre ? GOLFO.cruceSalmor
                : zona === GOLFO.maceta ? GOLFO.vuelta : zona === GOLFO.hotel
                ? conDulces() && !conPapel() ? MERIENDA.fachada : conManifiesto() ? GOLFO.cargado : GOLFO.salida : GOLFO.travesia
              : pueblo === 'la-restinga' && !tieneAlbum() ? FOTOSUB.buscar
              : roque ? ESPIGON.entrada
              : barrio.casas.length ? guia.explorar : guia.recorrer);
    accion.textContent = enVitrina ? JULAN.dejar : dialogo.length
      ? dialogo.length === 1
        ? t.cerrar
        : t.seguir
      : casaActual
        ? nave ? guiaNave.salir : museo ? JULAN.salir : guia.puerta
        : i >= 0
          ? i === indiceGato ? BIZCOCHO.casa : lugares[i].nombre
          : hablarCon && !enFaena && !objetivo()
            ? hablarCon
            : textoLugares;
    if (dialogo.length && document.activeElement === selector) accion.focus();
    selector.disabled = !!dialogo.length;
    if (sendero) {
      sendero.hidden = !!dialogo.length || !!casaActual;
      actualizarSendero();
    }
    if (enBocadillo) medirBocadillo();
    medirToque = enBuceo() || ((estaca || pozo || pena || reyes || roque) && !!casaActual) || ajustarDetalle() || !verCoro.hidden || !verNorte.hidden;
    if (tramo) {
      pistaTramo.textContent = tramo.objetivo();
      botonTramo.hidden = pistaTramo.hidden = !!casaActual;
      botonTramo.disabled = !!dialogo.length;
    }
  }
  function ir(p: PuntoPuerto, luego?: () => void) {
    ruta = rutaPuerto(pos, p, pueblo);
    alLlegar = ruta.length ? luego : undefined;
  }
  function visitar(i: number, despues?: () => void) {
    if (dialogo.length || casaActual || !lugares[i] || !disponible(i)) return;
    if (gato && i === indiceGato && !gato.pista) {
      visitar(indicePersona);
      return;
    }
    const l = lugares[i];
    if (azul) destinoPaseo = l.nombre === AZUL.polar.nombre || l.nombre === AZUL.arco.nombre ? l.nombre : undefined;
    if (sendero) destinoPaseo = l.nombre === GOLFO.hotel || l.nombre === GOLFO.maceta ? l.nombre : undefined;
    const activar = () => {
      destinoPaseo = undefined;
      if (!disponible(i)) return;
      l.activar();
      despues?.();
    };
    if (cercano() === i && !l.pisar) {
      // Si se interactúa durante el último paso, descartar también la
      // acción de llegada. De otro modo se repetía al cerrar el diálogo.
      ruta = [];
      alLlegar = undefined;
      activar();
    } else ir(l.punto, activar);
  }
  function limpiarInterlocutor() {
    hablante = undefined;
    retratos?.remove();
    retratos = undefined;
  }
  function cerrarDialogo() {
    pararRepique();
    if (obrador >= 0) {
      obrador = -1;
      angulo = giroPan;
      jugador.visible = true;
      sol.shadow.needsUpdate = true;
      teclas.clear();
    }
    if (talla >= 0) {
      talla = -1;
      angulo = giroNave;
      jugador.visible = true;
      sol.shadow.needsUpdate = true;
      teclas.clear();
    }
    const volverMesa = enVitrina;
    enVitrina = false;
    if (vistaAnterior) {
      teclas.clear();
      angulo = vistaAnterior.angulo;
      distancia = vistaAnterior.distancia;
      detalle = vistaAnterior = giroRincon = undefined;
      if (camara.view?.enabled) camara.clearViewOffset();
      if (luzAntesDeLaVisita !== undefined) {
        iluminar(luzAntesDeLaVisita);
        luzAntesDeLaVisita = undefined;
      }
      jugador.visible = !escaparate;
      sol.shadow.needsUpdate = true;
      encuadrar();
    }
    dialogo = [];
    juntoAPilas = undefined;
    limpiarInterlocutor();
    npcRincon = undefined;
    const fin = finDialogo;
    finDialogo = undefined;
    fin?.();
    entregar();
    refrescar();
    if (volverMesa) recoger.focus({ preventScroll: true });
  }
  function interactuar() {
    if (dialogo.length === 1) {
      cerrarDialogo();
      return;
    }
    if (dialogo.length) {
      dialogo.shift();
      if (detalle && dialogo[0] !== REPARTO.jiron && (detalle.tema !== 'gran-telescopio' || dialogo.length === 1)) {
        if ((azul && detalle.motivo === 'polar') || detalle.tema === 'linterna' || detalle.tema === 'faro-maspalomas' || detalle.tema === 'gran-telescopio') {
          luzAntesDeLaVisita = destinoLuz;
          iluminar(1);
        }
        const cola = detalle.segunda;
        if (movimientoReducido.matches || (pausaConP && detalle.vuelo)) angulo = cola;
        else giroRincon = angulo + Math.atan2(Math.sin(cola - angulo), Math.cos(cola - angulo));
      }
      refrescar();
      return;
    }
    if (casaActual) {
      volverCalle();
      return;
    }
    const i = cercano();
    if (i >= 0) visitar(i);
    else if (pastor.visible && !enFaena && !objetivo()) visitar(indicePersona);
    else {
      selector.focus();
      try {
        selector.showPicker();
      } catch {
        /* El select conserva su control nativo. */
      }
    }
  }
  function abrirMenu() {
    if (!oirRepique.hidden) {
      pararRepique();
      refrescar();
    }
    teclas.clear();
    gestos.cancelar();
    dedoVuelo = undefined;
    if (anteElMolino()) callar?.();
    const lava = menu.querySelector<HTMLButtonElement>('[data-accion="lava"]');
    if (lava) lava.hidden = !!aula?.plaza;
    menu.showModal();
  }
  root.addEventListener(
    'click',
    (e) => {
      const boton = (e.target as HTMLElement).closest('button')?.dataset.accion;
      if (menu.open && boton && boton !== 'luz' && boton !== 'pantalla') menu.close();
      switch (boton) {
        case 'menu':
          abrirMenu();
          break;
        case 'lava':
          if (datosPartida && !aula?.plaza) {
            const { partida, sonido, salidaSilbo } = datosPartida;
            iniciar(() => import('./lava/juego'), ({ abrirGalerias }) =>
              abrirGalerias(root, paraPasear(partida), sonido, salidaSilbo));
          }
          break;
        case 'aula':
          if (datosPartida) {
            const { partida, guardar, sonido } = datosPartida;
            const libre = !casaActual && !dialogo.length && !lance;
            if (aula) trabajo = aula.abrir(libre);
            else trabajo = cargarJuego(abort.signal, () => import('./aula/sala'), ({ prepararAula }) => {
              aula = prepararAula(root, exterior, pueblo, jugador, partida, () => {
                guardar();
                sonido(true);
              }, r => ir(r), abort.signal, estilo => {
                vestir?.(estilo);
                sol.shadow.needsUpdate = true;
              }, guardar);
              trabajo = aula.abrir(libre, datosPartida.grupo);
            });
          }
          break;
        case 'postales':
          if (datosPartida) trabajo = abrirPostales(root, datosPartida.partida, datosPartida.guardar);
          break;
        case 'viajero':
          if (datosPartida && vestir) {
            const { partida, guardar } = datosPartida;
            iniciar(() => import('./vestidor'), ({ abrirVestidor }) => abrirVestidor(root, partida, () => {
              if (!aula?.plaza) vestir(paraPasear(partida));
              sol.shadow.needsUpdate = true;
              guardar();
            }, aula));
          }
          break;
        case 'misi':
          visitar(indiceGato);
          break;
        case 'cuervo':
          seguirAlCuervo();
          break;
        case 'graja':
          irALaGraja();
          break;
        case 'cernicalo':
          observarAve();
          break;
        case 'pausa-ave':
          detenerAve();
          break;
        case 'merienda':
          repartirEnElMuelle();
          break;
        case 'volar-pena':
          volarEnLaPena();
          break;
        case 'luz-caleta':
          iluminarCaleta();
          break;
        case 'mapa-sal':
          irASalinas();
          break;
        case 'salinas':
          entrarSalinas();
          break;
        case 'plata':
          volarEnBonanza();
          break;
        case 'bajon':
          zarparBajon();
          break;
        case 'gotas':
          seguirNiebla();
          break;
        case 'flete':
          llevarCarga();
          break;
        case 'gueldes':
          nadarEnTacoron();
          break;
        case 'coplas':
          contestarANela();
          break;
        case 'quesadillas':
          cocinarConDacil();
          break;
        case 'pupitre':
          alinearEstrella();
          break;
        case 'carmen':
          visitarNave();
          break;
        case 'sol-carmen':
          cambiarLuzNave();
          break;
        case 'barquilla':
          jugarBarquilla();
          break;
        case 'sol':
          jugarSol();
          break;
        case 'aguja':
          girarAguja();
          break;
        case 'cabina':
          seguirCabina();
          break;
        case 'aguada':
          irAlAljibe();
          break;
        case 'marea':
          cambiarMarea();
          break;
        case 'picoteo':
          jugarCaminero();
          break;
        case 'brega':
          irAlTerrero();
          break;
        case 'coro':
          tocarTrio();
          break;
        case 'norte':
          verCartaDelNorte();
          break;
        case 'cesteria':
          irANisa();
          break;
        case 'azul':
          cruzarAzul();
          break;
        case 'joapira':
          subirJoapira();
          break;
        case 'obrador':
          irAlPan();
          break;
        case 'hornada':
          panDeLena();
          break;
        case 'domingo':
          cajaDeSaro();
          break;
        case 'ronda':
          sonarConLosCanes();
          break;
        case 'tranvia':
          subirAlTranvia();
          break;
        case 'alisios':
          subirALaGuagua();
          break;
        case 'jameito':
          bajarAlLago();
          break;
        case 'tizon':
          buscarTizon();
          break;
        case 'centro':
          irAlCentro();
          break;
        case 'escalera':
          cambiarPlanta();
          break;
        case 'anterior':
        case 'siguiente':
          if (enVitrina) verMuestra(boton === 'anterior' ? -1 : 1);
          break;
        case 'julan':
          seguirRecorrido();
          break;
        case 'espigon':
          irPorElLomo();
          break;
        case 'construir':
          jugarCasa();
          break;
        case 'vapor':
          verVapor();
          break;
        case 'correo':
          jugarCorreo();
          break;
        case 'libro':
          leerLibro();
          break;
        case 'buscador':
          mirarCielo();
          break;
        case 'reparto':
          jugarReparto();
          break;
        case 'hilera':
          jugarHilera();
          break;
        case 'linterna':
          jugarLinterna();
          break;
        case 'grave':
        case 'aguda':
          pulsarCampana(boton === 'grave' ? 0 : 1);
          break;
        case 'repique':
          tocarRepique();
          break;
        case 'deshacer':
          borrarGolpe();
          break;
        case 'reloj':
          jugarReloj();
          break;
        case 'tubo':
          jugarTubo();
          break;
        case 'solana':
          jugarSolana();
          break;
        case 'rafagas':
          fotosDeSalmor();
          return;
        case 'pardelas':
          volarConPardelas();
          return;
        case 'nadar':
          nadarEnLaMaceta();
          return;
        case 'colada':
          jugarColada();
          return;
        case 'bajamar':
          jugarBajamar();
          break;
        case 'accion':
          interactuar();
          break;
        case 'sendero': {
          if (!sendero || dialogo.length || casaActual) break;
          accion.focus({ preventScroll: true });
          if (ruta.length) {
            ruta = [];
            alLlegar = undefined;
          } else {
            const destino = haciaPuntas() ? GOLFO.hotel : GOLFO.maceta;
            visitar(lugares.findIndex(l => l.nombre === destino));
          }
          actualizarSendero();
          break;
        }
        case 'mapa':
          salir();
          break;
        case 'lugares':
          sugerirLugar(pueblo);
          break;
        case 'vecina':
          pedirConsejo();
          break;
        case 'recoger':
          recogerObjeto();
          break;
        case 'inventario':
        case 'misiones':
          teclas.clear();
          ruta = [];
          alLlegar = undefined;
          cuaderno?.abrir(boton);
          break;
        case 'tramo':
          if (indiceTramo >= 0) visitar(indiceTramo);
          break;
        case 'luz': {
          luzAntesDeLaVisita = undefined;
          iluminar(1 - destinoLuz);
          break;
        }
        case 'ritmo':
          correr = !correr;
          root.querySelector('[data-accion="ritmo"]')!.setAttribute('aria-pressed', String(correr));
          break;
        case 'izq':
          giroRincon = undefined;
          angulo -= Math.PI / 8;
          break;
        case 'der':
          giroRincon = undefined;
          angulo += Math.PI / 8;
          break;
        case 'menos':
          acercar(distancia + 3);
          break;
        case 'mas':
          acercar(distancia - 3);
          break;
      }
    },
    opts,
  );
  const ray = new T.Raycaster(),
    suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
  // En lo que dura un toque, el guincho o el vencejo ya han pasado.
  // Se elige al posar el dedo y solo se visita al soltarlo sin arrastrar.
  const vuelo = villa ? barrio.rincones.find(r => r.detalle?.tema === 'vencejo') : undefined;
  const indiceVuelo = vuelo ? lugares.findIndex(l => l.punto === vuelo) : -1;
  const aveMovil = playas ? PLAYAS.vuelvepiedras : bonanza ? BONANZA.charran : timijiraque ? TIMIJIRAQUE.vencejo : garoe ? GAROE.herrerillo : tacoron ? TACORON.guincho : reyes ? REYES.tabobo : undefined;
  const indiceAve = aveMovil ? lugares.findIndex(l => l.nombre === aveMovil.nombre) : indiceVuelo;
  const otroAnimal = timijiraque ? lugares.findIndex(l => l.nombre === TIMIJIRAQUE.lagarto.nombre) : garoe ? lugares.findIndex(l => l.nombre === GAROE.rana.nombre) : -1;
  let dedoVuelo: { id: number; hacer: () => void } | undefined;
  const gestos = new GestosPaseo();
  /** Distancia de la cámara, dentro de lo que permite el lugar. */
  function acercar(nueva: number) {
    distancia = casaActual ? T.MathUtils.clamp(nueva, 21, 33) : T.MathUtils.clamp(nueva, garoe && !detalle ? MINIMA_GAROE : 16, grande ? 58 : 42);
  }
  function cancelarDedo(e: PointerEvent) {
    gestos.soltar(e, distancia);
    if (e.pointerId === dedoVuelo?.id) dedoVuelo = undefined;
    canvas.style.cursor = CURSOR.andar;
  }
  canvas.addEventListener('pointercancel', cancelarDedo, opts);
  canvas.addEventListener('lostpointercapture', cancelarDedo, opts);
  window.addEventListener('blur', () => {
    gestos.cancelar();
    dedoVuelo = undefined;
    canvas.style.cursor = CURSOR.andar;
  }, opts);
  // La rueda del ratón también acerca y aleja.
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      acercar(distancia * Math.exp(e.deltaY * 0.0015));
    },
    { ...opts, passive: false },
  );
  // Safari en el iPhone amplía la página entera con el pellizco si no se le para.
  root.addEventListener('gesturestart', (e) => e.preventDefault(), opts);
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      const unico = gestos.tocar(e, distancia, dialogo, casaActual);
      dedoVuelo = undefined;
      if (!unico || indiceAve < 0) return;
      const { indice, hacer } = apuntar(e);
      if (hacer && (indice === indiceAve || (otroAnimal >= 0 && indice === otroAnimal) || hacer === observarAve))
        dedoVuelo = { id: e.pointerId, hacer };
    },
    opts,
  );
  /** Lo que hay bajo el puntero: el gesto del cursor y lo que hará el clic, como en una aventura gráfica. */
  function apuntar(e: PointerEvent): { gesto: Gesto; hacer?: () => void; indice?: number } {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camara,
    );
    if (dialogo.length) {
      if (enVitrina) {
        const centro = enMuseo()?.centro(camara) ?? .5;
        return { gesto: 'usar', hacer: () => verMuestra(e.clientX < rect.left + rect.width * centro ? -1 : 1) };
      }
      if (!leer.hidden && ray.intersectObjects(casetas, false).length) return { gesto: 'usar', hacer: leerLibro };
      if (!buscador.hidden && ray.intersectObjects(piezasMaletin, false).length) return { gesto: 'usar', hacer: mirarCielo };
      if (!repartir.hidden && (detalle?.tema === 'santa-maria'
        ? retalRosa && ray.intersectObject(retalRosa, false).length
        : ray.intersectObjects(piezasCarro, false).length)) return { gesto: 'usar', hacer: jugarReparto };
      if (!hilera.hidden && ray.intersectObjects(sillares, false).length) return { gesto: 'usar', hacer: jugarHilera };
      if (!linterna.hidden && lenteFaro && ray.intersectObject(lenteFaro, false).length)
        return { gesto: 'usar', hacer: jugarLinterna };
      if (!verCoro.hidden && ray.intersectObjects(bocaCoro, false).length)
        return { gesto: 'usar', hacer: () => tocarTrio() };
      if (!verNorte.hidden && polar && polar.visible) {
        const estrella = polar.getWorldPosition(new T.Vector3()).project(camara);
        const dx = (estrella.x + 1) * rect.width / 2 + rect.left - e.clientX;
        const dy = (1 - estrella.y) * rect.height / 2 + rect.top - e.clientY;
        if ((Math.abs(estrella.z) < 1 && (Math.hypot(dx, dy) <= 24 || ray.intersectObject(polar, false).length))
          || ray.intersectObjects(panelPolar, false).length)
          return { gesto: 'usar', hacer: () => verCartaDelNorte() };
      }
      if (!verCesto.hidden && detalle?.motivo === 'varas' && ray.intersectObjects(mimbres, false).length)
        return { gesto: 'usar', hacer: irANisa };
      if (!verAguada.hidden && ray.intersectObjects(brocal, false).length)
        return { gesto: 'usar', hacer: irAlAljibe };
      if (tacoron && !verCernicalo.hidden && detalle?.motivo !== 'guincho' && ray.intersectObjects(guincho, false).length)
        return { gesto: 'mirar', hacer: observarAve };
      if (!verEspejos.hidden && detalle?.tema === 'cantil' && ray.intersectObjects(frenteCaleta, false).length)
        return { gesto: 'usar', hacer: () => iluminarCaleta() };
      if (!verSalinas.hidden && anteElMolino() && ray.intersectObjects(aspasDelGolfo, false).length)
        return { gesto: 'usar', hacer: () => entrarSalinas() };
      if (!verSalinas.hidden && anteLaSalina() && ray.intersectObjects(mesaDeSal, false).length)
        return { gesto: 'usar', hacer: () => entrarSalinas() };
      if (!verNube.hidden && enLaGota() &&
        ray.intersectObjects(detalle?.motivo === 'hoja' ? lluviaGaroe : albercaGaroe, false).length)
        return { gesto: 'usar', hacer: () => seguirNiebla() };
      if (!verBanco.hidden && detalle?.motivo === 'banco' && ray.intersectObjects(bancoGueldes, false).length)
        return { gesto: 'usar', hacer: () => nadarEnTacoron() };
      if (reyes && !verCernicalo.hidden && detalle?.motivo !== 'tabobo' && ray.intersectObjects(tabobo, false).length)
        return { gesto: 'mirar', hacer: observarAve };
      if (!verBisbita.hidden && detalle?.motivo === 'ave' && ray.intersectObjects(bisbita, false).length)
        return { gesto: 'usar', hacer: () => jugarCaminero() };
      if (!verBrega.hidden && dialogo.length === 1 && detalle?.motivo === 'arena' &&
        ray.intersectObjects(arenaBrega, false).length) return { gesto: 'usar', hacer: irAlTerrero };
      if (!verFlete.hidden && talla === MESAS_ESTACION.length - 1 && enLaNave()?.elegir(ray) === talla)
        return { gesto: 'usar', hacer: () => llevarCarga() };
      if (!verTambor.hidden && enLaNave()?.elegir(ray) === talla)
        return { gesto: 'usar', hacer: () => contestarANela() };
      if (!verMoldes.hidden && enLaNave()?.elegir(ray) === talla)
        return { gesto: 'usar', hacer: () => cocinarConDacil() };
      if (!verPupitre.hidden && enLaNave()?.elegir(ray) === talla)
        return { gesto: 'usar', hacer: () => alinearEstrella() };
      if (obrador === 1 && !verPan.hidden && tahona()?.elegir(ray) === 1)
        return { gesto: 'usar', hacer: panDeLena };
      if (!verDomingo.hidden && dialogo.length === 1 && detalle &&
        ray.intersectObjects(mercados, false).some(h => h.object.userData.puesto === detalle?.motivo))
        return { gesto: 'usar', hacer: () => cajaDeSaro() };
      if (!oirRepique.hidden && detalle?.motivo === 'esfera' && esferaAntigua && ray.intersectObject(esferaAntigua, false).length)
        return { gesto: 'usar', hacer: tocarRepique };
      if (!grave.hidden) {
        const toque = ray.intersectObjects(campanas, false)[0];
        if (toque) return { gesto: 'usar', hacer: () => pulsarCampana(toque.object.userData.campana) };
        if (reyes || (caratula && !oirRepique.hidden)) {
          if (!reyes && caratula && ray.intersectObject(caratula, false).length) return { gesto: 'usar', hacer: tocarRepique };
          // Conserva una diana de 48 píxeles en los dos bronces aun con
          // el móvil en vertical. Un toque al aire no cierra el teclado.
          for (const cuerpo of campanas) {
            const punto = cuerpo.getWorldPosition(new T.Vector3());
            punto.y -= 0.354;
            punto.project(camara);
            const dx = (punto.x + 1) * rect.width / 2 + rect.left - e.clientX;
            const dy = (1 - punto.y) * rect.height / 2 + rect.top - e.clientY;
            if (Math.hypot(dx, dy) <= 24) return { gesto: 'usar', hacer: () => pulsarCampana(cuerpo.userData.campana) };
          }
          return { gesto: 'andar' };
        }
      }
      if (!reloj.hidden && esferaReloj && ray.intersectObject(esferaReloj, false).length)
        return { gesto: 'usar', hacer: jugarReloj };
      if (!tubo.hidden && ray.intersectObjects(cascos, false).length) return { gesto: 'usar', hacer: jugarTubo };
      return { gesto: 'andar', hacer: cerrarDialogo };
    }
    if (casaActual) {
      const punto = estaca ? tocarEstacion(ray.ray.origin, ray.ray.direction)
        : pena ? proyectarComedor(ray.ray.origin, ray.ray.direction)
        : ray.ray.intersectPlane(suelo, new T.Vector3());
      if (punto instanceof T.Vector3 && reyes && ray.ray.direction.y < -.001) {
        // Tras el arco, corregir la proyección por la altura de los dos escalones.
        const h = alturaInterior(punto.z, casaActual);
        if (h) punto.addScaledVector(ray.ray.direction, h / ray.ray.direction.y);
      }
      const visitaPan = tahona()?.elegir(ray) ?? -1;
      if (visitaPan >= 0) return { gesto: visitaPan === 0 ? 'hablar' : 'mirar', hacer: () => irAlPan(visitaPan) };
      const piezaCarmen = enLaNave()?.elegir(ray) ?? -1;
      if (piezaCarmen >= 0) return { gesto: 'mirar', hacer: () => visitarTalla(piezaCarmen) };
      if (!tizon.hidden && enMuseo()?.tizon(ray)) return { gesto: 'usar', hacer: buscarTizon };
      if (enMuseo()?.escalera(ray)) return { gesto: 'usar', hacer: cambiarPlanta };
      if (enColeccion()) {
        if (habitacion.objeto.visible && ray.intersectObject(habitacion.objeto, true).length)
          return { gesto: 'usar', hacer: () => verVapor() };
        if (habitacion.campana.visible && ray.intersectObject(habitacion.campana, true).length)
          return { gesto: 'usar', hacer: jugarCorreo };
        const vitrinas = habitacion.vitrinas.children;
        const toque = ray.intersectObjects(vitrinas, true)[0];
        if (toque) {
          let o = toque.object;
          while (o.parent && o.parent !== habitacion.vitrinas) o = o.parent;
          const pieza = PIEZAS[vitrinas.indexOf(o)];
          return { gesto: 'usar', hacer: () => examinar(pieza) };
        }
      }
      if (enBuceo()) {
        if (!verBajon.hidden && ray.intersectObject(habitacion.submarino, true).length)
          return { gesto: 'usar', hacer: () => zarparBajon() };
        const indice = habitacion.fotos.children.findIndex(o => ray.intersectObject(o, true).length > 0);
        if (indice >= 0) return { gesto: 'usar', hacer: () => fotografia(indice) };
      }
      if (conVecina() && ray.intersectObject(habitacion.vecino, true).length)
        return { gesto: 'hablar', hacer: pedirConsejo };
      if (enChachi() && habitacion.objeto.visible && ray.intersectObject(habitacion.objeto, true).length)
        return { gesto: 'usar', hacer: verReceta };
      if (enBar() && habitacion.objeto.visible && ray.intersectObject(habitacion.objeto, true).length)
        return { gesto: 'usar', hacer: jugarDomino };
      if (enGeologia() && ray.intersectObject(habitacion.objeto, true).some(({ object }) => object.parent?.visible))
        return { gesto: 'usar', hacer: jugarCasa };
      if (conMesa() && ray.intersectObject(habitacion.mesa, true).length)
        return { gesto: 'usar', hacer: recogerObjeto };
      if (objetoDisponible() && ray.intersectObjects(habitacion.objeto.children).some(({ object }) => object.visible))
        return { gesto: 'usar', hacer: recogerObjeto };
      if (!punto || !sueloInterior(punto.x, punto.z, casaActual)) return { gesto: 'andar' };
      const puerta = enPuertaInterior(punto.x, punto.z);
      return {
        gesto: puerta ? 'salir' : 'andar',
        hacer: () => {
          ruta = enLaNave() ? rutaNave(pos, punto) : [{ x: 0, z: pos.z }, { x: 0, z: punto.z }, punto];
          alLlegar = puerta ? volverCalle : undefined;
        },
      };
    }
    const punto = tocarPaseo(ray.ray.origin, ray.ray.direction, pueblo, camara.far,
      surValverde || litoral || orchilla || roque || plano.sitio === 'restinga' || costasAltas || plano.sitio === 'tamaduste' || chinijo || jameos || hilario || rambleta || medianias ? (x, y, z) => paredRecortada(camara, pos, new T.Vector3(x, y, z), apertura, teror || joapira || barba || azul || surValverde || estaca || tacoron || pozo || pena || reyes || garoe || sabinar || vega) : undefined);
    const elegido = ray.intersectObjects(
      [...fachadas, ...relieves, ...(pardelas?.g.visible && !verPardelas.hidden ? [pardelas.g] : []),
        ...(chispa?.grupo.visible && datosPartida?.partida.chispa === undefined ? [chispa.grupo] : []),
        ...(barquilla?.visible && !remar.hidden ? [barquilla] : []), ...(indiceBarco >= 0 && barcos[0]?.visible ? [barcos[0]] : []),
        ...senales.filter(s => s.visible && s.material.opacity > 0.35), ...(pastor.visible && !enFaena ? [pastor] : [])],
      true,
    ).find(hit => (hit.object !== retalRosa || hit.object.visible)
      && (hit.object.userData.sinRecorte || (!fachadas.includes(hit.object as T.Mesh) && !aRincon.has(hit.object))
        || !paredRecortada(camara, pos, hit.point, apertura, teror || joapira || barba || azul || surValverde || estaca || tacoron || pozo || pena || reyes || garoe || sabinar || vega)));
    // Tocar al viajero no activa la puerta que hay justo a su espalda.
    const propio = ray.intersectObject(jugador, true).find(hit => hit.object.visible);
    if (propio && (!elegido || propio.distance <= elegido.distance)) return { gesto: 'andar' };
    // Evita pulsar un cartel o una puerta al otro lado de un desnivel.
    const objeto = elegido && (!punto || elegido.distance <= punto.distancia + 0.06) ? elegido.object : null;
    // Mirando desde el mar, la espuma elevada puede pasar por delante
    // de los últimos centímetros de arena aunque nunca llegue a pisarlos.
    if (timijiraque && objeto && punto && lugares[aRincon.get(objeto)!]?.nombre === TIMIJIRAQUE.ola.nombre
      && transitable(punto.x, punto.z, pueblo)) return { gesto: 'andar', hacer: () => ir(punto) };
    for (let obj: T.Object3D | null = objeto; obj; obj = obj.parent) {
      if (obj === chispa?.grupo) return { gesto: 'mirar', hacer: () => visitar(lugares.findIndex(l => l.punto === playaChispa)) };
      if (obj === pardelas?.g) return { gesto: 'mirar', hacer: volarConPardelas };
      if (obj === barquilla) return { gesto: 'usar', hacer: jugarBarquilla };
      const i = aRincon.get(obj) ?? fachadas.indexOf(obj as T.Mesh);
      const cartel = senales.indexOf(obj as T.Sprite);
      const indice =
        i >= 0
          ? i
          : cartel >= 0
            ? carteles[cartel].indice
            : obj === barcos[0]
              ? indiceBarco
              : obj === pastor
                ? indicePersona
                : -1;
      if (indice >= 0) return { indice, gesto: lugares[indice].gesto, hacer: () => visitar(indice) };
    }
    if (!punto) return { gesto: 'andar' };
    if (litoral && escaleraHotel(punto.x, punto.z) && transitable(punto.x, punto.z, pueblo))
      return { gesto: 'andar', hacer: () => ir(punto) };
    // En el jable ya reciben el toque los azulejos y los relieves.
    // Conservar libre el paso entre la bicicleta y la playa.
    let rincon = -1, minimo = rambleta || hilario || chinijo || jameos ? 0 : 1.3;
    lugares.forEach((l, i) => {
      if ((l.gesto !== 'mirar' && l.nombre !== GOLFO.pescante) || !disponible(i)) return;
      const distancia = Math.hypot(punto.x - l.punto.x, punto.z - l.punto.z);
      if (distancia < minimo) { rincon = i; minimo = distancia; }
    });
    if (rincon >= 0) return { gesto: lugares[rincon].gesto, hacer: () => visitar(rincon) };
    return transitable(punto.x, punto.z, pueblo) ? { gesto: 'andar', hacer: () => ir(punto) } : { gesto: 'andar' };
  }
  canvas.style.cursor = CURSOR.andar;
  let sobre: PointerEvent | undefined;
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) {
        // El ratón cambia de gesto al pasar por encima; en pantallas táctiles no hay cursor.
        if (e.pointerType !== 'mouse') return;
        if (!sobre)
          requestAnimationFrame(() => {
            canvas.style.cursor = CURSOR[apuntar(sobre!).gesto];
            sobre = undefined;
          });
        sobre = e;
        return;
      }
      const cambio = gestos.mover(e);
      if (cambio?.distancia !== undefined) acercar(cambio.distancia);
      if (cambio?.giro !== undefined) {
        canvas.style.cursor = 'grabbing';
        giroRincon = undefined;
        angulo -= cambio.giro * 0.007;
      }
    },
    opts,
  );
  canvas.addEventListener(
    'pointerup',
    (e) => {
      const vuelo = e.pointerId === dedoVuelo?.id ? dedoVuelo : undefined;
      if (vuelo) dedoVuelo = undefined;
      if (!gestos.soltar(e, distancia, dialogo, casaActual) || !canvas.hasPointerCapture(e.pointerId)) return;
      if (menu.open || carta?.open || trabajo?.open || tramo?.abierta || cuaderno?.dialogo.open) return;
      if (vuelo) vuelo.hacer();
      else apuntar(e).hacer?.();
    },
    opts,
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.target === selector || escaparate || menu.open || carta?.open || trabajo?.open || tramo?.abierta || cuaderno?.dialogo.open) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (enVitrina && ['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) {
          if (e.code === 'Escape') cerrarDialogo();
          else verMuestra(e.code === 'ArrowLeft' ? -1 : 1);
        }
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyM') {
        e.preventDefault();
        if (!e.repeat) {
          if (e.code === 'Escape') abrirMenu();
          else salir();
        }
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !verCabina.hidden) {
        e.preventDefault();
        seguirCabina();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verMerienda.hidden) {
        e.preventDefault();
        repartirEnElMuelle();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verVuelo.hidden) {
        e.preventDefault();
        volarEnLaPena();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verEspejos.hidden) {
        e.preventDefault();
        iluminarCaleta();
        return;
      }
      if (!e.repeat && e.code === 'KeyG' && !verNora.hidden) {
        e.preventDefault();
        irASalinas();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verSalinas.hidden) {
        e.preventDefault();
        entrarSalinas();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verPluma.hidden) {
        e.preventDefault();
        volarEnBonanza();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verBajon.hidden) {
        e.preventDefault();
        zarparBajon();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verNube.hidden) {
        e.preventDefault();
        seguirNiebla();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verFlete.hidden) {
        e.preventDefault();
        llevarCarga();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verBanco.hidden) {
        e.preventDefault();
        nadarEnTacoron();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verTambor.hidden) {
        e.preventDefault();
        contestarANela();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verMoldes.hidden) {
        e.preventDefault();
        cocinarConDacil();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verPupitre.hidden) {
        e.preventDefault();
        alinearEstrella();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verSol.hidden) {
        e.preventDefault();
        jugarSol();
        return;
      }
      if ((!oirRepique.hidden && e.code === 'KeyJ') || (!deshacer.hidden && e.code === 'KeyT')) {
        e.preventDefault();
        if (!e.repeat) {
          if (e.code === 'KeyJ') tocarRepique();
          else borrarGolpe();
        }
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verRafagas.hidden) {
        e.preventDefault();
        fotosDeSalmor();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verPardelas.hidden) {
        e.preventDefault();
        volarConPardelas();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verAguja.hidden) {
        e.preventDefault();
        girarAguja();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verCoro.hidden) {
        e.preventDefault();
        tocarTrio();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !verNorte.hidden) {
        e.preventDefault();
        verCartaDelNorte();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !verCesto.hidden) {
        e.preventDefault();
        irANisa();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && barba && (!dialogo.length || !verAguada.hidden)) {
        e.preventDefault();
        irAlAljibe();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verBisbita.hidden) {
        e.preventDefault();
        jugarCaminero();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !marea.hidden) {
        e.preventDefault();
        cambiarMarea();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !verBrega.hidden) {
        e.preventDefault();
        irAlTerrero();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !irAlArco.hidden) {
        e.preventDefault();
        cruzarAzul();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verSubida.hidden) {
        e.preventDefault();
        subirJoapira();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !irObrador.hidden) {
        e.preventDefault();
        irAlPan();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !verPan.hidden) {
        e.preventDefault();
        panDeLena();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verDomingo.hidden) {
        e.preventDefault();
        cajaDeSaro();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verRonda.hidden) {
        e.preventDefault();
        sonarConLosCanes();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verTranvia.hidden) {
        e.preventDefault();
        subirAlTranvia();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verGuagua.hidden) {
        e.preventDefault();
        subirALaGuagua();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verJameito.hidden) {
        e.preventDefault();
        bajarAlLago();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verNave.hidden) {
        e.preventDefault();
        visitarNave();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !verLuz.hidden) {
        e.preventDefault();
        cambiarLuzNave();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !remar.hidden) {
        e.preventDefault();
        jugarBarquilla();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !verCernicalo.hidden) {
        e.preventDefault();
        observarAve();
        return;
      }
      if (!e.repeat && e.code === (pausaConP ? 'KeyP' : 'KeyT') && !pausaAve.hidden) {
        e.preventDefault();
        detenerAve();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && (!verCentro.hidden || (enMuseo() && !dialogo.length))) {
        e.preventDefault();
        if (verCentro.hidden) verMuestra();
        else irAlCentro();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !escalera.hidden) {
        e.preventDefault();
        cambiarPlanta();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !andarHastaParada.hidden) {
        e.preventDefault();
        seguirRecorrido();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !andarEspigon.hidden) {
        e.preventDefault();
        irPorElLomo();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !construir.hidden) {
        e.preventDefault();
        jugarCasa();
        return;
      }
      if (!e.repeat && e.code === 'KeyT' && !irAMaquinas.hidden) {
        e.preventDefault();
        jugarCorreo();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !misi.hidden) {
        e.preventDefault();
        visitar(indiceGato);
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !leer.hidden) {
        e.preventDefault();
        leerLibro();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !recoger.hidden && (enBar() || enChachi())) {
        e.preventDefault();
        recogerObjeto();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !buscador.hidden) {
        e.preventDefault();
        mirarCielo();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !repartir.hidden) {
        e.preventDefault();
        jugarReparto();
        return;
      }
      if (!e.repeat && e.code === 'KeyJ' && !hilera.hidden) {
        e.preventDefault();
        jugarHilera();
        return;
      }
      if (!e.repeat && e.code === 'KeyF' && !linterna.hidden) {
        e.preventDefault();
        jugarLinterna();
        return;
      }
      if (!e.repeat && !grave.hidden && /^(Digit|Numpad)[12]$/.test(e.code)) {
        e.preventDefault();
        pulsarCampana(e.code.endsWith('1') ? 0 : 1);
        return;
      }
      if (!e.repeat && e.code === 'KeyH' && !reloj.hidden) {
        e.preventDefault();
        jugarReloj();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !tizon.hidden) {
        e.preventDefault();
        buscarTizon();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !verCuervo.hidden) {
        e.preventDefault();
        seguirAlCuervo();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !verGraja.hidden) {
        e.preventDefault();
        irALaGraja();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !vapor.hidden) {
        e.preventDefault();
        verVapor();
        return;
      }
      if (!e.repeat && e.code === 'KeyV' && !tubo.hidden) {
        e.preventDefault();
        jugarTubo();
        return;
      }
      if (!e.repeat && e.code === 'KeyG' && !solana.hidden) {
        e.preventDefault();
        jugarSolana();
        return;
      }
      if (!e.repeat && e.code === 'KeyN' && !alAgua.hidden) {
        e.preventDefault();
        nadarEnLaMaceta();
        return;
      }
      if (!e.repeat && e.code === 'KeyL' && !lola.hidden) {
        e.preventDefault();
        jugarColada();
        return;
      }
      if (!e.repeat && e.code === 'KeyB' && !hacerPalanca.hidden) {
        e.preventDefault();
        jugarBajamar();
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      if (ruta.length && ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        ruta = [];
        alLlegar = undefined;
      }
      teclas.add(e.code);
      if (!e.repeat && e.code === 'KeyE') {
        if (!dialogo.length && enMuseo() && pos.x < -1 && pos.z < 1.71) cambiarPlanta();
        else if (!dialogo.length && enColeccion() && !enPuertaInterior(pos.x, pos.z)) {
          const pieza = pos.x < -0.934 ? 'arturo' : pos.x > 0.911 ? pos.z < 0 ? 'telegrafo' : 'brujula' : undefined;
          examinar(pieza);
        } else if (!dialogo.length && casaActual && conMesa() &&
          juntoALaMesa(pos.x, pos.z, casaActual)) recogerObjeto();
        else if (!dialogo.length && conVecina() && pos.x < -1 && Math.abs(pos.z) < 1.3) pedirConsejo();
        else interactuar();
      }
    },
    opts,
  );
  window.addEventListener('keyup', (e) => teclas.delete(e.code), opts);
  window.addEventListener('blur', () => teclas.clear(), opts);
  if (litoral && !escaparate) {
    window.addEventListener('pagehide', () => marcarPaseo(true), opts);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) marcarPaseo(true);
    }, opts);
  }
  if (tacoron || pozo) document.addEventListener('visibilitychange', () => {
    if (document.hidden) enLaNave()?.callar?.();
  }, opts);
  let ancho = 0,
    alto = 0;
  function ajustarDetalle() {
    const tema = detalle?.tema;
    return tema === 'molino' || tema === 'cantil' || tema === 'pasarela-caleta' || tema === 'estaca' || tema === 'tacoron' || tema === 'pozo'
      || tema === 'pena' || tema === 'reyes' || tema === 'garoe' || tema === 'playas' || tema === 'bonanza' || tema === 'timijiraque' || tema === 'sabinar';
  }
  let medirToque = false;
  function medirBocadillo() {
    semianchoBocadillo = bocadillo.offsetWidth / 2;
    altoBocadillo = bocadillo.offsetHeight;
    margenSuperiorBocadillo = cabecera.offsetTop + cabecera.offsetHeight + 12;
    margenInferiorBocadillo = pie.offsetTop - 12;
  }
  function encuadrar() {
    if (escaparate) return marcoPanorama(camara, Math.max(1, ancho), Math.max(1, alto));
    // Conserva los dos lados de la habitación en vertical sin alejarla hasta la bruma.
    // En El Río, que también quepan las gradas desde la punta del trampolín.
    camara.zoom = casaActual ? Math.min(0.86, camara.aspect * 0.78)
      : pueblo === 'dunas' ? T.MathUtils.clamp(camara.aspect * 1.86, .687, 1)
      : rambleta || hilario || jameos || triana || vegueta || teror ? T.MathUtils.clamp(camara.aspect * 1.215, .483, 1)
      : plano.sitio === 'tamaduste' || orchilla || pinar || julan || chinijo || roque ? T.MathUtils.clamp(camara.aspect * 1.49, 0.662, 1) : 1;
    camara.updateProjectionMatrix();
  }
  function tamano() {
    ancho = root.clientWidth;
    alto = root.clientHeight;
    // Con la resolución adaptativa activada se parte del ratio nativo y `frame` lo
    // ajusta; sin ella, queda fijado en el tope del perfil.
    ratioActual = ratioMaximo = Math.min(window.devicePixelRatio, PERFIL.maxPixelRatio);
    lentas = rapidas = 0;
    renderer.setPixelRatio(ratioActual);
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    medirToque = enBuceo() || ((estaca || pozo || pena || reyes || roque) && !!casaActual) || ajustarDetalle() || !verCoro.hidden || !verNorte.hidden;
    encuadrar();
    if (!bocadillo.hidden) medirBocadillo();
  }
  if (cuaderno) document.body.append(cuaderno.dialogo);
  document.body.append(root);
  window.addEventListener('resize', tamano, opts);
  tamano();
  entregar();
  refrescar();
  const pulsada = (...codigos: string[]) => Number(codigos.some((c) => teclas.has(c)));
  const posicionSombra = new T.Vector3();
  let giroSombra = 0, ultimoPaso = -1;
  let ultimaSombra = 0, oleajeQuieto = movimientoReducido.matches;
  function frame(ahora: number) {
    // Un fotograma ya despachado no debe volver a guardar la escala de
    // un lugar que acaba de cerrarse ni reanudar su animación.
    if (abort.signal.aborted) return;
    const dt = T.MathUtils.clamp((ahora - previo) / 1000, 0, 0.06);
    previo = ahora;
    tiempo += dt;
    medidor.frame(dt);
    if (maqueta?.panel.open) {
      maqueta.actualizar(dt, renderer, ancho, alto);
      animacion = requestAnimationFrame(frame);
      return;
    }
    if (maqueta && trabajo === maqueta.panel) trabajo = undefined;
    maqueta = undefined;
    if (PERFIL.adaptativo || (aula && aula.ocupados.length >= 4)) {
      // Bajar tras 30 fotogramas lentos consecutivos. Exigir más
      // margen para recuperar definición y no oscilar en torno a 30 fps.
      lentas = dt > .034 ? lentas + 1 : 0;
      rapidas = dt > 0 && dt < .021 ? rapidas + 1 : 0;
      if (lentas >= 30 && ratioActual > 1) {
        ratioActual = Math.max(1, ratioActual - .25);
        lentas = 0;
        renderer.setPixelRatio(ratioActual);
      } else if (rapidas >= 120 && ratioActual < ratioMaximo) {
        ratioActual = Math.min(ratioMaximo, ratioActual + .25);
        rapidas = 0;
        renderer.setPixelRatio(ratioActual);
      }
    } else {
      lentas = rapidas = 0;
      if (ratioActual !== ratioMaximo) renderer.setPixelRatio(ratioActual = ratioMaximo);
    }
    const reducir = movimientoReducido.matches;
    const antes = cercano(),
      pos = jugador.position;
    let dx = 0,
      dz = 0;
    // Posición antes de las colisiones: sirve para medir el desplazamiento efectivo
    // y que empujar contra una pared no reproduzca la animación de andar.
    const x0 = pos.x,
      z0 = pos.z;
    const antesCasa = casaActual;
    const enRuta = ruta.length > 0;
    let giroPaso = 0;
    const enMenu = menu.open || carta?.open || trabajo?.open || tramo?.abierta || cuaderno?.dialogo.open;
    if (!dialogo.length && !enMenu) {
      const h = pulsada('KeyD', 'ArrowRight') - pulsada('KeyA', 'ArrowLeft'),
        v = pulsada('KeyS', 'ArrowDown') - pulsada('KeyW', 'ArrowUp');
      const rotar = pulsada('KeyR') - pulsada('KeyQ');
      if (rotar || h || v) giroRincon = undefined;
      angulo += rotar * dt * 1.4;
      if (h || v) {
        ruta = [];
        alLlegar = undefined;
        const giro = angulo;
        dx = h * Math.cos(giro) + v * Math.sin(giro);
        dz = -h * Math.sin(giro) + v * Math.cos(giro);
      }
      const libre = (x: number, z: number) =>
        casaActual ? sueloInterior(x, z, casaActual) : transitable(x, z, pueblo);
      const intencion = h || v || ruta.length;
      const carrera = correr || pulsada('ShiftLeft', 'ShiftRight');
      const limite = casaActual ? 2.85 : carrera ? CORRER : ANDAR;
      velocidad = T.MathUtils.damp(velocidad, intencion ? limite : 0, 15, dt);
      let resto = velocidad * dt;
      // Reparte el paso entre waypoints: al alcanzar uno, la fracción sobrante del
      // paso se aplica hacia el siguiente, sin un fotograma parado.
      while (resto > 0 && (h || v || ruta.length)) {
        if (ruta.length) {
          dx = ruta[0].x - pos.x;
          dz = ruta[0].z - pos.z;
        }
        const largo = Math.hypot(dx, dz);
        if (largo <= 0) {
          if (ruta.length) {
            ruta.shift();
            continue;
          }
          break;
        }
        // La carrera se divide en pasos cortos para no saltarse los bordes de los muros.
        const paso = Math.min(largo, resto, 0.095);
        const nx = pos.x + (dx / largo) * paso,
          nz = pos.z + (dz / largo) * paso;
        if (libre(nx, nz)) {
          pos.x = nx;
          pos.z = nz;
        } else {
          if (libre(nx, pos.z)) pos.x = nx;
          if (libre(pos.x, nz)) pos.z = nz;
        }
        resto -= paso;
        if (ruta.length && paso >= largo) ruta.shift();
      }
      // Rotación progresiva hacia la dirección de avance por el arco más corto.
      if (pos.x !== x0 || pos.z !== z0) {
        const destino = Math.atan2(pos.x - x0, pos.z - z0);
        const nuevo = girar(jugador.rotation.y, destino, dt);
        giroPaso = T.MathUtils.clamp((nuevo - jugador.rotation.y) / Math.max(dt * 9, 0.001), -1, 1);
        jugador.rotation.y = nuevo;
      }
      if (alLlegar && !ruta.length) {
        const activar = alLlegar;
        alLlegar = undefined;
        activar();
      }
    }
    const conVecino = (sebo || jameos) && hablante && quienHabla === personaje?.nombre;
    if (conVecino) {
      const frente = Math.atan2(pastor.position.x - pos.x, pastor.position.z - pos.z);
      jugador.rotation.y = reducir ? frente : girar(jugador.rotation.y, frente, dt);
    }
    if (sendero && destinoPaseo && !ruta.length && (pos.x !== x0 || pos.z !== z0) && lugares[cercano()]?.nombre === destinoPaseo)
      destinoPaseo = undefined;
    if (!casaActual) situarViajero((pos.x === x0 && pos.z === z0) || (enRuta && !ruta.length));
    if (antes !== cercano() || (vega && !dialogo.length && andarHastaParada.textContent !== proximaVega().atajo)
      || (estaca && !casaActual && !dialogo.length && andarHastaParada.textContent !== proximaEstaca().atajo)
      || (tacoron && !dialogo.length && andarHastaParada.textContent !== proximoTacoron().atajo)
      || (pozo && !dialogo.length && andarHastaParada.textContent !== proximoPozo().atajo)
      || (pena && !dialogo.length && andarHastaParada.textContent !== proximaPena().atajo)
      || (reyes && !casaActual && !dialogo.length && andarHastaParada.textContent !== proximaErmita().atajo)
      || (playas && !dialogo.length && andarHastaParada.textContent !== proximaPlaya().atajo)
      || (bonanza && !dialogo.length && andarHastaParada.textContent !== proximoRoque().atajo)
      || (timijiraque && !dialogo.length && andarHastaParada.textContent !== proximoTimijiraque().atajo)
      || (garoe && !dialogo.length && andarHastaParada.textContent !== proximoGaroe().atajo)
      || (sabinar && !dialogo.length && andarHastaParada.textContent !== proximaSabina().atajo)
      || (barba && !dialogo.length && andarHastaParada.textContent !== proximaCala().atajo)
      || (azul && !dialogo.length && (andarHastaParada.textContent !== proximoCharco().atajo
        || irAlArco.textContent !== (volverAlPanel() ? PASEO_AZUL.arriba : PASEO_AZUL.alArco)))
      || (joapira && !dialogo.length && verSubida.textContent !== destinoJoapira().texto)) refrescar();
    // Desplazamiento efectivo tras la colisión: solo cuenta lo que realmente se avanzó.
    const desplazado = antesCasa === casaActual ? Math.hypot(pos.x - x0, pos.z - z0) : 0;
    if (desplazado > 0) ultimoPaso = tiempo;
    root.classList.toggle('andando', !enMenu && !dialogo.length && tiempo - ultimoPaso < 0.18);
    const paso = pasoViajero(faseCaminar, pesoCaminar, desplazado, dt);
    faseCaminar = paso.fase;
    pesoCaminar = paso.peso;
    inclinacionGiro = T.MathUtils.damp(inclinacionGiro, giroPaso, 11, dt);
    jugador.bracear(faseCaminar, pesoCaminar, reducir ? 0 : inclinacionGiro, reducir ? 0 : tiempo);
    if (detalle?.tema === 'lavapies') jugador.cabeza.rotation.x += .347;
    pos.y = casaActual ? alturaInterior(pos.z, casaActual) : alturaPaseo(pos.x, pos.z, pueblo);
    chispa?.actualizar(jugador, casaActual, tiempo, dt, reducir);
    bizcocho?.actualizar(jugador, casaActual, tiempo, dt, reducir, chispa?.grupo);
    apoyarBotas(dt, faseCaminar, pesoCaminar, reducir, escaparate ? undefined : pisada);
    const enMano = !!datosPartida?.partida.cestoEnMano && !lance && !casaActual && !detalle;
    if (enMano && !cesto) {
      cesto = cestoDeMano();
      cesto.scale.setScalar(.842);
      jugador.add(cesto);
      sol.shadow.needsUpdate = true;
    }
    if (cesto) {
      if (cesto.visible !== enMano) sol.shadow.needsUpdate = true;
      cesto.visible = enMano;
      if (enMano) jugador.llevar(cesto, faseCaminar, pesoCaminar, reducir ? 0 : inclinacionGiro, reducir);
    }
    marca.position.y = pastor.position.y + 1.83 + (reducir ? 0 : Math.sin(tiempo * 2.4) * 0.07);
    marca.rotation.y = reducir ? 0 : tiempo;
    if (!casaActual) mecerBarcos(barcosVisibles, tiempo, reducir);
    if (barquilla) reflejarBote(barquilla.position.x, barquilla.position.z, barquilla.rotation.y);
    if ((sebo || jameos) && pastor.visible) {
      const mirar = pos.distanceTo(pastor.position) < 3.8
        ? Math.atan2(pos.x - pastor.position.x, pos.z - pastor.position.z) : .226 + .69 * Math.sin(tiempo * .62);
      const diferencia = mirar - pastor.rotation.y;
      pastor.rotation.y = reducir ? conVecino ? mirar : .524
        : pastor.rotation.y + Math.atan2(Math.sin(diferencia), Math.cos(diferencia)) * (1 - Math.exp(-5 * dt));
      pastor.bracear(0, 0, 0, reducir ? 0 : tiempo);
      if (conVecino && jameos && dialogo[0] === DIALOGOS['guardiana-encargo'][1])
        pastor.senalar(1, reducir ? .765 : .76 + .073 * Math.sin(tiempo * 2.61));
      if (conVecino && sebo && dialogo[0] === DIALOGOS['pescador-encargo'][0])
        pastor.senalar(Math.cos(pastor.rotation.y) * (AMARRE.x - pastor.position.x)
          - Math.sin(pastor.rotation.y) * (AMARRE.z - pastor.position.z) > 0 ? 1 : -1, reducir ? .716 : .72 + .064 * Math.sin(tiempo * 2.71));
    }
    if ((roque || pueblo === 'betancuria') && pastor.visible) {
      const mira = Math.atan2(pos.x - pastor.position.x, pos.z - pastor.position.z);
      const giro = pos.distanceTo(pastor.position) < 3.674 ? T.MathUtils.clamp(mira, -1.631, 0.182) : -1.103;
      pastor.rotation.y = reducir ? -0.927 : T.MathUtils.damp(pastor.rotation.y, giro, 3.817, dt);
      pastor.bracear(0, 0, 0, reducir ? 0 : tiempo);
    }
    if (faena && pastor.visible && (!movimientoReducido.matches || enFaena)) {
      faena.actualizar(dt, tiempo);
      if (enFaena && !casaActual) sol.shadow.needsUpdate = true;
    }
    if (casaActual) {
      if (enGeologia() && !enMenu && !dialogo.length) moverBalanza(dt);
      if (!movimientoReducido.matches) habitacion.actualizar(tiempo);
      const pan = tahona();
      if (pan) {
        const paso = pan.ciclo.paso;
        pan.actualizar(enMenu ? 0 : dt, tiempo, reducir, obrador);
        if (paso !== pan.ciclo.paso) {
          if (pan.ciclo.paso === 3) datosPartida?.sonido(true);
          refrescar();
        }
      }
    } else if (!movimientoReducido.matches) rebano?.(tiempo);
    if (!casaActual && !reducir) mecer(dt);
    const posturaAve = detalle?.vuelo?.pose;
    const siguiendoGaviota = estaca && detalle?.vuelo && dialogo.length === 1;
    if (siguiendoGaviota) fauna.actualizar(enMenu ? 0 : dt, tiempo, pos, reducir, camara, detalle);
    const pistaGato = gato?.pista;
    if (!enMenu && ritmo && !oirRepique.hidden && repicar) {
      const anterior = ritmo.indice;
      ritmo.avanzar(dt, repicar);
      if (anterior !== ritmo.indice) refrescar();
    }
    if ((!casaActual || pena) && !(gato && enMenu)) actualizarSitio?.((litoral || surValverde || estaca || tacoron || azul || garoe || sabinar || reyes || pena || pozo) && enMenu ? 0 : dt, tiempo, pos, dialogo.length > 0, (npc) => {
      if (dialogo.length > 0) return;
      ruta = [];
      alLlegar = undefined;
      teclas.clear();
      avisar?.('npc-hablar', { npc });
    }, reducir, faseCaminar, jugador, detalle, luz, !!detalle && dialogo.length === 1);
    if (detalle?.vuelo && (posturaAve !== detalle.vuelo.pose ||
      (dialogo.length === 1 && reducir !== verCernicalo.hidden))) refrescar();
    if (gato && pistaGato !== gato.pista) refrescar();
    luz = T.MathUtils.damp(luz, casaActual ? 0 : destinoLuz, 2.8, dt);
    paisaje.color.copy(tinteDia).lerp(tinteNoche, luz);
    oceano.color.copy(paisaje.color);
    aguaMaterial.uniforms.azulDistante.value.copy(lineaMar.azul).multiply(oceano.color);
    if (estrellas) {
      estrellas.opacity = orchilla ? luz * 0.92 : pueblo === 'dunas' ? luz * .57 : luz;
      if (pueblo === 'dunas') estrellas.visible = estrellas.opacity > .01;
    }
    for (const farol of luces) farol.intensity = luz * 11;
    cristal.emissiveIntensity = 0.2 + luz * 2.2;
    // Adaptación al mirar la estructura metálica a oscuras. El exterior
    // conserva sus luces apagadas durante la observación.
    const nocturna = detalle?.tema === 'gran-telescopio' || azul ? luz : 0;
    ambiente.intensity = 1.42 - luz * 1.05 + .364 * nocturna;
    sol.intensity = 2.45 - luz * 2.12 + .407 * nocturna;
    if (surValverde) ambiente.intensity += .389 - .261 * luz;
    if (garoe) ambiente.intensity += .516 - .368 * luz;
    if (pena) ambiente.intensity += .377 - .244 * luz;
    if (hilario || rambleta) {
      ambiente.intensity += .532 - .268 * luz;
      sol.intensity += .391 * (1 - luz);
    }
    const nave = enLaNave();
    if (nave) {
      const tono = nave.encender(enMenu ? 0 : dt, tiempo, reducir);
      const tarde = Math.min(1, tono), velas = Math.max(0, tono - 1);
      ambiente.intensity = 1.32 - tarde * .275 - velas * .747;
      sol.intensity = 1.819 - tarde * .783 - velas * .964;
      if (estaca || tacoron || pozo) {
        ambiente.intensity = 1.662 - tarde * .298 - velas * .889;
        sol.intensity = 2.061 - tarde * .512 - velas * 1.262;
        if (estaca) cielo.setHex(0x9fd9f4);
        else cielo.copy(dia);
        cielo.lerp(puesta, tarde).lerp(noche, velas);
      } else if (pena) {
        luz = .318 * tarde + .682 * velas;
        ambiente.intensity = 1.714 - tarde * .57 - velas * .874;
        sol.intensity = 2.347 - tarde * .542 - velas * 1.538;
        paisaje.color.copy(tinteDia).lerp(puesta, tarde).lerp(tinteNoche, velas);
        cielo.copy(dia).lerp(puesta, tarde).lerp(noche, velas);
      } else if (roque) {
        ambiente.intensity = 1.736 - tarde * .806;
        sol.intensity = 1.416 - tarde * .981;
        cielo.setHex(0x0b1629);
      } else cielo.setHex(0x51383a).multiplyScalar(1 - .731 * velas);
    } else if (tahona()) cielo.setHex(0x392239);
    else if (casaActual) cielo.copy(fondoInterior);
    else cielo.copy(dia).lerp(noche, luz);
    (escena.fog as T.Fog).color.copy(cielo);
    if (pena) (escena.fog as T.Fog).color.lerp(brumaCumbre, .903 * (1 - luz));
    if (litoral && !casaActual) (escena.fog as T.Fog).color.lerp(brumaValle, .92 * (1 - luz));
    if (pueblo === 'garajonay' || julan) (escena.fog as T.Fog).color.lerp(brumaBosque, (1 - luz) * (julan ? .93 : .79));
    // El reflejo bajo la cámara ve por encima del cilindro. Prolongar el azul
    // del cielo a esa altura sin cambiar el tono cálido de la bruma lejana.
    if (!casaActual && (roque || rambleta || hilario || ((!plano.sinMar || costasAltas || medianias) && !cumbre))) cielo.copy(cenit).multiply(paisaje.color);
    aguaMaterial.uniforms.tiempo.value = reducir ? 0 : tiempo;
    aguaMaterial.uniforms.oscuridad.value = luz;
    if (barba) {
      const cambio = bajamar ? 1 : -1;
      vaciante = reducir ? Number(bajamar) : T.MathUtils.clamp(vaciante + cambio * dt * .487, 0, 1);
      const nivel = T.MathUtils.smoothstep(vaciante, 0, 1);
      mar.position.y = T.MathUtils.lerp(NIVEL_MAR, MAREA_BAJA, nivel);
      aguaMaterial.uniforms.vaciante.value = nivel;
    }
    if (!enMenu && (detalle || enVitrina || talla >= 0 || obrador >= 0)) {
      const giro = pulsada('KeyR', 'ArrowRight') - pulsada('KeyQ', 'ArrowLeft');
      if (giro) giroRincon = undefined;
      angulo += giro * dt * 1.77;
    }
    if (!enMenu && giroRincon !== undefined) {
      // El texto del mirador describe una vista concreta. Con movimiento
      // reducido se llega a esa vista por corte, sin barrido ni cabeceo.
      if (reducir) {
        angulo = giroRincon;
        centro.copy(pos);
        pendiente = undefined;
      } else angulo = T.MathUtils.damp(angulo, giroRincon, 2.6, dt);
      if (Math.abs(giroRincon - angulo) < 0.005) giroRincon = undefined;
    }
    const museo = enMuseo();
    if (museo?.actualizar(dt, tiempo, reducir, enVitrina, angulo)) sol.shadow.needsUpdate = true;
    if (escaparate) mirarPanorama(camara, centro, escaparate, reducir ? 0 : tiempo);
    else if (tahona()) {
      angulo = T.MathUtils.clamp(angulo, -.288, .288);
      tahona()!.mirar(camara, pos, angulo, distancia, obrador, dialogo.length === 1, ancho, alto);
    }
    else if (nave) {
      angulo = T.MathUtils.clamp(angulo, talla >= 0 ? -.38 : -.297, talla >= 0 ? .38 : .297);
      if (medirToque && nave.marco && !trabajo?.open) {
        nave.marco(cabecera.offsetTop + cabecera.offsetHeight, pie.offsetTop);
        medirToque = false;
      }
      nave.mascotas?.(chispa?.grupo, bizcocho?.grupo);
      nave.mirar(camara, pos, angulo, distancia, talla, dialogo.length === 1, ancho, alto);
    }
    else if (enVitrina && museo) museo.acercar(camara, distancia, ancho, alto);
    else if (detalle) {
      if (siguiendoGaviota) angulo = T.MathUtils.clamp(angulo, Math.PI / 2, Math.PI * 1.5);
      mirarDetalle(camara, detalle, angulo, distancia);
      // El pie permanece oculto mientras se toca el instrumento. Medir
      // una vez al regresar al paseo o tras un cambio de orientación.
      if (medirToque && !trabajo?.open) {
        const arriba = cabecera.offsetTop + cabecera.offsetHeight;
        if (ajustarDetalle()) {
          const margen = Math.min(.38 * alto, .384 * ancho);
          encajarEnPantalla(camara, ancho, alto, arriba, pie.offsetTop, alto / 2 - margen, alto / 2 + margen);
        } else dejarHuecoAlPie(camara, !verCoro.hidden, ancho, alto, arriba, pie.offsetTop);
        medirToque = false;
      }
    }
    else if (casaActual) {
      angulo = T.MathUtils.clamp(angulo, -0.72, 0.72);
      const radio = distancia * 0.39;
      centro.x = T.MathUtils.damp(centro.x, pos.x * (distancia < 26 ? 0.35 : 0.06), 5, dt);
      camara.position.set(centro.x + Math.sin(angulo) * radio, 0.75 + radio * 0.77, Math.cos(angulo) * radio);
      camara.lookAt(centro);
      if (enBuceo() && medirToque && !trabajo?.open) {
        const arriba = cabecera.offsetTop + cabecera.offsetHeight;
        const lado = Math.min(ancho, alto);
        // Desde los marcos de Fotosub hasta el umbral. El mando de Rizo
        // y la cámara de la derecha quedan por encima de los botones.
        encajarEnPantalla(camara, ancho, alto, arriba, pie.offsetTop, alto / 2 - lado * .265, alto / 2 + lado * .193);
        medirToque = false;
      }
      if (enGeologia()) mirarBalanza(enMenu ? 0 : dt, !!(dx || dz || ruta.length || pulsada('KeyR', 'KeyQ')));
    } else {
      pendiente = seguirPaseo(camara, centro, pos, plano, angulo, distancia, alto, dt, pendiente);
    }
    if (roque || hilario || rambleta) fondo.position.copy(camara.position);
    if (barba) situarCosta(centro.x);
    if (costasAltas || medianias || chinijo || jameos) {
      // El cielo se proyecta detrás del risco incluso al levantar la mirada.
      fondo.position.set(camara.position.x, 0, camara.position.z);
    }
    if (litoral || orchilla) situarCosta(centro.x);
    const alAire = !!datosPartida?.partida.pardelaFuera && jugador.visible && !casaActual && !detalle && !lance;
    if (alAire && !guiaPapel) guiaPapel = orientarPardela(jugador, pueblo, camara);
    // El último paso de una ruta termina en el destino. Evitar que la
    // pardela lo confunda con un paso libre y vuelva a salir por delante.
    const avanceGuia = enRuta && !ruta.length ? 0 : desplazado;
    if (guiaPapel?.actualizar(dt, avanceGuia, ruta, alAire, reducir)) sol.shadow.needsUpdate = true;
    aula?.actualizar(dt, tiempo, camara, jugador.visible && !casaActual && !lance, reducir, ancho, alto);
    lance?.actualizar(dt);
    if (!casaActual && !siguiendoGaviota) fauna.actualizar(estaca && enMenu ? 0 : dt, tiempo, pos, reducir, camara);
    if (teror) {
      const calle = T.MathUtils.smoothstep(pos.x, 9.17, 15.4) * (1 - T.MathUtils.smoothstep(pos.x, 41.84, 46.7));
      apertura = 2.453 + (2.963 + 9.971 * calle) * T.MathUtils.smoothstep(pendiente ?? 0, .477, 1.036);
    }
    if (vega) apertura = 1 + T.MathUtils.smoothstep(-pos.z, 39.5, 47)
      * (1.397 + 3.765 * T.MathUtils.smoothstep(pendiente ?? 0, .577, 1.128));
    if (barba) apertura = 2.44 + 3.232 * T.MathUtils.smoothstep(pendiente ?? 0, .51, 1.108);
    if (estaca) apertura = 2.419 + 3.974 * T.MathUtils.smoothstep(pendiente ?? 0, .54, 1.18);
    if (tacoron) apertura = 2.329 + 3.974 * T.MathUtils.smoothstep(pendiente ?? 0, .53, 1.106);
    if (pozo) apertura = 2.517 + 3.891 * T.MathUtils.smoothstep(pendiente ?? 0, .54, 1.218);
    if (pena) apertura = 2.64 + 4.712 * T.MathUtils.smoothstep(pendiente ?? 0, .48, 1.194);
    if (reyes) apertura = 2.691 + 4.412 * T.MathUtils.smoothstep(pendiente ?? 0, .51, 1.196);
    if (surValverde) apertura = 2.337 + 1.979 * T.MathUtils.smoothstep(pendiente ?? 0, .591, 1.237);
    if (garoe) apertura = 2.17 + 2.361 * T.MathUtils.smoothstep(pendiente ?? 0, .51, 1.128);
    if (sabinar) apertura = 2.023 + 1.921 * T.MathUtils.smoothstep(pendiente ?? 0, .51, 1.128);
    if (azul) apertura = 2.45 + 4.15 * T.MathUtils.smoothstep(pendiente ?? 0, .51, 1.128);
    if (joapira) apertura = 2.378 + 4.469 * T.MathUtils.smoothstep(pendiente ?? 0, .508, 1.178);
    if (vegueta) apertura = 2.371 + 2.942 * T.MathUtils.smoothstep(pendiente ?? 0, .633, 1.454);
    if (rambleta) apertura = 1.434 + 1.35 * T.MathUtils.smoothstep(-pos.z, 1, 3.2);
    despejar(escaparate || casaActual || lance || detalle ? undefined : pos, apertura);
    if (!casaActual && rotulos.length) {
      camara.updateMatrixWorld();
      for (const rotulo of rotulos) rotulo.colocar(camara, pos, alto, !!escaparate || !!lance || !!detalle);
      if (ramales.length === 2) separarCarteles(camara, pos, ramales[0], ramales[1]);
    }
    // Un casco amarrado se mueve menos de dos centímetros en 0,2 s. En reposo,
    // basta una actualización conjunta para todos, incluso en los puertos grandes.
    const barcoCambio = !casaActual && barcosVisibles.length > 0
      && (oleajeQuieto !== reducir || (!reducir && tiempo - ultimaSombra >= 0.2));
    const viajeroCambio = jugador.visible
      && (!posicionSombra.equals(pos) || giroSombra !== jugador.rotation.y || pesoCaminar > 0.05);
    const gatoCambio = gato && !enMenu && tiempo - ultimaSombra > 0.1 &&
      (gato.enMarcha || gato.cerca || (!reducir && detalle?.tema === 'bizcocho'));
    const vaporCambio = hilario && !reducir && !enMenu && (!detalle || detalle.motivo === 'vapor' || detalle.motivo === 'guagua')
      && tiempo - ultimaSombra >= .134;
    const calleCambio = triana && !reducir && !enMenu && (!detalle || detalle.motivo === 'mayor' || detalle.motivo === 'palomas')
      && tiempo - ultimaSombra >= .188;
    const tallerCambio = azul && !reducir && !enMenu && Math.abs(pos.x + 12.2) < 8 && pos.z < 5
      && tiempo - ultimaSombra >= .189;
    if (viajeroCambio || barcoCambio || lance || gatoCambio || vaporCambio || calleCambio || tallerCambio) {
      ultimaSombra = tiempo;
      oleajeQuieto = reducir;
      sol.shadow.needsUpdate = true;
      posicionSombra.copy(pos);
      giroSombra = jugador.rotation.y;
    }
    renderer.render(escena, camara);
    if (hablante && !bocadillo.hidden) {
      const p = hablante.clone().setY(hablante.y + 2.3).project(camara);
      const margenLateral = semianchoBocadillo + 12,
        minimoVertical = altoBocadillo + margenSuperiorBocadillo;
      bocadillo.style.left = `${T.MathUtils.clamp(((p.x + 1) / 2) * ancho, margenLateral, ancho - margenLateral)}px`;
      bocadillo.style.top = `${T.MathUtils.clamp(((1 - p.y) / 2) * alto, minimoVertical, Math.max(minimoVertical, margenInferiorBocadillo))}px`;
    }
    animacion = requestAnimationFrame(frame);
  }
  animacion = requestAnimationFrame(frame);
  if (datosPartida?.grupo !== undefined) menu.querySelector<HTMLButtonElement>('[data-accion="aula"]')?.click();
  return {
    estreno() {
      if (!datosPartida) return;
      const n = datosPartida.partida.visitas?.length;
      const premio = n === PREMIOS.gafas ? VIAJERO.gafas : n === PREMIOS.sombrero ? VIAJERO.sombrero : undefined;
      if (!premio && n !== 1) return;
      if (premio) datosPartida.sonido(true);
      const aviso = document.createElement('div');
      aviso.className = 'premio-paseo';
      aviso.setAttribute('role', 'status');
      aviso.textContent = premio ? VIAJERO.estreno(premio) : VIAJERO.aviso;
      root.append(aviso);
      window.setTimeout(() => aviso.remove(), 4900);
    },
    mostrar(lineas: string[], alTerminar?: () => void, npc?: string) {
      // La recompensa llega dentro de contar(). Conservar el rincón y
      // pasar primero la nota del cole, antes de abrir la cúpula.
      if (roque && dialogo.length && lineas === DIALOGOS['lente-del-observatorio-fin']) {
        dialogo.unshift(...lineas);
        return;
      }
      ruta = [];
      alLlegar = undefined;
      limpiarInterlocutor();
      if (npc && lineas.length) {
        const anfitrion = casaActual?.anfitrion;
        const rincon = npcRincon?.npc === npc ? npcRincon : undefined;
        const vecino = personaje?.npc === npc ? personaje : undefined;
        quienHabla = (anfitrion?.npc === npc ? anfitrion.nombre : undefined) ?? rincon?.nombre ?? vecino?.nombre ?? (npc === 'bizcocho' ? BIZCOCHO.nombre : npc === LAGARTO_JULAN ? TIZON.nombre : npc === ESPIRITU ? GUAYOTA.espiritu : npc);
        if (!casaActual) {
          if (rincon) hablante = new T.Vector3(rincon.x, alturaPaseo(rincon.x, rincon.z, pueblo), rincon.z);
          else if (vecino && pastor.visible && pos.distanceTo(pastor.position) < 3) hablante = pastor.position.clone();
          else hablante = puntoSitio?.(npc);
        }
        retratos = crearRetratosDialogo(npc, quienHabla, datosPartida && paraPasear(datosPartida.partida));
        (hablante ? textoBocadillo : parrafo).before(retratos);
      } else quienHabla = casaActual?.nombre ?? barrio.nombre;
      dialogo = [...lineas];
      const maestra = npc === MAESTRA ? npcRincon : undefined;
      finDialogo = npc === 'bizcocho' || npc === 'vecina-risco' ? () => {
        alTerminar?.();
        preguntarPorBizcocho();
      } : maestra ? () => {
        alTerminar?.();
        cuadernoDeAda(maestra);
      } : alTerminar;
      refrescar();
    },
    destruir() {
      enLaNave()?.callar?.();
      callar?.();
      botas.callar();
      menu.close();
      carta?.close();
      maqueta?.cerrar();
      trabajo?.close();
      trabajo?.remove();
      tramo?.cerrar();
      cuaderno?.dialogo.close();
      cuaderno?.dialogo.remove();
      cancelAnimationFrame(animacion);
      abort.abort();
      const geometrias = new Set<T.BufferGeometry>();
      const materiales = new Set<T.Material>();
      escena.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose();
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          geometrias.add(obj.geometry);
          for (const m of [obj.material].flat()) materiales.add(m);
        }
      });
      geometrias.forEach(g => g.dispose());
      const texturas = new Set<T.Texture>();
      materiales.forEach((m) => {
        if ((m instanceof T.MeshStandardMaterial || m instanceof T.MeshBasicMaterial) && m.map) texturas.add(m.map);
        m.dispose();
      });
      for (const cartel of senales) {
        if (cartel.material.map) texturas.add(cartel.material.map);
        cartel.material.dispose();
      }
      texturas.forEach(mapa => mapa.dispose());
      // En modo throttle el target es propio; en el comportamiento por defecto
      // pertenece al Reflector.
      huella?.dispose();
      if (renderTargetAgua) renderTargetAgua.dispose();
      else (mar as Reflector).getRenderTarget().dispose();
      sol.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      medidor.destruir();
      root.remove();
    },
  };
}
