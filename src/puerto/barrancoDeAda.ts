import * as T from 'three';

/** Paisaje imaginado en el cuaderno de Ada. El cambio de distancia de los
 * cerros, las nubes y la vegetación produce el paralaje durante el vuelo. */
export function barrancoDeAda(escena: T.Scene) {
  let n = 451;
  const azar = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  escena.background = new T.Color('#ffdfa6');
  escena.fog = new T.Fog('#d9e3c2', 17, 61);
  const sol = new T.DirectionalLight('#fff0cb', 2.64);
  sol.position.set(-7, 9.5, 6);
  escena.add(sol, new T.HemisphereLight('#fff9ec', '#b6d6ee', 1.86));

  const fondo = new T.Group();
  escena.add(fondo);
  const cielo = new T.PlaneGeometry(310, 78, 20, 12);
  const p = cielo.getAttribute('position');
  const colores: number[] = [];
  const arriba = new T.Color('#6fbfcd'), medio = new T.Color('#ffe3ab'), bajo = new T.Color('#ebad76');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const color = y >= 0 ? medio.clone().lerp(arriba, T.MathUtils.smoothstep(y, 3, 25))
      : medio.clone().lerp(bajo, T.MathUtils.smoothstep(-y, 0, 15));
    colores.push(color.r, color.g, color.b);
  }
  cielo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  const telon = new T.Mesh(cielo, new T.MeshBasicMaterial({ vertexColors: true, fog: false }));
  telon.position.z = -71;
  fondo.add(telon);
  const disco = new T.Mesh(new T.CircleGeometry(3.2, 48), new T.MeshBasicMaterial({ color: '#fffbd6', fog: false }));
  disco.position.set(17, 12.2, -66);
  fondo.add(disco);
  // Las copas comparten una geometría. Guardar sólo matriz y color por pieza
  // evita generar y combinar miles de copias al abrir el cuaderno.
  const bola = new T.IcosahedronGeometry(0.5, 0);
  const fila = new Map<T.BufferGeometry, { matriz: T.Matrix4; tono: string }[]>();
  const eje = new T.Object3D();
  const mate = new T.MeshStandardMaterial({ roughness: 1 });
  function pieza(tono: string, x: number, y: number, z: number, w: number, h: number, d: number,
    forma: T.BufferGeometry, rx = 0, ry = 0, rz = 0) {
    eje.position.set(x, y, z);
    eje.rotation.set(rx, ry, rz, 'ZYX');
    eje.scale.set(w, h, d);
    eje.updateMatrix();
    if (!fila.has(forma)) fila.set(forma, []);
    fila.get(forma)!.push({ matriz: eje.matrix.clone(), tono });
  }
  function reunir(destino: T.Group, material: T.Material = mate) {
    for (const [forma, lista] of fila) {
      const malla = new T.InstancedMesh(forma, material, lista.length);
      const color = new T.Color();
      lista.forEach(({ matriz, tono }, i) => {
        malla.setMatrixAt(i, matriz);
        malla.setColorAt(i, color.set(tono));
      });
      destino.add(malla);
    }
    fila.clear();
  }
  for (let i = 0; i < 21; i++) {
    const x = azar() * 148 - 58, y = 5.2 + azar() * 5, z = -45 - azar() * 9;
    for (let j = 0; j < 5; j++) {
      pieza('#fff2d6', x + j * 2.1, y + Math.sin(j * 0.785) * 0.85, z,
        7.7 - j * 0.24, 1 + azar() * 1.8, 3, bola);
    }
  }
  const nubes = new T.Group();
  escena.add(nubes);
  reunir(nubes, new T.MeshBasicMaterial({ fog: false }));
  // Riscos de sección asimétrica, con una banda de monteverde en cada loma.
  for (let k = 0; k < 3; k++) {
    const roca: number[] = [];
    const z = [-34, -22, -13][k];
    const paso = 2.5;
    const perfil = (x: number) => 3.8 - k * 2.14 + Math.cos(x * 0.24 + 1.75 * k) * (3 - k * 0.54)
      + 1.06 * Math.sin(x * 0.53 - k) + 0.72 * Math.cos(x * 0.91);
    const tinta = new T.Color(['#695e77', '#345e60', '#1d5951'][k]);
    const laderas: number[] = [];
    function punto(x: number, fila: number) {
      const y = perfil(x);
      const h = y - fila * (5.5 + y * 0.3);
      roca.push(x + Math.sin(x) * 0.61 * fila, h, z + Math.sin(x * 0.47) * 1.32 + fila * 1.28);
      const l = 1.42 - 0.27 * fila;
      laderas.push(l * tinta.r, l * tinta.g, l * tinta.b);
    }
    for (let i = 0; i < 80; i++) {
      const x = -44 + i * paso * 0.71, siguiente = x + paso * 0.71;
      for (let j = 0; j < 3; j++) {
        punto(x, j);
        punto(x, j + 1);
        punto(siguiente, j);
        punto(siguiente, j);
        punto(x, j + 1);
        punto(siguiente, j + 1);
      }
      for (let j = 0; j < 5; j++) {
        const u = x + j * 0.36;
        pieza(k === 2 ? '#4b8562' : '#557664', u, perfil(u) - 0.03 + azar() * 0.27,
          z + Math.sin(u * 0.47) * 1.32, 0.93, 1.14, 1, bola, 0, azar());
      }
    }
    const loma = new T.BufferGeometry();
    loma.setAttribute('position', new T.Float32BufferAttribute(roca, 3));
    loma.setAttribute('color', new T.Float32BufferAttribute(laderas, 3));
    loma.computeVertexNormals();
    fondo.add(new T.Mesh(loma, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
  }
  // Arboleda delante del fondo. La ruta de la paloma queda despejada en z = 0.
  const madera = '#4c4a34', verdes = ['#476d36', '#568a43', '#27613f', '#397e4e'];
  const tronco = new T.CylinderGeometry(0.39, 0.56, 1, 7, 1, true);
  function arbol(x: number, y: number, z: number, s: number) {
    const g = 0.21 * Math.sin(x * 3);
    pieza(madera, x - Math.sin(g) * 0.07, y - s * 2.3, z, s * 0.78, s * 5.2, s * 0.75, tronco, 0, 0, g);
    for (const lado of [-1, 1]) {
      pieza('#5a6533', x + (0.51 * lado - Math.sin(g)) * s, y - s * 0.18, z,
        s * 0.41, s * 2, s * 0.43, tronco, 0, 0, -lado * 0.75);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = i < 6 ? 1.14 : 0.47;
      const u = x + s * (Math.cos(a) * r - g * 1.5);
      const h = y + s * (0.34 + (i >= 6 ? 0.57 : 0) + azar() * 0.66);
      pieza(verdes[i % 4], u, h, z + Math.sin(a) * r * s,
        s * 2.21, s * 1.62, s * 2.1, bola, 0, a);
      if (i < 3) pieza('#94b15d', u, h + 0.61 * s, z + Math.sin(a) * r * s, 1.57 * s, 0.72 * s, 1.49 * s, bola);
    }
  }
  for (let i = 0; i < 35; i++) {
    const x = -24 + i * 2.6;
    arbol(x, -4.4 + 0.94 * Math.sin(x * 0.36) + azar(), -8.6 + azar() * 2, 0.91 + azar() * 0.59);
  }
  for (let i = 0; i < 48; i++) {
    const x = -21 + i * 1.8, y = -5.7 + 0.42 * Math.sin(i);
    pieza('#214e3c', x, y, -2.6, 5, 4.55, 3.6, bola, 0, i);
    for (let j = 0; j < 4; j++) {
      pieza(verdes[j], x + azar() * 2, y + 1.54 + azar() * 0.55,
        -2 + azar() * 0.7, 1.8, 1.2, 1.75, bola, 0, azar());
    }
  }
  reunir(fondo);
  const primerPlano = new T.Group();
  escena.add(primerPlano);
  for (let i = 0; i < 66; i++) {
    const x = -18 + i * 1.03, y = -4.4 + Math.sin(i * 0.71) * 0.26;
    pieza('#133f35', x, y, 2.74, 3.15, 1.54, 2.32, bola, 0, i);
    for (let j = 0; j < 6; j++) {
      const giro = (j - 2.5) * 0.44;
      const l = 0.51 + azar() * 0.76;
      pieza(j % 2 ? '#286244' : '#3a7752', x + Math.sin(giro) * 0.3, y + 0.65,
        2.9 + azar() * 0.27, 0.31, l, 0.16, bola, 0, 0, -giro);
    }
  }
  reunir(primerPlano);
  return (t: number, x: number) => {
    nubes.position.x = Math.sin(t * 0.085) * 5;
    disco.position.x = 14 + x * 0.74;
  };
}
