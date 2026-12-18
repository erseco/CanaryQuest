import { TUBO } from '../../data/dialogos';
import './lamina.css';

/** La misma estampa se abre al final del paseo y se guarda en la mochila.
 * Tres higos, la escalera y la luz que recorta el techo del jameo. */
export function estampa() {
  const marco = document.createElement('figure');
  marco.className = 'lamina-guinea';
  const ramas = [
    [95, 116, -71, 0.861], [115, 91, -40, 0.913], [126, 118, -4, 1],
    [141, 72, -28, 1.08], [167, 108, 6, 0.983], [179, 78, 17, 0.845],
    [203, 89, 39, 0.796], [227, 108, 51, 0.922], [207, 123, 61, 0.756],
  ];
  const hojas = ramas.map(([x, y, a, r], i) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})">
    <path d="M0 16 Q-9 12 -23 13 l4 -5 q-11 -7 -12 -18 q8 0 16 6 l-4 -15 l9 3 l4 5 l1 -13 l7 -8 l4 8 l1 14 l11 -9 q4 10 -2 17 q9 -6 15 -7 l-2 12 l-9 7 l6 2 q-18 6 -26 4"
      fill="${['#24736a', '#5a954e', '#92ad35'][i % 3]}" stroke="#173e3d" stroke-width="1.5"/>
    <path d="M0 18 L2 -24 M1 6 L-21 -5 M1 7 L21 -4 M1 2 L-13 -13 M1 3 L13 -11"
      stroke="#d6db75" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>`).join('');
  const frutos = [[111,135,-16],[158,112,11],[204,143,24]].map(([x,y,a]) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <path d="M0 -16 q-4 9 -9 14 a11 11 0 1 0 18 0 q-6 -6 -6 -14 Z" fill="#932b45" stroke="#481f37" stroke-width="1.7"/>
    <path d="M-1 -8 Q-9 3 -3 9" stroke="#ffa37c" stroke-width="2" fill="none"/>
    <path d="M1 -16 L4 -22" stroke="#565725" stroke-width="3"/></g>`).join('');
  marco.innerHTML = `<svg viewBox="0 0 320 232" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="320" height="232" fill="#ffe2a4"/>
    <rect x="7" y="7" width="306" height="218" fill="#213746" stroke="#975128" stroke-width="2"/>
    <path fill="#845046" d="M27 212 L18 121 54 68 90 23 263 28 301 113 295 215Z"/>
    <path fill="#bd7141" d="M41 202 L62 120 102 37 248 38 268 83 288 160 275 213 45 212Z"/>
    <path fill="#ffb452" d="M66 200 L80 118 114 28 223 22 266 185 238 206Z"/>
    <path fill="#ffefac" d="M86 200 L151 22 217 16 216 179 196 201Z"/>
    <path fill="#8ad2ce" d="M85 35 L91 17 251 16 231 55 203 48 195 37 156 49 117 50 95 44Z"/>
    <circle cx="181" cy="33" r="13" fill="#fff3bc"/>
    <path fill="#4a3641" d="M10 17 L10 146 32 121 42 88 58 76 63 58 82 64 84 44 102 36 137 40 158 20 154 12Z M310 12 L310 109 282 82 252 54 217 46 199 21 181 12Z"/>
    <path d="M22 208 Q143 164 280 182 L312 224 8 224Z" fill="#8e563d"/>
    <path d="M266 207 L256 170 269 170 269 154 286 154 286 138 302 138" stroke="#162b36" stroke-width="6" fill="none"/>
    <path d="M137 196 L156 178 148 132 100 119 92 94 109 113 143 119 112 77 156 114 166 62 165 114 211 81 187 115 232 113 215 127 182 127 164 144 173 182 206 194 176 191 152 193Z" fill="#4f2e26" stroke="#412538" stroke-linejoin="round" stroke-width="2"/>
    <path d="M163 187 L156 143 163 123 161 141 167 181 M156 142 L124 109 155 132" fill="#bd7041"/>
    ${hojas}${frutos}
    <path fill="#1b3741" d="M8 135 L38 153 38 177 58 168 79 191 106 207 231 203 253 190 265 197 285 167 312 153 312 224 8 224Z"/>
    <path fill="none" stroke="#f8c962" stroke-width="1.5" d="M17 17H303V215H17Z M23 23h21m232 0h21M23 209h21m232 0h21"/>
  </svg><figcaption>${TUBO.firma}</figcaption>`;
  return marco;
}
