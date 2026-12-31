import type { Canal } from '../../sistemas/Salas';

export interface Conexion extends Canal {
  saturado(): boolean;
}

export interface Eventos {
  recibir(texto: string): void;
  perdida(): void;
  error(texto: string): void;
}

/** El aula nunca carga Trystero ni consulta servicios de señalización. */
export function conectarCentro(entrada: string, eventos: Eventos): Conexion {
  const url = new URL('/sala', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(url);
  ws.onopen = () => ws.send(entrada);
  ws.onmessage = e => eventos.recibir(e.data);
  ws.onclose = eventos.perdida;
  return {
    send(texto) { if (ws.readyState === WebSocket.OPEN) ws.send(texto); },
    close: () => ws.close(),
    saturado: () => ws.bufferedAmount > 1536,
  };
}
