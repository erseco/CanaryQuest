import { continuarPaseo, type PasoLitoral } from './PasoLitoral';
import { TAMBOR_POZO, leerCompasPozo, marcaCoplas, type Pulso } from './Coplas';
import { VENTANA_DE_LAVA, leerRelieve } from './VentanaDeLava';
import { PLUMA_PLATA, leerVuelo, type EscalaVuelo } from './PlumaDePlata';
import { CAMPANA_BAJON, leerInmersion, type Inmersion } from './Campana';
import { MOLINO, leerSalinas, type Salinas } from './Salinas';
import { NUBE, etapaGuardada } from './Nube';
import { CORREILLO, escalaDelFlete } from './Flete';
import { MOVIL_CALMAS, tramoGueldes } from './EscamaTacoron';
import { VELETA, marcaCernicalo } from './PlumaDelGolfo';
import { PARDELA_PAPEL, marcaMerienda } from './PapelDeRegalo';
import { CAJA_DACIL, marcaHornada } from './FloresDeDacil';
import { VISOR, marcaReflejos } from './Reflejos';
import { CAMINERO, marcaPicoteos } from './Picoteos';
import { TRIO, recuperarAfinacion, recuperarCopla } from './VozBarro';
import { CARTA_POLAR, recuperarRumbo } from './RumboNorte';
import { CESTO, recuperarTejido } from './Cesteria';
import { JARRILLO, recuperarSurco, type Surco } from './Surcos';
import { BANDERIN, marcaDeBrega } from './Apoyos';
import { CAJA_SARO, marcaDomingo, type MarcaDomingo } from './TablasDomingo';
import { leerRepique, type Golpe } from './Repique';
import { CHAPA, recuperarCanes, type HuellaCanes } from './ParejasSantaAna';
import { leerTalon, PASAJE_TRIANA, type Talon } from './Tranvia';
import { recuperarRafagas, TIRA, TIRADA } from './Rafagas';
import { rayosGuardados } from './CorazonTeide';
import { SOL, recuperarSol, type HuellaSol } from './Galerias';
import { BILLETE, validarPasaje, type Pasaje } from './RutaVolcanes';
import { FICHA, recuperarHuella, type Huella } from './Grietas';
import { refugioValido } from './Bizcocho';
import { casilla } from './almacen';
import type { IslaId } from '../data/islas';
import type { Pueblo } from '../data/pueblos';
import { recuperarViajero, type Atuendo } from './Viajero';
import { cuerdaValida, RELOJ, type Cuerda } from './Reloj';
import { lecturaValida, MARCAPAGINAS, type Lectura } from './Libro';
import { VAPOR, amarresValidos } from './Remolque';
import { CASA, recuperarCasa, type PasoCasa } from './Mamposteria';
import { CAMELLO, paradaValida } from './Hilera';
import { FAROL, farolValido, type Farol } from './Linterna';
import { galeriasGuardadas, LAMINA, PARADAS } from './TuboGuinea';
import { LAGARTO, SOLANAS, solesGuardados } from './Solana';
import { OJALES, PANUELO, puntadasValidas } from './Colada';
import { CAMPANA, ORDENES, ordenesCumplidas } from './Correo';
import { PIEZAS, POSTAL, sellosValidos, type PiezaNaval } from './Postal';
import { contarCestos } from './Camion';
import { contarCallaos } from './Bajamar';
import { ALBUM, ESPECIES, recuperarFotos, type Foto } from './Fotosub';
import { contarFletes, FLETES, MANIFIESTO } from './Pescante';
import { ID_APAREJOS, cestosABordo, origenCesto, recuperarBarquilla, type Barquilla } from './Barquilla';
import { ID_JULAN, origenDibujo, paginaPendiente, recuperarTrazado, type Trazado } from './Tizon';
import { recuperarObservacion, LENTE, type Observacion } from './Buscador';
import { recuperarTurno, RECETA, PEDIDOS, type TurnoArepas } from './Arepas';
import { avanceDomino, type DominoGuardado } from './Domino';
import { avanceQueso, ID_QUESO } from './Queso';
import { avanceReparto, type RepartoGuardado } from './Reparto';
import { recuperarSilbo, type Leccion } from './Silbo';
import type { Oficio } from './OficiosMogan';
import { PREMIOS_TRAMO, type ProgresoTramo } from './TramoCanario';

export interface EstadoMision {
  estado: 'pendiente' | 'activa' | 'completada';
  paso: number;
  /** Progreso dentro del paso actual (p. ej. 2 de 3 cabras). */
  progreso: number;
  /** Identificadores de los objetos de mapa ya recogidos durante este paso. */
  origenes?: string[];
}

export interface Partida {
  version: 1;
  islaActual: IslaId;
  pueblo?: Pueblo;
  visitas?: Pueblo[];
  postal?: Pueblo | 'mapa';
  selladas?: Pueblo[];
  atuendo?: Atuendo;
  mapaTeide?: 1 | 2;
  /** Sin valor hasta encontrar a Chispa. Con false descansa en casa. */
  chispa?: boolean;
  /** Tras la adopción, false deja a Bizcocho descansando con doña Ana. */
  bizcocho?: boolean;
  /** Cara de la chapa elegida al probarla en el collar de Chispa. */
  chapa?: 'sol' | 'luna';
  escala?: string;
  pasoLitoral?: PasoLitoral;
  simbolos: IslaId[];
  misiones: Record<string, EstadoMision>;
  tramoCanario?: ProgresoTramo;
  silbo?: Leccion;
  pleita?: number;
  reparto?: RepartoGuardado;
  domino?: DominoGuardado;
  arepas?: TurnoArepas;
  buscador?: Observacion;
  /** Posición de la lámpara y secuencia de clavos de la hoja actual. */
  trazado?: Trazado;
  /** Posición de la última palada completa en el puerto de Caleta de Sebo. */
  barquilla?: Barquilla;
  /** Diatomeas y última grieta. El reloj no avanza durante la ausencia. */
  jameito?: Huella;
  /** Última corriente que el cuervo atravesó por completo. */
  alisios?: Pasaje;
  tranvia?: Talon;
  /** Ritmo que dejó el viajero en el reloj de Teror. */
  repique?: Golpe[];
  /** Últimas dos losas firmes de la ronda de Santa Ana. */
  canes?: HuellaCanes;
  domingo?: MarcaDomingo;
  /** Apoyos completos en las tres series de Joapira. */
  brega?: number;
  /** Presas encontradas en los tres prados de La Dehesa. */
  picoteos?: number;
  /** Segmentos ajustados en el simulador del GTC. */
  reflejos?: number;
  /** Versos respondidos en el Pozo y ritmo grabado en el tambor de viaje. */
  coplasPozo?: number;
  compasPozo?: Pulso[];
  /** Corrientes observadas al bajar desde La Peña. */
  cernicalo?: number;
  /** Tramos completados con el banco de gueldes de Tacorón. */
  gueldes?: number;
  /** Escalas terminadas en la lancha de La Estaca. */
  escalaEstaca?: number;
  /** Estratos que ya atravesó la gota bajo el til del Garoé. */
  nieblaGaroe?: number;
  /** Bombeos, orilla alcanzada y sal recogida en la maqueta de Timijiraque. */
  salinas?: Salinas;
  /** Tramo, última marca y lecturas de Rizo en El Bajón. */
  bajon?: Inmersion;
  /** Última maniobra del charrán en el Roque de la Bonanza. */
  vueloBonanza?: EscalaVuelo;
  /** Relieves iluminados antes de abrir la ventana de lava de La Caleta. */
  relieves?: number;
  /** Trabajo de la primera tanda de quesadillas en La Peña. */
  quesadillas?: number;
  /** Tramos recorridos con la bandeja desde la curva de la ermita. */
  merienda?: number;
  /** El broche de Yaiza puede seguir el camino o quedarse dentro de la mochila. */
  pardelaFuera?: boolean;
  /** Macetas ocupadas y última posición en la maqueta del aljibe. */
  aguada?: Surco;
  /** Observaciones terminadas en el mirador de Charco Azul. */
  norte?: number;
  /** Pasos completados en el coro y melodía del trío portátil. */
  afinacion?: number;
  copla?: number[];
  /** Último cruce sujeto en el cesto de Nisa. */
  cesteria?: number;
  /** Llevar el cesto en la mano es opcional, incluso después de ganarlo. */
  cestoEnMano?: boolean;
  /** Sala de la brújula, puentes levantados y última losa del viajero. */
  disco?: HuellaSol;
  /** Luces que ya han atravesado el disco en el encuentro con Guayota. */
  rayos?: number;
  /** Bultos ya depositados en el embarcadero de Las Puntas. */
  fletes?: number;
  /** Posición de la cámara e instante de cada toma, sin píxeles ni fotos externas. */
  fotosub?: Foto[];
  /** Instantes de las nueve tomas de Salmor, ordenados por especie. */
  rafagas?: number[];
  /** Pasos abiertos en La Caleta. Volver a la salida completa el cuaderno. */
  callaos?: number;
  /** Cada cesto es una parada. El último aún queda antes de la meta. */
  mudada?: number;
  /** Marcas de la postal, en cualquier orden. */
  sellos?: PiezaNaval[];
  /** Tramos cumplidos antes de largar el ancla en La Punta. */
  correo?: number;
  /** Orden de los charcos del pañuelo. El pozo es la meta final. */
  puntadas?: number[];
  /** Enganches y aros ya recorridos por los barcos de La Maceta. */
  amarres?: number;
  /** Lajas alcanzadas por el juguete de Guinea. */
  solana?: number;
  /** Paradas iluminadas bajo el poblado de Guinea. */
  tubo?: number;
  /** Posición de las agujas y campanadas ya acertadas en la villa. */
  reloj?: Cuerda;
  /** Posiciones de las lentes o próxima bocana de la maqueta de Orchilla. */
  linterna?: Farol;
  hilera?: number;
  /** Paños de la maqueta de El Pinar, en orden de colocación. */
  mamposteria?: PasoCasa[];
  /** Lugar de la pieza y puentes abiertos en el libro de la Publiteca. */
  lectura?: Lectura;
  /** Última esquina de Bizcocho, solo durante la búsqueda en el Risco. */
  refugio?: number;
  oficios?: Partial<Record<Oficio, number[]>>;
  inventario: string[];
  corazones: number;
}

const datos = casilla('canaryquest-partida');

function esPartidaValida(dato: unknown): dato is Partida {
  if (typeof dato !== 'object' || dato === null) return false;
  const p = dato as Record<string, unknown>;
  return (
    p.version === 1 &&
    typeof p.islaActual === 'string' &&
    Array.isArray(p.simbolos) &&
    typeof p.misiones === 'object' &&
    p.misiones !== null && !Array.isArray(p.misiones) &&
    Array.isArray(p.inventario) &&
    typeof p.corazones === 'number'
  );
}

export const SaveManager = {
  nueva(): Partida {
    return {
      version: 1,
      islaActual: 'gran-canaria',
      pueblo: 'mogan',
      simbolos: [],
      misiones: {},
      inventario: [],
      corazones: 3,
    };
  },

  cargar(): Partida | null {
    try {
      const crudo = datos.leer();
      if (crudo === null) return null;
      const dato: unknown = JSON.parse(crudo);
      if (!esPartidaValida(dato)) return null;
      if (!dato.pueblo || typeof dato.escala !== 'string') delete dato.escala;
      if (dato.pasoLitoral !== undefined) {
        const paso = continuarPaseo(dato);
        if (paso) dato.pasoLitoral = paso;
        else delete dato.pasoLitoral;
      }
      if (!dato.oficios || typeof dato.oficios !== 'object' || Array.isArray(dato.oficios)) delete dato.oficios;
      if (dato.fletes !== undefined) {
        const fletes = contarFletes(dato.fletes);
        dato.fletes = fletes === FLETES.length && !dato.inventario.includes(MANIFIESTO) ? 0 : fletes;
      }
      if (dato.sellos !== undefined || dato.inventario.includes(POSTAL)) {
        const sellos = dato.inventario.includes(POSTAL) ? [...PIEZAS] : sellosValidos(dato.sellos);
        if (sellos.length === PIEZAS.length && !dato.inventario.includes(POSTAL)) sellos.pop();
        if (sellos.length) dato.sellos = sellos;
        else delete dato.sellos;
      }
      if (dato.disco !== undefined) {
        const h = !dato.inventario.includes(SOL) && recuperarSol(dato.disco);
        if (h) dato.disco = h;
        else delete dato.disco;
      }
      if (dato.afinacion !== undefined || dato.copla !== undefined) {
        const trio = dato.inventario.includes(TRIO);
        const nivel = !trio && recuperarAfinacion(dato.afinacion);
        const copla = trio && recuperarCopla(dato.copla);
        if (nivel) dato.afinacion = nivel;
        else delete dato.afinacion;
        if (copla && copla.length) dato.copla = copla;
        else delete dato.copla;
      }
      if (dato.norte !== undefined) {
        const paso = !dato.inventario.includes(CARTA_POLAR) && recuperarRumbo(dato.norte);
        if (paso) dato.norte = paso;
        else delete dato.norte;
      }
      if (dato.cesteria !== undefined) {
        const tejido = !dato.inventario.includes(CESTO) && recuperarTejido(dato.cesteria);
        if (tejido) dato.cesteria = tejido;
        else delete dato.cesteria;
      }
      if (dato.cestoEnMano !== true || !dato.inventario.includes(CESTO)) delete dato.cestoEnMano;
      if (dato.aguada !== undefined) {
        const marca = !dato.inventario.includes(JARRILLO) && recuperarSurco(dato.aguada);
        if (marca) dato.aguada = marca;
        else delete dato.aguada;
      }
      if (dato.coplasPozo !== undefined || dato.compasPozo !== undefined) {
        const tambor = dato.inventario.includes(TAMBOR_POZO);
        const verso = !tambor && marcaCoplas(dato.coplasPozo);
        const compas = tambor && leerCompasPozo(dato.compasPozo);
        if (verso) dato.coplasPozo = verso;
        else delete dato.coplasPozo;
        if (compas) dato.compasPozo = compas;
        else delete dato.compasPozo;
      }
      if (dato.relieves !== undefined) {
        const n = !dato.inventario.includes(VENTANA_DE_LAVA) && leerRelieve(dato.relieves);
        if (n) dato.relieves = n;
        else delete dato.relieves;
      }
      if (dato.vueloBonanza !== undefined) {
        const n = !dato.inventario.includes(PLUMA_PLATA) && leerVuelo(dato.vueloBonanza);
        if (n) dato.vueloBonanza = n;
        else delete dato.vueloBonanza;
      }
      if (dato.bajon !== undefined) {
        const n = !dato.inventario.includes(CAMPANA_BAJON) && leerInmersion(dato.bajon);
        if (n) dato.bajon = n;
        else delete dato.bajon;
      }
      if (dato.salinas !== undefined) {
        const s = !dato.inventario.includes(MOLINO) && leerSalinas(dato.salinas);
        if (s) dato.salinas = s;
        else delete dato.salinas;
      }
      if (dato.nieblaGaroe !== undefined) {
        const n = !dato.inventario.includes(NUBE) && etapaGuardada(dato.nieblaGaroe);
        if (n) dato.nieblaGaroe = n;
        else delete dato.nieblaGaroe;
      }
      if (dato.escalaEstaca !== undefined) {
        const n = !dato.inventario.includes(CORREILLO) && escalaDelFlete(dato.escalaEstaca);
        if (n) dato.escalaEstaca = n;
        else delete dato.escalaEstaca;
      }
      if (dato.gueldes !== undefined) {
        const tramo = !dato.inventario.includes(MOVIL_CALMAS) && tramoGueldes(dato.gueldes);
        if (tramo) dato.gueldes = tramo;
        else delete dato.gueldes;
      }
      if (dato.cernicalo !== undefined) {
        const n = !dato.inventario.includes(VELETA) && marcaCernicalo(dato.cernicalo);
        if (n) dato.cernicalo = n;
        else delete dato.cernicalo;
      }
      if (dato.pardelaFuera !== true || !dato.inventario.includes(PARDELA_PAPEL)) delete dato.pardelaFuera;
      if (dato.merienda !== undefined) {
        const n = dato.inventario.includes(CAJA_DACIL) && !dato.inventario.includes(PARDELA_PAPEL)
          && marcaMerienda(dato.merienda);
        if (n) dato.merienda = n;
        else delete dato.merienda;
      }
      if (dato.quesadillas !== undefined) {
        const n = !dato.inventario.includes(CAJA_DACIL) && marcaHornada(dato.quesadillas);
        if (n) dato.quesadillas = n;
        else delete dato.quesadillas;
      }
      if (dato.reflejos !== undefined) {
        const n = !dato.inventario.includes(VISOR) && marcaReflejos(dato.reflejos);
        if (n) dato.reflejos = n;
        else delete dato.reflejos;
      }
      if (dato.picoteos !== undefined) {
        const n = !dato.inventario.includes(CAMINERO) && marcaPicoteos(dato.picoteos);
        if (n) dato.picoteos = n;
        else delete dato.picoteos;
      }
      if (dato.brega !== undefined) {
        const marca = !dato.inventario.includes(BANDERIN) && marcaDeBrega(dato.brega);
        if (marca) dato.brega = marca;
        else delete dato.brega;
      }
      if (dato.domingo !== undefined) {
        const marca = !dato.inventario.includes(CAJA_SARO) && marcaDomingo(dato.domingo);
        if (marca) dato.domingo = marca;
        else delete dato.domingo;
      }
      if (dato.canes !== undefined) {
        const pareja = !dato.inventario.includes(CHAPA) && recuperarCanes(dato.canes);
        if (pareja) dato.canes = pareja;
        else delete dato.canes;
      }
      if (dato.repique !== undefined) {
        const golpes = leerRepique(dato.repique);
        if (golpes.length) dato.repique = golpes;
        else delete dato.repique;
      }
      const pasaje = leerTalon(dato.tranvia, dato.inventario.includes(PASAJE_TRIANA));
      if (pasaje) dato.tranvia = pasaje;
      else delete dato.tranvia;
      if (dato.alisios !== undefined) {
        const h = !dato.inventario.includes(BILLETE) && validarPasaje(dato.alisios);
        if (h) dato.alisios = h;
        else delete dato.alisios;
      }
      if (dato.jameito !== undefined) {
        const h = !dato.inventario.includes(FICHA) && recuperarHuella(dato.jameito);
        if (h) dato.jameito = h;
        else delete dato.jameito;
      }
      if (dato.lectura !== undefined) {
        const lectura = !dato.inventario.includes(MARCAPAGINAS) && lecturaValida(dato.lectura);
        if (lectura) dato.lectura = lectura;
        else delete dato.lectura;
      }
      if (dato.hilera !== undefined && (dato.inventario.includes(CAMELLO) || !paradaValida(dato.hilera)))
        delete dato.hilera;
      if (dato.amarres !== undefined) {
        const n = dato.inventario.includes(VAPOR) ? 0 : amarresValidos(dato.amarres);
        if (n) dato.amarres = n;
        else delete dato.amarres;
      }
      if (dato.mamposteria !== undefined) {
        const pasos = dato.inventario.includes(CASA) ? [] : recuperarCasa(dato.mamposteria);
        if (pasos.length) dato.mamposteria = pasos;
        else delete dato.mamposteria;
      }
      if (dato.linterna !== undefined) {
        const farol = !dato.inventario.includes(FAROL) && farolValido(dato.linterna);
        if (farol) dato.linterna = farol;
        else delete dato.linterna;
      }
      if (dato.reloj !== undefined) {
        const cuerda = !dato.inventario.includes(RELOJ) && cuerdaValida(dato.reloj);
        if (cuerda) dato.reloj = cuerda;
        else delete dato.reloj;
      }
      if (dato.tubo !== undefined || dato.inventario.includes(LAMINA)) {
        const n = dato.inventario.includes(LAMINA) ? PARADAS.length : galeriasGuardadas(dato.tubo);
        if (n) dato.tubo = n;
        else delete dato.tubo;
      }
      if (dato.solana !== undefined || dato.inventario.includes(LAGARTO)) {
        const n = dato.inventario.includes(LAGARTO) ? SOLANAS.length : solesGuardados(dato.solana);
        if (n) dato.solana = n;
        else delete dato.solana;
      }
      if (dato.puntadas !== undefined || dato.inventario.includes(PANUELO)) {
        const orden = puntadasValidas(dato.puntadas);
        if (dato.inventario.includes(PANUELO))
          OJALES.forEach((_, i) => { if (!orden.includes(i)) orden.push(i); });
        if (orden.length) dato.puntadas = orden;
        else delete dato.puntadas;
      }
      if (dato.correo !== undefined || dato.inventario.includes(CAMPANA)) {
        const n = dato.inventario.includes(CAMPANA) ? ORDENES.length : ordenesCumplidas(dato.correo);
        if (n) dato.correo = n;
        else delete dato.correo;
      }
      if (dato.mudada !== undefined) {
        const cestos = contarCestos(dato.mudada);
        if (cestos) dato.mudada = cestos;
        else delete dato.mudada;
      }
      if (dato.callaos !== undefined) {
        const abiertos = contarCallaos(dato.callaos);
        if (abiertos) dato.callaos = abiertos;
        else delete dato.callaos;
      }
      if (dato.rafagas !== undefined || dato.inventario.includes(TIRA)) {
        const serie = recuperarRafagas(dato.rafagas);
        if (serie.length < TIRADA) dato.inventario = dato.inventario.filter(id => id !== TIRA);
        else if (!dato.inventario.includes(TIRA)) dato.inventario.push(TIRA);
        if (serie.length) dato.rafagas = serie;
        else delete dato.rafagas;
      }
      if (dato.fotosub !== undefined) {
        const fotos = recuperarFotos(dato.fotosub);
        if (fotos.length === ESPECIES.length && !dato.inventario.includes(ALBUM)) fotos.pop();
        if (fotos.length) dato.fotosub = fotos;
        else delete dato.fotosub;
      }
      if (dato.pleita !== undefined) dato.pleita = avanceQueso(dato.pleita);
      const observacion = !dato.inventario.includes(LENTE) && recuperarObservacion(dato.buscador);
      if (observacion) dato.buscador = observacion;
      else delete dato.buscador;
      const arepas = recuperarTurno(dato.arepas);
      if (arepas && (arepas.pedido < PEDIDOS.length || dato.inventario.includes(RECETA))) dato.arepas = arepas;
      else delete dato.arepas;
      const domino = avanceDomino(dato.domino);
      if (domino) dato.domino = domino;
      else delete dato.domino;
      const reparto = avanceReparto(dato.reparto, dato.misiones[ID_QUESO]);
      if (reparto) dato.reparto = reparto;
      else delete dato.reparto;
      const silbo = recuperarSilbo(dato.silbo);
      if (silbo) dato.silbo = silbo;
      else delete dato.silbo;
      const tramo = dato.tramoCanario;
      if (!tramo || typeof tramo !== 'object' || Array.isArray(tramo)) delete dato.tramoCanario;
      else if (tramo.mogan !== undefined) {
        const m = tramo.mogan;
        if (!m || !['espigon', 'identificar', 'soltar', 'completada'].includes(m.fase)) delete tramo.mogan;
        else if (m.fase === 'identificar' && ![0, 1, 2].includes(m.pistas)) m.pistas = 0;
        else if (m.fase === 'completada' && !dato.inventario.includes(PREMIOS_TRAMO.mogan))
          tramo.mogan = { fase: 'soltar' }; // Permite recuperar la entrega si faltaba el premio.
      }
      for (const [id, e] of Object.entries(dato.misiones)) {
        if (!e || !['pendiente', 'activa', 'completada'].includes(e.estado) ||
          !Number.isInteger(e.paso) || e.paso < 0 || !Number.isInteger(e.progreso) || e.progreso < 0) {
          delete dato.misiones[id];
          continue;
        }
        if (Array.isArray(e.origenes)) {
          e.origenes = [...new Set(e.origenes.filter(o => typeof o === 'string' && o.length > 0))]
            .slice(0, e.progreso);
        }
        if (!Array.isArray(e.origenes) || !e.origenes.length) delete e.origenes;
      }
      const rayos = rayosGuardados(dato, dato.rayos);
      if (rayos) dato.rayos = rayos;
      else delete dato.rayos;
      const felo = dato.misiones[ID_APAREJOS];
      if (felo?.estado === 'activa' && felo.paso === 1) {
        felo.progreso = cestosABordo(felo);
        if (felo.progreso) felo.origenes = Array.from({ length: felo.progreso }, (_, i) => origenCesto(i));
        else delete felo.origenes;
      }
      const barquilla = recuperarBarquilla(dato.barquilla, felo);
      if (barquilla) dato.barquilla = barquilla;
      else delete dato.barquilla;
      const julan = dato.misiones[ID_JULAN];
      if (julan?.estado === 'activa' && julan.paso === 1) {
        // Las hojas se completan en orden. Una marca adelantada o repetida
        // en la copia antigua no debe bloquear el siguiente dibujo.
        julan.progreso = paginaPendiente(julan);
        if (julan.progreso) julan.origenes = Array.from({ length: julan.progreso }, (_, i) => origenDibujo(i));
        else delete julan.origenes;
      }
      const trazado = recuperarTrazado(dato.trazado, julan);
      if (trazado) dato.trazado = trazado;
      else delete dato.trazado;
      const gato = dato.misiones.bizcocho;
      if (!refugioValido(dato.refugio) || gato?.estado !== 'activa' || gato.paso !== 1) delete dato.refugio;
      if (typeof dato.bizcocho !== 'boolean' || gato?.estado !== 'completada') delete dato.bizcocho;
      recuperarViajero(dato);
      return dato;
    } catch {
      return null;
    }
  },

  guardar(partida: Partida): void {
    datos.guardar(JSON.stringify(partida));
  },

  borrar: datos.borrar,
  temporal: datos.temporal,
};
