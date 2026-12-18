import * as T from 'three';
import { palomaTurque } from '../turque';
import { alturaPaseo } from '../paseo';

const suave = (v: number) => T.MathUtils.smoothstep(v, 0, 1);

/** Entre el principio de cada tramo de la baranda y una rama baja del til.
 * Puede ir por delante y esperar. Nunca obliga a perseguirla ni a salirse del sendero. */
export function vueloDelTil(exterior: T.Group, rama: T.Vector3) {
  const { cuerpo, posar } = palomaTurque();
  exterior.add(cuerpo);
  const poste = (x: number, z: number) =>
    new T.Vector3(x, alturaPaseo(-20, z, 'garajonay') + 1, z);
  const apoyos = [poste(-18.35, -8.4), poste(-22.15, -23.6), rama.clone()];
  apoyos[2].y += 0.075;
  // El centro del cuerpo queda a 19 cm de las uñas.
  const escala = 1.24;
  cuerpo.scale.setScalar(escala);
  for (const p of apoyos) p.y += 0.19 * escala;
  const [a, b, c] = apoyos;
  const rutas = [
    new T.CatmullRomCurve3([a, new T.Vector3(-19.96, 2.85, -9.93),
      new T.Vector3(-20.45, 3.14, -15.08), new T.Vector3(-20.31, 1.9, -21.54), b]),
    new T.CatmullRomCurve3([b, new T.Vector3(-21.11, 1.26, -25.61),
      new T.Vector3(-17.7, 2.34, -28.42), new T.Vector3(-14.35, 1.74, -28), c]),
  ];
  const frente = new T.Vector3(), reposo = [-1.17, 1.09, -0.91];
  let aqui = 0, destino = 0, tiempo = 0, espera = 0, tramo = 0, giro = reposo[0];
  cuerpo.position.copy(a);
  return (dt: number, pos: T.Vector3, reducir: boolean) => {
    if (reducir) {
      // Una sola postura estable. Al volver al modo normal sale desde su apoyo.
      destino = aqui;
      cuerpo.position.copy(apoyos[aqui]);
      giro = reposo[aqui];
      cuerpo.rotation.set(0, giro, 0);
      posar(0, 0, 0, 0);
      espera = 0;
      return;
    }
    tiempo += dt;
    if (aqui === destino) {
      espera += dt;
      const hacia = pos.z < -19.2 ? 2 : pos.z > -5 || pos.x > -16 ? 0
        : pos.z < -8.35 || Math.hypot(pos.x - a.x, pos.z - a.z) < 2.5 ? 1 : aqui;
      if (espera > 0.85 && hacia !== aqui) {
        destino += Math.sign(hacia - aqui);
        tramo = 0;
      }
    }
    const volando = aqui !== destino;
    let rumbo = reposo[aqui], abrir = 0, freno = 0, alabeo = 0, picar = 0;
    if (volando) {
      const curva = rutas[Math.min(aqui, destino)];
      const duracion = curva.getLength() / 4.65;
      tramo = Math.min(duracion, tramo + dt);
      const u = tramo / duracion;
      const s = destino > aqui ? suave(u) : 1 - suave(u);
      curva.getPointAt(s, cuerpo.position);
      curva.getTangentAt(s, frente);
      if (destino < aqui) frente.negate();
      abrir = suave(Math.min(tramo, duracion - tramo) / 0.34);
      freno = suave((tramo - duracion + 0.61) / 0.5);
      rumbo = Math.atan2(frente.x, frente.z);
      picar = (-frente.y * 0.8 - freno * 0.28) * abrir;
      alabeo = 0.24 * abrir * Math.sin(s * Math.PI * 2);
      cuerpo.position.y += abrir * (0.09 - Math.sin(tiempo * 23) * 0.028);
      if (tramo === duracion) {
        aqui = destino;
        espera = 0;
      }
    }
    giro += Math.atan2(Math.sin(rumbo - giro), Math.cos(rumbo - giro)) * (1 - Math.exp(-dt * (volando ? 13 : 4)));
    cuerpo.rotation.set(picar, giro, alabeo);
    const planear = suave(Math.sin(tramo * 4 + 0.4) + 0.52);
    posar(tiempo, abrir, abrir * Math.max(planear, freno, 1 - tramo), freno,
      (1 - abrir) * 0.59 * Math.sin(tiempo * 1.94));
  };
}
