import { LIBRO as t } from '../../data/dialogos';
import './marca.css';

export function marcaDePapel(fila: Element) {
  const boton = document.createElement('button');
  boton.className = 'marca-de-papel';
  boton.type = 'button';
  boton.setAttribute('aria-label', t.voltear);
  boton.setAttribute('aria-pressed', 'false');
  boton.innerHTML = `<svg aria-hidden="true" viewBox="0 0 336 87" xmlns="http://www.w3.org/2000/svg">
    <g class="anverso">
      <path d="M56 3H334L312 44L334 84H56Z" fill="#12534f" stroke="#164036" stroke-width="2"/>
      <path d="M62 9H324L304 44L324 78H62Z" fill="none" stroke="#edb05e" stroke-width="2"/>
      <path d="M90 14H314M90 72H314" stroke="#efcc78" stroke-dasharray="3 4"/>
      <g fill="#e69f41" stroke-linejoin="round" stroke-linecap="round">
        ${[110, 178, 246]
          .map(
            (x, i) => `<g transform="translate(${x} 60) rotate(${i === 1 ? -25 : -36})">
          <path d="M5 0Q20 -25 38 -12L31 -9L41 -10L63 0L45 8L37 5L39 10Q19 17 5 0Z" stroke="#fcc85a" stroke-width="2.1"/>
          <path d="M5 0Q20 -25 38 -12L31 -9L41 -10L63 0Z" fill="#ffe998"/>
          <path d="M-5 0H54M18 0L28 8M28 0L37 5M15 0L22 -8M23 0L32 -10" fill="none" stroke="#fff4b8" stroke-width="2"/>
        </g>`,
          )
          .join('')}
      </g>
    </g>
    <g class="reverso">
      <path d="M56 3H334L312 44L334 84H56Z" fill="#f3d9a1" stroke="#a3662f" stroke-width="2"/>
      <path d="M99 35H291M99 59H291" stroke="#d3ab6f"/>
      <text x="192" y="31" text-anchor="middle" fill="#62412c" font-size="17" font-style="italic">${t.titulo}</text>
      <text x="192" y="56" text-anchor="middle" fill="#62412c" font-size="17" font-style="italic">${t.firma}</text>
    </g>
    <circle cx="76" cy="43" r="8" fill="#784629" stroke="#d59743" stroke-width="4"/>
    <path d="M74 43Q38 62 4 41L18 39L10 30Q29 42 46 37Z" fill="#b74335" stroke="#852e2a" stroke-width="2"/>
    <path d="M74 43Q53 41 33 67L36 54L24 57Q41 35 74 40Z" fill="#ec643b" stroke="#902a25" stroke-width="2"/>
  </svg><span>${t.voltear}</span>`;
  boton.onclick = () => {
    const giro = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', String(giro));
    boton.querySelector('span')!.textContent = giro ? t.verPlumas : t.voltear;
    boton.setAttribute('aria-label', giro ? t.firma + ' · ' + t.verPlumas : t.voltear);
  };
  fila.append(boton);
}
