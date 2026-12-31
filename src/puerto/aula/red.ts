import { conectarCentro, type Conexion } from './canal';
import { AULA as t } from '../../data/dialogos';
import type { Pueblo } from '../../data/pueblos';
import { CODIGO, esPueblo, leerPaso, PLAZAS, type Compa, type Paso } from '../../sistemas/Aula';

const numeroValido = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= PLAZAS;

export function redAula(pueblo: Pueblo, centro: boolean, cambiar: (texto?: string) => void, senal: (n: number) => void,
  otroLugar: (lugar: Pueblo, codigo: string) => void) {
  let canal: Conexion | undefined;
  let intento = 0;
  let billete: string | undefined, reserva = 0, reintento = 0, espera = 0;
  let anterior = '';
  const sala = { numero: 0, codigo: '', grupo: [] as Compa[], conectando: false };

  function dejar(texto?: string) {
    window.clearTimeout(espera);
    window.clearTimeout(reintento);
    intento++;
    if (sala.numero && !sala.conectando) canal?.send('{"tipo":"salir"}');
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
  async function conectar(codigo = '') {
    if (canal || (sala.conectando && !billete)) return;
    if (billete && Date.now() >= reserva) return dejar(t.sinRed);
    sala.conectando = true;
    cambiar(billete ? t.volverRed : t.conectar);
    const actual = ++intento;
    const entrada = JSON.stringify({ tipo: codigo ? 'entrar' : 'crear', pueblo, codigo, billete });
    const error = (texto: string) => { if (actual === intento) dejar(texto); };
    espera = window.setTimeout(() => error(t.sinRed), billete
      ? Math.max(0, reserva - Date.now()) : centro ? 5500 : 20000);
    function recibir(texto: string) {
      if (actual !== intento) return;
      let dato;
      try { dato = JSON.parse(texto); } catch { return dejar(t.sinRed); }
      switch (dato?.tipo) {
        case 'entrada': {
          if (codigo && codigo !== dato.codigo) return dejar(t.invalida);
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
          if (!codigo || !esPueblo(lugar) || lugar === pueblo) return dejar(t.invalida);
          dejar('');
          otroLugar(lugar, codigo);
          return;
        }
        case 'cerrada': return dejar(t.cerrada);
        case 'invalida': return dejar(t.invalida);
        case 'llena': return dejar(t.llena);
        case 'ocupado': return dejar(t.ocupado);
        default: dejar(t.sinRed);
      }
    }
    function perdida() {
      if (actual !== intento) return;
      intento++;
      canal?.close();
      window.clearTimeout(espera);
      canal = undefined;
      sala.grupo = [];
      if (!billete) return dejar(t.sinRed);
      if (!reserva) reserva = Date.now() + 16000;
      sala.conectando = true;
      cambiar(t.volverRed);
      reintento = window.setTimeout(() => conectar(sala.codigo), 1200);
    }
    const eventos = { recibir, perdida, error };
    try {
      if (centro) canal = conectarCentro(entrada, eventos);
      else {
        const { conectarP2P } = await import('./p2p');
        if (actual === intento) canal = conectarP2P(codigo, entrada, eventos);
      }
    } catch { error(t.sinRed); }
  }
  function enviar(paso: Paso | null) {
    if (!sala.numero || sala.conectando || !canal || canal.saturado()) return;
    const texto = JSON.stringify({ tipo: 'paso', paso });
    if (texto === anterior) return;
    anterior = texto;
    canal.send(texto);
  }
  function indicar() {
    if (canal && !sala.conectando) canal.send('{"tipo":"mira"}');
  }
  return { sala, conectar, dejar, enviar, indicar };
}
