import * as T from 'three';

export const NIVEL_MAR = -0.84;
const LADO = 512;
export const ANCHO_COSTA = 108;
const ALCANCE = 4;

/** Intersección de las caras con el nivel del agua. Las piezas ya están
 * combinadas en lotes, así que también se leen los salientes y las escolleras. */
export function huellaCosta(exterior: T.Group, barcos: T.Group[], ancho = ANCHO_COSTA, bajamar?: number) {
  const pixel = ancho / LADO;
  exterior.updateMatrixWorld(true);
  const datos = new Uint8Array(LADO * LADO * 2);
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const p = new T.Vector3(), q = new T.Vector3();
  const matriz = new T.Matrix4();
  function segmento(canal: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(p.x - q.x, p.z - q.z) * 2 / pixel));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(T.MathUtils.lerp(p.x, q.x, i / n) / pixel + LADO / 2);
      const z = Math.floor(T.MathUtils.lerp(p.z, q.z, i / n) / pixel + LADO / 2);
      if (x >= 0 && x < LADO && z >= 0 && z < LADO) datos[2 * (z * LADO + x) + canal] = 255;
    }
  }
  function cortar(solo: T.Vector3, u: T.Vector3, v: T.Vector3, canal: number, nivel: number) {
    p.lerpVectors(solo, u, (nivel - solo.y) / (u.y - solo.y));
    q.lerpVectors(solo, v, (nivel - solo.y) / (v.y - solo.y));
    segmento(canal);
  }
  function seccion(canal: number, nivel: number) {
    const va = a.y >= nivel, vb = b.y >= nivel, vc = c.y >= nivel;
    if (va === vb && vb === vc) return;
    if (va === vb) cortar(c, a, b, canal, nivel);
    else if (vb === vc) cortar(a, b, c, canal, nivel);
    else cortar(b, a, c, canal, nivel);
  }
  function malla(o: T.Object3D, canal: number) {
    if (!(o instanceof T.Mesh) || o.material instanceof T.MeshBasicMaterial) return;
    const g = o.geometry as T.BufferGeometry;
    const xyz = g.getAttribute('position'), indices = g.index;
    const n = indices?.count ?? xyz.count;
    for (let j = 0; j < (o instanceof T.InstancedMesh ? o.count : 1); j++) {
      if (o instanceof T.InstancedMesh) {
        o.getMatrixAt(j, matriz);
        matriz.premultiply(o.matrixWorld);
      } else matriz.copy(o.matrixWorld);
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(xyz, indices ? indices.getX(i) : i).applyMatrix4(matriz);
        b.fromBufferAttribute(xyz, indices ? indices.getX(i + 1) : i + 1).applyMatrix4(matriz);
        c.fromBufferAttribute(xyz, indices ? indices.getX(i + 2) : i + 2).applyMatrix4(matriz);
        seccion(canal, NIVEL_MAR);
        // En Pedro Barba no hay barcos amarrados. El segundo canal
        // guarda la línea de bajamar sin recorrer la escena otra vez.
        if (bajamar !== undefined && !barcos.length) seccion(1, bajamar);
      }
    }
  }
  for (const o of exterior.children) if (o.visible) malla(o, 0);
  for (const barco of barcos) barco.traverseVisible(o => malla(o, 1));
  extender(datos, pixel);
  const mapa = new T.DataTexture(datos, LADO, LADO, T.RGFormat);
  mapa.minFilter = mapa.magFilter = T.LinearFilter;
  mapa.needsUpdate = true;
  return mapa;
}

/** Dos barridos de distancia. Rojo para la costa, verde para los cascos.
 * Un único muestreo del mapa por fragmento con independencia del número de barcos. */
function extender(datos: Uint8Array, pixel: number) {
  const coste = Math.round(255 * pixel / ALCANCE);
  const diagonal = Math.round(coste * Math.SQRT2);
  for (const sentido of [1, -1]) {
    const dx = 2 * sentido, dz = dx * LADO;
    for (let j = 1; j < LADO - 1; j++) {
      const z = sentido === 1 ? j : LADO - 1 - j;
      let i = (z * LADO + (sentido === 1 ? 1 : LADO - 2)) * 2;
      for (let x = 1; x < LADO - 1; x++, i += dx) {
        for (let c = i; c < i + 2; c++) {
          datos[c] = Math.max(datos[c], datos[c - dx] - coste, datos[c - dz] - coste,
            datos[c - dz - dx] - diagonal, datos[c - dz + dx] - diagonal);
        }
      }
    }
  }
}

/** Cabeceo en proa y balanceo transversal. La fase depende del amarre,
 * y el rumbo de los ferris lo sigue marcando cada puerto. */
export function mecerBarcos(barcos: T.Group[], tiempo: number, quieto: boolean) {
  barcos.forEach((b, i) => {
    const fase = b.position.x * 0.43 + b.position.z * 0.32;
    const ola = quieto ? 0 : Math.sin(tiempo * 1.53 + fase);
    const fondo = quieto ? 0 : Math.sin(tiempo * 0.92 + i);
    b.position.y = -1.03 + 0.033 * ola + 0.015 * fondo;
    b.rotation.order = 'YXZ';
    b.rotation.y = b.userData.rumbo ?? 1.15 + i * 0.55;
    b.rotation.x = quieto ? 0 : 0.012 * Math.cos(tiempo * 1.53 + fase);
    b.rotation.z = 0.024 * fondo - 0.009 * ola;
  });
}

/** El oleaje solo necesita detalle en los últimos metros de la colada.
 * Juntar vértices frente a las dos bocas y espaciarlos en mar abierto. */
export function aguaEnCaleta() {
  const geo = new T.PlaneGeometry(340, 340, 88, 76);
  const a = geo.getAttribute('position');
  const repartir = (t: number, centro: number, radio: number) => {
    const abierto = Math.max(0, Math.abs(t) - .68) / .32;
    return centro + t * radio + Math.sign(t) * abierto * abierto * (170 - radio - Math.sign(t) * centro);
  };
  for (let i = 0; i < a.count; i++) {
    a.setXY(i, repartir(a.getX(i) / 170, -4, 38), repartir(a.getY(i) / 170, 8, 24));
  }
  geo.computeBoundingSphere();
  geo.boundingSphere!.radius += .6;
  return geo;
}

export const verticeAgua = `
  uniform mat4 textureMatrix;
  uniform float tiempo;
  varying vec4 reflejado;
  varying vec3 pos;
  void main() {
    reflejado = textureMatrix * vec4(position, 1.);
    vec4 p = modelMatrix * vec4(position, 1.);
    p.y += .028 * sin(.30 * p.x + .26 * p.z - tiempo * 1.53) + .015 * sin(.48 * p.z - tiempo * .92);
    #ifdef CHARCO_AZUL
      float afuera = max(smoothstep(6.6, 10.1, -p.z), smoothstep(2.2, 8.1, p.x) * smoothstep(.1, 3.6, -p.z));
      float frente = sin(.87 * p.z - 1.81 * tiempo + .71 * cos(p.x * .31 + tiempo * .22));
      float tren = .5 + .5 * sin(.327 * p.z - tiempo * .654 + 1.13 * cos(p.x * .17));
      p.y += afuera * ((.18 + .19 * tren) * frente + .083 * sin(1.71 * p.z - tiempo * 3.33 + .29 * p.x));
    #endif
    #ifdef CHARCA
      // Las filas que cruzan el humedal no reciben el oleaje de la playa.
      if (p.x > -37. && p.x < -23. && p.z > 5. && p.z < 25.) p.y = modelMatrix[3].y;
    #endif
    pos = p.xyz;
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`;

export const colorAgua = `
  uniform sampler2D tDiffuse, huella;
  uniform float tiempo, oscuridad, costaZ, anchoCosta;
  uniform vec2 orilla;
  uniform float centroCosta, radioMar;
  #ifdef PEDRO_BARBA
    uniform float vaciante;
  #endif
  #ifdef BARQUILLA
    uniform vec4 cascoMovil;
  #endif
  uniform vec3 azulDistante;
  varying vec4 reflejado;
  varying vec3 pos;
  void main() {
    vec2 p = pos.xz;
    vec2 uvCosta = p / anchoCosta;
    float dentro = 1. - smoothstep(.44, .498, max(abs(uvCosta.x), abs(uvCosta.y)));
    vec2 cercania = texture2D(huella, uvCosta + .5).rg * dentro;
    float arena = cercania.r, casco = cercania.g;
    #ifdef PEDRO_BARBA
      // Desplazar la orla en la playa por su pendiente exacta.
      arena = mix(arena, casco, vaciante);
      casco = 0.;
      float playa = (1. - smoothstep(6.875, 8.163, abs(p.x - .59))) * smoothstep(1., 3., p.y);
      float curva = .296 * cos((p.x - .59) * .377) * smoothstep(.685, .903, -pos.y);
      float margen = abs(p.y + pos.y / .132 - curva);
      arena = mix(arena, max(0., 1. - margen * .25), playa);
    #endif
    #ifdef BARQUILLA
      // La embarcación prestada sale de su amarre. La posición y el eje
      // de la elipse viajan con ella sin recalcular el mapa de la costa.
      vec2 rel = p - cascoMovil.xy;
      vec2 q = vec2(dot(rel, cascoMovil.zw), dot(rel, vec2(-cascoMovil.w, cascoMovil.z)));
      float orla = abs(length(q * vec2(.51, 1.)) - .50);
      casco = max(casco, 1. - orla * .48);
    #endif
    float d = (1. - arena) * ${ALCANCE.toFixed(1)};
    float radio = length(p - vec2(centroCosta, 0.)) / radioMar;
    float lejos = smoothstep(.34, .985, radio);
    float agua = sin(p.y * 1.72 + p.x * .65 - tiempo * 1.35);
    float rafaga = sin(.227 * p.x + .26 * p.y + .28 * tiempo + .65 * agua);
    float rizo = sin(.68 * p.x - .43 * p.y + tiempo * .31 + .43 * agua + 1.71 * rafaga);
    float a = sin(p.y * 5. + sin(p.x * 1.8 + tiempo * .5) * .6 - tiempo * .85 + .59 * rizo);
    float b = sin(p.y * 8. + p.x * .4 + sin(p.x * 3. - tiempo * .33) - tiempo);
    float costa = exp(-max(0., p.y - costaZ) * .28) * smoothstep(orilla.x - 4., orilla.x, p.x)
      * (1. - smoothstep(orilla.y, orilla.y + 4., p.x));
    #ifdef LAS_PLAYAS
      // Misma curva que la playa de callaos. Las bandas llegan oblicuas
      // a la punta y rompen a los dos lados de la calzada de piedra.
      float ribera = p.y-15.98-min(0.,p.x+6.)*.114-max(0.,p.x-3.)*.255-.254*cos(.368*p.x);
      float pasarela = length(vec2(max(0.,abs(p.x-1.36)-1.51),max(0.,p.y-21.802)));
      costa = 1.-smoothstep(.85,12.741,min(ribera,pasarela+2.35));
    #endif
    #ifdef BONANZA
      // La franja es somera entre los callaos y el pie del dique.
      vec2 dique = p - vec2(10.941,14.86);
      float eje = dot(dique,vec2(-.458,-.889));
      float espesor = dot(dique,vec2(.889,-.458));
      float flanco = length(vec2(max(0.,abs(eje)-4.5),espesor));
      float curva = length(p - vec2(-12.84,3.737));
      float playa = p.x > -11.4 ? p.y-.249*p.x-1.42 : p.y < 3.1 ? 5.21-curva : p.x+17.73+.256*(p.y-3.1);
      costa = 1.-smoothstep(.2,14.,min(flanco-1.,playa));
      costa *= 1.-smoothstep(20.,32.,p.x);
    #endif
    #ifdef TIMIJIRAQUE
      // La cala mira al este. El mismo arco guía la arena y el labio de resaca.
      float seno = p.y-5.751;
      float orillaNegra = p.x-16.021-.0255*seno*seno-.327*sin(p.y*.551-.83);
      float bahia = smoothstep(-16.,-8.,p.y)*(1.-smoothstep(20.,27.,p.y));
      costa = (1.-smoothstep(1.,13.,orillaNegra)) * bahia;
    #endif
    #ifdef ESTACA
      // Fondo somero del Varadero al oeste y agua profunda en la canal
      // del ferry. El color de la dársena termina en el dique interior.
      float playa = (1. - smoothstep(-16.1, -6.2, p.x)) * smoothstep(4., 9., p.y)
         * (1. - smoothstep(26., 39., p.y));
      float marina = (1. - smoothstep(5.2, 6.4, p.y)) * (1. - smoothstep(12., 13.6, p.x));
      costa = 1.17 * playa + .58 * marina;
    #endif
    float bajo = .44 * costa + .3 * arena + .11 * sin(p.x * .4 + p.y * .32) + .045 * agua;
    #ifdef PEDRO_BARBA
      float poza = smoothstep(13.9,14.58,p.x) * (1.-smoothstep(23.05,23.76,p.x))
        * smoothstep(1.7,2.38,p.y) * (1.-smoothstep(11.,11.62,p.y));
      bajo += .254 * poza;
    #endif
    vec3 c = mix(vec3(.012, .218, .324), vec3(.103, .658, .535), clamp(bajo + .09, 0., 1.));
    // Las bandas de sol quedan atrapadas en las zonas de poco fondo.
    // Filtra las facetas de sol que ya ocupan menos de un píxel.
    float filtro = 1. - smoothstep(.45, 1.8, fwidth(5. * p.y) + fwidth(3. * p.x));
    float sol = smoothstep(.862, .997, a) * smoothstep(.08, .93, b) * filtro;
    float viento = smoothstep(.53, .97, rizo) * smoothstep(.69, .99, agua) * (.66 + .34 * rafaga);
    c += vec3(.21, .24, .198) * (sol * (.83 + .43 * rizo) + .37 * viento);
    c = mix(c, c * vec3(.12, .21, .38), oscuridad);
    // El reflejo se debilita al mirar de arriba y se quiebra con el oleaje.
    vec2 onda = vec2(agua + a + .43 * rizo, .79 * b + a + .87 * rizo) * .005;
    vec3 espejo = texture2D(tDiffuse, clamp(reflejado.xy / reflejado.w + onda, .002, .998)).rgb;
    float picado = clamp(normalize(cameraPosition - pos).y, 0., 1.);
    // El mar abierto absorbe los tonos cálidos antes que las calas y los puertos.
    float hondo = 1. - max(arena, casco);
    float fondo = smoothstep(.16, .63, radio) * hondo;
    espejo *= mix(vec3(1.), vec3(.39, .87, 1.), hondo * (1. - .82 * oscuridad));
    float brillo = (.36 - .24 * picado + .22 * oscuridad) * (1. - .62 * fondo);
    c = mix(c, min(espejo, vec3(1.35)), brillo);
    c *= 1. - .32 * smoothstep(.77, 1., casco) - .18 * smoothstep(.8, 1., arena);
    // Resaca fragmentada junto a la piedra y ondas que salen de los cascos.
    float ola = d + .085 * a + .055 * b;
    float labio = 1. - smoothstep(.01, .145, abs(ola - .155 - .12 * agua));
    float rotura = smoothstep(-.4, .45, .55 * agua + .35 * b + .2 * a);
    float resaca = smoothstep(.88, 1., cos(7.5 * ola + tiempo * 1.4)) * smoothstep(.48, .9, arena);
    float cascoOla = smoothstep(.88, 1., cos((1. - casco) * 41. - tiempo * 2.4 + .44 * a));
    float espuma = labio * (.33 + rotura * .56) + resaca * .43 * rotura
      + cascoOla * smoothstep(.62, .92, casco) * (.13 + .45 * rotura);
    #ifdef LAS_PLAYAS
      float ronda = tiempo*1.436+.124*p.x+.294*sin(.681*p.x+tiempo*.46);
      float frente = smoothstep(.613,.998,cos(ronda+1.394*ribera+.447*rizo+.153*b));
      float pared = smoothstep(.391,.945,cos(ronda+1.94*pasarela+.23*rizo));
      espuma += (.786 * frente * (1.-smoothstep(.387,8.52,ribera))
            + .8 * pared * (1.-smoothstep(.03,1.43,pasarela))) * smoothstep(-.48,.526,a+.43*b);
      c += vec3(.018,.138,.167)*costa*(.764+.236*sin(ronda+1.394*ribera))*(1.-oscuridad);
    #endif
    #ifdef BONANZA
      float golpe = 1.53*tiempo+1.94*playa+.411*sin(.98*p.x+rafaga)+.54*b;
      float sal = smoothstep(.72,.99,cos(golpe))*smoothstep(-.68,.7,a+.68*rizo);
      float vuelta = smoothstep(.73,.996,sin(3.43*flanco+tiempo*1.72+.35*rizo+.28*b));
      espuma += .89*sal*(1.-smoothstep(.54,6.812,abs(playa))) + .81*vuelta*(1.-smoothstep(2.,5.,flanco))*(.49+.51*rotura);
      c += vec3(.009,.17,.126)*costa*(.681+.319*cos(golpe))*(1.-oscuridad);
    #endif
    #ifdef TIMIJIRAQUE
      float periodo = 1.43 * tiempo + .222 * sin(.56*p.y + .31*tiempo);
      float serie = periodo + orillaNegra * 1.248 + .422 * rizo + .227 * b;
      float linea = smoothstep(.804,.99,sin(serie)) * smoothstep(-.49,.74,.38*a + .74*rizo + .48*b);
      espuma *= 1. - .9*bahia;
      espuma += (.72*linea + .32*smoothstep(.949,.999,sin(serie + .438)))*costa;
      c += vec3(.022,.151,.117)*costa*(.65+.35*cos(serie))*(1.-oscuridad);
    #endif
    #ifdef PEDRO_BARBA
      espuma *= 1. - .87 * poza;
      c += vec3(.018,.064,.03) * poza * (1. - oscuridad) * (1. + a * b);
    #endif
    #ifdef CHARCO_AZUL
      // Aguas resguardadas de Los Mimbres y de la bóveda occidental.
      float barrera = 1. - smoothstep(6.45, 7.84, -p.y);
      float calma = barrera * (1. - smoothstep(1.5, 3.16, p.x)) * smoothstep(-26.1, -24.4, p.x);
      float cueva = 1. - smoothstep(-14.57, -13.1, p.x);
      float veta = .5 + .5 * cos(4.3 * p.x + 1.63 * rizo + 2.67 * a + .46 * tiempo);
      float caustica = smoothstep(.69, 1., a * b - .19 * rizo) + .36 * pow(veta, 8.);
      float franja = smoothstep(.1, 3.9, p.y + 4.7 + .57 * rizo) * (1. - smoothstep(.67, 3., p.y));
      vec3 sumergido = mix(vec3(.023, .288, .314), vec3(.008, .297, .567), cueva);
      sumergido += vec3(.013, .361, .262) * franja * (.39 + .61 * cueva);
      sumergido *= .77 + .274 * caustica + .19 * rafaga + .096 * rizo;
      sumergido += vec3(.196,.346,.286) * pow(arena, 2.) + vec3(.138,.171,.194) * caustica;
      // Últimas huellas bajo la lámina de agua con refracción muy leve.
      vec2 pel = p + .035 * vec2(a+b,rizo+b);
      if (abs(pel.x + 4.64) < 1.375 && pel.y > -.688 && pel.y < .631) {
        float escalon = floor((pel.y + .688) * 2.42);
        sumergido += (.046 + .063 * escalon) * vec3(1.,.79,.61);
      }
      sumergido *= mix(vec3(1.), vec3(.11,.247,.421), oscuridad);
      c = mix(c, mix(sumergido, espejo, .18 - .14 * picado), .87 * calma);
      espuma *= 1. - .86 * calma;
      // Crestas que se arrollan al chocar, con una cola que se disgrega.
      float fr = .87 * p.y - 1.81 * tiempo + .71 * cos(p.x * .31 + tiempo * .22);
      float ala = sin(fr + .289 * b - .25 * a);
      float frente = smoothstep(.746, 1., ala) * smoothstep(-.21, .94, .33 * rizo + .57 * b + .6 * agua);
      float roto = smoothstep(.516, .983, arena + .11 * rizo + .124 * a - .04 * b) * smoothstep(-.77, .39, ala);
      espuma += (frente * .77 + roto * .84) * (1. - calma) * (1. - smoothstep(14., 43., -p.y));
    #endif
    c = mix(c, mix(vec3(.87, .97, .87), vec3(.18, .35, .39), oscuridad), min(.88, espuma));
    float luz = exp(-abs(abs(p.x) - 3.) * 2.) * exp(-abs(p.y - 4.) * .48);
    c += vec3(.8, .38, .08) * luz * smoothstep(.45, 1., a) * oscuridad;
    // Antes del corte con el arco de cielo ya se ha alcanzado su color
    // exacto. Los cascos lejanos conservan un poco de estela hasta allí.
    float bruma = lejos * (1. - (1. - smoothstep(.81, .98, radio)) * max(arena, casco));
    c = mix(c, azulDistante, bruma);
    #ifdef CHARCA
      // La laguna de Maspalomas comparte el reflejo, con menos viento,
      // fondo verdoso y sin la rompiente de la orilla del Atlántico.
      if (p.x > -35.6 && p.x < -25.3 && p.y > 8.15 && p.y < 25.65) {
        vec3 charca = mix(vec3(.021, .162, .158), vec3(.225, .378, .196), pow(arena, 3.));
        charca *= .91 + .071 * rafaga + .035 * agua;
        float riel = sin(27. * p.y + 12. * p.x + 2.67 * a + tiempo * .91);
        charca += vec3(.152, .205, .139) * (.23 + .77 * smoothstep(.49, .98, riel)) * sol;
        charca *= mix(vec3(1.), vec3(.13, .18, .32), oscuridad);
        c = mix(charca, min(espejo, vec3(1.11)), .51 - .298 * picado);
      }
    #endif
    #ifdef TACORON
      // En la boca de la cala cambia rápidamente la profundidad.
      // Al mirar de lado, el reflejo tapa de nuevo los gueldes.
      float cala = smoothstep(-11.08, -8.13, p.x) * (1.-smoothstep(6.11,9.68,p.x))
        * smoothstep(13.71,16.43,p.y) * (1.-smoothstep(20.64,24.38,p.y));
      vec2 lecho = p - normalize(cameraPosition - pos).xz * (1.57/max(.08,picado));
      lecho += .46*vec2(rafaga, rizo) + .32*vec2(b,a);
      float hondonada = 1.-smoothstep(.41,1.,length((lecho-vec2(-1.,18.5))*vec2(.107,.171)));
      float transparencia = cala * hondonada * (.227+.565*smoothstep(.04,.74,picado)) * (1.-.78*oscuridad)
        * (1.-clamp(espuma + sol*.44 + viento*.28, 0., 1.));
      vec3 claro = vec3(.064,.624,.556) * (.93 + .14 * rafaga + .049*rizo + .31*sol);
      claro *= .888 + .133*rizo + .067 * agua;
      c = mix(c, claro, cala * (.293 + .148*rafaga + .112*rizo) * (1. - oscuridad) * (1.-min(1.,espuma)));
      gl_FragColor = vec4(c, 1. - transparencia);
    #else
      gl_FragColor = vec4(c, 1.);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
