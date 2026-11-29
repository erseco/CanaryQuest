---
name: canaryquest-escenarios-3d
description: Diseña, genera y mejora escenarios 3D fidedignos de CanaryQuest usando datos reales (Catastro INSPIRE, IGN/GRAFCAN, OpenStreetMap Overpass y Google Places opcional) junto con la maqueta Three.js del proyecto. Úsalo cuando el usuario pida crear un lugar 3D nuevo, rehacer un pueblo o barrio para que se parezca a la realidad, añadir calles/edificios/monumentos reales o incorporar mecánicas de misión dinámicas en `src/puerto/sitios/`.
---

# Escenarios 3D Fidedignos en CanaryQuest

## Cuándo usar este skill

- Crear un escenario 3D nuevo en `src/puerto/sitios/<lugar>.ts` y registrarlo en `src/data/pueblos.ts` y `src/puerto/maqueta.ts`.
- Rehacer o mejorar un escenario existente para que refleje calles, plazas, edificios, monumentos o comercios reales de Canarias.
- Añadir actores dinámicos o mecánicas de misión dentro de una escena 3D (como animales que huyen o NPCs con ruta).

## Cuándo no usarlo

- Para mapas 2D de tiles (Tiled `.tmj`) o combates en `DetailScene` / `IslandScene`.
- Para cambios generales de renderizado o shaders en `src/puerto/vista.ts` sin relación con un lugar concreto.

---

## Flujo de trabajo

### 1. Extraer el entorno real en metros locales

Antes de inventar coordenadas, extrae la geometría real alrededor del punto en `src/data/geografia.json`:

```bash
python3 scripts/importar-entorno.py <lugar> --radio 150
# Opcional, si hay API key de Google Places para enriquecer POIs:
python3 scripts/importar-entorno.py <lugar> --radio 150 --google-key "$GOOGLE_MAPS_API_KEY"
```

El script genera `src/data/entornos/<lugar>.json` proyectado directamente al sistema de ejes de Three.js del proyecto (`+x` = este, `-z` = norte, `0,0` = centro del lugar):

- **Catastro INSPIRE (`BU:Building`)**: polígonos reales de edificios y número de plantas (`altura ≈ plantas * 3.1`).
- **OpenStreetMap (Overpass API)**: vías con nombre (`highway`), escalinatas (`steps`), gasolineras, monumentos y comercios.
- **IGN (WCS MDT05)**: malla de elevación cuando está disponible (o usar el ArcGrid del IGN como en `scripts/generar-relieves.py`).

Usa estos datos como referencia fiel de proporciones, giros de calle, ramificaciones, alturas y nombres de `rincones`.

### 2. Definir zonas transitables (`src/data/pueblos.ts`)

Configura la entrada del lugar en `PUEBLOS['<lugar>']`:

- **`plano.suelos`**: lista de rectángulos `{ r: [x0, z0, x1, z1], y?, y2?, eje? }`.
  - Los rectángulos adyacentes **deben solaparse al menos `0.4 m`** para que `rutaPuerto()` conecte sin grietas.
  - Los callejones transitables deben tener **al menos `2.2 m` de ancho** (la cuadrícula de `rutaPuerto` usa paso de `0.5 m`).
  - **Regla de rampas en `alturaPaseo()`** (`src/puerto/paseo.ts`):
    - `eje: 'x'` → `y` es la cota en `x0` (oeste) y `y2` es la cota en `x1` (este).
    - `eje: 'z'` → `y` es la cota en `z0` (norte) y `y2` es la cota en `z1` (sur).
- **`plano.vallas`**: rectángulos `[x0, z0, x1, z1]` no pisables dentro de un suelo (monumentos, surtidores, fuentes, muros).
- **`inicio`**: punto transitable de llegada (conviene situarlo en la calle de acceso mirando hacia el hito principal).
- **`personaje`** (opcional): NPC fijo de entrada/misión (`npc`, `nombre`, `x`, `z`, `encargo`, `buscar`, `mision`). Asegúrate de que `(x - 0.75, z)` también es transitable.
- **`rincones`**: puntos de interés reales con `nombre`, `x`, `z`, `texto` y `vista` opcional (radianes de giro de cámara al llegar).

### 3. Trazar la arquitectura y el entorno (`src/puerto/sitios/<lugar>.ts`)

Usa las utilidades de `Taller` (`src/puerto/maqueta.ts`) y `terreno()` / `losa()` (`src/puerto/sitios/terreno.ts`):

- **Terreno**: amolda la función de altura de `terreno()` a las cotas reales de las calles y laderas para evitar que el suelo corte las losas o floten los edificios.
- **Diferenciar tipologías urbanas**:
  - Avenidas comerciales: asfalto oscuro, aceras claras, pasos de peatones, árboles urbanos, farolas y edificios de varias plantas.
  - Barrios de ladera / cascos históricos: calles empedradas o escalonadas, casitas bajas con paleta cálida canaria, tejados a dos aguas o azoteas con pretil, postigos de madera y macetas.
  - Hitos singulares (castillos, iglesias, gasolineras, miradores): modelar sus rasgos reconocibles (baluartes de cantería, garitas, marquesinas, surtidores, barandillas) con `superficie(..., canteria/teja/...)` y añadir sus huecos iluminados a `ventanas` para que brillen de noche.
- **No solapar edificios sobre caminos**: construye un array `ocupado` con `plano.suelos` (con margen) y los hitos singulares antes de colocar casitas de relleno.
- **Rendimiento y estética**: agrupa geometría estática mediante `Taller.pieza` / `Taller.superficie` (que se hornean en pocas mallas), mantén luz solar cálida y evita barcos en lugares `sinMar: true` devolviendo `amarres` lejanos (`[0, 0, -400]`).

### 4. Actores dinámicos, diálogos y retratos

Si el escenario tiene un personaje o animal con comportamiento propio (como Bizcocho huyendo por los callejones hasta quedar acorralado):

- Añade el grupo `THREE.Group` animado a `t.escena` (para que `destruir()` libere sus geometrías y materiales automáticamente).
- Devuelve `actualizar(dt, tiempo, posJugador, enDialogo, hablarNpc)` y `puntoHablante(npc)` en el objeto `Sitio` retornado por `trazar<Lugar>(t)`.
- Pon los textos en `src/data/dialogos.ts` (nunca hardcodeados en la escena), los pasos en `src/data/misiones.ts` y los perfiles pixel-art en `src/puerto/retratosDialogo.ts`.

### 5. Verificación obligatoria

1. **Test de navegación y cotas** en `tests/<lugar>.test.ts`:
   - Verificar `transitable()` en calles, hitos y obstáculos (`false` dentro de edificios/vallas).
   - Verificar `alturaPaseo()` en las uniones de rampas y rellanos.
   - Verificar `rutaPuerto(inicio(lugar), r, lugar)` para todos los `rincones` (y cualquier callejón de misión).
2. **Validación técnica**:
   - `npx vitest run --testTimeout=60000`
   - `npm run lint`
   - `npm run build` (`tsc --noEmit && vite build`)
3. **Playtest visual** (cuando haya navegador/MCP disponible):
   - Abrir con `?debug=1` y usar `irA('Puerto', { pueblo: '<lugar>' })` para comprobar encuadre de cámara, escala del viajero frente a fachadas, iluminación de día/noche y comportamiento de misión.
