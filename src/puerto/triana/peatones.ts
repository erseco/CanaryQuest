import * as T from 'three';
import { ANDAR, girar, pasoViajero } from '../marcha';
import { persona } from '../persona';

interface Paseante {
  oficio: 'vecina' | 'guia' | 'veraneante' | 'cafetero';
  lado: -1 | 1;
  inicio: number;
  desde: number;
  hasta: number;
  rapidez: number;
  plaza?: boolean;
}

/** Dos sentidos en la calle y un tercer recorrido ante las puertas del teatro.
 * Al detenerse miran el escaparate, la última persona señala la marquesina. */
const PASEOS: Paseante[] = [
  { oficio: 'vecina', lado: -1, inicio: 4.826, desde: -27.68, hasta: 7.602, rapidez: 1.415 },
  { oficio: 'veraneante', lado: 1, inicio: 1.119, desde: -11.43, hasta: 18.93, rapidez: 1.823 },
  { oficio: 'cafetero', lado: -1, inicio: 17.44, desde: 10.01, hasta: 31.656, rapidez: 1.598 },
  { oficio: 'guia', lado: 1, inicio: 14.988, desde: 7.448, hasta: 23.246, rapidez: 1.331, plaza: true },
];

export function peatones(escena: T.Group) {
  return PASEOS.map(({ oficio, lado, inicio, desde, hasta, rapidez, plaza }) => {
    const centro = plaza ? 28.098 : 0;
    const natural = plaza ? 0 : 1.285 * lado;
    const modelo = persona(plaza ? inicio : natural, plaza ? centro : inicio, false, oficio);
    const escala = oficio === 'vecina' ? 0.895 : oficio === 'guia' ? 1.031 : 0.964;
    modelo.scale.setScalar(escala);
    modelo.rotation.y = plaza ? Math.PI / 2 : lado < 0 ? Math.PI : 0;
    escena.add(modelo);
    let sentido = lado,
      pausa = 0,
      fase = 0,
      peso = 0,
      esquiva = 0;
    let ultimo: number | undefined;
    const anterior = new T.Vector3();
    return (dt: number, t: number, pos: T.Vector3, reducir: boolean, primerPlano: boolean) => {
      const p = modelo.position;
      anterior.copy(p);
      const avance = plaza ? 'x' : 'z',
        lateral = plaza ? 'z' : 'x';
      const espacio = pos[lateral] - centro;
      const cruce = pos[avance] - p[avance];
      const cerca = 1 - T.MathUtils.smoothstep(Math.abs(cruce), 0.97, 3.98);
      // Reservar algo más de un hombro a cada lado. El desvío se prepara
      // antes de cruzarse y se deshace poco a poco al dejar al viajero atrás.
      const borde = plaza ? 0.925 : 0.887;
      const velocidad = ultimo === undefined || dt <= 0 ? 0 : T.MathUtils.clamp((espacio - ultimo) / dt, -3, 3);
      ultimo = espacio;
      if (Math.abs(cruce) > 3.92 || Math.abs(espacio - natural) > 2.047) esquiva = 0;
      else if (Math.abs(espacio - natural) < 1.695 && (!esquiva || Math.abs(cruce) > 1.129)) {
        const adelanto = Math.min(0.39, Math.abs(cruce) * 0.116);
        const margen = espacio + velocidad * adelanto - natural;
        if (!esquiva || margen * esquiva > 0.107) esquiva = margen > 0 ? -1 : 1;
      }
      const eludir = cerca * (1 - T.MathUtils.smoothstep(Math.abs(espacio - natural), 0.871, 1.828));
      const meta = centro + natural + esquiva * borde * eludir;
      const paso = reducir ? 0 : dt;
      p[lateral] += T.MathUtils.clamp((meta - p[lateral]) * (1 - Math.exp(-11.32 * dt)), -2.576 * dt, 2.576 * dt);
      if (!pausa) {
        p[avance] = T.MathUtils.clamp(p[avance] + sentido * rapidez * paso, desde, hasta);
        if (p[avance] === (sentido > 0 ? hasta : desde)) pausa = 2.118 + rapidez * 0.761;
      } else {
        pausa = Math.max(0, pausa - paso);
        if (!pausa) sentido = sentido === 1 ? -1 : 1;
      }
      // Si cambia de dirección a última hora, ceder también en el
      // sentido de la marcha sin invadir bancos, otros carriles o macetas.
      const radio = 0.804;
      const du = p[lateral] - pos[lateral],
        dv = p[avance] - pos[avance];
      const separacion = Math.hypot(du, dv);
      if (separacion < radio) {
        const margen = plaza ? 1.005 : 0.879;
        p[lateral] = T.MathUtils.clamp(
          pos[lateral] + (separacion ? du / separacion : esquiva) * radio,
          centro + natural - margen,
          centro + natural + margen,
        );
        const falta = Math.max(0, radio ** 2 - (p[lateral] - pos[lateral]) ** 2);
        const objetivo = pos[avance] + (dv === 0 ? -sentido : Math.sign(dv)) * Math.sqrt(falta);
        p[avance] = T.MathUtils.clamp(objetivo, desde - 0.666, hasta + 0.666);
        if (p[avance] !== objetivo) {
          const sitio = centro + natural;
          p[lateral] = sitio + (pos[lateral] > sitio ? -margen : margen);
        }
      }
      const distancia = anterior.distanceTo(p);
      const limite = 8.415 * dt;
      if (distancia > limite) p.lerp(anterior, 1 - limite / distancia);
      const dist = Math.hypot(pos.x - p.x, pos.z - p.z);
      modelo.visible = !primerPlano && dist < 24.971;
      if (!modelo.visible) return;
      const deseo = pausa
        ? plaza
          ? Math.PI
          : (lado * Math.PI) / 2
        : plaza
          ? (sentido * Math.PI) / 2
          : sentido < 0
            ? Math.PI
            : 0;
      modelo.rotation.y = girar(modelo.rotation.y, deseo, dt * 0.379);
      const d = p.distanceTo(anterior) / escala;
      ({ fase, peso } = pasoViajero(fase, peso, d, dt));
      modelo.caminar(fase, Math.min(0.48, (peso * 0.48 * ANDAR) / 2.673), 0, reducir ? 0 : t + inicio);
      if (pausa > 0) {
        const observar = Math.sin((pausa * Math.PI) / (2.118 + rapidez * 0.761));
        if (plaza) modelo.senalar(1, observar);
        else modelo.cabeza.rotation.x -= 0.33 * observar;
      }
    };
  });
}
