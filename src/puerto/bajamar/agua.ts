import * as T from 'three';
import { baja, CALLAOS, LAJAS, PERIODO, xLaja, zLaja } from '../../sistemas/Bajamar';

/** La cabeza del frente de espuma coincide con la cota de alturaOla.
 * En el centro se concentra el detalle. El borde del agua cubre el
 * encuadre panorámico y el retrato sin repetir una malla densa. */
export function aguaDeBajamar(escena: T.Scene) {
  const geo = new T.PlaneGeometry(18, 18, 116, 116);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const extender = (x: number) => x + Math.sign(x) * 2.45 * Math.max(0, Math.abs(x) - 5.61) ** 2;
  const costa = new Float32Array(pos.count * 2);
  const pasos = new Float32Array(pos.count * 3);
  const fijas = LAJAS.filter(i => !CALLAOS.some(c => c.puente === i));
  for (let k = 0; k < pos.count; k++) {
    const x = extender(pos.getX(k)), z = extender(pos.getZ(k));
    pos.setXYZ(k, x, 0, z);
    let alto = 10, bajo = 10;
    for (const i of fijas) {
      const d = Math.hypot(x - xLaja(i), z - zLaja(i));
      if (baja(i)) bajo = Math.min(d, bajo);
      else alto = Math.min(d, alto);
    }
    costa[2 * k] = alto;
    costa[2 * k + 1] = bajo;
    CALLAOS.forEach(({ puente }, j) => {
      pasos[k * 3 + j] = Math.hypot(x - xLaja(puente), z - zLaja(puente));
    });
  }
  geo.setAttribute('costa', new T.BufferAttribute(costa, 2));
  geo.setAttribute('pasos', new T.BufferAttribute(pasos, 3));
  const uniformes = {
    tiempo: { value: 0 }, fuerza: { value: 1 }, abiertos: { value: 0 },
    golpe: { value: new T.Vector3(0, 0, 0) },
  };
  const shader = new T.ShaderMaterial({
    uniforms: uniformes,
    vertexShader: `
      attribute vec2 costa;
      attribute vec3 pasos;
      uniform float tiempo, fuerza, abiertos;
      varying vec3 agua;
      varying vec2 orilla;
      varying float ola;
      void main() {
        vec3 p = position;
        float fase = ${(Math.PI * 2 / PERIODO).toFixed(9)} * (tiempo - p.x * .431 + p.z * .282);
        float c = .5 - .5 * cos(fase);
        ola = fuerza * c * c * c;
        p.y = -.454 + .688 * ola + .012 * sin(p.x * 2.76 + tiempo * 2.1 + p.z);
        vec3 puentes = pasos + 10. * step(vec3(abiertos), vec3(.5, 1.5, 2.5));
        float roca = min(min(puentes.x, puentes.y), min(puentes.z, costa.x));
        orilla = vec2(roca, costa.y);
        agua = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: `
      uniform float tiempo;
      uniform vec3 golpe;
      varying vec3 agua;
      varying vec2 orilla;
      varying float ola;
      void main() {
        vec2 p = agua.xz;
        float a = sin(2.7 * p.x + 1.6 * p.y - tiempo * 1.03);
        float b = cos(3.9 * p.y - 1.08 * p.x + tiempo * 1.37 + .46 * a);
        float c = sin(6.7 * p.y + 3.2 * p.x + 1.17 * b - tiempo * 1.57);
        float d = min(orilla.x, orilla.y);
        float luz = .57 + .13 * a + .17 * b + .12 * c;
        float claro = smoothstep(.47, 1.3, d) * (1. - smoothstep(.95, 4.38, d));
        vec3 tono = mix(vec3(.006,.093,.173), vec3(.015,.425,.473), .28 + .39 * luz + .33 * claro);
        tono = mix(tono, vec3(.131,.802,.675), .37 * claro + ola * .26);
        float velo = .027 + .062 * luz;
        float reflejo = (1. - smoothstep(.0, velo, abs(a + b + .27 * c))) * claro;
        tono += vec3(.054,.138,.093) * reflejo;
        float cresta = abs(ola - .714 + .071 * a + .055 * c);
        float avance = (1. - smoothstep(.024, .085, cresta)) * smoothstep(.13, .86, luz);
        float borde = d + .038 * a + .036 * b + .052 * sin(7.5 * d - tiempo * 3.);
        float espuma = (1. - smoothstep(.685, .948, borde)) * (.67 + .31 * c);
        // Deja ver el contorno de la laja sumergida.
        float cubierta = smoothstep(-.044, .014, agua.y);
        float sumergida = cubierta * (1. - smoothstep(.53, .682, orilla.y));
        tono = mix(tono, vec3(.025,.219,.246), sumergida * .78);
        espuma *= 1. - .89 * sumergida;
        float rizo = abs(distance(p, golpe.xy) - (1. - golpe.z) * 1.182);
        float entrada = golpe.z * (1. - smoothstep(.01,.095,rizo));
        float sol = smoothstep(.948,.994,luz) + .64 * smoothstep(.977,.999,cos(18. * p.y + b + tiempo)) *
          smoothstep(.78,.97,a) * smoothstep(.07,.88,b);
        float blanco = clamp(espuma + .51 * avance + sol + entrada, .0, .96);
        gl_FragColor = vec4(mix(tono, vec3(.87,.982,.91), blanco), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const oceano = new T.Mesh(geo, shader);
  escena.add(oceano);
  return uniformes;
}
