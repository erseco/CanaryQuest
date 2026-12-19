import { PRIMERA_LUZ as t } from '../../data/dialogos';
import { DESTELLO } from '../../sistemas/Linterna';
import './farol.css';

export function deOrchilla(figura: HTMLElement) {
  figura.className = 'farol-de-bolsillo';
  figura.style.setProperty('--intervalo', DESTELLO + 's');
  figura.innerHTML = `<svg aria-hidden="true" viewBox="0 0 202 186" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="farol-laton" x1="0" x2="1" y1="0" y2="0">
        <stop stop-color="#613726"/><stop offset=".18" stop-color="#dc943b"/><stop offset=".33" stop-color="#fff5bc"/>
        <stop offset=".6" stop-color="#eab75d"/><stop offset=".82" stop-color="#975329"/><stop offset="1" stop-color="#ffc465"/>
      </linearGradient>
      <radialGradient id="farol-pulido"><stop stop-color="#9ad7d8"/><stop offset=".7" stop-color="#397a83"/><stop offset="1" stop-color="#164254"/></radialGradient>
      <radialGradient id="farol-cerco"><stop offset=".04" stop-color="#fffbe0"/><stop offset=".29" stop-color="#ffe18b" stop-opacity=".85"/>
        <stop offset="1" stop-color="#ffbf55" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M92 44V21a9 9 0 1 1 18 0v23" stroke="#784b30" stroke-width="8" fill="none"/>
    <path d="M92 44V21a9 9 0 1 1 18 0v23" stroke="#ffdd86" stroke-width="4" fill="none"/>
    <ellipse cx="101" cy="169" rx="60" ry="7" fill="#050e21" opacity=".54"/>
    <g fill="url(#farol-laton)" stroke="#623420" stroke-width="2">
      <path d="M57 72q3-25 34-30V33h20v9q31 5 34 30Z"/>
      <rect x="83" y="34" width="36" height="9" rx="4"/>
      <path d="M61 72h80v67H61z" fill="#1e454b"/>
      <path d="M61 132h80l8 24q3 10-7 11H60q-10-1-7-11Z"/>
      <rect x="48" y="64" width="106" height="11" rx="5"/>
      <rect x="49" y="131" width="104" height="11" rx="5"/>
    </g>
    <g fill="#482825">${[72,81,90,99,108,117,126].map(x => `<rect x="${x}" y="53" width="4" height="7" rx="2"/>`).join('')}</g>
    <rect x="66" y="76" width="70" height="53" rx="9" fill="url(#farol-pulido)"/>
    <g stroke="#c6f4f3" opacity=".81" fill="none" stroke-width="1.7">
      ${[8,14,20,26].map(r => `<ellipse cx="101" cy="103" rx="${r * 1.22}" ry="${r}"/>`).join('')}
    </g>
    <g class="luz">
      <circle cx="101" cy="103" r="82" fill="url(#farol-cerco)"/>
      <path fill="#fff4b1" opacity=".38" d="M101 103 2 80v46zM101 103l99-23v46z"/>
      <circle cx="101" cy="103" r="13" fill="#fffde1"/>
    </g>
    <g fill="url(#farol-laton)" stroke="#814322">
      <rect x="59" y="74" width="7" height="58" rx="3"/><rect x="136" y="74" width="7" height="58" rx="3"/>
      <rect x="51" y="155" width="100" height="8" rx="4"/>
      <circle cx="101" cy="151" r="10"/>
    </g>
    <path d="m101 143 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#693a2d"/>
  </svg>
  <figcaption>${t.farol}<button type="button">${t.encender}</button></figcaption>`;
  const boton = figura.querySelector('button')!;
  boton.onclick = () => {
    boton.textContent = figura.classList.toggle('encendido') ? t.apagar : t.encender;
  };
}
