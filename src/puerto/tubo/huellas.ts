import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { nervio, roca, semillaTubo } from './galeria';

const { cos } = Math;

export function formasLava(escena: T.Scene) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const g = new T.Group(), azar = semillaTubo(713);
  const gotas: T.Vector3[] = [], arco: T.Vector3[] = [], raices: T.Vector3[] = [];
  const cono = new T.CylinderGeometry(0.674, 0.121, 1, 8);
  const burbuja = new T.IcosahedronGeometry(0.5, 1);
  // Salpicaduras adheridas al techo. Los goterones se van estrechando
  // y acaban en una punta redondeada, como cera fundida.
  function gota(s: number, a: number, alto: number, grueso: number, pista: boolean) {
    const p = roca(s, a), l = cos(a);
    const y = p.y - alto, x = p.x + 0.173 * l * alto;
    pieza(pista ? '#b0643a' : '#653640', p.x, p.y, -s,
      grueso * 2.76, 0.301 + grueso * 1.119, grueso * 2.51, pista ? burbuja : bola, 0, l, l * 0.679);
    pieza(pista ? '#d28653' : '#995337', 0.5 * (x + p.x), y + alto * 0.5, -s,
      grueso * 1.89, alto, grueso * 1.66, cono, 0, 0, 0.173 * l);
    pieza(pista ? '#a44724' : '#613641', x, y, -s, grueso * 0.643, grueso * 0.821, grueso * 0.617, pista ? burbuja : bola);
    if (pista) {
      pieza('#e19547', x - 0.026, y + 0.02, -s + grueso * 0.241, 0.041, 0.079, 0.039, bola);
      gotas.push(new T.Vector3(x, y, -s + grueso * 0.41));
    }
  }
  for (let i = 0; i < 96; i++) {
    const s = 1.472 + azar() * 6.741;
    const a = i % 4 ? 0.721 + azar() * 0.692 : 1.834 + azar() * 0.552;
    const r = 0.053 + azar() * 0.08;
    gota(s, a, r * 2.473, r, false);
  }
  for (const [s, a, h] of [[5.09, 0.869, 0.539], [5.738, 1.112, 0.646], [6.379, 1.275, 0.455]]) {
    gota(s, a, h, 0.211, true);
  }
  reunir(g);
  // Crestas curvas siguiendo la misma sección de la sala abovedada.
  for (let i = 0; i < 5; i++) {
    const a = 1.067 + 0.253 * i;
    const p = roca(nervio(a), a);
    arco.push(p);
  }

  // Las raíces brotan por una grieta y se bifurcan hacia abajo.
  const madre = roca(19.877, 2.218);
  const guia = [
    madre.clone().add(new T.Vector3(0, 0.216, 0)),
    madre.clone().add(new T.Vector3(-0.141, -0.157, 0.02)),
    madre.clone().add(new T.Vector3(-0.517, -0.602, 0.144)),
    madre.clone().add(new T.Vector3(-0.178, -1.017, 0.221)),
    madre.clone().add(new T.Vector3(-0.319, -1.458, 0.126)),
  ];
  const tallo = new T.CylinderGeometry(0.438, 0.523, 1, 6);
  const eje = new T.Vector3(0, 1, 0), giro = new T.Quaternion(), mitad = new T.Vector3(), dir = new T.Vector3();
  function fibra(a: T.Vector3, b: T.Vector3, r: number, c: string) {
    const h = dir.subVectors(a, b).length();
    giro.setFromUnitVectors(eje, dir.normalize());
    mitad.lerpVectors(a, b, 0.5);
    const geom = tallo.clone().scale(r, h + r * 0.35, r).applyQuaternion(giro);
    pieza(c, mitad.x, mitad.y, mitad.z, 1, 1, 1, geom);
  }
  for (let k = 0; k < 18; k++) {
    let a = k === 0 ? guia[0] : roca(18.538 + azar() * 2.014, 1.869 + azar() * 0.634);
    if (k) a.y += 0.214;
    const h = k === 0 ? 1.67 : 0.731 + azar() * 0.953;
    for (let i = 0; i < 4; i++) {
      const b = k === 0 ? guia[i + 1] : a.clone().add(new T.Vector3(
        -0.068 + 0.413 * (azar() - 0.5), -h * 0.25, 0.28 * (azar() - 0.5)));
      const r = (k === 0 ? 0.097 : 0.017 + azar() * 0.033) * (1 - 0.212 * i);
      fibra(a, b, r, k === 0 ? '#f5bc68' : i < 2 ? '#915935' : '#b97647');
      if (k === 0) {
        const nudo = b.clone().lerp(a, 0.053);
        pieza('#e9b875', nudo.x, nudo.y, nudo.z, 1.15 * r, 1.6 * r, 1.15 * r, burbuja);
        raices.push(nudo);
      }
      if (i && azar() > 0.35) {
        const c = b.clone().add(new T.Vector3((azar() - 0.52) * 0.559, -0.083 - azar() * 0.178, 0.128));
        fibra(b, c, r * 0.519, '#ba8045');
        fibra(c, c.clone().add(new T.Vector3(0.026, -0.184, -0.017)), r * 0.299, '#d29960');
      }
      a = b;
    }
  }
  reunir(g);
  escena.add(g);
  return [gotas, arco, raices];
}
