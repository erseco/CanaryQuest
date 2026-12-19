import { PINAR } from '../../data/dialogos';
import { alturaPaseo } from '../paseo';
import { ATRIO, PLAZA } from './pinar-plano';
import type { Obras } from './pinar-taller';

const cal = '#fff6db', azul = '#30659a', verde = '#246059', olivo = '#60734c';
const tabaco = '#83472d', salmon = '#d28060', hierro = '#333a41', canela = '#a14d37';
const { PI, sin, cos } = Math;

type Frente = 'sur' | 'este' | 'oeste' | 'norte';
type Remate = 'hierro' | 'terraza' | 'azul' | 'teja' | 'galeria';

/** La fachada se coloca en el borde de la calle. Las puertas siguen
 * la cuesta y el balcón conserva una sola cota a lo largo del paño. */
function casa(o: Obras, lado: Frente, x: number, z: number, ancho: number, fondo: number,
  pisos: number, color: string, pintura: string, remate: Remate, puerta = 0, cota?: number) {
  const { t, bloque } = o;
  const giro = { sur: 0, este: PI / 2, oeste: -PI / 2, norte: PI }[lado];
  const dx = Math.round(sin(giro)), dz = Math.round(cos(giro));
  const X = (u: number, a: number) => x + dz * u + dx * a;
  const Z = (u: number, a: number) => z - dx * u + dz * a;
  const w = (l: number, p: number) => dx ? p : l, d = (l: number, p: number) => dx ? l : p;
  const ras = (u: number) => cota ?? alturaPaseo(X(u, 0.294), Z(u, 0.294), 'el-pinar');
  const altas = Math.max(ras(-ancho/2 + 0.26), ras(ancho/2 - 0.26));
  const fondoCasa = Math.min(ras(-ancho/2 + 0.26), ras(ancho/2 - 0.26)) - 1.729;
  const altura = altas + 2.891 * pisos;
  const a = X(0, -fondo/2), b = Z(0, -fondo/2);
  o.cal(a, (fondoCasa + altura) / 2, b, w(ancho,fondo), altura - fondoCasa, d(ancho,fondo), color);
  function r(c: string, u: number, h: number, v: number, l: number, alto: number, p: number) {
    bloque(c, X(u,v), h, Z(u,v), w(l,p), alto, d(l,p));
  }
  const hilada = remate === 'azul' || remate === 'galeria';
  for (const i of [-1,1]) {
    const u = i * (ancho/2 - 0.136);
    if (hilada) {
      for (let k = 0; k < pisos * 9; k++)
        r(k % 3 ? '#806050' : '#6b5143', u, altas + k * 0.317 + 0.162, 0.011,
          k%2 ? 0.32 : 0.449, 0.302, 0.154);
    } else {
      r(color === cal ? '#f3e5c4' : cal, u, (ras(u) + altura)/2, 0.02, 0.214, altura - ras(u), 0.133);
    }
  }
  const teja = remate === 'teja' || remate === 'azul';
  if (teja) {
    o.tejado(a, altura, b, w(ancho,fondo)+0.312, d(ancho,fondo)+0.292,
      Math.min(ancho, fondo) * 0.227, remate === 'azul');
  } else {
    const cornisa = color === cal ? salmon : cal;
    r(cornisa, 0, altura + 0.027, 0.114, ancho + 0.106, 0.134, 0.278);
    for (const s of [-1,1]) {
      r(color, s * (ancho/2 - 0.078), altura + 0.25, -fondo/2, 0.141, 0.573, fondo);
      r(color, 0, altura + 0.25, -fondo/2 + (fondo/2 - 0.087)*s, ancho, 0.574, 0.162);
    }
    r(cornisa, 0, altura + 0.559, -0.022, ancho + 0.046, 0.101, 0.276);
  }
  const n = Math.max(2, Math.floor(ancho / 2.307));
  for (let i = 0; i < n; i++) {
    const u = ancho * ((i + 0.5) / n - 0.5);
    const pie = ras(u);
    for (let piso = 0; piso < pisos; piso++) {
      const paso = !piso && (i === puerta || hilada);
      const alto = piso && remate !== 'terraza';
      const h = alto || paso ? 1.894 : 1.137;
      const base = piso ? altas + 3.176 : pie;
      const cy = base + (alto || paso ? 0.123 : 1.021) + h / 2;
      if (!piso) r('#745e50', u, pie - 0.035, -0.008, ancho / n, 0.686, 0.065);
      r(pintura, u, cy, 0.051, 1.063, h + 0.17, 0.162);
      if (paso || remate === 'azul') {
        const c = remate === 'azul' ? '#5391b5' : '#af754a';
        for (const s of [-1,1]) for (const l of [-1,1])
          r(c, u + s*0.244, cy + l*h/4, 0.144, 0.374, h/2 - 0.129, 0.041);
        r('#d4ac5d', u + 0.095, cy - 0.029, 0.189, 0.069, 0.157, 0.065);
      } else {
        r('#42666c', u, cy, 0.128, 0.861, h - 0.075, 0.038);
        t.ventanas.push([X(u,0.154),cy,Z(u,0.154),w(0.843,0.019),h-0.086,d(0.843,0.019)]);
        r(pintura, u, cy, 0.164, 0.079, h, 0.055);
        r(pintura, u, cy + h * 0.17, 0.164, 0.911, 0.073, 0.055);
      }
      r(hilada ? '#b29373' : cal, u, cy - h/2 - 0.097, 0.081, 1.226, 0.108, 0.291);
      if (alto && (remate === 'azul' || remate === 'teja')) {
        r(pintura, u, base + 0.717, 0.267, 1.26, 0.083, 0.093);
        for (let j = -4; j <= 4; j++) r(pintura, u + j*0.144, base + 0.347, 0.25, 0.041, 0.691, 0.035);
      }
    }
  }
  if (pisos < 2 || !['hierro','galeria'].includes(remate)) return;
  const h = altas + 3.121, tono = remate === 'galeria' ? cal : hierro;
  const l = ancho - 1.097;
  r(color === cal ? salmon : cal,0,h,0.311,l + 0.241,0.124,0.799);
  r(tono,0,h + 0.866,0.633,l + 0.119,0.078,0.107);
  for (const s of [-1,1]) {
    r(tono,s*l/2,h+0.872,0.326,0.083,0.084,0.651);
    for (let k = 0; k < 4; k++) r(tono,s*l/2,h+0.44,0.628-k*0.172,0.061,0.858,0.061);
  }
  const nBar = Math.floor(l / (remate === 'galeria' ? 0.24 : 0.194));
  for (let j = 1; j < nBar; j++) {
    const u = l * (j / nBar - 0.5);
    r(tono,u,h + 0.439,0.633,remate === 'galeria' ? 0.082 : 0.035,0.865,0.056);
    if (remate === 'galeria') r(tono,u,h+0.347,0.63,0.14,0.289,0.142);
  }
  if (remate === 'galeria') o.tejado(X(0,0.491), altura, Z(0,0.491), w(l+0.498,1.255), d(l+0.498,1.255), 0.349);
  for (const s of [-1,1]) {
    const u = s * (l/2 - 0.48);
    t.pieza(t.formas.poste, canela, X(u,0.385),h+0.205,Z(u,0.385),0.358,0.346,0.358);
    t.pieza(t.formas.esfera, '#639147', X(u,0.429),h+0.479,Z(u,0.429),0.318,0.264,0.276);
    for (let i=0;i<5;i++)
      t.pieza(t.formas.esfera, i%3 ? '#e65446' : '#ffbd86',X(u+0.226*sin(i*2.514),0.438),
        h+0.543+0.19*cos(i*2.514),Z(u+0.226*sin(i*2.514),0.612),0.096,0.098,0.094);
  }
}

/** Hacia el mirador se ven la trasera de la casa azul y su parra.
 * La cubierta de dos aguas asoma por encima del enrejado. */
function patio(o: Obras) {
  const { t, bloque } = o;
  const madera = '#724329', y = ATRIO;
  for (const z of [41.308,44.395,47.496]) {
    bloque(azul,0.128,y+4.377,z,0.144,1.661,1.184);
    t.ventanas.push([0.053,y+4.592,z,0.039,1.068,1.014]);
    bloque(azul,0.02,y+4.61,z,0.072,1.182,0.067);
    bloque(azul,0.019,y+4.649,z,0.073,0.068,1.022);
    bloque('#69a4ba',0.033,y+3.813,z,0.093,0.313,0.947);
    bloque('#b8a594',0.007,y+3.488,z,0.333,0.094,1.306);
  }
  bloque('#917461',0.095,y+0.159,44.612,0.185,0.874,9.546);
  bloque(madera,0.036,y+1.092,44.394,0.177,2.273,1.396);
  for (const x of [-0.114,-2.422]) {
    bloque(madera,x,y+2.661,44.547,0.151,0.214,7.982);
    for (const z of [41.269,44.324,47.699]) {
      if (x > -1 && z === 44.324) continue;
      bloque(tabaco,x,y+1.002,z,0.141,3.319,0.131);
      bloque('#826754',x,y+0.102,z,0.322,1.513,0.315);
    }
  }
  for (let k=0;k<11;k++) {
    const z = 40.856+k*0.742;
    bloque(madera,-1.327,y+2.789,z,3.092,0.098,0.119);
    for (let j=0;j<3;j++) {
      if (k===5 || (k+2*j)%5===1) continue;
      t.pieza(t.formas.esfera,(k+j)%3 ? '#7f9b45' : '#a9b649',
        -0.622-0.913*j,y+2.866,z,0.971,0.344,0.707,0.096,k);
    }
  }
  for (let i=0;i<6;i++) {
    const z=41.374+i*1.038;
    t.pieza(t.formas.esfera,'#6b8a36',-2.541,y+2.758,z,0.379,0.432,0.543);
    t.pieza(t.formas.esfera,'#6a4562',-2.543,y+2.254,z,0.154,0.246,0.159);
  }
  for (const x of [1.451,4.421]) {
    bloque(azul,x,y+4.297,39.829,1.041,1.341,0.149);
    for (const s of [-1,1]) {
      bloque('#5089a9',x+s*0.218,y+4.312,39.738,0.355,1.079,0.111);
    }
    bloque('#a4856d',x,y+3.603,39.755,1.169,0.137,0.202);
  }
  // Huecos abiertos a las bocacalles.
  for (const [x,z,h,tono] of [[6.881,21.547,8.209,verde],[7.156,21.547,5.75,verde],
    [16.946,30.028,2.958,azul],[18.327,30.028,2.958,azul]] as const) {
    bloque(tono,x,h,z,0.995,1.163,0.198);
    t.ventanas.push([x,h,z-0.102,0.832,0.983,0.015]);
    bloque(tono,x,h,z-0.131,0.074,1.086,0.069);
    bloque(tono,x,h+0.096,z-0.131,0.939,0.074,0.069);
    bloque(cal,x,h-0.632,z-0.057,1.121,0.131,0.263);
  }
}

export function casas(o: Obras) {
  patio(o);
  // Travesía del Pino. A la izquierda del Casino está el balconcillo amarillo.
  casa(o,'sur',-9.513,-4.191,7.912,5.827,2,'#ffdb93',tabaco,'galeria',1,PLAZA);
  casa(o,'sur',-17.646,-4.563,7.883,6.268,1,cal,verde,'teja',2,PLAZA);
  casa(o,'sur',17.729,-4.26,7.294,6.72,2,cal,olivo,'terraza',0,PLAZA);
  casa(o,'sur',24.311,-4.271,5.631,6.52,1,'#ffdfb4',azul,'teja',1,PLAZA);
  casa(o,'norte',19.543,4.259,9.351,6.437,2,cal,verde,'hierro',2,PLAZA);
  // Primer tramo de La Paz. La plaza hace de balcón sobre la calle.
  casa(o,'oeste',14.767,13.964,6.143,5.459,2,'#ffc399',tabaco,'hierro',1);
  casa(o,'oeste',14.827,20.845,7.523,5.718,2,cal,verde,'galeria',2);
  casa(o,'oeste',14.866,27.353,5.302,4.514,1,'#ffddb1',azul,'terraza',0);
  casa(o,'este',9.827,14.971,5.066,6.263,1,cal,verde,'teja');
  casa(o,'este',9.869,25.228,7.301,6.277,2,cal,verde,'hierro',2);
  const nombre = PINAR.calle.nombre;
  o.tocar(nombre, cal, 14.881, 8.19, 13.483, 0.329, 0.608, 1.965);
  o.rotulo(nombre,PINAR.laPaz,14.679,8.19,13.483,1.789,0.47,'#ffe9b8',verde,-PI/2);
  // Tramo paralelo del Chamorro y el recodo entre las huertas.
  casa(o,'este',-11.631,7.975,7.362,4.53,2,'#fff0c2',verde,'terraza',1);
  casa(o,'este',-11.683,15.752,7.81,4.461,1,'#f1c69b',tabaco,'teja');
  casa(o,'oeste',-0.697,25.514,7.987,4.071,1,cal,azul,'teja',2);
  casa(o,'este',-5.363,28.872,7.311,5.632,2,'#ffdfad',tabaco,'terraza',1);
  // Entrada de San Antón. Los tres postigos añiles miran al arco por el oeste.
  casa(o,'este',5.876,44.616,9.514,5.724,2,cal,azul,'azul',1,ATRIO);
  casa(o,'sur',18.329,34.41,7.161,4.427,2,'#fed3ab',verde,'hierro',0,ATRIO);
  casa(o,'sur',26.437,34.137,8.816,5.347,1,cal,verde,'teja',1,ATRIO);
}
