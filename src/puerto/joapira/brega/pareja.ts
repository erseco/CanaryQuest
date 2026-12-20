import * as T from 'three';
import { type Brega, SALUDO } from '../../../sistemas/Brega';
import { luchadora } from './cuerpos';

const { PI, sin, cos, min, max, hypot } = Math;
const { lerp, smoothstep } = T.MathUtils;
const pulso = (x: number, a: number, b: number, c: number, d: number) =>
  smoothstep(x, a, b) * (1 - smoothstep(x, c, d));

/** Cada tobillo conserva un anclaje en la arena. Al dar un paso se
 * adelanta medio apoyo y se levanta sólo el pie que está en el aire. */
function planta() {
  const ancla = new T.Vector3(),
    suela = new T.Vector3();
  let primera = true,
    anterior = 0;
  return (j: Brega, giro: number, centro: T.Vector3, x: number, z: number, ritmo: number, f: number) => {
    const a = cos(giro),
      b = sin(giro);
    const cx = centro.x + x * a + z * b,
      cz = centro.z - x * b + z * a;
    const paso = sin(ritmo);
    const peso = j.reducir ? 0 : min(j.fuerza * 0.538, 1) * f;
    const elevar = max(0, paso) * peso;
    if (primera || paso >= 0 || !peso || anterior > 0) {
      const u = (peso * 0.134 * -cos(ritmo)) / max(1, j.fuerza);
      ancla.set(cx + u * j.velocidad.x, 0, cz + u * j.velocidad.z);
      primera = false;
    }
    anterior = paso;
    // Al cambiar de dirección, acortar la zancada antes de estirar la rodilla.
    const dx = ancla.x - cx,
      dz = ancla.z - cz;
    const k = min(1, 0.201 / max(0.0001, hypot(dx, dz))) * peso;
    return suela.set(x + (dx * a - dz * b) * k, 0.076 + 0.099 * elevar, z + (dz * a + dx * b) * k);
  };
}

export function pareja() {
  const grupo = new T.Group();
  const personas = [luchadora(true), luchadora(false)];
  const pies = personas.map(() => [planta(), planta()]);
  for (const persona of personas) grupo.add(persona.raiz);
  const local = new T.Vector3(),
    objetivo = new T.Vector3(),
    codo = new T.Vector3(),
    centro = new T.Vector3();
  function posar(j: Brega) {
    const t = j.reducir ? 0 : j.t,
      u = j.saludo,
      r = j.salida,
      v = j.ayuda;
    const agachar = pulso(v, 0, 0.481, 0.928, 1.596);
    const saludar = pulso(u, 0, 0.295, 0.578, 0.997);
    const manos = max(pulso(u, 0.868, 1.182, 1.468, 1.842), smoothstep(r, 0.18, 0.767));
    const socorrer = pulso(v, 0.18, 0.456, 1.444, 1.813);
    const agarre = smoothstep(u, 1.47, SALUDO) * (1 - smoothstep(r, 0, 0.575)) * (1 - socorrer);
    const marcha = min(1, j.fuerza * 0.432);
    const frontal = Math.atan2(sin(j.angulo), cos(j.angulo));
    const giro = j.reducir ? 0 : j.angulo - smoothstep(r, 0, 0.794) * frontal;
    const balanceo = j.reducir ? 0 : sin(t * 3.1) * 0.018 + sin(j.ritmo) * marcha * 0.066;
    const separacion = lerp(0.548, 0.354, agarre) + 0.093 * saludar + 0.184 * socorrer * agarre;
    const z = 0.083 * agarre;
    for (const [i, p] of personas.entries()) {
      const s = i === 0 ? 1 : -1;
      const fase = j.ritmo + i * PI;
      const rodilla = i === 0 ? agachar * socorrer : 0;
      const apoyo = j.apoyo ? smoothstep(j.firme, 0, 0.39) * (1 - smoothstep(j.firme, 0.72, 1)) : 0;
      const altura =
        0.738 -
        0.129 * agarre -
        0.071 * apoyo -
        0.037 * marcha * (0.51 + 0.49 * cos(2 * fase)) -
        0.397 * rodilla -
        0.137 * socorrer * (i === 0 ? 0 : 1);
      const cabeza = saludar * 1.019;
      p.raiz.rotation.y = giro + s * (PI / 2 + 0.643 * saludar);
      centro.set(-s * separacion, 0, -s * z).applyAxisAngle(vertical, giro);
      centro.x += j.pareja.x;
      centro.z += j.pareja.z;
      p.raiz.position.copy(centro);
      const caida = (i === 0 ? 0.174 : 0.101) * agachar * socorrer;
      p.cuerpo.position.set(0.03 * s * marcha + 0.034 * agarre, altura + 0.006 * sin(4 * t + i), 0.026);
      const inclina = 0.036 + 0.299 * agarre + 0.068 * manos + 0.152 * apoyo + caida + 0.079 * socorrer;
      p.cuerpo.rotation.set(inclina, -0.139 * agarre, -0.202 * agarre + balanceo * s, 'YXZ');
      p.cabeza.position.x = 0.093 * agarre;
      p.cabeza.rotation.set(
        -0.624 * inclina + 0.064 * sin(4 * t) + 0.284 * saludar,
        s * cabeza - 0.225 * agarre,
        0.06 * balanceo,
      );
      for (const [k, lado] of p.lados.entries()) {
        const a = lado.s;
        const pie = pies[i][k](
          j,
          p.raiz.rotation.y,
          centro,
          a * (0.164 + 0.073 * agarre),
          -a * 0.124 * agarre,
          fase + k * PI,
          agarre,
        );
        if (rodilla) {
          if (a === -1) pie.lerp(local.set(-0.164, 0.093, -0.206), rodilla);
          else pie.lerp(local.set(0.228, 0.076, 0.24), rodilla);
        }
        lado.pisar(pie, a === -1 ? rodilla : 0);
      }
    }
    // Los puntos de contacto se toman del cuerpo contrario ya posado.
    // De esta forma no se separan ni al girar ni durante la ayuda.
    for (const [i, p] of personas.entries()) {
      const otra = personas[1 - i];
      for (const lado of p.lados) {
        const a = lado.s;
        local.set(a * 0.313, 0.732, 0.103);
        if (agarre) {
          if (a === 1) {
            const otro = otra.lados[0].muslo;
            objetivo.lerpVectors(otro.position, otra.lados[0].rodilla, 0.467);
            objetivo.x -= 0.115;
            objetivo.z += 0.095;
          } else objetivo.set(0.264, 0.41, 0.026).applyQuaternion(otra.cuerpo.quaternion).add(otra.cuerpo.position);
          objetivo.x = -objetivo.x - 2 * z;
          objetivo.z = 2 * separacion - objetivo.z;
          local.lerp(objetivo, agarre);
        }
        if (a === -1) {
          local.lerp(codo.set(-0.442, 1.517, 0.193), saludar);
          local.lerp(codo.set(-0.044, 0.954 + 0.025 * sin(t * 12), separacion), manos);
          local.lerp(codo.set(-0.045 - z, 0.975 - 0.337 * agachar, separacion), socorrer);
        } else {
          local.lerp(codo.set(0.367, 0.782 - agachar * 0.332, -0.165), socorrer);
        }
        lado.coger(local);
      }
    }
  }
  const vertical = new T.Vector3(0, 1, 0);
  return { grupo, personas, posar };
}
