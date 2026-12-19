import { AULA as t } from '../../data/dialogos';
import { PUEBLOS, type Pueblo } from '../../data/pueblos';
import { CODIGO, esPueblo, leerPaso, PLAZAS, type Compa, type Paso } from '../../sistemas/Aula';

const numeroValido = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= PLAZAS;

export function redAula(pueblo: Pueblo, cambiar: (texto?: string) => void, senal: (n: number) => void) {
  let canal: WebSocket | undefined;
  let billete: string | undefined, reserva = 0, reintento = 0, espera = 0;
  let anterior = '';
  const sala = { numero: 0, codigo: '', grupo: [] as Compa[], conectando: false };

  function dejar(texto?: string) {
    window.clearTimeout(espera);
    window.clearTimeout(reintento);
    if (canal?.readyState === WebSocket.OPEN) canal.send('{"tipo":"salir"}');
    canal?.close();
    canal = undefined;
    billete = undefined;
    reserva = 0;
    sala.codigo = '';
    sala.numero = 0;
    sala.grupo = [];
    sala.conectando = false;
    cambiar(texto);
  }
  function conectar(codigo = '') {
    if (canal || (sala.conectando && !billete)) return;
    if (billete && Date.now() >= reserva) return dejar(t.sinRed);
    sala.conectando = true;
    cambiar(billete ? t.volverRed : t.conectar);
    const url = new URL('/sala', location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    try { canal = new WebSocket(url); } catch { return dejar(t.sinRed); }
    const socket = canal;
    espera = window.setTimeout(() => socket.close(), 5500);
    socket.onopen = () => {
      if (socket === canal) socket.send(JSON.stringify({ tipo: codigo ? 'entrar' : 'crear', pueblo, codigo, billete }));
    };
    socket.onmessage = e => {
      if (socket !== canal) return;
      let dato;
      try { dato = JSON.parse(e.data); } catch { return dejar(t.sinRed); }
      switch (dato?.tipo) {
        case 'entrada': {
          if (!numeroValido(dato.numero) || typeof dato.codigo !== 'string' || !CODIGO.test(dato.codigo)
            || typeof dato.billete !== 'string') return dejar(t.sinRed);
          window.clearTimeout(espera);
          const vuelta = !!billete;
          sala.codigo = dato.codigo;
          sala.numero = dato.numero;
          sala.conectando = false;
          billete = dato.billete;
          reserva = 0;
          anterior = '';
          cambiar(vuelta ? t.recuperada : '');
          break;
        }
        case 'grupo': {
          if (!sala.numero || !Array.isArray(dato.grupo) || dato.grupo.length > PLAZAS) return dejar(t.sinRed);
          const grupo: Compa[] = [];
          for (const m of dato.grupo) {
            if (!numeroValido(m?.numero) || grupo.some(c => c.numero === m.numero)) return dejar(t.sinRed);
            grupo.push({ numero: m.numero, paso: leerPaso(m.paso, pueblo) });
          }
          if (!grupo.some(c => c.numero === sala.numero)) return dejar(t.sinRed);
          sala.grupo = grupo;
          cambiar();
          break;
        }
        case 'mira':
          if (numeroValido(dato.numero)) senal(dato.numero);
          break;
        case 'otro': {
          const lugar: unknown = dato.pueblo;
          return dejar(esPueblo(lugar) ? t.otro(PUEBLOS[lugar].nombre) : t.invalida);
        }
        case 'cerrada': return dejar(t.cerrada);
        case 'invalida': return dejar(t.invalida);
        case 'llena': return dejar(t.llena);
        case 'ocupado': return dejar(t.ocupado);
        default: dejar(t.sinRed);
      }
    };
    socket.onclose = () => {
      if (socket !== canal) return;
      window.clearTimeout(espera);
      canal = undefined;
      sala.grupo = [];
      if (!billete) return dejar(t.sinRed);
      if (!reserva) reserva = Date.now() + 16000;
      sala.conectando = true;
      cambiar(t.volverRed);
      reintento = window.setTimeout(() => conectar(sala.codigo), 1200);
    };
  }
  function enviar(paso: Paso | null) {
    if (!sala.numero || sala.conectando || canal?.readyState !== WebSocket.OPEN || canal.bufferedAmount > 1536) return;
    const texto = JSON.stringify({ tipo: 'paso', paso });
    if (texto === anterior) return;
    anterior = texto;
    canal.send(texto);
  }
  function indicar() {
    if (canal?.readyState === WebSocket.OPEN && !sala.conectando) canal.send('{"tipo":"mira"}');
  }
  return { sala, conectar, dejar, enviar, indicar };
}
