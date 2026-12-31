import { AULA } from '../data/dialogos';
import { CAMISAS, PERSONAJES, VIAJEROS, type Personaje } from '../sistemas/Viajero';
import './personajes.css';

/** Los retratos comparten paleta con las figuras 3D del paseo. */
export function selectorPersonaje(destino: Element, elegir: (id: Personaje) => void) {
  const fila = document.createElement('div');
  fila.className = 'personajes';
  fila.setAttribute('role', 'group');
  fila.setAttribute('aria-label', AULA.personaje);
  for (const id of VIAJEROS) {
    const { piel, pelo, camisa, peinado } = PERSONAJES[id];
    const b = document.createElement('button');
    b.type = 'button';
    b.value = id;
    b.innerHTML = `<svg viewBox="0 0 40 38" aria-hidden="true">
      <path fill="${CAMISAS[camisa]}" d="M3 38Q4 27 20 27T37 38Z"/>
      <g fill="${pelo}">
        ${peinado === 'coletas' ? '<circle cx="7" cy="14" r="7"/><circle cx="33" cy="14" r="7"/>' : ''}
        <rect x="7" y="3" width="26" height="${peinado === 'melena' ? 28 : 20}" rx="10"/>
      </g>
      <rect x="9" y="8" width="22" height="22" rx="10" fill="${piel}"/>
      <path fill="${pelo}" d="M8 16Q6 3 19 3Q33 2 32 16L25 10Q19 15 8 16"/>
      ${peinado === 'rizos' ? '<path stroke="'+pelo+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 6" d="M11 11Q18 2 30 10"/>' : ''}
      <path stroke="#251923" stroke-width="2.6" stroke-linecap="round" d="M15 18v2m10-2v2"/>
      <path stroke="#662e25" stroke-width="1.6" fill="none" d="M17 24q3 3 6 0"/>
    </svg>${AULA.jugadores[id]}`;
    b.onclick = () => elegir(id);
    fila.append(b);
  }
  destino.append(fila);
  return (actual?: Personaje, ocupados: Personaje[] = [], esperando = false) => {
    for (const b of fila.querySelectorAll('button')) {
      const ocupado = ocupados.includes(b.value as Personaje);
      b.disabled = ocupado || esperando;
      b.title = ocupado ? AULA.enUso : '';
      b.classList.toggle('en-uso', ocupado);
      b.setAttribute('aria-pressed', String(b.value === actual));
    }
  };
}
