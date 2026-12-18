import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function cargarRecursos(pintar: (() => T.CanvasTexture | Promise<T.CanvasTexture>) | undefined, conBarcos: boolean) {
  const base = import.meta.env.BASE_URL + 'assets/puerto/';
  const texturas = new T.TextureLoader().setPath(base);
  const modelos = conBarcos ? new GLTFLoader().setPath(base) : undefined;
  const [materiales, barcos, horizonte] = await Promise.all([
    Promise.all(
      ['cal', 'adoquin', 'basalto', 'teja'].map(async (nombre) => {
        const mapa = await texturas.loadAsync(nombre + '.webp');
        mapa.colorSpace = T.SRGBColorSpace;
        mapa.wrapS = mapa.wrapT = T.MirroredRepeatWrapping;
        mapa.anisotropy = 4;
        // Rugosidad propia de cada material (sin mapas de rugosidad: no hay assets).
        // La cal es un enlucido mate y áspero; el adoquín, pisado, queda algo más liso.
        const rugosidad: Record<string, number> = { cal: 0.96, adoquin: 0.85, basalto: 0.94, teja: 0.9 };
        return new T.MeshStandardMaterial({ map: mapa, roughness: rugosidad[nombre] ?? 0.94, side: T.DoubleSide });
      }),
    ),
    modelos ? Promise.all(
      ['boat-fishing-small', 'boat-sail-a', 'boat-row-small'].map(
        async (nombre) => (await modelos.loadAsync(nombre + '.glb')).scene,
      ),
    ) : [],
    pintar ? pintar() : texturas.loadAsync('horizonte.webp'),
  ]);
  horizonte.colorSpace = T.SRGBColorSpace;
  if (!pintar) horizonte.wrapS = T.MirroredRepeatWrapping;
  return { materiales, barcos, horizonte };
}
