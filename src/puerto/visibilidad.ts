import * as T from 'three';

const ALTO = 1.24, ANCHO = 0.96, CENTRO = 0.80;

/** Un hueco elíptico solo en los fragmentos que se interponen ante el
 * viajero. Las juntas de la maqueta, las sombras y el reflejo siguen enteros. */
export function despejarPaseo(materiales: T.MeshStandardMaterial[], aceras = false) {
  // En calles con balcones a ambos lados, una mirada muy picada sitúa
  // también la cornisa opuesta por delante del viajero en profundidad.
  // Descontar la vertical del mundo para distinguir las dos aceras.
  const entreAmbos = aceras
    ? ' && dot(guia - vViewPosition, guia - viewMatrix[1].xyz * dot(guia, viewMatrix[1].xyz)) > 0.'
    : '';
  const viajero = { value: new T.Vector4(0, 0, 0, 0) };
  for (const material of new Set(materiales)) {
    const preparar = material.onBeforeCompile;
    const clave = material.customProgramCacheKey();
    material.customProgramCacheKey = () => clave + (aceras ? '/paso-aceras' : '/paso');
    material.onBeforeCompile = function (shader, renderer) {
      preparar.call(this, shader, renderer);
      shader.uniforms.pieViajero = viajero;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec4 pieViajero;')
        .replace('#include <clipping_planes_fragment>', `
          #include <clipping_planes_fragment>
          if (pieViajero.w > 0. && cameraPosition.y > pieViajero.y) {
            vec3 guia = -(viewMatrix * vec4(pieViajero.xyz + vec3(0., ${CENTRO}, 0.), 1.)).xyz;
            // vViewPosition apunta del fragmento al ojo. La segunda columna
            // de viewMatrix es la vertical del mundo en esas coordenadas.
            float sobreSuelo = ${CENTRO} + dot(guia - vViewPosition, viewMatrix[1].xyz);
            if (vViewPosition.z < guia.z - .09 && sobreSuelo > .09${entreAmbos}) {
              vec2 p = guia.xy - vViewPosition.xy * (guia.z / vViewPosition.z);
              float radio = length(p / vec2(${ANCHO}, ${ALTO}));
              // Las calles entre medianeras necesitan un recorte más
              // ancho. Conservar, en cambio, los peldaños junto a las botas.
              float apertura = mix(1., pieViajero.w, smoothstep(.44, 1.74, sobreSuelo));
              if (radio < apertura) {
                // Trama estable de pantalla para suavizar el borde sin mezclar capas.
                float grano = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584))));
                if (radio < apertura * (.77 + .23 * grano)) discard;
              }
            }
          }`);
    };
  }
  return (pos?: T.Vector3, apertura = 1) => {
    if (pos) viajero.value.set(pos.x, pos.y, pos.z, apertura);
    else viajero.value.w = 0;
  };
}

/** El puntero respeta el mismo recorte aunque la pared siga existiendo para las colisiones. */
export function paredRecortada(camara: T.Camera, pos: T.Vector3, toque: T.Vector3, apertura = 1, aceras = false) {
  if (aceras && (camara.position.x - pos.x) * (toque.x - pos.x) + (camara.position.z - pos.z) * (toque.z - pos.z) <= 0) return false;
  if (toque.y <= pos.y + 0.09) return false;
  const guia = pos.clone();
  guia.y += CENTRO;
  guia.applyMatrix4(camara.matrixWorldInverse);
  const p = toque.clone().applyMatrix4(camara.matrixWorldInverse);
  if (p.z <= guia.z + 0.09) return false;
  const escala = guia.z / p.z;
  return Math.hypot((guia.x - p.x * escala) / ANCHO, (guia.y - p.y * escala) / ALTO)
    < T.MathUtils.lerp(1, apertura, T.MathUtils.smoothstep(toque.y - pos.y, 0.44, 1.74));
}
