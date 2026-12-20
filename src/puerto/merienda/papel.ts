import * as T from 'three';
/** Plegado de papel encerado. El lomo azul, el vientre claro y la punta
 * del pico se hacen con caras triangulares, sin una textura externa. */
export function pardelaDePapel() {
  const raiz = new T.Group();
  const papel = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.833 });
  type Punto = readonly [number, number, number];
  const color = new T.Color(),
    vertices: number[] = [],
    tintes: number[] = [];
  function pliegue(c: string, a: Punto, b: Punto, d: Punto) {
    color.set(c);
    vertices.push(...a, ...b, ...d);
    for (let i = 0; i < 3; i++) tintes.push(color.r, color.g, color.b);
  }
  function paño(destino: T.Group) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, papel);
    mesh.castShadow = mesh.receiveShadow = true;
    destino.add(mesh);
    vertices.length = tintes.length = 0;
  }
  const morro: Punto = [0, 0.022, 0.253],
    copete: Punto = [0, 0.073, 0.131],
    fondo: Punto = [0, -0.076, 0.042],
    cola: Punto = [0, 0.029, -0.204];
  const alas = [-1, 1].map(s => {
    const lado: Punto = [s * 0.049, 0, 0.129],
      pico: Punto = [s * 0.034, 0.017, 0.19],
      base: Punto = [s * 0.043, -0.004, -0.091];
    pliegue('#ffb435', morro, copete, pico);
    pliegue('#f18b37', pico, morro, [0, -0.005, 0.149]);
    pliegue('#e7782d', morro, [0, -0.005, 0.149], [0, -0.014, 0.264]);
    pliegue('#17748a', lado, pico, copete);
    pliegue('#fff2c2', lado, pico, fondo);
    pliegue('#184863', copete, lado, cola);
    pliegue('#2b92a2', lado, base, cola);
    pliegue('#ffe8a6', lado, base, fondo);
    pliegue('#e48932', fondo, base, cola);
    pliegue('#114057', cola, base, [s * 0.095, 0.018, -0.226]);
    pliegue('#3bb8c1', cola, [s * 0.095, 0.018, -0.226], [0, 0.033, -0.253]);
    paño(raiz);
    const ala = new T.Group();
    raiz.add(ala);
    ala.position.set(s * 0.025, 0.011, 0);
    const a: Punto = [0, -0.012, 0.107],
      b: Punto = [0, -0.003, -0.093],
      c: Punto = [s * 0.172, 0.023, 0.163],
      d: Punto = [s * 0.203, -0.023, -0.01];
    const e: Punto = [s * 0.441, 0.063, -0.076],
      f: Punto = [s * 0.309, 0.002, 0.033];
    pliegue('#30778a', a, b, d);
    pliegue('#139da0', a, c, d);
    pliegue('#ffdb82', c, [s * 0.121, 0.018, 0.137], d);
    pliegue('#f79b37', c, d, f);
    pliegue('#0e4b66', d, e, f);
    pliegue('#2cb5be', c, e, f);
    paño(ala);
    return { s, ala };
  });
  return {
    raiz,
    batir(u: number) {
      for (const { s, ala } of alas) ala.rotation.z = s * u;
    },
  };
}
