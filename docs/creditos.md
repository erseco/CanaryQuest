# Créditos y licencias de assets

| Asset | Ruta en el juego | Origen | Licencia |
|---|---|---|---|
| Ilustraciones de islas (7) | `public/assets/islas/*.jpg` | Generadas con IA para este proyecto (Ernesto) | Propias |
| Mapa original del archipiélago | `public/assets/islas/mapa-mundo.jpg` | Generada con IA para este proyecto | Propia |
| Vista aérea (título) | `public/assets/titulo/archipielago-aereo.jpg` | Generada con IA (canarias.win) | Propia |
| Tileset pueblo 32 px extruido | `public/assets/tilesets/tuxemon-32px-extruido.png` | Proyecto [Tuxemon](https://github.com/Tuxemon/Tuxemon), vía plantilla phaser-rpg | CC-BY-SA 4.0 |
| Mapa del pueblo | `public/assets/maps/pueblo.tmj` | "tuxemon-town" de la plantilla [phaser-rpg](https://github.com/remarkablegames/phaser-rpg) (remarkablemark) | MIT (mapa), tiles CC-BY-SA 4.0 |
| Tilesets Wang dunas/plaza/ciudad 32 px | `public/assets/tilesets/pixellab-*.png` | Generados con [PixelLab API](https://www.pixellab.ai/) para este proyecto | Propios (cuenta CanaryQuest) |
| Props mapa (casas, catedral…) | `public/assets/sprites/pixellab-*.png` | Generados con PixelLab (`map-objects`) | Propios |
| Mapas dunas y Las Palmas | `public/assets/maps/*.tmj` | Layout propio sobre tilesets PixelLab | Propio |
| Tilesets Wang cumbre (camino, risco, presa) y casa-cueva 32 px | `public/assets/tilesets/pixellab-cumbre-*.png`, `pixellab-casa-cueva-32.png` | PixelLab (`scripts/pixellab-generate.py roque-nublo`) | Propios |
| Pino canario | `public/assets/sprites/pixellab-pino-canario.png` | PixelLab (`map-objects`) | Propio |
| Terrenos Wang LPC (lava, picón, tierra roja, arena, camino, agua, hierba) y props (arbusto, agujas volcánicas, roca de malpaís) | `public/assets/tilesets/lpc-*.png`, `public/assets/sprites/lpc-*.png` (fuentes en `art/lpc/`, recoloreados por `scripts/lpc-a-wang.py`) | [Liberated Pixel Cup](https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles), Lanea «Sharm» Zimmerman (ver `art/lpc/CREDITS.TXT`) | CC-BY-SA 3.0 / GPL 3.0 (también OGA-BY 3.0) |
| Logo, favicon e imagen Open Graph | `public/logo.png`, `public/favicon.png`, `public/og-image.jpg` | Generados por `scripts/generar-logo.py` a partir del mapa del archipiélago (fuente bitmap de Pillow) | Propios |
| Mapas Timanfaya, Jameos, Garajonay y Betancuria | `public/assets/maps/*.tmj` | Generados por `scripts/generar-mapas-islas.py` | Propios |
| Mapas Roque Nublo y casa-cueva | `public/assets/maps/roque-nublo.tmj`, `casa-cueva.tmj` | Generados por `scripts/generar-mapas-cumbre.py` | Propios |
| Atlas del héroe "misa" | `public/assets/sprites/atlas.png/.json` | Tutorial oficial de Phaser 3 / plantilla phaser-rpg | Libre uso en juegos Phaser |
| Sprite héroe RPG-Maker | `public/assets/sprites/hero.png` | Intento previo canarias-rpg (formato RPG Maker 3×4) | Verificar antes de publicar |
| Enemigos (cangrejo, culebra, rata, murciélago, goblin, esqueleto, espectro), NPCs, cofre, espada y humo | `public/assets/sprites/bq/` (imágenes a escala 2 + JSON de animación) | [BrowserQuest](https://github.com/mozilla/BrowserQuest) (Mozilla / Little Workshop) | CC-BY-SA 3.0 |
| Vestidor, prendas y complementos del viajero | `src/puerto/vestidor.ts`, `src/puerto/ropa.ts` y `src/sistemas/ropaMapa.ts` | Modelado y dibujo originales de CanaryQuest | GPL-3.0 |
| Chispa, compañero de viaje | `src/puerto/chispa.ts` y `src/sistemas/chispaMapa.ts` | Modelo y sprite originales de CanaryQuest | GPL-3.0 |
| Bizcocho, compañero de viaje | `src/puerto/sitios/gatito.ts` y `src/sistemas/chispaMapa.ts` | Modelo del Risco y sprite animado originales de CanaryQuest | GPL-3.0 |
| Postales de viaje | `public/assets/postales/*.webp` | Vistas de los escenarios 3D de CanaryQuest, tomadas con la cámara de portada sin interfaz ni personajes del jugador | GPL-3.0, con las atribuciones de cada escenario indicadas en este documento |
| Música (título, mapa, isla) | `public/assets/audio/*.ogg` | BrowserQuest | CC-BY-SA 3.0 |
| Efectos de sonido | `public/assets/audio/` (achievement, chest, hit1, hurt, loot, npc, npctalk y teleport) | BrowserQuest | CC-BY-SA 3.0 |
| «Brisa de las islas», motivos de avance y logro, pisadas y viento de La Rambleta | `public/assets/audio/{brisa,avance,logro}.mp3` y síntesis en el juego | Composición y sonidos originales de CanaryQuest | GPL-3.0 |

## Cartografía y visitas

- El selector de lugares vuelve a dibujar el mismo relieve en distintas
  resoluciones. La rosa de ocho puntas, el alfiler, los rótulos y la
  navegación del selector son originales (GPL-3.0).
- Carta de Canarias y ocho relieves insulares en `public/assets/islas/*.webp`. Obra derivada del MDT200 del Instituto Geográfico Nacional de España (IGN), mediante el servicio de coberturas del Sistema Cartográfico Nacional. La proyección del paseo exagera las alturas. Vegetación, edificios, embarcaciones y caminos se ilustran a escala de juego. [Servicio MDT](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt) · [Condiciones de uso IGN, CC BY 4.0](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf).
- Suelo y trazado de las visitas en `public/assets/visitas/*-pnoa.webp`. Obra derivada de las ortofotos PNOA de máxima actualidad, © Instituto Geográfico Nacional y productores del PNOA, consultadas el 26 de noviembre de 2026. Recortes del servicio WMS en longitud/latitud, con el norte arriba. La Caleta abarca de (−17.8890, 27.7997) a (−17.8863, 27.8015). Vegueta abarca de (−15.4170, 28.09955) a (−15.41385, 28.1014). [Servicio PNOA](https://pnoa.ign.es/web/portal/pnoa-imagen/visualizadores-y-servicios-web) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Referencias locales para las piscinas, la plaza, los perros de Santa Ana y los edificios que la cierran. [Turismo de El Hierro, La Caleta](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/) · [Turismo de Las Palmas de Gran Canaria, plaza de Santa Ana](https://lpavisit.com/atractivo/plaza-de-santa-ana/) · [Casas Consistoriales](https://lpavisit.com/atractivo/casas-consistoriales/).

## Ferris y avión del mapa de viajes

Dibujos originales hechos con el canvas 2D en `src/sistemas/vehiculos.ts`, sin
ficheros de imagen. Cada naviera lleva sus colores y su nombre en texto, nunca
su logotipo. Baleària (Baleària Canarias, que desde mayo de 2026 opera las líneas
canarias de Naviera Armas) aparece con el casco blanco, la popa y la chimenea
verde azulado, la obra viva roja y «BALEÀRIA» a toda la banda. Fred. Olsen
Express aparece con el casco blanco, la superestructura amarilla, la franja azul,
«FRED. OLSEN» en azul y «Express» en rojo, y Líneas Romero con un catamarán turquesa con boca de
tiburón. El ATR 72-600 de Binter se ve desde arriba, con el fuselaje blanco, las
franjas verdes y azul de la cola, el morro verde y «Binter» en el techo.

- Fotografías de Wikimedia Commons consultadas para formas y colores: [Volcán de Taburiente](https://commons.wikimedia.org/wiki/File:ARMAS_Ferry_Volcan_de_Taburiente_2.jpg), [Volcán de Tindaya](https://commons.wikimedia.org/wiki/File:Vessel_Volc%C3%A1n_de_Tindaya.JPG), [Volcán de Tagoro](https://commons.wikimedia.org/wiki/File:HSC_Volc%C3%A1n_de_Tagoro,_Port_of_Las_Palmas,_Gran_Canaria,_12._January_2020,_side_view.jpg), [Bencomo Express](https://commons.wikimedia.org/wiki/File:Bencomo_Express_2021_01.jpg), [Benchijigua Express](https://commons.wikimedia.org/wiki/File:Benchijigua_Express_01_2019-12.JPG), [ATR 72-600 EC-MXQ](https://commons.wikimedia.org/wiki/File:Binter_Canarias_ATR_72-600_(EC-MXQ)_@_TFS,_Jan_2019.jpg) y [E195-E2 EC-NHA](https://commons.wikimedia.org/wiki/File:EC-NHA_Embraer_195-E2_Binter_arrecife_29-02-20.jpg). La ilustración del catamarán de [Líneas Romero](https://www.lineasromero.com/) se consultó en su web. Solo se usaron como referencia; no se incluyen en el juego.

## Recursos evaluados y no incluidos en el build

- **TongaApp** (UCTICEE, Gobierno de Canarias): ~1.200 ilustraciones canarias
  (flora, fauna, antiguos canarios, personajes, arquitectura…). Licencia
  **CC BY-NC-SA**: la cláusula *no comercial* no es compatible con distribuir
  el juego como software libre (GPLv3). `scripts/descargar-tongapp.sh` las baja
  a `art/tongapp/` (ignorado por git) como referencia de estilo/contenido. Solo
  podrían entrar en el juego con permiso expreso de sus autores para
  relicenciarlas (p. ej. CC BY-SA).
- **Zelda-like tilesets** de ArMM1998 (16 px, CC0): compatible, pero a 16 px
  choca con la decisión de 32 px (ADR-2); útil como referencia o reescalado.

## Pendiente de verificación antes de publicar

- `hero.png`: procede de un intento previo sin fichero de licencia; parece asset de RPG Maker (requiere licencia de RPG Maker para uso). **Sustituir por sprite propio** (prompt en `docs/prompts-assets.md`) antes de publicar.
- Tilesets Pipoya (si se incorporan en fase 2): gratuitos con condiciones — verificar en https://pipoya.net antes de usar en producción.

## Atribución requerida en la página del juego

> Música, efectos de sonido, enemigos y NPCs: BrowserQuest © Mozilla & Little Workshop, CC-BY-SA 3.0 · Terrenos y árboles: Liberated Pixel Cup, Lanea «Sharm» Zimmerman, CC-BY-SA 3.0 / GPL 3.0 · Tiles del pueblo: proyecto Tuxemon, CC-BY-SA 4.0 · Mapa del pueblo: plantilla phaser-rpg de remarkablemark, MIT.

## Puerto de Mogán en 3D

- Arquitectura, vegetación, personajes y sombreado del agua creados para CanaryQuest. Las cuatro texturas de superficie y la panorámica del horizonte se generaron para esta escena con ImageGen. GPL-3.0.
- Pesquero, velero, bote de remos y paleta de Kenney, **Watercraft Kit 2.1**, CC0. La licencia original acompaña a los modelos en `public/assets/puerto/License.txt`. [Pack original](https://kenney.nl/assets/watercraft-kit)
- Renderizado con Three.js, MIT.
- Retratos pixel art de los diálogos 3D y de La ruta de las señales dibujados con Canvas para CanaryQuest. GPL-3.0.

## La ruta de las señales

Los modelos 3D de Lidia, Vera y Marisa son creaciones propias de CanaryQuest (GPL-3.0).

Ilustraciones originales dibujadas con Canvas en el juego, bajo la licencia del
repositorio. El catalejo de la pescadora es un diseño original de latón y cuero.
La vieja de Mogán sigue la descripción de [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Vieja).
El comparador de Agaete es un esquema del Roque Partido que toma como referencias
la [diapositiva de Francisco Rojas Fariña en FEDAC](https://www.fotosantiguascanarias.org/oaistore/opac/ficha.php?codopac=OP003&idpag=1859668030&informatico=00198180MO&suposi=4)
y la [historia de su fractura publicada por el Ayuntamiento de Agaete](https://agaete.es/noticias/agaete-rinde-homenaje-al-dedo-de-dios-en-la-73a-romeria-ofrenda-la-virgen-del-pino).
La fotografía sirve de referencia. El tablero de Las Canteras es ficticio y se
inspira en [los sectores de la playa descritos por Ciudad de Mar](https://lpamar.laspalmasgc.es/las-playas/las-canteras/).

## Faro de Orchilla y La Restinga

Las dos son maquetas originales hechas con las piezas del puerto de Mogán
(`src/puerto/sitios/`). Su trazado sigue los recortes PNOA de
`public/assets/visitas/`, comprimido a escala de juego. En Orchilla se
representan la torre, la casa del farero en U, la pista que baja revolviendo
al embarcadero y el monumento al meridiano cero. En La Restinga, la avenida
marítima, la playa de arena negra, el pantalán, el muelle viejo, el varadero
con su pórtico y el dique rompeolas con su escollera.

El malpaís de La Restinga, el perfil de los conos y la pintura del
horizonte son diseños originales de CanaryQuest (GPL-3.0). La silueta,
las distancias y las alturas están adaptadas a la cámara. Se consultaron
[la vista aérea de Google Maps](https://www.google.com/maps/@27.6404,-17.98223,761m/data=!3m1!1e3)
y [Street View desde el dique](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6388928,-17.9814994&heading=2&pitch=2)
como referencias visuales. No se distribuyen imágenes de estos servicios.
La carta sitúa el puerto en las coordenadas redondeadas de la
[estación permanente LRES del IGN, p. 65](https://datos-geodesia.ign.es/ERGNSS/fichas/RED_ERGNSS.pdf#page=65)
(© Instituto Geográfico Nacional, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es)).
La llegada al paseo usa el plano del juego.

Para el paseo alto, la baliza y el friso se consultaron la
[descripción de la intervención en el espaldón](https://www.eldiario.es/canariasahora/politica/inaugurada-remodelacion-balizamiento-restinga-hierro_1_5356957.html)
y la [vista desde la zona de servicio](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6393965,-17.979313&heading=187&pitch=11).
La interpretación en relieve y los volúmenes del juego son originales
(GPL-3.0). La posición de ambas escaleras se adaptó al circuito jugable.

- [Ficha de campo del IGN en Orchilla](https://www.ign.es/web/resources/gravimetria/absoluta/HIER_FARO.pdf) y [descripción del faro en CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Faro_de_Orchilla).
- [Ficha y visita panorámica del puerto de La Restinga, Puertos Canarios](https://puertoscanarios.es/project/la-restinga/).
- [Monumento al Meridiano Cero, El Hierro Travel](https://elhierro.travel/en/what-to-do/monumento-al-meridiano-cero) y [Embarcadero del Faro de Orchilla, Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/el-hierro/embarcadero-del-faro-de-orchilla/).

## Valverde

Maqueta original hecha con primitivas en `src/puerto/sitios/valverde.ts`, sin
assets nuevos. El trazado (calle Doctor Quintero Magdaleno de norte a sur, la
iglesia y su plaza al borde del barranco, el Ayuntamiento al sur de la plaza,
el Cabildo y la casa de las Quinteras hacia poniente) se tomó de un recorte de
la ortofoto PNOA y de las posiciones de OpenStreetMap, y se comprimió a escala
de juego. Para que las fachadas se vean desde la cámara, el Cabildo pasa a la
acera de la iglesia y la casa de las Quinteras mira al sur. El recorte PNOA, de
(−17.9180, 27.8050) a (−17.9124, 27.8090), se usó solo como consulta y no está
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la iglesia, el Ayuntamiento, el Cabildo y la casa de las Quinteras: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Valverde (El Hierro), Hispanopedia](https://es.hispanopedia.com/wiki/Valverde_(El_Hierro)): fachada de cantería con arco de medio punto, campanario octogonal con cúpula e imagen de la Virgen, y casas consistoriales de piedra levantadas tras el incendio de 1899.
- [Iglesia de Nuestra Señora de la Concepción, El Hierro Travel](https://elhierro.travel/en/museums-and-places-of-interest/el-hierro/iglesia-de-nuestra-senora-de-la-concepcion/) y [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/iglesia-de-santa-maria-de-la-concepcion/1462646): torre con mirador en lo alto.
- [La villa histórica de Valverde](https://www.hellocanaryislands.com/places-full-of-charm/el-hierro/the-historical-town-of-valverde/) y [Centro Etnográfico Casa de Las Quinteras](https://www.hellocanaryislands.com/museums-and-places-of-interest/el-hierro/centro-etnografico-casa-de-las-quinteras/), Hello Canary Islands.

## Valle de Aridane (Los Llanos de Aridane)

Maqueta original hecha con primitivas en `src/puerto/sitios/aridane.ts`, sin
assets nuevos; los cuadros y el mural del «museo en la calle» se pintan por
código y son originales. El trazado del centro (plaza de España, iglesia de
Nuestra Señora de los Remedios al norte, Ayuntamiento al sur, calles Real, de la
Iglesia y del Paseo, posición de los laureles) se tomó de la ortofoto PNOA y de
OpenStreetMap, se comprimió a escala de juego y se giró 90° para que la cámara
mire valle abajo, hacia el mar. El paisaje (plataneras, Tazacorte, la pared de la
Caldera, el Bejenado, la Cumbre Nueva con El Paso, el cono de Tajogaite y las
coladas de 2021) se compuso por rumbos reales, muy comprimido. Los recortes PNOA,
alrededor de (−17.9132, 28.6590) y de (−17.98, 28.60) a (−17.84, 28.72), se usaron
solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Edificios, calles y árboles de la plaza: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API de OSM.
- [Los Llanos de Aridane, Wikipedia](https://es.wikipedia.org/wiki/Los_Llanos_de_Aridane): laureles de Indias traídos de Cuba a mediados del XIX, la iglesia matriz y sus imágenes, las casas consistoriales de Tomás Machado (1945), la segregación de Tazacorte (1925).
- Fotografías de Wikimedia Commons de la plaza de España, la iglesia, su torre y el Ayuntamiento (series «La Palma - Los Llanos» y «Ayuntamiento de Los Llanos de Aridane»), usadas solo como referencia visual.
- La Ciudad en el Museo (CEMFAC): [Diario de Avisos](https://diariodeavisos.elespanol.com/2019/11/el-cemfac-un-museo-que-nacio-para-estar-vivo-en-continuo-cambio/) y [eldiario.es](https://www.eldiario.es/canariasahora/lapalmaahora/municipios/los_llanos_de_aridane/llanos-aridane-amplia-museo-calle-mural-reconocido-artista-frances-3ttman_1_12326096.html).
- Erupción de 2021 (19 de septiembre – 13 de diciembre, 85 días, unas 1.219 ha): [Vozpópuli](https://www.vozpopuli.com/actualidad/volcan-la-palma-final.html) e [IGN, infografía del primer aniversario](https://www.ign.es/resources/erupcion-la-palma-2021/Infografia-primer-aniversario.pdf).

## Piscinas de La Caleta

Maqueta original con las piezas del puerto de Mogán (`src/puerto/sitios/caleta.ts`
y su plano, `caleta-plano.ts`), sin assets nuevos. El trazado se midió sobre
`public/assets/visitas/la-caleta-pnoa.webp` a 2,5 m por unidad, y los
contornos de los vasos se trazaron sobre la misma ortofoto. Se representan los
tres vasos sobre la plataforma de hormigón con su muro de rompiente, el
solárium con las cuatro jardineras redondas y sus parterres, la caseta redonda
del mirador con su escalera, la carretera en serpentina con la horquilla, los
coches aparcados y el aparcamiento, la cancha del cruce, el paseo de la orilla
y el camino de la barandilla blanca, la escalera al mar y las casas de los dos
barrios.

- [Piscinas de La Caleta, Turismo de El Hierro](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/) y [La Caleta pools, Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/el-hierro/la-caleta-pools/): escaleras al mar, duchas en los accesos, solárium y la cascada con la pleamar.
- Grabados rupestres de La Caleta, descubiertos por Aquilino Padrón y destruidos en parte en 1920 para hacer grava: [«El arqueólogo herreño prófugo del cólera que reescribió la historia de Canarias», Vozpópuli](https://www.vozpopuli.com/espana/canarias/el-arqueologo-herreno-profugo-del-colera-que-reescribio-la-historia-de-canarias.html).
## Puerto de las Nieves (Agaete)

Maqueta original hecha con primitivas en `src/puerto/sitios/agaete.ts`. El
trazado sigue el recorte PNOA `agaete-pnoa.webp`, girado un cuarto de vuelta
para que el mar abierto (al oeste) quede delante, y comprime las distancias:
las Salinas al norte, el pueblo con su playa y la ermita, la dársena tras el
dique, el ferry de Tenerife en el muelle del sur, el muelle viejo, la playa de
las Nieves y el Dedo de Dios al pie de los riscos de Tamadaba, que en realidad
queda al sur del puerto. El ferry se modela con los colores de la naviera de la
línea (casco blanco con franja azul y puente amarillo).

- Posición del Dedo de Dios (28,0964, −15,7081) y caída del pináculo con la tormenta Delta en 2005: [Wikipedia](https://es.wikipedia.org/wiki/Dedo_de_Dios) y [Gran Canaria, «El Dedo de Dios and the Roque Partido»](https://www.grancanaria.com/blog/en/article/el-dedo-de-dios-and-the-roque-partido-two-names-for-the-same-symbol).
- Las Salinas de Agaete, tres piscinas unidas por túneles volcánicos y protegidas por columnas de roca: [Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/gran-canaria/las-salinas-de-agaete/) y [Turismo de Gran Canaria](https://grancanaria.com/turismo/en/beaches/natural-pools/las-salinas-de-agaete).
- Ermita de Nuestra Señora de las Nieves y su tríptico atribuido a Joos van Cleve: [Lonely Planet](https://www.lonelyplanet.com/canary-islands/gran-canaria/agaete-and-puerto-de-las-nieves/attractions/ermita-nuestra-senora-de-las-nieves/a/poi-sig/1463261/355138) y [Destinia](https://destinia.com/que-ver-y-hacer-en-agaete/31718).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [fachada de la ermita](https://commons.wikimedia.org/wiki/File:Fachada_de_la_Ermita_de_Las_Nieves.jpg), [la ermita y su jardín](https://commons.wikimedia.org/wiki/File:Puerto_de_las_Nieves_2016_11.jpg), [el Dedo de Dios desde el puerto](https://commons.wikimedia.org/wiki/File:El_Dedo_de_Dios_desde_el_Puerto_de_las_Nieves_(Agaete).jpg), [el Dedo de Dios antes de caer, septiembre de 2005](https://commons.wikimedia.org/wiki/File:Dedo_de_Dios_am_30.09.2005.jpg), [la terminal y el pueblo](https://commons.wikimedia.org/wiki/File:Puerto_de_las_Nieves_2010.jpg) y [el ferry ante los riscos de Tamadaba](https://commons.wikimedia.org/wiki/File:Ferry_a_Tenerife_(1264670907).jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Vegueta (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/vegueta.ts`, sin
modelos ni texturas nuevas. La plaza de Santa Ana, sus calles, las hileras de
palmeras y la fila de perros siguen la ortofoto PNOA de
`public/assets/visitas/las-palmas-pnoa.webp` y el callejero de OpenStreetMap,
giradas 30° y comprimidas a escala de juego. Se representan la catedral (fachada
neoclásica de cantería gris con dos torres, rosetón, cimborrio y bóvedas blancas),
las Casas Consistoriales con su soportal de nueve arcos, la Casa Regental, el
Palacio Episcopal con su portada de alfiz, los ocho perros, la casa de Viera y
Clavijo, el patio de los Naranjos, el Pilar Nuevo, la Casa de Colón, la plazoleta
del Espíritu Santo con su templete y su ermita, y casas canarias con balcones de tea.

- Callejero, árboles y esculturas: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Plaza de Santa Ana, Wikipedia](https://es.wikipedia.org/wiki/Plaza_de_Santa_Ana_(Las_Palmas_de_Gran_Canaria)), [Catedral de Canarias, Wikipedia](https://es.wikipedia.org/wiki/Catedral_de_Canarias) y [Las Palmas Cathedral, Wikipedia](https://en.wikipedia.org/wiki/Las_Palmas_Cathedral).
- [Santa Ana Square, LPA Visit](https://lpavisit.com/en/?p=19107) y [guía del barrio de Vegueta, eldiario.es](https://www.eldiario.es/_2d2e8a7c).

## Playa de Las Canteras (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/canteras.ts` y
`canteras-plano.ts`, sin modelos ni texturas nuevas. La orilla, el paseo, La
Barra, La Puntilla con su plaza y su varadero, Playa Chica y la Peña de la Vieja
se trazaron sobre recortes PNOA de (−15,456; 28,126) a (−15,426; 28,156) y se
«desenrollaron»: el arco de la bahía corre en línea a lo largo de x, a unos 19 m
por unidad, y de través a unos 7 m, para que la cámara lo recorra entero. La
Barra queda más cerca de la orilla que en la realidad (unos 200 m), para que se
vea con la playa. El arco de La Cícer y el Auditorio Alfredo Kraus se comprimen
al fondo, dentro del horizonte pintado. Los edificios de la primera línea, el
hotel Reina Isabel, el bloque azul, la casa antigua de dos plantas, los bloques
escalonados de La Cícer y la torre Woermann se modelan a partir de fotografías,
sin copiar sus fachadas. Los recortes PNOA se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la playa, La Puntilla, la heladería de la Peña de la Vieja, el hotel Reina Isabel, la torre Woermann y el Auditorio: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con Nominatim.
- [Playa de Las Canteras, Wikipedia](https://es.wikipedia.org/wiki/Playa_de_Las_Canteras) y [Las Canteras beach, Wikipedia](https://en.wikipedia.org/wiki/Las_Canteras_beach): La Barra de arenisca, de unos dos kilómetros a unos doscientos metros de la orilla; el nombre, de la piedra que se sacaba de ella; la Peña a unos 60 m; Playa Chica; el Teide que se ve en los días claros.
- [Las Canteras, LPA Mar](https://lpamar.laspalmasgc.es/las-playas/las-canteras?locale=en) y [LPA Visit](https://lpavisit.com/en/?p=18976): sectores de la playa, La Puntilla como último refugio de los pescadores, el Teide visible desde la playa.
- [Las Canteras bit by bit, Gran Canaria Info](https://gran-canaria-info.com/beaches/gran-canaria-beaches-las-canteras-bit-by-bit): barcas varadas en La Puntilla, Playa Chica sin hamacas, viejas y pejeverdes, La Cícer sin barra y con olas.
- [Auditorio Alfredo Kraus, Wikipedia](https://en.wikipedia.org/wiki/Auditorio_Alfredo_Kraus): obra de Óscar Tusquets, inaugurada en 1997; [RTVE Canarias, 25.º aniversario](https://rtvc.es/auditorio-alfredo-kraus-25-aniversario/): «Desde el principio imaginé el edificio entre una fortaleza y un faro, que protegiera la playa de Las Canteras»; [«The voice of the ocean», Gran Canaria](https://grancanaria.com/blog/en/article/the-voice-of-the-ocean): la sala sinfónica abre una ventana al mar tras el escenario.
- [El Teide desde Las Canteras, miplayadelascanteras.com](https://miplayadelascanteras.com/2019/12/15/el-teide-desde-las-canteras/) y [eldiario.es](https://www.eldiario.es/canariasahora/sociedad/fotografia-desde-gran-canaria-teide-nieve-hoy_1_9929816.html).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [el Auditorio desde la entrada](https://commons.wikimedia.org/wiki/File:Auditorio_Alfredo_Kraus_01.jpg), [el Auditorio y su linterna](https://commons.wikimedia.org/wiki/File:Auditorio_alfredo_kraus_las_palmas_de_gran_canaria.jpg), [la Peña de la Vieja](https://commons.wikimedia.org/wiki/File:Las_Canteras_Beach-Pe%C3%B1a_la_Vieja.jpg), [barcas y nasas en La Puntilla](https://commons.wikimedia.org/wiki/File:Canteras_Beach-Nasas_%26_boats_in_La_Puntilla.jpg), [La Puntilla](https://commons.wikimedia.org/wiki/File:Canteras_Beach-La_Puntilla-Gran_Canaria.jpg), [el varadero](https://commons.wikimedia.org/wiki/File:La_Puntilla,_playa_de_Las_Canteras_en_Las_Palmas_de_Gran_Canaria.jpg), [La Puntilla al anochecer](https://commons.wikimedia.org/wiki/File:200214_Las_Canteras_-_Blick_auf_La_Puntilla_am_Abend.jpg), [Playa Chica](https://commons.wikimedia.org/wiki/File:Playa_las_canteras_chica_atardecer_palmas_gran_canaria.jpg), [el paseo](https://commons.wikimedia.org/wiki/File:Las_Canteras_Beach_Avenue-Las_Palmas_Gran_Canaria.jpg), [sus terrazas](https://commons.wikimedia.org/wiki/File:20150209_Strandleben_am_Paseo_des_Las_Canteras.jpg), [sus edificios](https://commons.wikimedia.org/wiki/File:Playa_las_canteras_paseo_palmas_de_gran_canaria.jpg) y [el hotel Reina Isabel](https://commons.wikimedia.org/wiki/File:Hotel_Reina_Isabel,_Las_Palmas_de_Gran_Canaria.jpg). Solo se usaron como referencia; no se incluyen en el juego.

## La Fortaleza de Chipude (La Gomera)

Maqueta original hecha con primitivas en `src/puerto/sitios/chipude.ts`, sin
assets nuevos. La cornisa de la mesa se trazó sobre las curvas de nivel del IGN
(la de 1.240 m y las que se apiñan bajo ella) y la ortofoto PNOA; la iglesia, la
plaza, Pavón, el collado (1.125 m) y la zona arqueológica, sobre las posiciones
de OpenStreetMap. Los recortes, de (−17.300, 28.090) a (−17.268, 28.118), se
usaron solo como consulta y no están en el repositorio. Licencias de
composición: el conjunto gira 131° para que la mesa quede al fondo del
encuadre y el pueblo 41° más para que la iglesia mire a la cámara; la distancia
del pueblo a la mesa se acorta a la mitad; la mesa va a escala 1:15 y algo más
ancha en la punta sur; las alturas se comprimen (la cima a 13 sobre la plaza);
se omiten la carretera a Pavón y el campo de fútbol.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma) y [curvas de nivel del MDT, servicio WMS del IGN](https://servicios.idee.es/wms-inspire/mdt), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Posiciones de la iglesia, la plaza, Pavón, el collado, la era y la zona arqueológica: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Fortaleza de Chipude, Hispanopedia (Wikipedia en español)](https://es.hispanopedia.com/wiki/Fortaleza_de_Chipude): 1.243 m, domo intrusivo, única entrada por un paso estrecho, posible Argodey de las crónicas, estudios de Bethencourt Alfonso (1874), la Universidad de La Laguna (1973), Pellicer y Navarro Mederos.
- [The historic fortress of Chipude, Jardín Tecina](https://www.jardin-tecina.com/?p=8650) y [El Cercado and the pottery tradition of La Gomera](https://www.jardin-tecina.com/?p=8507): recintos de piedra y ofrendas de cabras como creencia; loza sin torno, alisada con callao y pintada con almagre.
- [Chipude, Hispanopedia](https://es.hispanopedia.com/wiki/Chipude), [Loceras de El Cercado](https://es.hispanopedia.com/wiki/Loceras_de_El_Cercado) y [Chipude, Hello Canary Islands](https://www.hellocanaryislands.com/places-full-of-charm/la-gomera/chipude/): ermita de Candelaria hecha parroquia en el siglo XVII, cereal en las tierras altas, fiesta del 15 de agosto.
- Fotografías de referencia de [Wikimedia Commons, categoría Chipude](https://commons.wikimedia.org/wiki/Category:Chipude) (la iglesia de dos naves con su campanario de cantería) y de la [Fortaleza](https://commons.wikimedia.org/wiki/Category:Monumento_Natural_de_La_Fortaleza), solo como consulta.
- Ruta habitual desde Pavón por la canal de la arista nordeste: SummitPost y la guía Rother de La Gomera (collado de la Fortaleza, 1.125 m), vistas en resultados de búsqueda.
## Loro Parque (Puerto de la Cruz, Tenerife)

Maqueta original hecha con primitivas en `src/puerto/sitios/loro-parque.ts`, sin
modelos ni texturas nuevas; los dos letreros se pintan en un lienzo al cargar. Las
posiciones de la entrada y el pueblo tailandés, las carpas koi, los gorilas, Planet
Penguin, la Isla del Tigre, el delfinario, Orca Ocean y el café Vista Teide se
tomaron de OpenStreetMap y se contrastaron con la ortofoto PNOA, donde se ven el
estanque en forma de ocho de las orcas con la cubierta blanca de sus gradas al sur,
el estanque en riñón del delfinario, el tambor de Planet Penguin con su cubierta de
placas solares y la cubierta verde de la casa de los gorilas. El plano está girado
media vuelta para que el Teide quede al fondo y comprimido en dos paseos. Los
recortes PNOA, de (−16.5682, 28.4083) a (−16.5614, 28.4143), de (−16.5680, 28.4060)
a (−16.5635, 28.4100) y de (−16.5650, 28.4062) a (−16.5605, 28.4102), se usaron solo
como consulta y no están en el repositorio.
## Cofete y la Casa Winter

Maqueta original hecha con primitivas en `src/puerto/sitios/cofete.ts`, sin
assets nuevos. El trazado (la casa en la ladera, el caserío en el llano, la
Montañeta y el cementerio camino de la arena, la playa hasta el Roque del Moro
y la pista que baja de la degollada de Agua Oveja) se tomó de recortes de la
ortofoto PNOA y de las posiciones de OpenStreetMap, girado para que el mar quede
delante y muy comprimido: en la realidad la casa está a 1,3 km del caserío y el
roque a 4,5 km. Otras licencias: la casa mira de frente al mar (está girada unos
35°), la pared del macizo se queda en una fracción de sus 800 m y el lomo de
Agua Oveja se acerca a la playa. La planta de la casa (patio con cuatro alas,
torre redonda en la esquina norte, galería de arcos con terraza) sigue la
ortofoto y las fotos de Wikimedia Commons. Los recortes PNOA, entre (−14.44,
28.085) y (−14.35, 28.125), se usaron solo como consulta y no están en el
repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la casa, el caserío, el cementerio, el Roque del Moro, la degollada de Agua Oveja y el pico de la Zarza: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Villa Winter, Wikipedia](https://en.wikipedia.org/wiki/Villa_Winter) y sus fotos de 2024 en Wikimedia Commons (fachada, costado, patio y terraza), solo como referencia visual.
- [La falsa leyenda sobre nazis y submarinos de la casa Winter, elDiario.es (2025)](https://www.eldiario.es/canariasahora/sociedad/falsa-leyenda-nazis-submarinos-casa-winter-fuerteventura_1_12510354.html): obras desde 1946, arrendamiento de Jandía en 1937, la familia vivió en Morro Jable, sin bases de submarinos documentadas.
- [Pedro, el guardián de los secretos de Winter, El Español (2021)](https://www.elespanol.com/reportajes/20210807/pedro-guardian-secretos-winter-casa-horrores-fuerteventura/602190951_0.html): la casa nunca se terminó y la habita un descendiente de los Matos.
- [Cementerio Marino de Cofete, Hello Canary Islands](https://www.hellocanaryislands.com/museums-and-places-of-interest/fuerteventura/cementerio-marino-de-cofete/) y [Playa de Cofete, Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/playa-de-cofete/): muro bajo que salta la arena, cruces de madera, Parque Natural de Jandía.


- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- Posiciones de las atracciones, estanques y calles: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API de OpenStreetMap.
- [Plano oficial del parque](https://www.loroparque.com/maps/Map_ESP.pdf), para la relación entre las zonas.
- Historia y fechas (apertura en 1972 con unos 150 loros, delfinario en 1987, Isla del Tigre en 1991, gorilas a comienzos de los noventa, pueblo tailandés en 1993, Planet Penguin en 1999, Orca Ocean en 2006, unos 4.000 loros de unas 350 especies y subespecies): [Loro Parque, Wikipedia en español](https://es.wikipedia.org/wiki/Loro_Parque) y [en inglés](https://en.wikipedia.org/wiki/Loro_Parque).
- Planet Penguin, su nieve diaria y sus especies: [guía de Barceló](https://www.barcelo.com/guia-turismo/es/espana/tenerife/que-ver/loro-parque-tenerife/) y [ficha de los pingüinos de Loro Parque](https://www.loroparque.com/en/datasheet-animals-penguins/).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [las casas de la entrada](https://commons.wikimedia.org/wiki/File:Visitors_flock_at_the_entrance_houses_of_a_Zoo_in_Spain_Tenerife.jpg), [el pabellón tailandés y su escalinata](https://commons.wikimedia.org/wiki/File:Pagoda_house_in_a_zoo_in_Spain_Tenerife.jpg), [sus columnas rojas con cisnes dorados](https://commons.wikimedia.org/wiki/File:Buddhist_temple_inside_a_zoo_in_Spain_Tenerife.jpg), [las gradas amarillas de las orcas](https://commons.wikimedia.org/wiki/File:Шоу_косаток_в_Лоро-парке.jpg), [la roca del delfinario](https://commons.wikimedia.org/wiki/File:Шоу_дельфинов_в_Лоро-парке.jpg) y [los pingüinos rey](https://commons.wikimedia.org/wiki/File:Pingu04.jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Yaiza (Lanzarote)

Maqueta original hecha con primitivas en `src/puerto/sitios/yaiza.ts`, sin
modelos ni texturas nuevas. El trazado (la calle Vista de Yaiza de oeste a este;
al sur, la plaza de los Remedios entre la casa natal de Benito Pérez Armas y la
iglesia; detrás de la iglesia, el jardín y el Ayuntamiento; la salida hacia
Timanfaya y, al norte, una huerta enarenada) se tomó de un recorte de la
ortofoto PNOA y de OpenStreetMap, y se comprimió a escala de juego, a unas 0,12
unidades por píxel del recorte (unos 0,35 m). Licencias de composición: la calle
Vista de Yaiza, que en realidad se curva hacia el nordeste pasada la iglesia, va
recta, y por eso el Ayuntamiento y su jardín quedan al sur de ella; el
aparcamiento al sur de la plaza es un jardín de picón con tuneras, cardones y un
drago; el patio de la casa natal se abre por el sur con un portón para que se
vean la galería y la escalera; los bancales de palmeras sobre tierra roja se
acercan a la iglesia, y los volcanes del horizonte se juntan mucho más de lo que
están. El recorte PNOA, de (−13.7680, 28.9510) a (−13.7625, 28.9540), se usó solo
como consulta y no está en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la iglesia, el Ayuntamiento, la casa natal de Benito Pérez Armas (BIC, monumento), la plaza y las calles: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Village of Yaiza, Hello Canary Islands](https://www.hellocanaryislands.com/places-full-of-charm/lanzarote/village-of-yaiza): casas blancas de azotea, la Casa de la Cultura con su balcón y escaleras de madera, y los premios por lo cuidado del pueblo.
- [Casa de la Cultura Benito Pérez Armas, Lanzarote Information](https://lanzaroteinformation.co.uk/?p=13732): casa natal del escritor y político (1871), con patio central y habitación alta con balcón.
- Diario de la erupción de 1730 del cura de Yaiza, Andrés Lorenzo Curbelo: [Carracedo y otros, Estudios Geológicos (1990)](https://estudiosgeol.revistas.csic.es/index.php/estudiosgeol/article/download/436/456/449) y [Pallarés Padilla, Memoria Digital de Lanzarote](https://memoriadelanzarote.com/media/docs/items/20110112092548CONSIDERACIONES-EN-TORNO-AL-MANUSCRITO-DEL-CURA-DE-YAIZA.pdf).
- Carpintería verde tierra adentro y azul en la costa, y la estética que defendió César Manrique: [La Maleta Inquieta](https://lamaletainquieta.com/pueblos-lanzarote/) y [Barceló, guía de Yaiza](https://www.barcelo.com/guia-turismo/es/espana/lanzarote/que-ver/yaiza/).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [la iglesia desde el suroeste](https://commons.wikimedia.org/wiki/File:Iglesia_de_Nuestra_Se%C3%B1ora_de_los_Remedios_(Yaiza).jpg), [la iglesia y la plaza](https://commons.wikimedia.org/wiki/File:Yaiza_-_Plaza_de_los_Remedios_-_Nuestra_Se%C3%B1ora_de_los_Remedios_ex_01_ies.jpg), [la plaza hacia la iglesia](https://commons.wikimedia.org/wiki/File:ES-lanza-yaiza-plaza-igl-remedios.jpg), [la casa natal desde la plaza](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Benito_P%C3%A9rez_Armas_Plaza.jpg), [su patio](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Benito_P%C3%A9rez_Armas_-_Patio.jpg), [la plaza de los Remedios](https://commons.wikimedia.org/wiki/File:Yaiza,_the_Plaza_de_Los_Remedios.JPG) y [el Ayuntamiento y su jardín](https://commons.wikimedia.org/wiki/File:Town_of_Yaiza_-_Lanzarote_-_Spain._Y34.jpg). Solo se usaron como referencia; no se incluyen en el juego.



## Dunas de Maspalomas

Maqueta original con las piezas del puerto de Mogán (`src/puerto/sitios/dunas.ts`
y su plano sin Three.js, `dunas-plano.ts`), sin assets nuevos: los rizos de la
arena y los rótulos se pintan en un lienzo al cargar. Se representan Playa del
Inglés en su terraza (la rotonda de Tirajana y Francia, Pepe Chiringo en los
bajos del hotel Rey Carlos, el Centro Comercial CITA con sus réplicas de la
torre Eiffel, la torre de Pisa y el Arco de Triunfo, la avenida de Alemania),
el Riu Palace en media luna con el pasaje público al Mirador de las Dunas y su
escalera a la arena, el Paseo Costa Canaria por el borde, el campo de dunas con
crestas que el alisio empuja al suroeste, la hoya de matorral, los montículos de
balancones de la playa del Inglés, el sendero balizado, la Charca con sus cañas,
el palmeral del Oasis, el campo de golf y el Faro de Maspalomas con la casa del
torrero y la plaza del paseo de Meloneras. El viajero de las escenas 3D comparte
modelo con Mogán. La hoja `public/assets/sprites/viajero.png` contiene vistas del
mismo modelo para los mapas 2D.

Licencias de composición: Playa del Inglés va a unos 20 m por unidad y las dunas
a unos 33; la Charca, el palmeral y el faro, a más de 2 km del mirador, se han
acercado a la esquina suroeste y agrandado; las avenidas se ensanchan y se
enderezan; el Paseo Costa Canaria arranca en el mirador, aunque el real empieza
junto a la esquina nordeste del hotel; se omiten los hoteles entre el palmeral,
la Charca y el faro; el puente entre las dos medialunas del Riu y los colores de
Pepe Chiringo no están contrastados con fotografías.

- Trazado sobre la [ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Recortes consultados el 28 de noviembre de 2026 en longitud/latitud: el conjunto de (−15.602, 27.730) a (−15.566, 27.762), el faro y la Charca de (−15.6010, 27.7335) a (−15.5897, 27.7435) y Playa del Inglés de (−15.5810, 27.7420) a (−15.5675, 27.7540). Solo se usaron como referencia; no se incluyen en el juego.
- Geometría de las avenidas de Tirajana, Francia y Alemania, del Paseo Costa Canaria, del [Mirador Las Dunas](https://www.openstreetmap.org/node/301958026) y del [local de Pepe Chiringo](https://www.openstreetmap.org/node/719885194) © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Dirección del local en el [directorio de Pepe Chiringo](https://pepechiringo.es/restaurantes/).
- Para los cordones de arena se consultaron el [inventario geológico
  del IGME](https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC3012) y el
  [estudio de los flujos de aire en las dunas de Maspalomas](https://www.sciencedirect.com/science/article/abs/pii/S0169555X16309989).
  El perfil de la maqueta es propio y simplificado. El ancho de los
  flancos y el trazado de las balizas se adaptan al paseo del juego.
- Modelo propio del faro, la casa del torrero, sus miradores y la óptica.
  Para la planta, el patio, los vanos y la cantería azul se consultó la
  [descripción arquitectónica](https://centroetnograficodelfarodemaspalomas.org/descripcion-arquitectonica/)
  del Centro Etnográfico y su [historia del faro](https://centroetnograficodelfarodemaspalomas.org/el-faro-de-maspalomas/).
  La [guía del Ayuntamiento](https://arqueologia.maspalomas.com/wp-content/uploads/2023/01/AF_Folleto_Tibicena_ar.pdf#page=12)
  recoge los tres destellos blancos cada trece segundos y la
  [ficha de la señal](https://santacruzmipuerto.com/?id=3432&mod=noticias&pagina=1)
  detalla cada fase. La avenida que se adentra por el oeste se inspira en el
  [paseo de Meloneras](https://www.grancanaria.com/turismo/es/playas/meloneras/).
  Las distancias se han acortado y el brillo se ha suavizado para el juego.
- La Charca. Las garcetas, los alevines, los juncos, las ondas y las
  salpicaduras son modelos, animaciones y sonidos sintéticos propios.
  Se consultaron el [inventario de la avifauna de la Charca](https://www.biodiversidadcanarias.es/biota/documento/D03176),
  la [ficha de la garceta del Atlas Rural de Gran Canaria](https://www.atlasruraldegrancanaria.com/fichas/garceta-comun/),
  su [conducta de pesca según SEO/BirdLife](https://seo.org/ave/garceta-comun/) y
  el [documento informativo del plan director de la reserva](https://www.idecanarias.es/resources/PLA_ENP_URB/GC/AD/C-07_Las_Dunas_de_Maspalomas/RNE/TIP/pd_rne_dma_mi.pdf#page=25).
  La persecución concreta y el salto del pez son escenas inventadas.
- Reserva natural de unas 400 ha, protegida desde 1987, y origen marino de la arena: [Wikipedia, Maspalomas Dunes](https://en.wikipedia.org/wiki/Maspalomas_Dunes). Charca y aves limícolas: [Birding Places](https://birdingplaces.eu/es/birdingplaces/spain/la-charca-de-maspalomas). Balancones y dunas en montículo de la playa del Inglés: [proyecto MASDUNAS, Adaptecca](https://adaptecca.es/en/casos-practicos/environmental-restoration-maspalomas-dune-system-masdunas-project-0).
- CITA, inaugurado hacia 1970, con monumentos de cartón piedra en sus fachadas y un Volkswagen rosa en el patio: [Dunas Map](https://www.dunasmap.com/post/cita-shopping-centre-playa-del-ingles). Riu Palace Maspalomas, de estilo colonial y primer hotel Palace de la cadena: [Riu](https://www.riu.com/blog/riu-te-ensena-el-antes-y-el-despues-del-riu-palace-maspalomas/). El pasaje público que cruza el hotel hacia el mirador sigue el [Plan Director de la reserva](https://www.idecanarias.es/resources/PLA_ENP_URB/GC/AD/C-07_Las_Dunas_de_Maspalomas/RNE/TIP/pd_rne_dma_mi.pdf).
## Playa Blanca (Lanzarote)

El pueblo 3D de Playa Blanca (`src/puerto/sitios/playa-blanca.ts`) se ha
modelado para el juego con las piezas de la maqueta del puerto: el puerto del
ferry con su dársena pesquera, la playa del Pueblo, la iglesia de Nuestra Señora
del Carmen con su espadaña, el paseo sobre la lava, Playa Dorada entre sus
escolleras, la Marina Rubicón con la torrecilla de la capitanía, el Castillo de
las Coloradas (Torre del Águila) sobre la punta del Águila, la Montaña Roja, Los
Ajaches y, enfrente, Lobos y la costa norte de Fuerteventura. El ferry, compartido
con Agaete y San Sebastián (`src/puerto/sitios/ferry.ts`), lleva aquí la librea de
Baleària Canarias, que heredó de Naviera Armas el Volcán de Tindaya: casco blanco,
filetes y chimeneas verde azulado, el rótulo BALEÀRIA y la obra viva roja. En Agaete,
donde solo opera Fred. Olsen, y en San Sebastián de La Gomera, donde Fred. Olsen
tiene más salidas diarias a Los Cristianos que Baleària, amarra un fast ferry de
Fred. Olsen Express: casco blanco con la proa oscura, superestructura amarilla con
la cristalera negra, «FRED. OLSEN» en azul, «EXPRESS» en rojo y la bandera roja en la
chimenea.
No se ha copiado ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Playa Blanca

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.845, 28.848) y (−13.805, 28.868).
- Posiciones de la iglesia, las playas, los muelles, la Marina Rubicón y el castillo: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- Fechas del Castillo de las Coloradas (1741–1744, incendio de 1749 y lápida de 1769) según [Lanzarote Information](https://lanzaroteinformation.co.uk/?p=12336), [Hispanopedia](https://es.hispanopedia.com/wiki/Playa_Blanca_(Lanzarote)) y [Burgenwelt](https://www.burgenwelt.org/spanien/coloradas/burgenwelt-coloradas-objektseite.pdf).
- Fotografías de referencia en Wikimedia Commons: iglesia del Carmen, de Frank Vincentz (CC BY-SA 3.0) y Dguendel (CC BY 4.0); Castillo de las Coloradas, de Marc Ryckaert (CC BY 3.0) y Wiki05 (CC0); Marina Rubicón, de Luis Miguel Bugallo Sánchez y Frank Vincentz (CC BY-SA 3.0); Playa Dorada, de Mark (CC BY 2.0) y Frank Vincentz (CC BY-SA 3.0).
- Ferry de Baleària (antes Naviera Armas): fotografías del Volcán de Tindaya en Playa Blanca y Corralejo, de Frank Vincentz (CC BY-SA 3.0) y Ein Dahmer (CC BY-SA 4.0), y [VOLCAN DE TINDAYA 3888](https://commons.wikimedia.org/wiki/File:VOLCAN_DE_TINDAYA_3888.JPG); librea de Baleària según [Abel Matutes](https://commons.wikimedia.org/wiki/File:Balearia_Abel_Matutes.jpg), de Bahnfisch (CC BY-SA 3.0), y [Eleanor Roosevelt](https://commons.wikimedia.org/wiki/File:Eleanor_Roosevelt_IMO_9863637.jpg), de Kengu (CC0).
- Fast ferry de Fred. Olsen Express (Agaete y San Sebastián de La Gomera): fotografías del [Bencomo Express](https://commons.wikimedia.org/wiki/File:Bencomo_Express_2021_01.jpg), de Mike Peel (CC BY-SA 4.0), y del [Benchijigua Express](https://commons.wikimedia.org/wiki/File:Benchijigua_Express_01_2019-12.JPG), de Hans-Peter Balfanz (CC BY-SA 3.0); ficha del [Bentago Express](https://www.fredolsen.es/en/fleet/bentago-express) en la web de la naviera.
- Navieras de cada puerto: [terminal de Agaete de Fred. Olsen](https://www.fredolsen.es/en/agaete-terminal) (solo Fred. Olsen, a Santa Cruz de Tenerife y, con enlace en Los Cristianos, a La Gomera, La Palma y El Hierro); [Bocayna Express, Corralejo–Playa Blanca](https://www.fredolsen.es/en/fleet/bocayna-express); nota de prensa de Baleària [«Baleària toma el control efectivo de Armas Trasmediterránea en Canarias»](https://www.balearia.com/es/sala-prensa/notas-prensa/balearia-toma-el-control-efectivo-de-armas-trasmediterranea-en-canarias-y-consolida-su-liderazgo-en-espana) (18 de mayo de 2026, marca Baleària Canarias junto a la de Armas durante la transición); [programación de verano de Baleària Canarias](https://diariodeavisos.elespanol.com/canariasenred/balearia-canarias-presenta-su-programacion-de-verano-reforzando-la-conectividad-de-las-islas-con-12-barcos/) (30 de mayo de 2026: Volcán de Tindaya en Playa Blanca–Corralejo, Los Cristianos–San Sebastián–Santa Cruz de La Palma, Las Palmas con Tenerife, Arrecife, Puerto del Rosario y Morro Jable); [plan de renovación de la flota de Baleària Canarias](https://www.balearia.com/es/web/baleariacanarias/bienvenidos-a-bordo/plan-renovacion-flota) (el Volcán de Tinamar ya lleva la imagen de Baleària en el casco); [Diario de Avisos, de Los Cristianos a San Sebastián](https://diariodeavisos.elespanol.com/canariasenred/de-los-cristianos-a-san-sebastian-de-la-gomera-guia-practica-para-cruzar-entre-islas/) (hasta 5 salidas diarias de Fred. Olsen y 4 de Baleària).
- Travesía Playa Blanca–Corralejo (unos 13 km, entre 25 y 35 minutos): [Ferryhopper](https://www.ferryhopper.com/es/ferry-routes/direct/playa-blanca-corralejo) y [Direct Ferries](https://www.directferries.es/ferry_playa_blanca_corralejo.htm). Mercadillo de la Marina Rubicón los miércoles y sábados: [mercadillos.org](https://mercadillos.org/es/playa-blanca/mercadillo-marina-rubicon). Procesión marítima de la Virgen del Carmen: [La Voz de Lanzarote](https://www.lavozdelanzarote.com/en/news/culture/playa-blanca-and-its-seafaring-tradition-surrender-to-the-virgen-carmen_236548_102.html).

## La Isleta (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/isleta.ts`, sin
modelos ni texturas nuevas. El trazado sigue la ortofoto PNOA y el callejero de
OpenStreetMap con el norte arriba, comprimido a escala de juego: la dársena con
el muelle de los pesqueros y un carguero; la avenida del puerto; el Castillo de
La Luz en su jardín (mampostería, almenas de cantería, torreones redondos al
noreste y al suroeste, garita al noroeste y las cajas de acero corten de la
reforma de 2015) con el edificio de la fundación al este; la iglesia de La Luz
con sus tres rosetones y su tejado de bóvedas al oeste; las calles Juan Rejón,
La Naval y una calle alta unidas por cuestas y escaleras, entre casas de
colores con azoteas, depósitos de agua y plantas a medio acabar; los tanques de
combustible y las grúas de la terminal de contenedores al este; los volcanes y
los cuarteles al norte, y El Confital al noroeste. Licencias de composición: la
pendiente del barrio está suavizada, la puerta del castillo se ha llevado a la
cara sur para que se vea desde el puerto, El Confital está más cerca del barrio
que en la realidad y la terminal de contenedores, frente a la dársena. Los
colores de la fachada de la iglesia y las grúas no se han verificado. La
Chistera es un local del juego; no se corresponde con ningún local real de La
Isleta. Los recortes PNOA, de (−15.450, 28.130) a (−15.395, 28.185) y sus
ampliaciones, se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Calles, plazas, el castillo y las parroquias: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Castillo de la Luz, Wikipedia](https://es.wikipedia.org/wiki/Castillo_de_la_Luz): construido en piedra en 1494 sobre un arrecife, incendiado por la armada de Van der Does en 1599, hoy a más de 150 m del mar y sede de la Fundación Martín Chirino desde 2015.
- [La Isleta, Wikipedia](https://es.wikipedia.org/wiki/La_Isleta_(Las_Palmas_de_Gran_Canaria)), [Paisaje protegido de La Isleta](https://es.wikipedia.org/wiki/Paisaje_protegido_de_La_Isleta) y [El Confital](https://es.wikipedia.org/wiki/El_Confital): zona militar, fiestas de La Naval, la ola de El Confital y el derribo de las chabolas en 2004.
- [La Isleta in Gran Canaria, Lopesan](https://www.lopesan.com/blog/en/?p=15158): el ataque de Drake en 1595 y el Puerto de La Luz de 1883.
- [Rehabilitación de la iglesia de La Luz, RTVC](https://rtvc.es/rehabilitacion-iglesia-de-la-luz-las-palmas-de-gran-canaria-28-septiembre-202/): inaugurada en 1914, tres rosetones, bóvedas de media naranja y la Virgen de Luján Pérez.
- Fotografías de Wikimedia Commons consultadas para formas y colores: [el castillo](https://commons.wikimedia.org/wiki/File:Castillo_de_la_Luz_D81_5344_(27910263459).jpg), [su garita](https://commons.wikimedia.org/wiki/File:Castilo_de_La_Luz-torreon_Las-Palmas-Gran-Canaria.jpg), [casas de la calle Coronel Rocha](https://commons.wikimedia.org/wiki/File:Residential_by_Calle_del_Coronel_Rocha_in_La_Isleta,_Las_Palmas_de_Gran_Canaria,_Gran_Canaria,_2023_May.jpg) y [La Isleta desde el interior de la isla](https://commons.wikimedia.org/wiki/File:Mirando_hacia_La_Isleta_-_panoramio.jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Playa de Las Teresitas y San Andrés

Maqueta original hecha con primitivas en `src/puerto/sitios/teresitas.ts` y
`teresitas-plano.ts`, sin assets nuevos. La media luna de la playa, el
rompeolas exento con sus dos bocas, los espigones, el paseo azul, la mediana de
palmeras, el aparcamiento, la cofradía, el cauce del barranco, el castillo y la
avenida de San Andrés se trazaron sobre recortes de la ortofoto PNOA de
(−16.205, 28.495) a (−16.175, 28.520), usados solo como consulta y fuera del
repositorio. Licencias: la curva de la playa se aplana a la mitad de su hondura
y se ensancha; el pueblo se comprime en manzanas rectas al oeste del barranco y
el cauce se endereza; el castillo queda detrás de la avenida y no en su glorieta.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- [Playa de Las Teresitas, Wikipedia](https://es.wikipedia.org/wiki/Playa_de_Las_Teresitas): 1.300 m por 80, rompeolas de casi un kilómetro a unos 150 m con una boca en cada punta, espigones de la cofradía y de la punta de los Órganos, embarque de la Virgen del Carmen.
- Diario de Avisos sobre [la arena del Sáhara](https://diariodeavisos.elespanol.com/2022/05/las-teresitas-sahara/) (obras desde 1968, unas 270.000 toneladas en 1973), [los kioscos](https://diariodeavisos.elespanol.com/2026/03/luz-verde-quioscos-las-teresitas/) y [el castillo](https://diariodeavisos.elespanol.com/2023/04/castillo-de-san-andres/).
- [Castle of San Andrés, Wikipedia](https://en.wikipedia.org/wiki/Castle_of_San_Andr%C3%A9s): torre de hacia 1706, media torre derribada por el barranco, Bien de Interés Cultural, disparos sobre el HMS Theseus en 1797 (contado como tradición).
## San Cristóbal de La Laguna

Maqueta original hecha con primitivas en `src/puerto/sitios/laguna.ts`, sin
modelos ni texturas nuevas. La cuadrícula de la Villa de Abajo, La Carrera, la
calle San Agustín y la plaza del Adelantado siguen un recorte de la ortofoto PNOA,
de (−16,3225, 28,4845) a (−16,3075, 28,4925), y el callejero de OpenStreetMap,
girados para que La Carrera corra de sur a norte y comprimidos a escala de juego.
Se representan la plaza del Adelantado con su fuente de mármol, las Casas
Consistoriales, la Casa de los Capitanes, el convento de Santa Catalina con su
mirador de celosías, el palacio de Nava, la ermita de San Miguel, la catedral de
los Remedios con sus dragos, las ruinas de San Agustín, la iglesia de la
Concepción con su torre y la plaza del Doctor Olivera. El recorte PNOA y las
fotos de consulta no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Callejero y posiciones de los edificios: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API 0.6.
- Fotos de consulta de Wikimedia Commons: fachada de la catedral (La_Laguna_2022_-_main_facade.jpg), torre y plaza de la Concepción, Casas Consistoriales, palacio de Nava, convento de Santa Catalina y calle Obispo Rey Redondo.
- [Catedral de San Cristóbal de La Laguna, Wikipedia](https://es.wikipedia.org/wiki/Catedral_de_San_Crist%C3%B3bal_de_La_Laguna) e [Iglesia de la Concepción, Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_la_Concepci%C3%B3n_(San_Crist%C3%B3bal_de_La_Laguna)).
- [Plaza del Adelantado](https://www.webtenerife.co.uk/tenerife/the-island/municipalities/laguna/places-interest/plaza-adelantado/) y [Palacio de Nava](https://www.webtenerife.co.uk/tenerife/art-and-culture/architecture/traditional/palacio-de-nava), Web Tenerife; [Convento de Santa Catalina](https://www.webtenerife.co.uk/tenerife/art-and-culture/architecture/traditional/convento-de-santa-catalina).
- [Ficha de San Cristóbal de La Laguna, Patrimonio Mundial de la UNESCO](https://whc.unesco.org/es/list/929) y [crónicas sobre el incendio de San Agustín de 1964, Diario de Avisos](https://diariodeavisos.elespanol.com/2024/06/incendio-iglesia-san-agustin-la-laguna/).

## Roque de los Muchachos (La Palma)

Maqueta original hecha con primitivas en `src/puerto/sitios/roque.ts`, sin
modelos ni texturas nuevas. La cumbre, el borde de la Caldera de Taburiente, el
aparcamiento, las carreteras y la posición de cada telescopio se tomaron de un
recorte de la ortofoto PNOA y de OpenStreetMap, y se giraron para que la cámara
mire al oeste a lo largo del borde. El trazado está comprimido, sobre todo hacia
el oeste para que el GTC entre en cuadro, y los edificios van a escala de maqueta.
Se representan los roques de la cumbre con el mirador y su pretil, la pared de la
Caldera, el mar de nubes, el GTC con su edificio de control, el Galileo, el
Nordic, el William Herschel, los telescopios solares sueco y holandés, el Isaac
Newton, las cúpulas del Liverpool y el Mercator, los dos MAGIC y la LP-4. Se
dejan fuera los LST del CTA, vecinos de los MAGIC. Los recortes PNOA, de
(−17.8965, 28.746) a (−17.8735, 28.766), se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Telescopios, miradores y cumbre (2.426 m): © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Gran Telescopio Canarias, presentación del GTC](https://www.gtc.iac.es/gtc/presentation.php) y [descripción óptica](https://www.gtc.iac.es/observing/GTCoptics.php): espejo de 10,4 m en 36 segmentos, primera luz en 2007, cúpula de 35 m.
- [Roque de los Muchachos, Wikipedia](https://en.wikipedia.org/wiki/Roque_de_los_Muchachos), [Hispanopedia](https://es.hispanopedia.com/wiki/Roque_de_los_Muchachos) (origen del nombre, como tradición) y [Observatorio del Roque de los Muchachos, Wikipedia](https://en.wikipedia.org/wiki/Roque_de_los_Muchachos_Observatory).
- [William Herschel Telescope](https://en.wikipedia.org/wiki/William_Herschel_Telescope), [Telescopio Nazionale Galileo](https://en.wikipedia.org/wiki/Telescopio_Nazionale_Galileo) y [MAGIC](https://en.wikipedia.org/wiki/MAGIC_(telescope)), Wikipedia; diseño del edificio del Galileo según la [tesis de ESO sobre el viento en recintos de telescopios](https://www.eso.org/gen-fac/pubs/astclim/papers/lz-thesis/node26.html).
- [Parque Nacional de la Caldera de Taburiente, Wikipedia](https://en.wikipedia.org/wiki/Caldera_de_Taburiente_National_Park) y [la Ley del Cielo, IAC](https://iac.es/en/outreach/news/law-sky-30-years-old).

## Parque Nacional de Garajonay

Maqueta original hecha con primitivas en `src/puerto/sitios/garajonay.ts`, sin
modelos ni texturas nuevas. El claro de la Laguna Grande, el Alto de Garajonay,
el Contadero, la carretera dorsal y la ermita de Lourdes de El Cedro se situaron
con la ortofoto PNOA (CC BY 4.0, scne.es) y OpenStreetMap y se comprimieron a
escala de juego, con el norte hacia −z. Se representan la laurisilva y el
fayal-brezal (troncos con musgo, barbas de liquen, helechos), la bruma, el corro de
piedras y las figuras de madera de Gara y Jonay del claro, el mirador redondo de
mampostería con las aras de la cima, la ermita blanca de puerta verde y espadaña,
el arroyo de El Cedro y el Teide asomando sobre el mar de nubes. La misión del silbo
gomero, que antes tenía un mapa de tiles propio, se juega ahora en el bosque 3D.

Licencias de composición: las distancias reales (unos 4 km entre la Laguna Grande
y El Cedro) se reducen a un paseo; el sendero de El Cedro une el corazón del bosque
con la ermita, aunque en la realidad se baja a El Cedro desde el Contadero; el
«corazón del bosque» es un rincón inventado para la misión; el Teide se pone más
cerca y más grande de lo que se ve desde la cumbre.

- Ortofoto PNOA: © Instituto Geográfico Nacional, CC BY 4.0, [scne.es](https://www.scne.es/).
- Senderos, miradores y ermita: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Parque nacional de Garajonay](https://es.wikipedia.org/wiki/Parque_nacional_de_Garajonay), [Alto de Garajonay](https://es.wikipedia.org/wiki/Alto_de_Garajonay) y [Leyenda de Gara y Jonay](https://es.wikipedia.org/wiki/Leyenda_de_Gara_y_Jonay), Wikipedia.
- [Garajonay: centros de visitantes y otras instalaciones](https://www.miteco.gob.es/es/red-parques-nacionales/nuestros-parques/garajonay/guia-visitante/centros.html), MITECO.
- [La Laguna Grande](https://www.hellocanaryislands.com/leisure-centers-and-tourist-attractions/la-gomera/la-laguna-grande/), Hello Canary Islands.
- Fotos de referencia en Wikimedia Commons: la cima y su mirador, el corro de piedras y las figuras de Gara y Jonay de la Laguna Grande, y la ermita de Nuestra Señora de Lourdes de El Cedro.


## San Sebastián de La Gomera

Maqueta original hecha con primitivas en `src/puerto/sitios/san-sebastian.ts`,
sin assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap con el norte hacia −z, comprimido a escala de juego: la plaza de
las Américas, la plaza de la Constitución con sus laureles y el quiosco, la Casa
de la Aduana con el patio y el Pozo de la Aguada, la calle Real con la iglesia de
la Asunción y la Casa de Colón, el parque de la Torre del Conde, la playa de
arena negra y su paseo, la marina, la explanada con la estación marítima, el
dique del ferry y el Parador en lo alto del lomo de la Horca. El ferry es el
compartido (`src/puerto/sitios/ferry.ts`). Los recortes PNOA, de (−17.122,
28.080) a (−17.100, 28.100), se usaron solo como consulta y no están en el
repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de la Torre del Conde, la iglesia, la Casa de Colón, la Casa de la Aduana, el pozo, las plazas, la calle Real, el Parador y la estación marítima: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Torre del Conde (1447–1450, Hernán Peraza el Viejo, unos 15 m, muros de dos metros encalados con esquinas de cantería roja, refugio en la rebelión de 1488): [Wikipedia](https://es.wikipedia.org/wiki/Torre_del_Conde_(Canarias)), [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/torre-del-conde/1463084) y [Beatriz de Bobadilla, Wikipedia](https://en.wikipedia.org/wiki/Beatriz_de_Bobadilla).
- Iglesia de la Asunción (ermita del siglo XV, tres naves, portada central de toba roja y laterales de piedra blanca, la cartela «Aquí oró Colón» como tradición): [Wikipedia](https://es.wikipedia.org/wiki/Iglesia_matriz_de_la_Asunci%C3%B3n_(San_Sebasti%C3%A1n_de_La_Gomera)) y [elDiario.es, La Gomera Ahora](https://www.eldiario.es/lagomeraahora/cultura/iglesia-Asuncion-verdadero-museo-sacro_0_259324582.html).
- Pozo de la Aguada, su cartela «Con este agua se bautizó América» y la falta de base documental de la tradición: P. Jerez Sabater en [Quiroga](https://revistaseug.ugr.es/index.php/quiroga/article/download/16513/14044/47760) y [EcuRed](https://www.ecured.cu/San_Sebasti%C3%A1n_de_La_Gomera).
- Casa de Colón (tradición oral de que Colón pernoctó allí, planta en L de dos alturas, cerámica chimú y mochica) y Casa de la Aduana (una planta en L con patio claustral): [Museos de La Gomera](https://museos.lagomera.es/en/other-centres-to-visit/).
- Parador de La Gomera en el lomo de la Horca, casona canaria sobre el acantilado con vistas al Teide: [Paradores](https://paradores.es/en/parador-de-la-gomera).


## Teror

Maqueta original hecha con primitivas en `src/puerto/sitios/teror.ts`, sin
assets nuevos. El casco sigue la ortofoto PNOA, con el norte hacia −z y
comprimido a escala de juego: la basílica de Nuestra Señora del Pino con la
Torre Amarilla, la plaza del Pino con sus árboles grandes, la calle Real de la
Plaza con la Casa de los Patronos de la Virgen y una fábrica de chorizo de
rótulo genérico. En los bordes, acercados para llegar andando, quedan la Fuente
Agria y la planta embotelladora en el barranco, la Finca de Osorio con su casona,
el jardín y la laurisilva, y la fábrica de Donuts de la carretera de El Hoyo.
Los recortes PNOA, de (−15.551, 28.058) a (−15.546, 28.0625), se usaron solo como
consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Basílica del Pino (templo de 1760–1767, tres naves a dos aguas, cantería azul en la fachada, reloj en el centro con las campanas a los lados, diez gárgolas de piedra amarilla, cúpula rematada en forma de faro, torre de sillería amarilla a la derecha de la fachada, basílica menor en 1916, aparición del 8 de septiembre de 1481 como tradición): [Wikipedia](https://es.wikipedia.org/wiki/Bas%C3%ADlica_de_Nuestra_Se%C3%B1ora_del_Pino) y [EcuRed](https://www.ecured.cu/Bas%C3%ADlica_de_Nuestra_Se%C3%B1ora_del_Pino).
- Torre Amarilla (inaugurada en 1708, resto del templo anterior), calle Real con sus balcones, Fuente Agria en el barranco a menos de un kilómetro, embotellada por una empresa municipal desde 1982, y Finca de Osorio: [Turismo de Gran Canaria](https://grancanaria.com/turismo/en/the-island/municipios-de-gran-canaria/visit-teror).
- Finca de Osorio (del Cabildo desde 1981, casona central, jardines y restos de laurisilva de laureles, barbusanos y brezos): [Turismo de Teror](https://turismo.teror.es/naturaleza/?lang=en).
- Casa de los Patronos de la Virgen, junto a la entrada de la basílica en la calle Real: [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/casa-de-los-patronos-de-la-virgen/1462964) y [Gran Canaria Info](https://www.grancanariainfo.co.uk/?p=69).
- Chorizo de Teror, embutido blando para untar, rojo con pimentón o blanco sin él: [Directo al Paladar](https://www.directoalpaladar.com/viajes/este-pueblo-gran-canaria-uno-bonitos-toda-canarias-hogar-uno-embutidos-curiosos-espana) y [Turismo de Teror](https://turismo.teror.es/gastronomia/?lang=en).
- Fábrica de Donuts en Teror (reparto diario por la isla en furgonetas; compraventa de la fábrica de Teror en 2016): [Gran Canaria Info](https://www.gran-canaria-info.com/en/news/delicious-daily-doughnuts-in-gran-canaria), [CNMC](https://cnmc.es/sites/default/files/1510099_0.pdf) y [Alimarket](https://www.alimarket.es/alimentacion/noticia/212879/adam-foods-acuerda-con-bimbo-adquirir-la-marca--panrico--y-dos-fabricas).

## Los Cristianos (Arona, Tenerife)

El pueblo 3D de Los Cristianos (`src/puerto/sitios/los-cristianos.ts`) se ha
modelado para el juego con las piezas de la maqueta del puerto: el muelle largo
del ferry con su escollera, la baliza del morro y el mural del muro del dique, la
dársena de los pescadores, la playa de Los Cristianos con su paseo, la plaza y la
iglesia de Nuestra Señora del Carmen (soportal de tres arcos, cimborrio y torre
del reloj), la playa de Las Vistas con sus diques y el islote de la fuente, el cono
de la montaña Chayofita con su sendero en espiral, la montaña de Guaza y, al oeste
sobre el mar, La Gomera. El ferry es el compartido de `src/puerto/sitios/ferry.ts`.
No se ha copiado ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Los Cristianos

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−16.738, 28.036) y (−16.698, 28.064).
- Historia (aldea de pescadores, primer muelle de 1909, línea diaria a La Gomera desde 1975, primeros turistas suecos), mural de más de 2.500 m² del dique y líneas a San Sebastián, La Estaca y Santa Cruz de La Palma: [Wikipedia, Los Cristianos](https://es.wikipedia.org/wiki/Los_Cristianos).
- Iglesia del Carmen (ermita de 1924, parroquia en 1963, templo actual inaugurado el 23 de diciembre de 1990): [Hispanopedia](https://es.hispanopedia.com/wiki/Iglesia_de_Nuestra_Se%C3%B1ora_del_Carmen_(Los_Cristianos)); fachada según la fotografía «Church white Tenerife.JPG» de Wikimedia Commons.
- Montaña de Guaza (Monumento Natural, unos 424 m): [Cabildo de Tenerife](https://www.tenerife.es/portalcabtfe/en/component/content/article/46-temas/medio-ambiente-de-tenerife/1007-la-montana-de-guaza?Itemid=277) y [Komoot](https://www.komoot.com/highlight/118761).
- Playa de Las Vistas, artificial y protegida por diques: [spain.info](https://www.spain.info/es/playa/vistas/) y [Webtenerife](https://www.webtenerife.co.uk/what-see/beaches/las+vistas.htm).

## Ajuy y sus cuevas (Fuerteventura)

`src/puerto/sitios/ajuy.ts` traza el caserío, la playa de arena negra del
Puerto de la Peña, el sendero del acantilado con los hornos de cal y la Caleta
Negra con sus cuevas sobre recortes de la ortofoto PNOA entre (−14.162, 28.394)
y (−14.150, 28.4065). El mapa se gira para que el mar quede delante (el norte
real apunta a −x) y se comprime: de la playa a las cuevas hay unos 500 m y el
acantilado se queda en unos pocos metros de maqueta. Los recortes se usaron solo
como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- [Cuevas de Ajuy, Hello Canary Islands](https://www.hellocanaryislands.com/nature-spaces/fuerteventura/cuevas-de-ajuy/): rocas sedimentarias de fondo oceánico del Cretácico, las más antiguas de Canarias; duna fósil y hornos de cal junto al mar.
- [Caleta Negra, Showcaves](https://showcaves.com/english/es/caves/CaletaNegra.html): sendero desde el extremo norte de la bahía, cal embarcada sobre todo hacia Gran Canaria hasta el siglo XIX, cuevas sin luz.
- [Ajuy, Wikipedia](https://en.wikipedia.org/wiki/Ajuy,_P%C3%A1jara): el Puerto de la Peña como puerto de Betancuria y el desembarco de Béthencourt cerca de Ajuy en 1402.
- Steiner et al., «Mesozoic sequence of Fuerteventura (Canary Islands): witness of Early Jurassic sea-floor spreading in the central Atlantic», *GSA Bulletin* 110 (1998), y Renz, Bernoulli y Hottinger (1992): basaltos de dorsal oceánica y sedimentos del Jurásico y el Cretácico del Complejo Basal de Fuerteventura.


## Las Cañadas del Teide

Maqueta original hecha con primitivas en `src/puerto/sitios/canadas.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap, girado para que −z apunte al nornoroeste (al Teide) y comprimido
a unos 16 m por unidad: el mirador de La Ruleta, el Roque Cinchado, Torrotito,
La Catedral y el resto de la hilera de los Roques de García, el Llano de Ucanca,
las coladas, la TF-21, el Parador con el centro de visitantes de Cañada Blanca,
la ermita de las Nieves y la base del teleférico. El Teide y Pico Viejo están
acercados y algo realzados para que dominen la vista. Los recortes PNOA, de
(−16.641, 28.2175) a (−16.624, 28.2305), se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de los roques, el Llano de Ucanca, la TF-21, el Parador, la ermita, los aparcamientos y los miradores: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Roque Cinchado, sus apodos «Árbol de Piedra» y «Dedo de Dios» y su altura (27–30 m): [Barceló, guía de turismo](https://www.barcelo.com/guia-turismo/es/espana/tenerife/que-ver/roques-garcia/) y [Komoot](https://www.komoot.com/highlight/447636).
- Ermita de Nuestra Señora de las Nieves (una nave rectangular con pórtico de arco, tenida por el templo cristiano a más altitud de España): [Wikipedia](https://es.wikipedia.org/wiki/Ermita_de_Nuestra_Se%C3%B1ora_de_las_Nieves_(Las_Ca%C3%B1adas_del_Teide)).
- Fotos de referencia en Wikimedia Commons: el Roque Cinchado con el Teide detrás («2017-Teide eue-33»), el Parador y el centro de visitantes de Cañada Blanca («20211127.Nationalpark El Teide,Teneriffa.-059.1») y el panorama del Parador y la ermita bajo Guajara («Parador de Las Cañadas del Teide 1»).

## Puerto del Rosario (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/puerto-del-rosario.ts`,
sin modelos ni texturas nuevas. El trazado sigue la ortofoto PNOA girada para que
el Atlántico, al este, quede en +z: el muelle grande con el ferry, las navieras y
los contenedores; el puerto deportivo; la avenida marítima con esculturas; la
iglesia de Nuestra Señora del Rosario (torre blanca con molduras grises, reloj,
campanario de dos arcos y chapitel con óculo); la Casa Museo Unamuno con su
estatua de bronce; la estatua sedente de Manuel Velázquez Cabrera; Las Cabras y el
baifo de Emiliano Hernández; el muelle chico; el dique de Playa Chica con el
esqueleto del rorcual tropical; Playa Chica (de Los Pozos) y los hornos de cal de
la familia Morales. No se ha copiado ninguna imagen al juego.

### Referencias del trazado de Puerto del Rosario

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.872, 28.484) y (−13.850, 28.506).
- Posiciones de la iglesia, la Casa Museo Unamuno, las esculturas, el esqueleto de ballena, la playa y los hornos de cal: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con Nominatim y la API Overpass.
- Fotografías de referencia en Wikimedia Commons: iglesia de Nuestra Señora del Rosario, Casa Museo Unamuno, estatua de Unamuno y Las Cabras (serie «Puerto del Rosario … ies», de Frank Vincentz, CC BY-SA 3.0); estatuas de Unamuno y de Velázquez Cabrera (serie «20211124.Fuerteventura.Puerto del Rosario.escultura»), consultadas en [Commons](https://commons.wikimedia.org/).
- Iglesia empezada en 1824, de una sola nave: [Guía Repsol](https://www.guiarepsol.com/es/fichas/monumento/iglesia-de-nuestra-senora-del-rosario-10920/). Unamuno en el hotel Fuerteventura de marzo a julio de 1924: [Hello Canary Islands](https://www.hellocanaryislands.com/museums-and-places-of-interest/fuerteventura/unamuno-house-museum/) y [Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/casa-museo-unamuno/). Puerto de Cabras hasta 1956 y simposio de escultura anual desde 2001: [Wikipedia](https://es.wikipedia.org/wiki/Puerto_del_Rosario). Las Cabras, de Emiliano G. Hernández: placa del Parque Escultórico. Velázquez Cabrera, de Tiscamanita, promotor de los cabildos: [Wikipedia](https://es.wikipedia.org/wiki/Manuel_Vel%C3%A1zquez_Cabrera). Playa Chica y el rorcual tropical: [Capture the Atlas](https://capturetheatlas.com/es/que-ver-en-puerto-del-rosario/).


## Pájara (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/pajara.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap con el norte hacia −z, comprimido a algo más de la mitad: la plaza
de Nuestra Señora de Regla con la noria sobre su pozo y los laureles de Indias,
la iglesia de dos naves con la portada labrada de la nave del evangelio y la
torre al norte, el Ayuntamiento, el barranco de Pájara con sus palmeras al norte
y las lomas peladas alrededor. Licencias de composición: la calle principal, que
en realidad cruza en diagonal al sur de la iglesia, va recta de oeste a este; el
barranco se acerca mucho a la plaza y el aparcamiento que hay entre ambos
desaparece, con el Centro Cultural de espaldas al paseo; la noria queda en el
centro de la plaza, algo más cerca de la iglesia; los laureles se apartan del
atrio para dejar ver la portada; el casco viejo, al suroeste, se reduce a una
calle y una traviesa; las huertas se acercan, y las lomas se juntan alrededor
del valle.
Los relieves de la portada (soles, serpientes, aves, cabezas con plumas) se
simplifican a discos, anillos y remates. Los recortes PNOA, de (−14.113, 28.346)
a (−14.101, 28.356), se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de la iglesia, la noria y el pozo, el Ayuntamiento, la biblioteca, el Centro Cultural y el barranco de Pájara: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Iglesia de Nuestra Señora de Regla (BIC desde 1986; dos naves con tejados de teja, la de la epístola más reciente; fecha de 1687 en un tirante; ayuda de parroquia en 1711; portada de cantería con soles, serpientes, luna, cabezas con plumas, aves y leones; influencia azteca para unos y la *Iconología* de Cesare Ripa para otros): [Wikipedia, vía Hispanopedia](https://es.hispanopedia.com/wiki/Ermita_de_Nuestra_Se%C3%B1ora_de_Regla_(P%C3%A1jara)).
- [Pájara, Wikipedia](https://es.wikipedia.org/wiki/P%C3%A1jara): el casco a 196 m de altitud y el municipio, el más extenso de Canarias.
- [Pájara, Fuerteventura Guide](https://www.fuerteventuraguide.com/?p=948): la plaza arbolada, la noria de tiro de camello o burro, el Ayuntamiento entre la iglesia y el Centro Cultural.
- Fotografías de Wikimedia Commons consultadas para formas y colores: [la iglesia desde la plaza](https://commons.wikimedia.org/wiki/File:Fuerteventura-P%C3%A1jara-Nuestra_Se%C3%B1ora_de_Regla-02-2015-gje.jpg), [la portada](https://commons.wikimedia.org/wiki/File:Fuerteventura-P%C3%A1jara-Nuestra_Se%C3%B1ora_de_Regla-04-Portal-2015-gje.jpg), [la fachada con la torre](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Iglesia_ex_01_ies.jpg), [el detalle de los relieves](https://commons.wikimedia.org/wiki/File:Aztekische_Kirche.jpg), [la noria y el Ayuntamiento](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Ayuntamiento%2BNoria_01_ies.jpg) y [la noria bajo los laureles](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Noria_01_ies.jpg). Solo se usaron como referencia; no se incluyen en el juego.

## Garachico (Tenerife)

Maqueta original hecha con primitivas en `src/puerto/sitios/garachico.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap, girado 180° para que el mar abierto quede al norte, delante de la
cámara, y comprimido a escala de juego: el castillo de San Miguel junto a la
avenida, las piscinas de El Caletón sobre la lava de 1706, el muelle del oeste,
la plaza de la Libertad con sus laureles de Indias, el quiosco y la estatua de
Simón Bolívar, la iglesia de Santa Ana con su torre, el convento de San
Francisco con sus dos claustros y la iglesia de los Ángeles, la calle de casas
de balcones, el parque de la Puerta de Tierra con su lagar, el risco con la
lengua de la colada de 1706 y el Roque de Garachico mar adentro. Los recortes
PNOA, de (−16.778, 28.365) a (−16.758, 28.383), se usaron solo como consulta y
no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones del castillo, El Caletón, el Roque, la plaza, Santa Ana, San Francisco y la Puerta de Tierra: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con Nominatim.
- Castillo de San Miguel (planta cuadrada de unos 15 m, puerta única al sur, pretil almenado con dos garitones, 1575–1587, sin daños en 1706): [Hispanopedia](https://es.hispanopedia.com/wiki/Castillo_de_San_Miguel_(Garachico)) y [Los Pueblos Más Bonitos de España](https://lospueblosmasbonitosdeespana.org/pueblos/garachico/pois/castillo-de-san-miguel).
- Erupción del 5 de mayo de 1706 (volcán de Trevejo, el puerto sepultado, sin víctimas), El Caletón y el Roque: [Garachico, Wikipedia](https://es.wikipedia.org/wiki/Garachico).
- Santa Ana (hacia 1520, rehecha tras 1706, Cristo de caña de maíz), San Francisco (1524, dos claustros de tea, Casa de la Cultura), la Puerta de Tierra y su lagar, el Roque y la espadaña del castillo: [La Maleta Inquieta](https://lamaletainquieta.com/garachico/) e [Iglesia de Santa Ana, Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_Santa_Ana_(Garachico)).
- Plaza de la Libertad (laureles de Indias y estatua de Simón Bolívar): [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/plaza-de-la-libertad/1614933) y [Los Pueblos Más Bonitos de España](https://lospueblosmasbonitosdeespana.org/pueblos/garachico/pois/plaza-de-la-libertad?lang=en).


## Los Gigantes

Maqueta original hecha con primitivas en `src/puerto/sitios/gigantes.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA a unos 7 m por unidad, girado
135° para que el mar abierto del noroeste quede delante: la dársena con sus
pantalanes, el dique con su escollera de bloques y el espigón de la gasolinera,
el muelle de las excursiones, el edificio de soportales y tejas rojas que cierra
la dársena, la playa de Los Guíos, el pueblo de apartamentos blancos en terrazas
y el gran bloque escalonado contra el escarpe. Los acantilados son una pared de
coladas por capas de unos 30 a 62 unidades (de 210 a 430 m a escala de planta,
por debajo de los 300–600 m reales para que quepan en el encuadre), que dobla mar
adentro hacia el norte, más comprimida que en la realidad. La Gomera asoma en el
horizonte del oeste. Los recortes PNOA, de (−16.856, 28.240) a (−16.826, 28.270),
se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Acantilados de Los Gigantes (basalto, entre 300 y más de 600 m, el nombre guanche de «Muralla del Infierno» o «del Diablo», los barrancos que acaban en calas): [Wikipedia](https://es.wikipedia.org/wiki/Acantilados_de_Los_Gigantes).
- Playa de Los Guíos (arena negra y rocas, junto al dique que cierra el puerto deportivo): [Spain.info](https://www.spain.info/es/playa/guios/) y [Canarias Lovers](https://canarias-lovers.com/es/mejores-playas-los-gigantes-tenerife).
- Excursiones de avistamiento de cetáceos desde el puerto: [Capture the Atlas](https://capturetheatlas.com/es/los-gigantes-tenerife/).

## Santa Cruz de Tenerife

La capital 3D (`src/puerto/sitios/santa-cruz.ts`, con su plano en
`santa-cruz-plano.ts`) se ha modelado con las piezas de la maqueta del puerto: la
plaza de España con su lago redondo y el Monumento a los Caídos, el Palacio Insular
con su torre del reloj, la plaza de la Candelaria con el Triunfo, la calle del
Castillo, la iglesia de la Concepción con su torre, el muelle de Ribera con el
ferry, la dársena, el dique del Este, el parque García Sanabria con su reloj de
flores, el Auditorio de Tenerife, el castillo de San Juan y los montes de Anaga.
El Auditorio y el castillo de San Juan, que están un kilómetro al sur, y el parque
García Sanabria se han acercado al centro por composición. No se ha copiado
ninguna imagen al juego: las ortofotos y fotografías solo sirvieron de referencia.

### Referencias del trazado de Santa Cruz de Tenerife

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−16.262, 28.452) y (−16.236, 28.478).
- Monumento a los Caídos (1947, unos 25 m): [Wikipedia](https://en.wikipedia.org/wiki/Monument_to_the_Fallen_(Santa_Cruz_de_Tenerife)) y la prensa local sobre el debate de los vestigios franquistas ([eldiario.es](https://www.eldiario.es/canariasahora/tenerifeahora/sociedad/mapa-listado-completo-vestigios-franquistas-santa-cruz-tenerife_1_8732939.html), [Diario de Avisos](https://diariodeavisos.elespanol.com/2026/06/memoria-democratica-retirada-monumento-a-franco-de-santa-cruz/)).
- Palacio Insular (José Enrique Marrero Regalado, 1935–1940, reloj de la torre de 1950): [Wikipedia](https://en.wikipedia.org/wiki/Palacio_Insular_de_Tenerife) y el [Cabildo de Tenerife](https://www.tenerife.es/portalcabtfe/en/the-council-of-tenerife/la-institucion/la-sede).
- Iglesia de la Concepción (cinco naves, torre de 1786): [Wikipedia](https://en.wikipedia.org/wiki/Iglesia_de_la_Concepci%C3%B3n_(Santa_Cruz_de_Tenerife)) y [inSpain](https://www.inspain.org/es/tenerife/santa-cruz-de-tenerife/iglesia-de-la-concepcion-en-santa-cruz/).
- Muelle de Ribera como terminal de Fred. Olsen: [fredolsen.es](https://www.fredolsen.es/en/destinations/tenerife).

## Corralejo (Fuerteventura)

El pueblo 3D de Corralejo (`src/puerto/sitios/corralejo.ts`) se ha modelado
para el juego con las piezas de la maqueta del puerto: el dique del ferry con su
muro alto, la rampa y el ferry compartido (`src/puerto/sitios/ferry.ts`), la
marina, el pantalán de los barcos de Lobos, el Muelle Chico con su playita, las
estatuas del Monumento al Marinero y La mujer del pescador en la Avenida
Marítima, la calle de la Iglesia con su vitrina de aperos en el suelo, la plaza
Patricio Calero, la avenida Nuestra Señora del Carmen, un molino, la playa
grande del sur y, al fondo, las dunas blancas del Parque Natural de Corralejo,
la Montaña Roja, los volcanes de Bayuyo, el islote de Lobos con La Caldera y el
faro de Martiño, y Lanzarote con Los Ajaches y Playa Blanca. No se ha copiado
ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Corralejo

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.90, 28.69) y (−13.80, 28.77).
- Posiciones de las playas, las calles peatonales, las plazas Patricio Calero y Félix Estévez, las estatuas del paseo, el molino y los diques: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- Historia del pueblo de pescadores, llegada del turismo en los años setenta, peatonalización de la calle principal y patrona: [Wikipedia, Corralejo (La Oliva)](https://es.wikipedia.org/wiki/Corralejo_(La_Oliva)). Conciertos de verano en la plaza Patricio Calero y el Muelle Chico como origen del pueblo: [Capture the Atlas](https://capturetheatlas.com/es/que-ver-en-corralejo/) (resultados de búsqueda). Barcos a Lobos y playas del pueblo: [Capture the Atlas](https://capturetheatlas.com/es/playas-en-corralejo).
- Parque Natural de Corralejo (2.668,7 ha, arena organógena de conchas, hasta la Montaña Roja): [spain.info](https://www.spain.info/es/naturaleza/parque-natural-dunas-corralejo/).
- Fotografías de referencia en Wikimedia Commons: calle de la Iglesia, calle del Muelle y muelle del ferry, de Frank Vincentz (CC BY-SA 3.0); costa y Lobos, de Matt Cannella (dominio público); Corralejo desde Bayuyo, de Andy Mitchell (CC BY-SA 2.0); Lanzarote y Lobos desde las Grandes Playas, de Rita Siklosi (CC BY-SA 4.0).

## Gran Tarajal (Tuineje, Fuerteventura)

Trazado sobre la ortofoto PNOA con el norte hacia −z y sin girar, a unos 20 m
por unidad en planta: la marina tras el contradique, la explanada del puerto y
el dique con su codo, la playa de arena negra con la avenida Paco Hierro, la
plaza de la Candelaria con su fuente, la iglesia y la boca del barranco, entre
la montaña de poniente y el morro de levante. Licencias de composición: la
fachada del mar, que en la realidad corre en diagonal del puerto a la plaza, se
endereza de oeste a este; la playa se dibuja más ancha y con la orilla recta; el
barranco desemboca en el extremo este de la playa, más al este que el real; la
iglesia mira al sur, hacia el paseo; las calles del pueblo siguen una
cuadrícula alineada con los ejes, y las lomas del este se acercan al pueblo. Los
recortes PNOA, entre (−14.040, 28.195) y (−14.005, 28.225), se usaron solo como
consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- Fotografías de Wikimedia Commons consultadas para formas y colores: la [iglesia de Nuestra Señora de Candelaria y su plaza](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_-_Iglesia_de_Nuestra_Se%C3%B1ora_de_Candelaria_05_ies.jpg), [su campanario](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_-_Iglesia_de_Nuestra_Se%C3%B1ora_de_Candelaria_03_ies.jpg), [la fuente de la plaza](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_01_ies.jpg), [la avenida Paco Hierro](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Avenida_Paco_Hierro_08_ies.jpg) y [el puerto](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Calle_Mat%C3%ADas_L%C3%B3pez_-_port_01_ies.jpg), de Frank Vincentz (CC BY-SA 3.0); la [playa desde el oeste](https://commons.wikimedia.org/wiki/File:Gran_Tarajal_(from_the_west).jpg) y [la marina](https://commons.wikimedia.org/wiki/File:Puerto_de_Gran_Tarajal_(marina_area_wide).jpg), de Addshore (CC BY-SA 4.0). Solo se usaron como referencia; no se incluyen en el juego.
- Playa de arena negra y fina de unos 800 m: [Hello Canary Islands](https://www.hellocanaryislands.com/beaches/fuerteventura/gran-tarajal/) y [guía de Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/gran-tarajal/), que también cuenta el origen del nombre en el tarajal y el desembarco inglés de octubre de 1740.
- El barranco lleno de tarajales a mediados del siglo XIX: [Tesoro de los diccionarios históricos, RAE, «tarajal»](https://www.rae.es/tdhle/tarajal).
- Fiestas de la Candelaria en febrero en la parroquia de Gran Tarajal: [Festivales de España](https://www.festivalesdeespana.com/festival/fiestas-de-nuestra-senora-de-la-candelaria-gran-tarajal-tuineje).

## Betancuria (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/betancuria.ts`, sin
modelos ni texturas nuevas. La iglesia de Santa María, la plaza, el barranco, el
Museo Arqueológico, la ermita de San Diego y las ruinas del convento de San
Buenaventura se situaron con la ortofoto PNOA (© IGN y productores del PNOA,
CC BY 4.0, scne.es) y las coordenadas de OpenStreetMap (© colaboradores de
OpenStreetMap, ODbL), y se comprimieron a escala de juego con el norte hacia −z.
Datos históricos (fundación hacia 1404, capitalidad hasta 1834, convento de 1416,
saqueo de Xabán Arráez en 1593, obispado de 1424 a 1431) contrastados en
[Wikipedia, Betancuria](https://es.wikipedia.org/wiki/Betancuria),
[elDiario.es, visita a Betancuria](https://www.eldiario.es/viajes/visita-betancuria-pueblo-bonito-fuerteventura-canarias_1_8447247.html)
y [Turespaña, iglesia de Santa María](https://www.spain.info/es/destino/betancuria).
El mapa de tiles `betancuria.tmj` se conserva para la misión del queso majorero:
lo abre el rincón «Camino del malpaís» mientras la misión no está completada.

Licencias de composición: los unos 400 m entre la iglesia y el convento se
reducen a un paseo corto; la iglesia se simplifica a una nave con capilla mayor
y sacristía (la real tiene tres naves); la torre se pone junto a la portada de
poniente, al noroeste, y su remate se inventa a partir de las torres canarias de
cantería; el cauce se encauza entre muros rectos y se ensancha; la ermita de San
Diego se acerca a la puerta del convento; las casas de alrededor son genéricas.

## Puerto de la Cruz

Maqueta original hecha con primitivas en `src/puerto/sitios/puerto-de-la-cruz.ts`,
sin assets nuevos. El casco y la orilla siguen la ortofoto PNOA, girados media
vuelta para que el mar quede delante y comprimidos a escala de juego (los
extremos, la playa Jardín y el Lago Martiánez, más que el centro): el muelle
pesquero con sus barcas varadas, el dique de bloques y su explanada, la Casa de
la Aduana con su balcón de tea, la plaza de Europa con sus cañones y el
Ayuntamiento, la plaza del Charco con sus laureles de Indias, la calle Quintana,
la iglesia de la Peña de Francia con su torre de tres cuerpos, el paseo y la
ermita de San Telmo, el Lago Martiánez, el castillo de San Felipe y la playa
Jardín, y al fondo el valle de La Orotava y el Teide. Los recortes PNOA, de
(−16.564, 28.408) a (−16.535, 28.4215), se usaron solo como consulta y no están en
el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Puerto de la Cruz (Casa de la Real Aduana fundada en 1620; castillo de San Felipe del siglo XVII contra los piratas; Lago Martiánez de César Manrique, inaugurado en 1977; playa Jardín de Manrique; ermita de San Telmo): [Wikipedia](https://es.wikipedia.org/wiki/Puerto_de_la_Cruz).
- Iglesia de Nuestra Señora de la Peña de Francia (1697, tres naves de teja, torre de tres cuerpos adosada a la fachada): [Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_Nuestra_Se%C3%B1ora_de_la_Pe%C3%B1a_de_Francia_(Puerto_de_la_Cruz)).
- Plaza del Charco («del Charco de los Camarones») y sus laureles de Indias traídos de Cuba, que el juego cuenta como tradición: [CIT Puerto de la Cruz](https://citpuertodelacruz.com/plaza-del-charco-2/) y [Web Tenerife](https://www.webtenerife.co.uk/tenerife/the-island/municipalities/puerto-cruz/places-interest/plaza-charco).

## Oficios del Puerto de Mogán

Dibujos de los tres tableros y piezas de los interiores creados para CanaryQuest
con Canvas y Three.js, bajo la licencia del proyecto (GPL-3.0). Los sonidos ya
figuran en los créditos de BrowserQuest. Tomás, los vecinos y los interiores son
ficción. Las fuentes se han consultado para el guion, sin copiar imágenes.

El pesquero de Tomás reutiliza el barco de pesca de Kenney ya incluido en el
puerto. La estela, la animación y el vestuario se han creado para el juego.

- [Repertorio de oficios artesanos de Canarias, apartado 3](https://www.gobiernodecanarias.org/boc/2025/129/2418.html). Urdido a mano con churros, secado a la sombra, alisado y cocción.
- [FAO, figura 27](https://www.fao.org/4/t0713s/t0713s09.htm). Enfriamiento del pescado entre capas de hielo.
- [Ministerio de Agricultura, Pesca y Alimentación, estudio de las rederas](https://www.mapa.gob.es/dam/mapa/contenido/pesca/temas--nuevo/red-de-mujeres/documentos-y-videos/estudiorederas2012.pdf#page=28). La lanzadera. El recorrido de los tres rombos es un rompecabezas.
- [Anexo etnográfico de Playa de Mogán, páginas 12 a 14](https://www.gobiernodecanarias.org/planificacionterritorial/descargas/Vice_Politica_Territorial/C_planeam/2016_11101_SEGUNDO_PMM_PLAYA_DE_MOGAN/01_MEMORIA/1_4_ANEXOS/145_ANEXO_VALORES_CULTUR__ETNOGR.pdf#page=13). Piedra Picúa, la charca, la fábrica de salazón y el paseo.

## Rastro de las cabras

Las cabras de 24 px y sus modelos 3D, el bebedero, las huellas, la arena y
las señales son originales del juego (GPL-3.0). Se reutiliza el cangrejo de
BrowserQuest. El bebedero y el rebaño son ficticios. El viento y los balancones
se describen a partir de [la ficha de la reserva de Maspalomas](https://masdunas.es/rne-de-maspalomas/).
Para los senderos reales se consultó el [mapa de usos de
MASDUNAS](https://masdunas.es/wp-content/uploads/2024/10/MASDUNAS-Renaturalizacion-Frente-al-Cambio.pdf#page=23).

Los pretiles y pasamanos de Agaete, La Puntilla y el mirador de Maspalomas
son piezas propias (GPL-3.0) adaptadas al paso de los personajes.

## Gaviotas de los puertos

Modelo articulado, plumaje, trayectorias y cabos de amarre creados para el juego
(GPL-3.0). La silueta y los colores de la gaviota patiamarilla se inspiran en las
fichas de [SEO/BirdLife](https://seo.org/ave/gaviota-patiamarilla/) y
[CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Gaviota_patiamarilla).
Los vuelos y los descansos en los norayes son una interpretación para la maqueta.

## Habitantes y viajero

Los modelos de los personajes con botas articuladas, el pañuelo, la mochila
y su animación se han creado para CanaryQuest con Three.js (GPL-3.0).

## Pesca en el espigón

La caña, el sedal, la boya, la vieja, el bajo de roca y las algas son modelos
propios de CanaryQuest (GPL-3.0). La zona del lance es ficticia y se ha ampliado
el pez para distinguirlo en la pantalla. Las pistas y los colores se basan en
[la guía del litoral de Anaga, páginas 127 y 130](https://www.gobiernodecanarias.org/medioambiente/descargas/Cofinanciacion-europea/PLANIFICACION_BLOQUE_B/Guia-visual-sp-litoral-RBA.pdf#page=130),
[el manual de identificación del Cabildo de Gran Canaria](https://descargas.grancanaria.com/sectorprimario/pesca/gcmegusta2021/manuales/aplica-peces.pdf)
y [el catálogo de especies marinas de Canarias](https://www.gobiernodecanarias.org/cmsgob2/export/sites/pesca/galerias/doc/divulgacion/Especies-Marinas/SP-MARINAS_PECES-2.pdf).

## Barranco de Mogán

El horizonte, la ladera, las fincas y el caserío del fondo son una interpretación
original para la maqueta (GPL-3.0). La orientación y las distancias se han adaptado
al recorrido. Se consultó el [estudio de integración paisajística de Playa de
Mogán, figuras 7, 20, 27 y 28](https://www.gobiernodecanarias.org/planificacionterritorial/descargas/Vice_Politica_Territorial/SJAP_Urb_ORI/PMM/2016_11101_PMM_MOGAN_2_informacion_publica_D/01_MEMORIA/ANEXOS/6_ANEXO_ESTUDIO_DE_INTEGRACION_PAISAJISTICA.pdf#page=23).

## Señales del paseo

Tablas, marco y pictogramas de ancla, pez, casa, flecha y huellas dibujados para
CanaryQuest mediante Canvas en `src/puerto/carteles.ts` (GPL-3.0).

## Oleaje y arena

La malla de arena húmeda de Mogán, las escolleras, el cálculo de la línea de
agua, el balanceo y los sombreadores de oleaje y espuma se crearon para
CanaryQuest (GPL-3.0). La costa y sus movimientos están simplificados para la
maqueta. El reflejo se basa en el de Three.js acreditado arriba.

## El sendero de Garajonay

La paloma turqué, su vuelo entre barandas, Ada y su cuaderno, los helechos,
la hojarasca y el til se modelaron y animaron para CanaryQuest (GPL-3.0).
El sendero entre los claros es una interpretación de juego. Se consultaron
las fichas de [SEO/BirdLife](https://seo.org/ave/paloma-turque/) y del
[Parque Nacional de Garajonay](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/garajonay/visita-virtual/fauna/paloma-turque.html)
y los itinerarios de [Laguna Grande II](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/garajonay/guia-visitante/ruta6.html)
y [Raso de la Bruma](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/garajonay/guia-visitante/ruta12.html).

## El cuaderno de Ada

La ilustración tridimensional del barranco, los aros y el sonido sintetizado de
los tres vuelos son originales de CanaryQuest (GPL-3.0). Son ejercicios de
altura y continuidad con sonidos inventados. Las curvas no tienen traducción ni
pretenden transcribir los fonemas del español silbado. Referencias de contexto
en la [ficha de la UNESCO](https://ich.unesco.org/es/RL/el-silbo-gomero-lenguaje-silbado-de-la-isla-de-la-gomera-islas-canarias-00172),
los [materiales didácticos del Gobierno de Canarias, pp. 24–28](https://www.gobiernodecanarias.org/cmsgob1/export/sites/educacion/web/programas-redes-educativas/_galerias/galeria_documentos/contenidos-canarios/libro-silbo-gomero.pdf#page=24)
y las [recomendaciones del Parque Nacional de Garajonay](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/garajonay/guia-visitante/recomendaciones.html).

## Betancuria

El taller, Rosa, la mesa, el calco, la pinta con un sol de ocho rayos y la
animación de la pleita son diseños originales de CanaryQuest (GPL-3.0).
El porche y el taller son ficticios, independientes del Museo Arqueológico.
El ejercicio simplifica el moldeado. Las doce posiciones son guías del juego.
Fuentes sobre el relieve lateral y las dos caras del queso majorero en la
[ficha del Gobierno de Canarias](https://www.gobiernodecanarias.org/agpsa/icca/temas/productos_calidad/quesos/majorero.html)
y la [guía del Consejo Regulador, p. 7](https://quesomajorero.es/wp-content/uploads/2022/12/GUIA_QUESOS_FUERTEV_digital-1.pdf#page=7).
Contexto de la villa en el [plan especial de Betancuria](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/FV/Beta/PEPCH/TIP/pepch_bet_mo01.pdf#page=25)
y el [folleto del Cabildo, p. 15](https://www.cabildofuer.es/documentos/Patrimonio_cultural/recursos_documentales/folleto_municipio_betancuria.pdf#page=15).

## Piscinas de La Caleta, El Hierro

Sobre el plano de PNOA ya presente en el proyecto se modelaron los vasos,
los escalones, las escalas metálicas, la piedra de las terrazas, las
cáusticas y el desborde. Son obras originales de CanaryQuest (GPL-3.0).
El ritmo de las olas y las profundidades se adaptaron al juego.
Se consultaron como referencia visual [Google Maps](https://www.google.com/maps/@27.80061,-17.8874952,95m/data=!3m1!1e3),
[Street View desde El Horno](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8007961,-17.8879363&heading=208&pitch=-25)
y el [panorama de Felipe Lorenzo en el solárium](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8007605,-17.8874642&heading=230&pitch=-8).
No se incluyen imágenes de Google en el juego. Información del
[Cabildo sobre las piscinas](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/)
y del [Ayuntamiento de Valverde sobre las mejoras del recinto](https://aytovalverde.org/ayuntamiento-valverde-renueva-mejora-las-piscinas-la-caleta-entorno/).

## Las Puntas y la costa de El Golfo

El exterior de piedra del Hotel Puntagrande, las escotillas, el rótulo, el
muelle, las letras, los roques y la panorámica del escarpe son modelos y
texturas originales de CanaryQuest (GPL-3.0). La escala y el trazado se
adaptaron a la marcha. El pescante se representa en su época de uso.
El cielo y la pared del valle se pintan con código al entrar. La niebla
de cumbre, los barrancos y las fincas interpretan las vistas desde las
dos puntas del sendero. La distribución del caserío es imaginaria.

- [Decreto 170/2018, historia del embarcadero y del edificio](https://www.gobiernodecanarias.org/boc/2018/238/016.html)
  y [Punta Grande, Turismo de El Hierro](https://elhierro.travel/lugares-con-encanto/el-hierro/punta-grande/).
  El juego evoca el récord histórico. [Guinness registra otro establecimiento](https://www.guinnessworldrecords.com/world-records/smallest-hotel).
- [Ubicación de la punta, Meridiano](https://www.meridianosau.es/ruta-de-la-serie-temporadas/hotel-punta-grande-la-frontera-t1/)
  y [letras del mirador, Ayuntamiento de La Frontera](https://www.aytofrontera.org/noticias/turismo/la-frontera-renueva-sus-letras-gigantes-con-un-diseno-mas-resistente-y-sostenible-en-el-mirador-de-puntagrande.html).
- Referencias visuales de las ensenadas en [Google Maps](https://www.google.com/maps/@27.79722,-17.99228,190m/data=!3m1!1e3)
  y de la [aproximación por el istmo en Street View, julio de 2012](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7969791,-17.991774&heading=299&pitch=2).
  No se incorporan imágenes ni modelos de Google al juego.

### Colección naval del hotel

La sala, las hojas de la puerta, el mobiliario, la escafandra, el compás,
el telégrafo y la postal en relieve son modelos originales del juego
(GPL-3.0). La distribución de los muebles y la búsqueda de sellos son
imaginarias. La visita se limita a la colección.

- [Historia del edificio y las escotillas](https://www3.gobiernodecanarias.org/noticias/hemeroteca/gobierno-declara-bien-interes-cultural-categoria-sitio-etnologico-hotel-puntagrande-hierro/),
  [balaustres y raíces](https://hotelpuntagrande.com/es/history/) y
  [colección del hotel](https://hotelpuntagrande.com/es/site-of-cultural-interest/).
  El hotel describe las lámparas, la pared de matrículas, el buzo apodado
  Arturo y la brújula. Atribuye el telégrafo al correo Viera y Clavijo.
- [Escafandra y toma de aire](https://www.euskalmuseoa.eus/es/obra/escafandra/),
  [brújulas náuticas](https://aammb.cat/es/cultura-maritima/compases/) y
  [telégrafo de órdenes](https://museotik.euskadi.eus/titulo-telegrafo-de-ordenes/objeto-telegrafo/museotik-ca-119141/webmus00-contenedor/es/).
  El [intercambio de señales entre el puente y la sala de máquinas](https://ar.culture.ru/en/subject/mashinnyy-telegraf-sudovoy)
  se ilustra en una maqueta simplificada.

### El correíllo y la palanca

La maniobra de 1925 es una escena ficticia inspirada en los
[tráficos de La Punta entre 1920 y 1934](https://www.gobiernodecanarias.org/boc/2018/238/016.html).
El casco oscuro, el puente abierto y la chimenea mostaza se inspiran en el
[vapor La Palma en sus primeros años, Puertos de Tenerife](https://www.puertosdetenerife.org/wp-content/uploads/2023/06/Correillo-La-Palma.pdf#page=1).
La [cronología de la Fundación Correíllo La Palma](https://correillolapalma.com/es/cronologia)
sitúa el encargo de los vapores de la serie. El buque del juego no se
identifica con una escala concreta del Viera y Clavijo. El dial, la secuencia
de órdenes, la maniobra, los modelos, la animación del remero y la campana
sintetizada son creaciones originales de CanaryQuest (GPL-3.0).

### Piscinas de La Maceta

Los tres recorridos de «A remolque» son de ficción y se juegan en
los mismos vasos del paseo. La [ficha de El Hierro](https://elhierro.travel/piscinas-naturales/el-hierro/la-maceta/)
describe los charcos, las escaleras y las barandas. Los juguetes recuerdan
el tráfico marítimo de Las Puntas documentado en el
[Decreto 170/2018, anexo](https://www.gobiernodecanarias.org/boc/2018/238/016.html).
El bote, la falúa, el correíllo de corcho, el nadador, las boyas, el cabo,
las estelas, las voces de la campana y el chapoteo sintetizado son
originales de CanaryQuest (GPL-3.0).

La caja de música «La costa en diez notas», su melodía, la gaviota
articulada y las diez miniaturas son originales de CanaryQuest (GPL-3.0).
El juguete y su estante son de ficción. El cilindro sigue el orden de los
miradores del juego y las piscinas conservan el contorno del paseo.

Las tres plantas de los charcos, la Y que los separa, los escalones, los
efectos de agua, el Roque del Dragón, el cañizo, la señal y los vehículos
son diseños originales (GPL-3.0). La distribución se interpreta a escala
del juego. Ni las profundidades ni el oleaje son indicaciones para bañarse.

- [Turismo de La Frontera](https://lafronteraturismo.com/la-maceta) y
  [Geoparque de El Hierro](https://geoparqueelhierro.com/rutas/).
  El Geoparque describe la curvatura de las columnas junto a la zona de baño.
  Sobre la contracción de la lava durante el enfriamiento, véase la
  [guía del IGN, p. 22](https://www.ign.es/web/resources/docs/IGNCnig/VLC-Guia-Riesgo-Volcanico.pdf#page=22).
  La pared de prismas y los reflejos de los vasos de La Maceta y La Caleta
  se generan en el juego con geometría y materiales propios (GPL-3.0).
- Disposición general consultada en [Google Maps](https://www.google.com/maps/@27.78656,-18.00869,190m/data=!3m1!1e3)
  y en cartografía de OpenStreetMap a través de Mapcarta
  ([vaso grande](https://mapcarta.com/es/W149265408), [sureste](https://mapcarta.com/es/W1234106181)
  y [suroeste](https://mapcarta.com/es/W1234106182)).
- Referencias visuales del [paseo alto en Street View, junio de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7864538,-18.0080442&heading=319&pitch=0)
  y del [panorama de Julio Martínez Cano a pie de piscina, marzo de 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7866219,-18.0084439&heading=253&pitch=-8).
  La [vista hacia el inicio del sendero](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7864538,-18.0080442&heading=47&pitch=0)
  sirvió de referencia para separar la caseta, los arriates y las mesas
  sobre la costa. Ambos techos de caña, la caseta, el pequeño arco y la
  rampa son modelos propios (GPL-3.0). Solo se consultaron las imágenes
  para observar el entorno.

### Sendero litoral de El Golfo

El trazado, las cotas, el arco de lava, las columnas, las fincas, las
texturas de picón y madera, las tarimas, los lavaderos y los recorridos
de las gaviotas son interpretaciones originales (GPL-3.0). Se han acortado
las distancias y ampliado detalles como los minerales del muro.

El juego **Las dos coladas** y Lola son ficción. La guía de TransHierro
describe el pozo de agua salobre y las pilas de lavar. El pañuelo toma sus
tres siluetas de la maqueta de La Maceta. El bordado, la bolita, las figuras,
la ropa, la cesta y el patio se han creado para el juego (GPL-3.0).

- [Geoparque de El Hierro, ruta La Maceta – Las Puntas](https://geoparqueelhierro.com/rutas/),
  [guía de TransHierro, págs. 36–37](https://transhierro.com/wp-content/uploads/2024/07/GUIA_SENDEROS_TRANSHIERRO_2024_ESP_compressed.pdf#page=36)
  y [Ayuntamiento de La Frontera, mayo de 2010, pág. 15](https://www.aytofrontera.org/revista/mayo-2010.pdf#page=15).
- Composición de la costa en [Google Maps](https://www.google.com/maps/@27.7904,-18.00142,760m/data=!3m1!1e3)
  y referencia para los bancos, pilares y camino en [Punta Izquierdo, panorama
  de Luis E. Hernández Lorenzana, agosto de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.790364,-17.998876&heading=32&pitch=0).
  No se usan capturas ni texturas de estas imágenes.
- Orden de las puntas contrastado con OpenStreetMap a través de Mapcarta
  ([El Río](https://mapcarta.com/es/N4616083789), [Las Puntas](https://mapcarta.com/es/N8480130017),
  [Zamora](https://mapcarta.com/es/N4638454889), [Los Gusmines](https://mapcarta.com/es/N7334496867)
  y [Punta del Pozo](https://mapcarta.com/es/N7334496849)).

### El pescante de La Punta

El brazo, el torno, las eslingas, el trabajador, la falúa, el correíllo,
las mercancías, el embarcadero y su iluminación son obra original (GPL-3.0).
El minijuego sitúa una descarga ficticia en 1925 dentro del periodo comercial
de la Casa de La Punta. El mecanismo, la disposición del muelle y el
manifiesto del inventario son recreaciones.

La instalación del pescante en 1908, las falúas, las mercancías y la
carretera de 1934 proceden del [Decreto 170/2018, anexo](https://www.gobiernodecanarias.org/boc/2018/238/016.html)
y de la [reseña del Gobierno de Canarias](https://www3.gobiernodecanarias.org/noticias/hemeroteca/gobierno-declara-bien-interes-cultural-categoria-sitio-etnologico-hotel-puntagrande-hierro/).

### Calle General de Las Puntas

La maqueta de San Juan Bautista, los patios, la acera, la parada y el
mobiliario son modelos originales (GPL-3.0). La planta triangular, el
sentido ascendente, los materiales y la pila junto al acceso proceden
del [proyecto de Alejandro Beautell de 2013](https://beautellarquitectos.com/work/st-john-baptist-chapel/)
y de la [ficha de La Frontera](https://lafronteraturismo.com/iglesia-de-san-juan).
Se han acortado las distancias a la costa. La apertura por proximidad
y la distribución del aparcamiento son adaptaciones para el juego.

Se consultaron visualmente [Google Maps](https://www.google.com/maps/@27.79272,-17.99117,190m/data=!3m1!1e3)
y Street View de junio de 2025 para la [entrada desde la acera](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7926938,-17.9910297&heading=292&pitch=7)
y el [lateral de la cruz](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7928518,-17.9909306&heading=234&pitch=-2).
No se han incorporado imágenes de esos servicios.

### Pantalanes de La Restinga

Geometría, cabos, herrajes, flotadores y rampas originales (GPL-3.0).
El trazado de juego conserva la orientación de la ortofoto PNOA y
simplifica la distancia entre atraques. La posición de los barcos y
el acceso entre pantalanes son parte del recorrido ficticio.

- [Puertos Canarios](https://puertoscanarios.es/project/la-restinga/) y
  [Google Maps](https://www.google.com/maps/@27.63998,-17.98191,380m/data=!3m1!1e3)
  para la disposición de los muelles y el abrigo.
- Contraste visual del [muelle, Ayoze Sánchez Silva, diciembre de 2015](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6394882,-17.9815144&heading=83&pitch=-5)
  y de la [pasarela, Jesus Ferrero Soler, marzo de 2020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6407364,-17.9801002&heading=203&pitch=0).
  No se han utilizado las imágenes como material gráfico.
- Funcionamiento de los pilotes y anillas de guiado según el
  [catálogo de instalaciones portuarias de Almarin, pág. 33](https://www.almarin.es/docs/content/Catalogo_Marinas_Puertos_ESP.pdf#page=33)
  y la [descripción de los fondeos de Portuaria](https://portuariasl.com/sistemas-de-fondeo-para-pantalanes-la-clave-para-una-infraes/).

### Playa de La Restinga

La malla de arena y su grano, el muro, los accesos, el toldo, las boyas,
el lavapiés y las impresiones de las suelas son creación propia (GPL-3.0).
Servicios y arena negra según la [ficha de Turismo de El Hierro](https://elhierro.travel/playas/el-hierro/la-restinga/).
La [panorámica de la playa de Jesus Ferrero Soler, marzo de 2020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6407364,-17.9801002&heading=324&pitch=5)
se consultó para el contraste de la orilla y el paseo. El largo de la
rampa y la activación del chorro son adaptaciones de juego.

### Avenida Marítima de La Restinga

Fachadas, terrazas, pavimento, alumbrado, araucarias y borde de lava
modelados y pintados por procedimientos propios (GPL-3.0). Se consultaron
las vistas de la [avenida hacia poniente](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6409086,-17.980852&heading=234&pitch=0)
y [hacia la playa](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6409086,-17.980852&heading=42&pitch=0)
en Google Street View, junio de 2025, para distinguir alturas y detalles
constructivos. Locales, distancias y cruce se adaptan al paseo del juego.
No se incluyen fotos, teselas ni modelos de Google.

### Plaza del mero Pancho

- La historia del pez y el homenaje de 2019 proceden del
  [Ayuntamiento de El Pinar](https://www.aytoelpinar.org/index.php/noticias/175-el-pinar-rinde-homenaje-al-mero-pancho-con-una-escultura-en-la-restinga).
  Para las formas de la boca y la cola se consultó la
  [ficha del mero del Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Mero).
- La composición de la plaza se contrastó en [Street View desde la avenida,
  junio de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.6405109,-17.9822595&heading=181&pitch=0).
  El [entorno del muelle viejo en Maps](https://www.google.com/maps/@27.6404,-17.98223,190m/data=!3m1!1e3)
  sirvió de referencia para colocar la vereda sobre la colada. El recorrido
  está simplificado y adaptado a la escala del juego. Volúmenes, acabados,
  pez de bronce, pérgolas y vuelos son interpretaciones propias (GPL-3.0).

### Fotosub en la bocana de La Restinga

- El [Open Fotosub de El Hierro](https://elhierro.travel/experiencias/open-fotosub-el-hierro-el-encuentro-de-fotografia-submarina/)
  inspira una actividad ficticia. El [muelle](https://elhierro.travel/puntos-de-inmersion/el-hierro/muelle-la-restinga/)
  orientó la selección de los tres peces. La arena y el arco de lava evocan
  los fondos de [Punta Restinga](https://elhierro.travel/puntos-de-inmersion/el-hierro/punta-restinga/).
  La disposición reúne ambientes distintos en una sola escena de juego.
- Anatomía y color según la guía visual del Gobierno de Canarias, fichas
  del [mero](https://www.gobiernodecanarias.org/medioambiente/descargas/Cofinanciacion-europea/PLANIFICACION_BLOQUE_B/Guia-visual-sp-litoral-RBA.pdf#page=132)
  y del [pejeverde](https://www.gobiernodecanarias.org/medioambiente/descargas/Cofinanciacion-europea/PLANIFICACION_BLOQUE_B/Guia-visual-sp-litoral-RBA.pdf#page=120),
  y la [ficha del angelote](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Angelote).
  El pez que se fotografía es otro mero. Pancho se recuerda en la plaza.
- Naira, vestuario, cámara, animales, entorno, luz submarina, animación y
  copias en relieve son creaciones originales del proyecto (GPL-3.0).
  Las fotos se reconstruyen dentro del juego a partir de la partida.

### La Caleta · calle El Horno

La [vista de Street View de junio de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8007961,-17.8879363&heading=208&pitch=-25)
sirvió de referencia para los perfiles de las luminarias negras, la
baranda, el pavimento, la pintura vial y la vegetación del solar sobre
la acera. La carretera conserva la base PNOA. Se adaptan las pendientes,
las plazas de aparcamiento y el paso de cebra para unir los dos recorridos.
Materiales, piezas de las farolas, piedras y hojas en roseta originales (GPL-3.0).

### Paseo y grabados de La Caleta

- Se conservan las trazas PNOA. Baranda, taludes, gradas y accesos al
  mirador y la cancha son adaptaciones propias (GPL-3.0).
- El texto sobre los letreros sigue a María de la Cruz Jiménez Gómez,
  [La estación de grabados rupestres de La Caleta](https://riull.ull.es/xmlui/bitstream/handle/915/20907/04%20%28Mar%C3%ADa%20de%20la%20Cruz%20Jim%C3%A9nez%20G%C3%B3mez%29.pdf?sequence=1#page=3),
  y a la [ficha de las piscinas del Cabildo](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/).
  El punto del paseo sirve para contar la historia de la costa. No indica
  la situación de un panel ni propone una lectura de los signos.

### Jardineras, caseta y pared del solárium

La paleta se contrastó con la [calle El Horno en Street View, junio de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8007961,-17.8879363&heading=208&pitch=-25).
Las palmeras bajas, el portón, el proyector, el aro y las toallas toman como
referencia visual la [esfera de Felipe Lorenzo, septiembre de 2015](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8007605,-17.8874642&heading=230&pitch=-8)
en Google Maps. Composición, plantas, muro, caseta y animación de las frondas
de creación propia (GPL-3.0). No se incluyen imágenes ni modelos de Google.

### Aves de bajamar

- Modelo articulado de ambas limícolas, cangrejo, laja, animaciones,
  trayectorias de gaviotas y pictograma originales (GPL-3.0).
- Identificación, postura y alimentación según SEO/BirdLife,
  [andarríos chico](https://seo.org/ave/andarrios-chico/) y
  [vuelvepiedras común](https://seo.org/ave/vuelvepiedras-comun/).
  El [documento ambiental de Pie de Bascos, p. 27](https://www.gobiernodecanarias.org/opvm/doc/viaria/PROYECTOS/HIERRO_Falso_t%C3%BAne_mirador_Bascos/3-BASC_Doc_ambiental.pdf#page=27)
  cita las dos especies entre las limícolas migratorias de El Hierro.
  La laja, el encuentro de las dos aves y la cadencia del oleaje son
  una escena de juego. No indican un punto de nidificación.


### A salto de ola

- Bajío, agua, callaos, animales y animación de creación propia (GPL-3.0).
  La cuadrícula, la marea acelerada y los pasos que surgen al volcar cada
  piedra son una ficción jugable inspirada en el modo de comer del
  [vuelvepiedras](https://seo.org/ave/vuelvepiedras-comun/).
- Hábitos del [juyón, p. 8](https://www3.gobiernodecanarias.org/medusa/ecoescuela/ensenas/files/2024/11/lapescatradicionalencanariascuadernoilustrado.pdf#page=8)
  según el Instituto Canario de Desarrollo Cultural. Consultadas las fichas
  del [burgado](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Burgado)
  y la [brujita de roca](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Cangrejo_ermita%C3%B1o_de_roca)
  de CanariWiki. Se observan los animales sin recolectarlos.

### El Tamaduste

- El punto de la carta se calculó desde el trampolín de la
  [zona de baño de Náyade](https://nayadeciudadano.sanidad.gob.es/Splayas/ciudadano/ciudadanoVerZonaAction.do?codZona=1570)
  (huso 28, X 214805,44 e Y 3081107,51). Para la forma de El Río,
  [Turismo de El Hierro](https://elhierro.travel/lugares-con-encanto/el-hierro/tamaduste/)
  y las etapas [9](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa9-circular)
  y [10](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa10-circular)
  del Camino Natural. El juego abrevia el trayecto entre pueblos.
- Referencias visuales de Google Maps consultadas el 18 de diciembre de
  2026. La [ensenada](https://www.google.com/maps/@27.8240738,-17.8951181,190m/data=!3m1!1e3),
  [Los Verodes en Street View, junio de 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8245656,-17.8948322&heading=177&pitch=0),
  la [tarima en la esfera de Carlos Pérez, octubre de 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8239835,-17.8958632&heading=85&pitch=-11)
  y las [gradas en la de Marcel Ordóñez, agosto de 2021](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.824279,-17.8951993&heading=323&pitch=-5).
  Maqueta, casas, mobiliario, relieves, vegetación, horizonte y vuelos de
  creación propia (GPL-3.0). Distancias y alturas aproximadas. No se
  incorporan imágenes, texturas ni modelos de Google.
- [Juan Jesús Ayala, recuerdos de las mudadas](https://gacetadelmeridiano.com/en-el-camino-de-la-historia-las-mudadas-al-tamaduste/).
  La familia, Celia, la pista y el viaje de los cestos son ficción.
  El juego con latas de sardinas, la bocina hecha con los labios y la
  espera de las familias en el camino del Jable proceden de esta memoria.
  Interior, figuras, vehículos, cestos, paisaje y sonido sintetizado de
  creación propia (GPL-3.0). La
  [Cueva de los Barcos](https://aytovalverde.org/cueva-de-los-barcos/)
  se observa desde la orilla opuesta. Rasgos del
  [verode](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Verol)
  según CanariWiki.

### Mapa de las islas

Las insignias, incluidos los tres vasos de La Maceta, el trazo punteado,
la brújula, el menú, el altavoz y la
espada del mando son dibujos originales del juego (GPL-3.0).

### El Hierro · Ecomuseo de Guinea

- [Ecomuseo de Guinea, Meridiano](https://www.meridianosau.es/centros/ecomuseo-de-guinea-2/).
  Visita del tubo, el centro de recuperación y el poblado. El emplazamiento
  al pie del risco de Tibataje, el Rodadero y los usos de las construcciones
  se describen en la [declaración del conjunto de Guinea](https://www.gobiernodecanarias.org/boc/2000/028/007.html).
- La arquitectura y la preparación del centeno siguen el
  [cuaderno de las casas de colmo, Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/ecoescuela/ensenaspatrimonio/files/2022/05/digital-dgp_cuaderno_casas_de_colmo_v19-2.pdf#page=12).
  Rasgos del lagarto gigante de El Hierro según
  [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Lagarto_Gigante_de_El_Hierro)
  y la [Enciclopedia Virtual de los Vertebrados Españoles](https://www.vertebradosibericos.org/reptiles/identificacion/galsimid.html).
- Referencia geográfica del [ecomuseo](https://mapcarta.com/es/33038488)
  y del [lagartario](https://mapcarta.com/es/W53165377) en Mapcarta,
  [© colaboradores de OpenStreetMap, ODbL](https://www.openstreetmap.org/copyright).
  Las distancias están comprimidas. La ladera, los caminos, el pabellón,
  el interior y las construcciones son interpretaciones del juego.
- Referencias visuales consultadas en [Google Maps](https://www.google.com/maps/@27.77415,-17.9981003,190m/data=!3m1!1e3)
  y en Street View, [entrada con banderas](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.774267,-17.9994249&heading=94&pitch=2)
  y [caserío desde la carretera](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7734853,-17.9997787&heading=104&pitch=1)
  en junio de 2025. El juego no incluye capturas ni datos gráficos de Google.
  Insignia, edificios, relieve, mobiliario, animales y animaciones de
  creación propia (GPL-3.0).

- **Un palmo de sol**. La caja, los espejos, la flor y el juguete de cuerda
  son una ficción del juego. Diseños, modelos y animaciones originales
  (GPL-3.0). La observación del animal se hace tras el cristal.
  La Enciclopedia Virtual de los Vertebrados Españoles detalla
  [el uso de rocas y matorrales](https://www.vertebradosibericos.org/reptiles/comportamiento/galsimco.html)
  y [la longitud de la cola y la forma de los ocelos](https://www.vertebradosibericos.org/reptiles/identificacion/galsimid.html).

- **Bajo Guinea**. Recorrido de juego inspirado en el
  [tubo volcánico de Guinea](https://elhierro.travel/lugares-con-encanto/el-hierro/tubo-volcanico-de-guinea/).
  La visita real, de unos 90 metros, se hace con guía.
  [Geoparques, las cavidades de Guinea](https://geoparques.es/wp-content/uploads/2025/06/Karst-web-Courel.pdf#page=96)
  describe los estafilitos, la burbuja y los jameos. El
  [reportaje de Guía Repsol con el guía del ecomuseo](https://www.guiarepsol.com/es/viajar/vamos-de-excursion/ecomuseo-guinea-el-hierro/)
  documenta los cascos, la higuera del Hoyo de Isidro y las raíces.
  Para el contraste entre la luz baja y la bóveda se consultó la
  [panorámica de Juan Luis Monsalve en Street View, septiembre de 2019](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7735025,-17.9996139&heading=3&pitch=0).
  No se incorporaron imágenes ni se usó la posición de la panorámica
  para trazar las galerías. Mara, sus palabras, la planta, las distancias
  y los tres higos son recreaciones. Modelos, texturas, animación y
  lámina originales del juego (GPL-3.0).

- **Valverde, entre la villa y el barranco**. Modelado, panorama y reloj
  animado originales (GPL-3.0). Se conserva la base PNOA y OSM. La planta,
  las pendientes y la distancia al horizonte se adaptaron a la escala de
  juego. Como referencias visuales se consultaron el
  [entorno de la plaza en Maps](https://www.google.com/maps/@27.8075,-17.91472,19z)
  y vistas de Google Street View de junio de 2025 desde
  [Pérez Galdós, junto a la torre](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8070588,-17.9148085&heading=43&pitch=0),
  [el pie de la cuesta](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8071283,-17.9147107&heading=357&pitch=-9)
  y [la calle del General Rodríguez y Sánchez Espinosa](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.8072918,-17.9151106&heading=129&pitch=0).
  No se incorporaron imágenes, teselas ni panorámicas. Para los textos y
  las formas de la torre se consultaron [el expediente del BIC](https://www.gobiernodecanarias.org/boc/2004/098/boc-2004-098-011.pdf#page=1),
  [las tres naves y sus cubiertas](https://caminosnaturales.es/es/red-de-caminos-naturales/poi-detalle/ID.07.03.01.03/152fe892-534d-441c-9602-72aefa4b5dc0),
  [el estudio de las campanas y el reloj](https://www3.gobiernodecanarias.org/noticias/patrimonio-cultural-amplia-el-estudio-de-las-campanas-historicas-a-el-hierro-y-la-gomera/)
  y las fichas de Meridiano sobre [La Concepción](https://www.meridianosau.es/ruta-de-la-serie-temporadas/iglesia-de-nuestra-senora-de-la-concepcion-valverde-t2/)
  y [el Ayuntamiento](https://www.meridianosau.es/ruta-de-la-serie-temporadas/ayuntamiento-de-valverde-t2/).
  Las agujas recorren una hora en dos minutos de paseo.

- **Los vencejos de la villa**. Silueta, plumaje y vuelo inspirados en la
  ficha del [vencejo unicolor de SEO/BirdLife](https://seo.org/ave/vencejo-unicolor/).
  Modelos articulados, trayectorias y nubes propios (GPL-3.0). La bandada
  de la plaza forma parte del relato.
- **El reloj de los vencejos**. Esmalte, caja, agujas, engranajes, péndulo
  y repiques sintetizados para CanaryQuest (GPL-3.0). El autómata y sus
  horas de juego son ficticios. El relato de la donación y el arreglo de
  la esfera procede de la ficha de Meridiano citada arriba. Véase también
  [la descripción del campanario](https://campaners.com/php/campanar.php?numer=5752).
  En el inventario el reloj muestra la hora de Canarias según el dispositivo.

## Llegada a una isla

El medallón, el alfiler de la carta y su animación son propios (GPL-3.0).
El fondo reutiliza el relieve de cada isla y el punto de su mapa Tiled.

La rosa de los vientos, las flechas y el altavoz de la portada se
dibujaron para el juego en SVG (GPL-3.0). Cada panorama muestra el
escenario de la visita, con su propia cámara y la luz de la maqueta.

## Faro de Orchilla

Modelos, luz de cuatro haces, efecto de bruma, textura de cantería, pista de
picón, lajial y malpaís, horizonte, vegetación, muelle y globo del meridiano
son creaciones propias (GPL-3.0). La maqueta comprime los caminos y exagera
las formas del relieve para que se puedan comparar desde la pista. Los dos
afloramientos de esa parada ilustran procesos geológicos de la zona.

- [Google Maps](https://www.google.com/maps/@27.7067,-18.1475,16z)
  y vistas esféricas de Street View como referencias visuales. Fachadas
  [lateral](https://www.google.com/maps/@27.7065088,-18.1477967,3a,75y,173.34h,94.2t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIC6vZbshwE!2e10)
  y [principal](https://www.google.com/maps/@27.7060284,-18.1476103,3a,90y,287.96h,102.02t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIC6vZbsFw!2e10)
  de Julio Martínez Cano (2014), [embarcadero](https://www.google.com/maps/@27.7050489,-18.1339247,3a,75y,276.63h,75.02t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgICk4YKYRQ!2e10)
  de Hilquias Faustino (2019) y [monumento](https://www.google.com/maps/@27.7121867,-18.1534871,3a,90y,209.06h,89.21t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgID-iK29KQ!2e10)
  de Gianluca Rizzetto (2022). El juego no incluye capturas ni texturas de
  estas imágenes. Orientación del [muelle](https://mapcarta.com/es/N5500539236)
  y del [meridiano](https://mapcarta.com/es/N1142277254) cotejada con
  Mapcarta y © colaboradores de OpenStreetMap (ODbL).
- [Instituto Canario de Desarrollo Cultural](https://repositorio.icdcultural.org/artes-decorativas-bd/faro-de-orchilla),
  [Camino Natural de El Hierro](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa4-gr)
  y [expediente del faro](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2002-23016)
  para la arquitectura, los torreros y la antigua referencia cartográfica.
- [Puertos de Tenerife](https://www.puertosdetenerife.org/senales-maritimas/)
  y [descripción de la óptica](https://www.mgar.net/mar/faro-orchilla.htm)
  para el traslado de la piedra y el ritmo de destellos. El relato de la
  llegada en el *Viera y Clavijo* procede del [testimonio de Carmelo Heredia](https://pellagofio.es/patrimonio-cultural-de-canarias/100-anos-del-vapor-la-palma-una-joya-del-mar/).
- [Itinerarios didácticos y geopatrimoniales por la isla de El Hierro](https://volcanescalatrava.web.uclm.es/Itinerarios%20Geopatrimoniales.%20El%20Hierro.pdf#page=173)
  y [Naturaleza canaria](https://www.gobiernodecanarias.org/cmsgob1/export/sites/educacion/web/.content/publicaciones/archivos/documento/naturaleza_canaria_medio_fisico.pdf#page=155)
  para las lavas cordadas y las coladas de escorias.

En **La primera luz** se puede montar una maqueta de cuatro paneles y
escuchar un tono de juego cada cinco segundos. El banco de pruebas, las
tres bocanas, las boyas de juguete y el farol son invenciones. La falúa
comparte casco y animación de remo con el viaje del correíllo. Modelos,
oleaje, farol en SVG y sonidos sintetizados son propios (GPL-3.0).

**La hilera de Orchilla** recrea con juguetes el traslado de la piedra
de Arucas desde el embarcadero que documenta Puertos de Tenerife. El
número de camellos, las tres paradas y la pesa de latón son licencias de
juego. Las tallas articuladas, el camino y el sonido son propios (GPL-3.0).
Referencias para el [camello canario](https://www.gobiernodecanarias.org/ganaderia/temas/razas_autoctonas/camello_canario.html),
su [morfología](https://www.mapa.gob.es/es/ganaderia/temas/zootecnia/razas-ganaderas/razas/catalogo-razas/otras-especies/camello-canario/datos_morfologicos),
el [paso](https://zslpublications.onlinelibrary.wiley.com/doi/10.1111/j.1469-7998.1974.tb03144.x),
los [apoyos](https://pmc.ncbi.nlm.nih.gov/articles/PMC7051995/) y los
travesaños de la [silla](https://hdiecan.org/wp-content/uploads/tainacan-items/5/8551/MAFFIOTE-1993-Glosario-de-canarismos.pdf#page=142).

La peana de madera, los volantes de latón y la cinta de 48 listones
del camello de la mochila son un juguete mecánico original (GPL-3.0).


### El Pinar de El Hierro

El paseo de Taibique, el cielo, la vegetación y las piezas de la plaza,
las fachadas, el templo y las campanas son modelos y dibujos propios (GPL-3.0).
Se reutilizan los materiales de cal, adoquín y teja del juego. Se acortaron
las cuestas y se añadió un paso entre las fincas para volver sin rodeo.
Los desniveles, los patios y las casas secundarias son interpretaciones.

- [Google Maps](https://www.google.com/maps/@27.70302,-17.98018,17z)
  y vistas de Street View de junio de 2025 de
  [la travesía](https://www.google.com/maps/@27.703715,-17.9809911,3a,75y,337.89h,98.13t/data=!3m4!1e1!3m2!1s-nx5Sq16IRzis6xyLWWBIQ!2e0),
  [La Paz](https://www.google.com/maps/@27.7036752,-17.9807476,3a,75y,169.1h,91.07t/data=!3m4!1e1!3m2!1sf708xYIlvYWYnngyjQrBkA!2e0),
  [la portada de la iglesia](https://www.google.com/maps/@27.702138,-17.979279,3a,75y,66.35h,92.87t/data=!3m4!1e1!3m2!1sQkR5LH4dMa0abhRtsMoqZA!2e0),
  [el lateral de la nave](https://www.google.com/maps/@27.7022944,-17.9791439,3a,75y,200.44h,83.92t/data=!3m4!1e1!3m2!1suPvTunGnMqzdzVDmx_cUGQ!2e0),
  [el arco](https://www.google.com/maps/@27.7022224,-17.9792039,3a,75y,200.44h,83.92t/data=!3m4!1e1!3m2!1siaZkiFsPbPAThdug3lMrMQ!2e0) y
  [el mirador](https://www.google.com/maps/@27.7015588,-17.9804234,3a,75y,92.73h,83.61t/data=!3m4!1e1!3m2!1s4ZEzvVfv6_PdObvKC90Vnw!2e0).
  Se consultaron las imágenes para situar las calles y entender el
  aspecto de los edificios. No se incluyen imágenes de Google en el juego.
- Situación relativa de [la plaza](https://mapcarta.com/es/W304506962),
  [la iglesia](https://mapcarta.com/es/W74677814) y
  [el mirador](https://mapcarta.com/es/N11527697298) en Mapcarta,
  © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright)
  (ODbL). No se dispuso de las huellas catastrales ni del modelo de elevación
  del IGN para este paseo.
- [Publiteca](https://www.aytoelpinar.org/index.php/noticias/317-el-pinar-amplia-la-publiteca-del-mentidero),
  [antiguo Casino](https://www.elhierro.es/es/centro-de-interpretacion-geologica),
  [El Mentidero](https://www.elpinardeelhierro.es/index.php/es/bares-restaurantes/el-pinar/item/199-el-mentidero)
  y [Bar Chachi](https://www.elpinardeelhierro.es/index.php/en/bar-rest/el-pinar/item/390-bar-chachi).
- [San Antonio Abad](https://caminosnaturales.es/es/red-de-caminos-naturales/poi-detalle/ID.07.03.07.03/84b3fbc3-a653-4b71-b6e3-e3b4ff9e5f87),
  [su campanario](https://bienmesabe.org/noticia/2008/septiembre/concluye-la-restauracion-del-campanario-de-san-antonio-abad)
  y [la plaza de la iglesia](https://www.meridianosau.es/ruta-de-la-serie-temporadas/plaza-de-la-iglesia-de-san-antonio-abad-el-pinar-de-el-hierro-t1/).
- [Plan General de Ordenación de El Pinar, pp. 44 y 183](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/EH/Pina/PGO/TIP/pgo-epi-die-mi/pgo-epi-die-mi-01.pdf#page=183)
  y [Cabildo, ficha H-12](https://www.elhierro.es/sites/portalc18site/files/Territorio/Plan%20de%20ordenaci%C3%B3n%20del%20territorio/Tomo%201.pdf#page=226)
  para la ladera, las higueras, los muros y los cultivos de las medianías.


El [serín canario](https://seo.org/ave/serin-canario/) frecuenta las
medianías del municipio según el [plan general, p. 39](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/EH/Pina/PGO/TIP/pgo-epi-die-mi/pgo-epi-die-mi-01.pdf#page=39).
El [Gobierno de Canarias](https://www.gobiernodecanarias.org/medioambiente/descargas/descargas/Biodiversidad/Life-programas/Inagua/Canario.pdf)
describe la envergadura y los colores. Figuras, vuelo y trino sintetizado
son creaciones propias (GPL-3.0). La frase de ocho sílabas es una
interpretación musical de juego.


El libro desplegable de la [Publiteca del Mentidero](https://www.aytoelpinar.org/index.php/noticias/317-el-pinar-amplia-la-publiteca-del-mentidero)
es una ficción inspirada en las casetas de intercambio. El texto, los
mecanismos, las fachadas recortadas, el papel, la madera, las plumas y
el marcapáginas son originales de CanaryQuest (GPL-3.0).


La sala con el relieve del volcán, la balanza, las muestras y Cira son
creaciones propias (GPL-3.0). La distribución interior y el experimento
son de ficción. El [Cabildo de El Hierro](https://www.elhierro.es/es/centro-de-interpretacion-geologica) documenta el uso
escolar de una de las salas y la presencia de la piedra en la artesanía.
La porosidad de la [tosca](https://www.academiacanarialengua.org/diccionario/entrada/tosca/) inspira el aspecto de la muestra.
La pesada es cualitativa y compara solo los dos cubos de la exposición.
Para los usos constructivos se han consultado el [artículo 21 sobre la piedra](https://www.elhierro.es/sites/portalc18site/files/Anuncioterri.pdf#page=12)
y el [planeamiento de El Pinar, pág. 50](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/EH/Pina/PGO/TIP/pgo-epi-die-mi/pgo-epi-die-mi-01.pdf#page=50).

«La casa de dos piedras» interpreta el uso de basalto y tosca descrito
en esas dos fuentes. Los diez paños del rompecabezas, el reparto de
apoyos, la casa, las carpinterías, las tejas, los tiestos y la mesa
de trabajo son diseños propios (GPL-3.0). La miniatura y el dibujo
en la repisa pertenecen a la historia de Cira.

## Barquillos del Puerto de la Cruz

Los dos modelos sobre los callaos son originales de CanaryQuest (GPL-3.0).
El casco se construye a partir de siete secciones y se coloca con la
pendiente de la playa de la maqueta. Los colores, los remos y los
calzos son interpretaciones del juego.


## Risco de San Nicolás

El firme de las calles, las escalinatas, sus pasamanos y la puerta
de madera del castillo son modelos propios de CanaryQuest (GPL-3.0).
El desnivel y el tamaño de las huellas se adaptan al paso del personaje.


El gatito atigrado, las huellas, el modelo y el retrato de doña Ana, su
mercería y la cesta son creaciones propias (GPL-3.0). La mercería y su ubicación en
la avenida forman parte de la historia del juego. El maullido y el
ronroneo se sintetizan sin grabaciones externas.


La ladera escalonada, las azoteas, las latas con flores y los jardines
son modelos propios (GPL-3.0). La distribución entre medianeras, el
crecimiento por plantas y las macetas se inspiran en el [diagnóstico
municipal del Risco, pág. 17](https://www.laspalmasgc.es/export/sites/laspalmasgc/.galleries/documentos-urbanismo/API-03_Diagnostico_firmado.pdf#page=17).
Se han comprimido las manzanas para los desplazamientos a pie. El color
de cada casa, los jardines y la posición de las ventanas son recreaciones.


El Castillo de Mata, su vestíbulo y las terrazas son modelos propios
(GPL-3.0). La silueta escalonada y los huecos se basan en la [ficha
ARQ-211](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/GC/LPGC/779/TNP/pgo_lpgc_ctpt01/pgo_lpgc_ctpt01_2.pdf#page=160). Para el encuentro de la
casamata con la muralla se consultó el [expediente de protección](https://www.gobiernodecanarias.org/boc/1997/062/006.html)
y para el acceso, la [información turística del museo](https://www.hellocanaryislands.com/museums-and-places-of-interest/gran-canaria/museum-of-the-city-and-the-sea/).
Las ventanas, el portón y la posición de las plantas se adaptan a la
escala del juego. El tramo representado recuerda la antigua muralla.


El palmeral, la mampostería, los dos puentes del centro y la senda de Betancuria
se modelaron para el juego (GPL-3.0). La disposición de los pasos y el
cauce se inspira en la [memoria municipal, p. 15](https://www.aytobetancuria.org/wp-content/uploads/2023/05/MEMORIA_compressed_compressed.pdf#page=15).
Para la cara sur del puente de Roberto Roldán, el Muro de la Almena y
el puente de madera se consultaron las [fichas 38 a 40 del mismo documento](https://www.aytobetancuria.org/wp-content/uploads/2023/05/MEMORIA_compressed_compressed.pdf#page=32).
El arco, las pendientes y la distancia entre los pasos se adaptan al paseo.


Valle arriba, la posición relativa de San Diego, sus dos naves,
la sacristía y las portadas siguen la [ficha del Ayuntamiento](https://www.aytobetancuria.org/turismo/patrimonio-historico-artistico/iglesias-y-ermitas/).
Se dejó el hueco del estribo porque el uso como campanario es incierto.
El tercer puente, el lecho arenoso y el cañaveral se basan en el
[plan especial de Betancuria, p. 15](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/FV/Beta/PEPCH/TIP/pepch_bet_mo01.pdf#page=15).
El empedrado y los olivos se inspiran en [el camino de la ermita](https://lospueblosmasbonitosdeespana.org/pueblos/betancuria/experiencias/betancuria-el-corazon-historico-de-fuerteventura).
La animación de la gavia muestra el principio de la torna y la tronera
descrito en la [guía de La Cilla del Cabildo](https://www.cabildofuer.es/documentos/Patrimonio_cultural/recursos_documentales/Guia_centro_la_cilla.pdf#page=4).
El giro del cauce, la bóveda del puente, los jardines, la parcela y las
distancias son interpretaciones. Modelos y animaciones originales (GPL-3.0).

Los arcos, la distribución de los brazos y los retablos del convento de
San Buenaventura siguen la [descripción de Betancuria](https://www.aytobetancuria.org/turismo/patrimonio-historico-artistico/iglesias-y-ermitas/).
La ventana conopial y la vasija se documentan en la [ficha 2a del catálogo de protección](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/FV/Beta/PEPCH/TNP/pepch_bet_ctpt01.pdf#page=3).
El patio ajardinado con algarrobos se inspira en la [memoria del Plan Especial](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/FV/Beta/PEPCH/TIP/pepch_bet_mo01.pdf#page=24).
Alturas, proporciones, posición de los huecos y restos de cimientos se
han adaptado al paseo. La geometría y los relieves se modelaron para el
juego y se distribuyen bajo la licencia del proyecto.

Las tres réplicas de la mesa de afinación se inspiran en la vasija del
coro documentada en el catálogo. Las medidas, las notas, el taller,
los pájaros y las dos melodías son invenciones del juego. La afinación
aproxima la [resonancia de Helmholtz](https://www.phys.unsw.edu.au/jw/Helmholtz.html)
según el [modelo de una botella](https://www.jyu.fi/sites/default/files/2023-06/How_to_model_a_bottle_Student.pdf#page=2).
Se ignora el aire entre los granos. Modelos y sonidos originales,
distribuidos bajo la licencia del proyecto.

El herrerillo, su animación y su llamada sintetizada son originales
(GPL-3.0). La llamada es una frase musical inventada. Para la presencia
del ave en los valles se consultó la [guía del macizo de Betancuria, p. 57](https://www.cabildofuer.es/documentos/Patrimonio_cultural/libros/guia_campo_macizo_betancuria.pdf#page=57).
El plumaje y la distribución de *Cyanistes teneriffae degener* se basan
en [SEO/BirdLife](https://seo.org/ave/herrerillo-canario/). El nombre
popular «alegría» se recoge en [Visit Jandía](https://visitjandia.es/herrerillo-canario/).


La plaza, las campanas, las tallas y el fondo de Betancuria se crearon
para el juego (GPL-3.0). La colocación de la torre y de las portadas,
la cubierta y los desagües siguen la [descripción de Santa María en el
Boletín Oficial de Canarias](https://www.gobiernodecanarias.org/boc/2019/139/007.html)
y la [ficha del Cabildo de Fuerteventura](https://www.cabildofuer.es/documentos/Patrimonio_cultural/recursos_documentales/betancuria_iglesia_santa_maria.pdf#page=2).
Para los vanos y la piedra de la torre se consultaron las [fotografías
del Cabildo](https://www.cabildofuer.es/documentos/Patrimonio_cultural/libros/Libro_Pena2021_sinmarcas.pdf#page=116).
El perfil lejano, las medidas, la talla animal y el timbre de las
dos campanas son interpretaciones para la maqueta.


Néstor, la baifa Pimienta y el fardo son creaciones propias (GPL-3.0).
Los personajes y el episodio de las cajas son ficticios. El perfil,
las orejas y las manchas de Pimienta se inspiran en la [ficha de la
cabra majorera del Gobierno de Canarias](https://www.gobiernodecanarias.org/ganaderia/temas/razas_autoctonas/cabra_majorera.html).
Para el uso de «baifa» se consultó el [Diccionario básico de canarismos](https://www.academiacanarialengua.org/diccionario/entrada/baifa/).


«Las cajas de Rosa», el carretón, el paño de cuadros y el tablero de
Betancuria son creaciones propias (GPL-3.0). Los dos puentes se inspiran
en los del paseo. La diferencia entre la huella de la empleita en el
costado y la de la pinta en las caras sigue la [guía del queso de
Fuerteventura](https://quesomajorero.es/wp-content/uploads/2022/12/GUIA_QUESOS_FUERTEV_digital-1.pdf#page=7).
Los ocho rayos son la firma ficticia de Rosa en la historia.

El salón, Tino, la cafetera, el dominó, sus fichas y sus sonidos de
madera son creaciones propias (GPL-3.0). La referencia al café, las
tapas y las partidas por la tarde procede de la [ficha de El Mentidero
del Ayuntamiento de El Pinar](https://www.elpinardeelhierro.es/index.php/es/bares-restaurantes/el-pinar/item/199-el-mentidero).
El interior, el personaje, el reparto de las fichas y el premio son
invenciones para el juego.

«El budare de Mireya», el interior, los modelos, la animación y los
sonidos son originales (GPL-3.0). La [guía de la ruta Camino entre
Volcanes, etapa 1](https://www.caminoentrevolcanes.com/wp-content/uploads/Guia_El_Hierro_Digital.pdf#page=9)
recoge las arepas y la carne en vueltas del Bar Chachi de Taibique.
El gesto de aplanar y la cocción por las dos caras se inspiran en el
[recetario de VenMundo](https://venmundo.org/recetas/Las-mejores-50-recetas-del-dia-mundial-de-la-arepa-1.pdf#page=30)
y en el [recetario de la Fundación Empresas Polar](https://bibliofep.fundacionempresaspolar.org/media/1378371/libro-harina-pan-para-bibliofep-552021.pdf#page=24).
Los tiempos y las señales de vapor se inventaron para el juego. La
familia de Mireya, los pedidos y la receta son ficticios. El contexto
del viaje de su abuela procede de la [historia de familias herreñas
entre Venezuela y la isla](https://elpais.com/cultura/territorio-paradores/2026-06-19/la-isla-contenida-que-se-abre-a-todos.html).


### El Espigón del Roque de los Muchachos

El sendero, sus cuatro atriles, los perfiles de las tres islas, las
rocas, el cielo y las nubes animadas son originales (GPL-3.0).
El [Parque Nacional de la Caldera de Taburiente](https://www.gobiernodecanarias.org/parquesnacionales/caldera_de_taburiente/visita/senderos_pernocta_y_estado_de_senderos/senderos/sendero_4_espigon_del_roque_de_los_muchachos/index.html)
describe qué se ve desde cada mirador.
La [guía del MITECO](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/taburiente/guia-visitante/ruta9.html)
aporta la distancia, los cambios del terreno y la flora.
El [punto del mirador final](https://mapcarta.com/es/N415252241)
procede de © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright)
(ODbL), consultado en Mapcarta. Se proyectó sobre los ejes de la
maqueta desde las coordenadas del Roque. Las curvas intermedias,
los colores del cielo y las alturas aparentes de las islas se han
adaptado para jugar. La banda de estrellas es una ilustración.


La graja del Espigón, las seis aves del bando, sus vuelos y sus
reclamos sintetizados son originales (GPL-3.0).
[CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Chova_piquirroja)
documenta su distribución en Canarias, las patas rojas, el pico y
los reflejos del plumaje. [SEO/BirdLife](https://seo.org/ave/chova-piquirroja/)
describe los picados, el perfil de las alas y la voz de la especie.
Los sonidos y el posadero son interpretaciones para la aventura.


### Gran Telescopio Canarias

La cúpula móvil, el edificio anexo, el espejo segmentado y la
animación son originales (GPL-3.0). La [guía del IAC](https://www.iac.es/system/files/documents/2019-02/Gran_Telescopio_Canarias_espejo_primario_segmento_maestro.pdf#page=14)
describe el casquete y las dieciséis compuertas de ventilación. El
[suplemento de IAC Noticias](https://www.iac.es/system/files/documents/2019-02/Especia_GTC_2_2001.pdf#page=8)
da las dimensiones de la base. Se consultaron el [esquema de los arcos
y las hojas de observación](https://www.gtc.iac.es/gtc/media/dome/SHUTTER_SOW_Ingles.pdf#page=7)
y la [óptica de GRANTECAN](https://www.gtc.iac.es/observing/GTCoptics.php).
Se ha interpretado el aspecto del edificio de control y se han
simplificado las articulaciones, la apertura, el giro y la iluminación.
La secuencia acelerada se inventó para el juego.

La galería, los instrumentos, el pupitre y las animaciones del interior
son originales (GPL-3.0). La [visita diurna](https://www.gtc.iac.es/gtc/presentation_es.php)
inspira el recorrido. La [descripción de la óptica](https://www.gtc.iac.es/observing/GTCoptics.php)
sirvió de referencia para las tres coronas de segmentos y los 14,7 m
entre el primario y el secundario. Para la horquilla se consultaron
[la descripción de la montura](https://www.iac.es/es/divulgacion/noticias/comienza-el-montaje-de-la-estructura-del-gran-telescopio-canarias-gtc)
y la [fotografía de Miguel Briganti para el IAC](https://www.iac.es/es/blog/vialactea/2015/05/un-universo-reflejado).
Se han ensanchado las juntas y simplificado los haces de luz y el
movimiento. La pasarela, el simulador y la visita nocturna son licencias
del juego. Las fotografías solo se usaron como referencia.

### Una sola estrella

El pupitre, las coronas de espejos, la síntesis de sonido y los tres
volúmenes de luz son originales (GPL-3.0). La [óptica del GTC](https://www.gtc.iac.es/observing/GTCoptics.php)
explica cómo se superponen las imágenes de una estrella ajustando los
segmentos antes de la puesta en fase. Se han escogido tres por corona
para el juego. Los colores, el ajuste a mano, el recorrido del aro y las
observaciones que aparecen al terminar son ficticios.

El visor muestra interpretaciones de [M13](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-13/),
[M57](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-57/)
y [M51](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/).
Se consultó el catálogo Messier del Hubble de la NASA para los colores
y la distribución del gas y las estrellas. Las posiciones y proporciones
se han inventado. No se distribuyen imágenes de los observatorios.

### El buscador de Selene

La astrónoma, el encargo del colegio, el maletín y el telescopio de
viaje son ficción. Los modelos, el cielo procedural, el sonido y la
carta son originales (GPL-3.0). La [carta de Orión de la UAI](https://www.astro4edu.org/media/diagrams/pdf/orion-constellation-map_en.pdf#page=1)
sirvió de referencia para la orientación. Se aproximaron las posiciones
a partir de [las coordenadas de las estrellas](https://en.wikipedia.org/wiki/List_of_stars_in_Orion)
y la [ficha de M42](https://messier.lamost.org/seds/seds.org/messier/en/m/m042.html).
La NASA describe [el cinturón](https://science.nasa.gov/image-article/apod-2009-february-10-orion-s-belt/)
y [las estrellas y la nebulosa de Orión](https://science.nasa.gov/universe/stories/quick-reads/discovering-the-universe-through-the-constellation-orion/).
Se han exagerado el brillo y el color y se ha inventado el fondo de
estrellas débiles para facilitar la búsqueda.

### El Julan

La curva, el edificio, los coches, la textura de mampostería, el atril y
el horizonte son modelos y dibujos originales (GPL-3.0). La planta está
orientada con el eje largo del edificio y se ha simplificado la curva para
el paseo. La carretera fuera de la zona jugable es una interpretación.
El [vértice del IGN](https://www.ign.es/web/resources/gravimetria/absoluta/HIER_CJUL.pdf#page=1)
sirvió para situar el extremo del aparcamiento. Se consultaron
[la vista aérea](https://www.google.com/maps/@27.71373,-18.05693,190m/data=!3m1!1e3)
y tres vistas de junio de 2025 en Google Street View, desde
[la curva](https://www.google.com/maps/@27.713634,-18.0560669,800a,75y,244.31h,88.04t/data=!3m7!1e1!3m5!1ss2GEjiVBA-24vQvCP9N5XA!2e0),
[el porche](https://www.google.com/maps/@27.713676,-18.056443,803a,75y,149.36h,90t/data=!3m7!1e1!3m5!1sUvk7udngcqBy-lCmJWmwSA!2e0)
y [el aparcamiento](https://www.google.com/maps/@27.7135981,-18.0566352,806a,75y,62.23h,90t/data=!3m7!1e1!3m5!1sHr1fN0bXCYabZ72qW4sWkA!2e0).
Ninguna fotografía ni tesela se incorporó al juego.

El [Ayuntamiento de El Pinar](https://www.elpinardeelhierro.es/index.php/es/puntos-de-interes/item/174-parque-cultural-el-julan)
y el [centro de interpretación](https://www.meridianosau.es/centros/centro-de-interpretacion-del-parque-cultural-de-el-julan/)
describen la visita. El [Gobierno de Canarias](https://www3.gobiernodecanarias.org/noticias/hemeroteca/canarias-recupera-yacimiento-arqueologico-julan/)
documenta los contenidos de la exposición. Los nombres de los
conjuntos de grabados y los tipos de motivos proceden de
[Caminos Naturales](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa3-circular).
El dibujo del atril es esquemático y no marca una ruta por el yacimiento.

Las dos salas de El Julan están inspiradas en los temas del centro. Las
vitrinas, el torno, las maquetas, los motivos abstractos y la lámpara de
brazo son diseños originales del juego (GPL-3.0). La distribución,
el mobiliario y la orientación de la puerta son aproximaciones.
El [Parque Rural de Frontera](https://elhierro.travel/espacios-naturales/el-hierro/parque-rural-de-frontera/)
y [Caminos Naturales](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa3-circular)
sirvieron para los textos del conchero, el tagoror y el refugio.
Las piezas del taller son ejercicios de iluminación inventados y no
proponen una traducción de las inscripciones.


Tizón, su retrato, la repisa y la mesa de luz se crearon para CanaryQuest
(GPL-3.0). El juguete de cuerda usa el modelo articulado del lagarto de
Guinea con un pañuelo de tela y una llave de latón. Los tres recorridos,
los sonidos de madera y metal y las hojas del cuaderno son originales.
La iluminación rasante se inspira en la demostración del
[American Southwest Virtual Museum de Northern Arizona University](https://swvirtualmuseum.nau.edu/wp/index.php/national-parks/walnut-canyon-nm/walnut-canyon-rock-images/waca-209-the-twins-petroglyph/209-in-a-different-light/)
y la explicación de [Yale](https://digitalcoffee.yale.edu/visible-light-imaging).
En la maqueta, las cuatro posiciones de la lámpara permiten practicar
con surcos horizontales y verticales. Los dibujos son ficticios.


El cernícalo del barranco de El Julan es un macho adulto modelado y
animado para CanaryQuest (GPL-3.0). La distribución insular se contrastó
con el [Banco de Datos de Biodiversidad de Canarias](https://www.biodiversidadcanarias.es/centinela/especie/V00044/informe#page=1).
La [descripción de SEO/BirdLife](https://seo.org/ave/cernicalo-vulgar/)
orientó el color del manto, la cabeza, la bigotera y el reclamo agudo.
La [ficha de Parques Nacionales](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/garajonay/visita-virtual/fauna/cernicalo.html)
describe la apertura de la cola durante el cernido. El vuelo, el punto de
observación y el remate de piedra son una interpretación jugable.
El reclamo es una frase sintética original. No se incluyen grabaciones.

### Caleta de Sebo y El Río

El puerto, la iglesia, las casas, el jable, las barquillas, los peces
de cerámica, el catamarán y el horizonte se modelaron o dibujaron en
código para CanaryQuest (GPL-3.0). Las distancias están comprimidas.
Los rótulos del recorrido y la disposición de la lonja, los comercios
y el varadero son interpretaciones para el juego. Se reutilizan las
embarcaciones pequeñas del puerto, acreditadas arriba.

- [Puertos Canarios](https://puertoscanarios.es/project/caleta-de-sebo/)
  y la [carta del puerto](https://zaimov.eu/guides/ACG.pdf#page=173)
  orientaron el trazado de los diques y los amarres. El catamarán
  se inspira en la [descripción de Astilleros Gondán](https://gondan.com/es/gondan-entrega-un-nuevo-catamaran-de-grp-lineas-romero/).
- El [estudio de alineaciones de Teguise](https://www.gobiernodecanarias.org/planificacionterritorial/descargas/Vice_Politica_Territorial/SJAP_Urb_ORI/EAEO/25_2023_0613115810_Ordenanza_Caleta_de_Faballo_y_Caleta_del_Sebo_TELP_55/02Memoria_Informaci_n_OPM_AlineacionesyRasantes_7173_2022.pdf#page=112),
  [Visit La Graciosa](https://www.visitlagraciosa.com/caleta-de-sebo/),
  la [guía de Binter](https://www.bintercanarias.com/assets/documents/guides/es/canarias_es.pdf#page=27)
  y la [playa de La Laja](https://www.visitlagraciosa.com/playas-la-graciosa/)
  sirvieron de referencia para las manzanas, la plaza y las barquillas.
- El [IGME](https://info.igme.es/cartografiadigital/datos/magna50/memorias/MMagna1080IV.pdf#page=32)
  explica el origen de la arena. El Geoparque de Lanzarote describe
  las [coladas de Famara](https://geoparquelanzarote.org/geositio/lz02-risco-de-famara/)
  y los [depósitos al pie del acantilado](https://www.geoparquelanzarote.org/wp-content/uploads/rutas/Ruta-El-Jable-visual-v9-final.pdf#page=7).
  Para el recuerdo de las vendedoras se consultaron el
  [camino de los Gracioseros](https://turismolanzarote.com/excursiones/camino-de-los-gracioseros/)
  y [Memoria de La Graciosa](https://memoriadelagraciosa.com/item/8332-vendedoras-de-pescado-de-la-graciosa-iv).

La suela, los granos de jable, los sonidos de las pisadas y el golpe de
los cabos contra el mástil son diseños originales de CanaryQuest (GPL-3.0).
Los sonidos se sintetizan dentro del juego. La duración de las huellas en
la arena es una decisión de animación.

### La barquilla de Felo

Personaje, retrato, aparejos, espuma, sombras del casco y maniobras
originales de CanaryQuest (GPL-3.0). La barquilla usa la falúa articulada
del juego. Los golpes de madera, el agua y los tonos metálicos se
sintetizan en la partida. El
[Ministerio de Agricultura, Pesca y Alimentación](https://www.mapa.gob.es/es/pesca/temas/proteccion-recursos-pesqueros/reservas-marinas-de-espana/isla-graciosa/caracteristicas/)
menciona el cordel entre los aparejos de esta zona. Felo, su historia,
las corrientes y las maniobras entre boyas son ficción. La actividad
consiste en recoger material perdido dentro de la maqueta del puerto.

### El interior de la iglesia del Carmen

La nave, los bancos, los motivos marineros, las tallas y las luces
son modelos y efectos originales de CanaryQuest (GPL-3.0). Se adaptan
la planta, las distancias, los colores y la luz a la visita jugable.
Las referencias permiten reconocer los objetos del templo. No se han
incluido fotos, texturas ni planos de terceros.

- [CanariWiki del Gobierno de Canarias](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Iglesia_de_Nuestra_Se%C3%B1ora_del_Carmen)
  describe la nave única, la barca, la red, el timón, el ancla y la
  pila de agua bendita tallada en piedra volcánica.
- Las fotografías de la [iglesia de La Graciosa](https://lanzaroteparaelmundo.wordpress.com/2012/07/06/iglesia-de-la-graciosa/)
  y la [figura de la Virgen del Carmen en Memoria de Lanzarote](https://memoriadelanzarote.com/item/22164-figura-de-la-virgen-del-carmen)
  orientaron la interpretación del mobiliario y la iconografía.
- [Visit La Graciosa](https://www.visitlagraciosa.com/fiestas-nuestra-senora-del-carmen-la-graciosa-2025/)
  explica el recorrido de la procesión marítima.

### Jameos del Agua, Haría

Modelado, materiales, iluminación del lucernario, animales articulados,
retrato de Nira, animaciones, icono y fondo originales de CanaryQuest
(GPL-3.0). El lago y el tubo se muestran en sección. La escala de los
animales está ampliada, el trazado se acorta y las alturas se adaptan
al paseo. Nira, el cofre y su reflejo son elementos de ficción.

- El [plano del CACT](https://www.centrosturisticos.com/wp-content/uploads/2021/06/Espann%CC%83ol_Jameos-del-Agua_optimizado.pdf#page=1)
  y la [información para visitantes](https://ventaonline.cactlanzarote.com/es/entradas/entrada-jameos-del-agua)
  guían el itinerario y el respeto por la laguna y la piscina.
- La [Fundación César Manrique](https://fcmanrique.org/fcm-obra/jameos-del-agua/?cpg=1)
  explica la intervención, el auditorio y la Casa de los Volcanes.
  La [Casa de la Arquitectura](https://lacasadelaarquitectura.es/recurso/jameos-del-agua/8a647363-a908-451c-9f37-9bfe3bb40aa3)
  sirvió de referencia para las escaleras curvas y los espacios de cal y lava.
- La [ficha de la especie del Gobierno de Canarias](https://www.biodiversidadcanarias.es/centinela/especie/E03581)
  y la [guía del Geoparque](https://www.geoparquelanzarote.org/wp-content/uploads/2016/01/Guia-interpretativa-ecosistemas-anquialinos-ES.pdf#page=232)
  describen la distribución, el caparazón, las pinzas, las patas y los ojos
  sin pigmento del jameíto, *Munidopsis polymorpha*.
- La posición del [tubo](https://mapcarta.com/36093806) y del
  [edificio](https://mapcarta.com/es/W153406280) se contrastó con el punto
  del juego. La consulta del entorno de 150 m no devolvió datos de
  Catastro, Overpass ni IGN. La maqueta es una interpretación propia.
  No se distribuyen imágenes ni ficheros cartográficos externos.

#### A la sombra del lago

Diorama sumergido, grietas, modelo de diatomeas, reflejos, sonidos
sintetizados y dibujo interactivo de Nira originales de CanaryQuest
(GPL-3.0). La forma de las algas y el comportamiento del jameíto se
simplifican. Las tres rutas y las manchas de luz son una representación
imaginaria. El viajero observa desde la orilla.

- El [registro de especies de cuevas marinas](https://www.marinespecies.org/worcs/aphia.php?id=107179&p=taxdetails)
  describe su alimentación, la respuesta a la luz, el refugio entre las
  rocas y la detección de otros individuos con las antenas.
- La [guía de RedPROMAR](https://redpromar.org/storage/documents/pPVldmO1t4Ss2ObWCZpVStBbAWpRFT9moWgV4Djt.pdf#page=10)
  menciona las diatomeas como parte de su dieta. La anatomía se basa
  también en la ficha de Centinela citada arriba.

### Islote de Hilario, Tinajo

Relieve y cielo de los conos, construcción circular, mesas y lámparas,
horno, guagua, personaje, vapor, sonido sintetizado y el reflejo del
frasco originales de CanaryQuest (GPL-3.0). La terraza, sus dos alturas y
la vista de los cráteres son una interpretación de juego a escala reducida.
Nira, la rosa de los vientos y el cambio de color pertenecen al cuento.

- El [catálogo de Tinajo, ficha 62](https://tinajo.es/sites/default/files/documentos/fichas_catalogo_tinajo_julio_2003_comprimido.pdf#page=62)
  y la [Fundación César Manrique](https://fcmanrique.org/fcm-obra/restaurante-el-diablo-timanfaya/?cpg=1)
  documentan la cristalera, el mobiliario y la cúpula abierta del horno.
- Los [Centros de Arte, Cultura y Turismo de Lanzarote](https://cactlanzarote.com/es/visita/montanas-del-fuego)
  describen el horno, las demostraciones y el paisaje. El [Parque Nacional de Timanfaya](https://www.gobiernodecanarias.org/parquesnacionales/timanfaya/visita/rutas/ruta_los_volcanes/)
  y la [guía del MITECO](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/timanfaya/guia-visitante/ruta-volcanes.html)
  sitúan la salida en guagua y explican los dos tipos de colada.
- Se contrastó la posición del [restaurante](https://mapcarta.com/es/N1210415033)
  con la [ficha geológica del IGME](https://info.igme.es/ielig/documentacion/ic/ic1032/documentos/d-ic1032-01.pdf#page=1).
  Se conserva la entrada de la isla. El sondeo de 150 m no obtuvo datos
  de Catastro, Overpass ni IGN. No se incluyen fotografías, mapas ni
  modelos externos.

#### El cuervo del islote

Modelo articulado del cuervo grande (*Corvus corax*), trayectoria y doble
graznido sintetizado originales de CanaryQuest (GPL-3.0). La especie
figura en la [fauna del Parque Nacional de Timanfaya](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/timanfaya/visita-virtual/fauna/cuervo.html).
La [ficha de SEO/BirdLife](https://seo.org/ave/cuervo-grande/) orienta el
pico, los brillos metálicos, el vuelo, la cola en cuña y la voz. Se amplía
el ave para observarla. La percha y el vuelo son de ficción. No se usaron
grabaciones ni imágenes externas.

#### El cuervo de la guagua

Terrenos, coladas plegadas, líquenes, hornito, caldera, carretera,
vuelo, corrientes, sonidos e ilustraciones del billete son obras
originales de CanaryQuest (GPL-3.0). La excursión condensa distancias
y alturas para jugar. El viajero sigue en la guagua. El vuelo del cuervo,
las plumas, los aros y el billete son de ficción.

Las diferencias entre las coladas y los parches claros se apoyan en la
[descripción del parque](https://www.gobiernodecanarias.org/parquesnacionales/timanfaya/visita/rutas/ruta_los_volcanes/)
y la [ficha geológica de las lavas](https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC1013).
La [guía del MITECO](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/timanfaya/guia-visitante/ruta-volcanes.html)
y el [libro del Geoparque, página 51](https://geoparquelanzarote.org/wp-content/uploads/2020/Libro-Geoparque-Lanzarote-fuego-agua-viento.pdf#page=51)
orientan los hitos de la ruta y la formación del Manto de la Virgen.
Solo se han consultado como referencia.

### El Teide · La Rambleta

Relieve, nubes, miradores, pavimentos, estaciones, cables y cabinas
animadas son obras originales de CanaryQuest (GPL-3.0). La maqueta
comprime distancias, pendientes y tiempos. Los carteles son del juego.
No se incluyen fotografías, mapas de terceros ni recorridos de navegación.

La [guía de miradores del parque](https://www.gobiernodecanarias.org/cmsgob1/export/sites/parquesnacionales/recursos/documentos/teide/GUIA-MIRADORES.pdf#page=2)
orienta la altura y la vista de Ucanca. Los paisajes del norte y del oeste
se basan en las descripciones de [La Fortaleza](https://www.volcanoteide.com/es/teleferico_del_teide/prepara_tu_visita)
y del [camino de Pico Viejo](https://blog.volcanoteide.com/es/como-es-el-sendero-del-teide-al-mirador-de-pico-viejo).
La [historia del teleférico](https://www.volcanoteide.com/es/teleferico_del_teide/la_historia_del_teleferico)
describe el tendido y las dos cabinas. Referencia visual de la estación
y los colores del vehículo en [Turismo de Tenerife](https://www.webtenerife.it/cosa-visitare/parco-nazionale-teide/teleferica-teide/).

Para orientar el eje del teleférico y situar los ramales del paseo se
contrastaron cuatro posiciones en Mapcarta, con datos de
[© colaboradores de OpenStreetMap (ODbL)](https://www.openstreetmap.org/copyright).
Se consultaron [La Rambleta](https://mapcarta.com/es/W227708235),
[estación base](https://mapcarta.com/es/W28523198),
[La Fortaleza](https://mapcarta.com/es/W227697093) y
[Pico Viejo](https://mapcarta.com/es/W227697374). La consulta automática
a Catastro, IGN y Overpass no tuvo conexión. Las formas y los caminos se
han trazado a mano.

#### La brújula de las siete luces

Mesa, mecanismos, figuras y notas de bronce originales de CanaryQuest
(GPL-3.0). La brújula es un juguete inventado para enlazar los siete
encargos de la aventura. La alusión a Guayota y Magec procede de la
leyenda recogida en la [historia del Parque Nacional del Teide](https://www.gobiernodecanarias.org/parquesnacionales/teide/el_parque/historia/)
y la [ficha del Ministerio](https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/teide/historia.html).

#### El sol de madera

Las tres galerías de juguete, el disco con la pinta de Rosa, las
campanas, los escarabajos de ceniza, los braseros y el acompañamiento
musical son creaciones originales de CanaryQuest (GPL-3.0). La fragua
y los puentes que responden a la música forman parte de la fantasía de
la brújula. Los escarabajos son juguetes de cuerda. El disco toma el
motivo de ocho rayos del taller de Betancuria. Las ondas y la lava se
generan en tiempo real. No se usaron grabaciones ni texturas externas.

#### El corazón del Teide

La figura de Guayota, el rosetón, los saltos del viajero, el retrato
del espíritu de la montaña y las voces de percusión y cuerda son
originales de CanaryQuest (GPL-3.0). La brújula representa un cuento
inventado para la aventura. En la [versión del Parque Nacional](https://www.gobiernodecanarias.org/parquesnacionales/teide/el_parque/historia/),
Achamán libera a Magec y cubre la boca del volcán con el Pan de Azúcar.
La conversación de la revancha alude a [la sombra triangular del Teide](https://www.iac.es/es/divulgacion/noticias/la-superluna-de-marzo-despedira-al-invierno-junto-la-sombra-del-teide)
según el Instituto de Astrofísica de Canarias.

#### Pardelas de El Golfo

El modelo articulado, el vuelo, las fachadas desde el mar y los
controles de recorrido son originales de CanaryQuest (GPL-3.0).
La silueta, la envergadura, el pico y el plumaje toman como referencia
la ficha de la [pardela cenicienta atlántica de SEO/BirdLife](https://seo.org/ave/pardela-cenicienta-atlantica/).
El [Cabildo de El Hierro](https://www.elhierro.es/es/cabildo-de-el-hierro-inicia-la-campana-de-atencion-la-pardela-cenicienta-2023)
documenta su presencia en la isla. El itinerario de las aves es una
recreación para observar el litoral. La vista desde el mar conserva
la escala reducida del sendero. La [Reserva de los Roques de Salmor](https://elhierro.travel/espacios-naturales/el-hierro/reserva-natural-integral-de-roques-de-salmor/)
queda fuera del trayecto.


#### De Las Puntas al mirador de los Roques de Salmor

La costa, los estratos, los muebles y las vistas son originales de
CanaryQuest (GPL-3.0). La planta se orientó con [Google Maps](https://www.google.com/maps/@27.7983777,-17.9902787,380m/data=!3m1!1e3)
y se consultaron en Street View de julio de 2012 [la marquesina de guagua](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7971479,-17.9909311&heading=283&pitch=0)
y [la explanada con postes, bancos y picón](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7971479,-17.9909311&heading=14&pitch=2).
El juego acorta las distancias y representa solo el arranque del camino
hacia El Cantadal. No incorpora imágenes ni datos de navegación de Google.

Las siluetas y las bajas siguen la descripción del [documento informativo
de la reserva](https://www.idecanarias.es/resources/PLA_ENP_URB/EH/AD/H-02_Roques_de_Salmor/1002/TIP/pd_rni_rsal_mi.pdf)
de IDECanarias, pp. 5 y 6. El relato se apoya en las páginas de turismo
de El Hierro sobre [la reserva natural integral](https://elhierro.travel/espacios-naturales/el-hierro/reserva-natural-integral-de-roques-de-salmor/)
y [el regreso del lagarto gigante al Roque Chico](https://elhierro.travel/experiencias/un-paseo-por-la-fauna-endemica-de-el-hierro/).
El viajero observa desde la costa.


#### Tres vuelos de Salmor

Los modelos de petrel y paíño, las animaciones, el visor, la lámina
y el sonido de obturador son originales de CanaryQuest (GPL-3.0).
El repertorio procede del [documento informativo de la reserva](https://www.idecanarias.es/resources/PLA_ENP_URB/EH/AD/H-02_Roques_de_Salmor/1002/TIP/pd_rni_rsal_mi.pdf#page=9)
y la [ficha de Caminos Naturales](https://caminosnaturales.es/es/red-de-caminos-naturales/poi-detalle/ID.07.03.15.05/8d9ba82d-8a75-45e6-afb3-f2f8c960c2e4).
Las proporciones, el plumaje y la manera de volar se basan en las
fichas de SEO/BirdLife sobre la [pardela cenicienta atlántica](https://seo.org/ave/pardela-cenicienta-atlantica/),
el [petrel de Bulwer](https://seo.org/ave/petrel-de-bulwer/) y el
[paíño europeo](https://seo.org/ave/paino-europeo/). La secuencia de
avistamientos es ficticia y se ralentiza para facilitar el seguimiento.
Solo se guardan instantes de la animación. El juego no accede a la cámara.

#### Calle Mayor de Triana y plaza de Stagno

Maqueta, comercios, letras, cielo, pavimento, movimientos y código originales de
CanaryQuest (GPL-3.0). La [guía de modernismo de Las Palmas](https://lpavisit.com/wp-content/uploads/2025/12/8_Guia-Nestor-modernismo_compressed.pdf)
describe los números 76 a 82, el balcón de esquina, los mocárabes,
los pináculos y los huecos bulbosos. El trazado toma como referencias la
[calle Mayor](https://lpavisit.com/atractivo/calle-triana/), la
[rosa de terrazo](https://www.sagulpa.com/img/rutas-bicicleta/20/20.pdf#page=11)
y la [ubicación del teatro](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Teatro_P%C3%A9rez_Gald%C3%B3s).
Para las tres alturas del Pérez Galdós y el frente de la plaza se consultaron
la [Fundación](https://auditorioteatrolaspalmasgc.es/arquitectura/2),
el [catálogo municipal](https://sit.laspalmasgc.es/pgo_2012/firmado/modificaciones/PLANEA_DESARROLLO/PEP_VT/VOL%203_CATALOGO/VT_Catalogo_Vol_II.pdf#page=63)
y una [vista desde Stagno](https://www.matkaopas.org/laspalmas/perez-galdos-teatteri/).

Se acortan las manzanas y se ensancha el paso al teatro. El mobiliario,
los colores, el dibujo de la rosa, los comercios y los vecinos son interpretaciones.
La maqueta se dibuja en el juego sin incluir las imágenes de las fuentes.

#### Parque de San Telmo

Edificios, árboles y aves articuladas originales de CanaryQuest (GPL-3.0).
Composición a escala de paseo basada en la [reseña del parque y del antiguo muelle](https://lpavisit.com/atractivo/parque-de-san-telmo/),
la [Banda Municipal](https://www.laspalmasgc.es/opencms/es/areas-tematicas/parques-y-jardines/parques-urbanos/) y los
[ficus del parque](https://lpgcsostenible.laspalmasgc.es/wp-content/uploads/2025/02/Catalogo_arboles_LPGC.pdf#page=486).
La maqueta conserva la posición del café al noroeste y deja espacio
para pasar entre las mesas. La cubierta, las caras largas y cortas y
la decoración vegetal toman como referencia la
[ficha del quiosco de Massanet](https://repositorio.icdcultural.org/artes-decorativas-bd/quiosco-plaza-de-san-telmo)
y la [descripción de CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Kiosco_Modernista_del_Parque_de_San_Telmo).
El frente de la ermita sigue la [ficha VT-218 del catálogo municipal](https://www.laspalmasgc.es/export/sites/laspalmasgc/.galleries/documentos-urbanismo/DOC.3_VT_Catalogo_Vol_III.pdf#page=38).
El paso de las palomas se inspira en las [fases de movimiento de la cabeza](https://pubmed.ncbi.nlm.nih.gov/10667977/).
Los ornamentos, el mobiliario y el vuelo se han interpretado para el juego.

#### El tranvía de Triana

Calle, tren, personajes, animaciones, rótulos, sonidos y código originales de
CanaryQuest (GPL-3.0). La línea inició el servicio de vapor en 1890. El modelo
lleva dos ejes acoplados y arrastra tres coches. El empleado que recorre a pie
la vía aparece en una postal de Triana impresa hacia 1901 o 1902. Esta medida
fue temporal. Véase [Carlos Teixidor Cadenas en Vía Libre, pp. 53 y 54](https://vialibre-ffe.com/pdf/11079_pdf_03.pdf#page=2).
Para el paso de la calle Mayor al parque y la continuación hacia el puerto
se consultó el [itinerario recogido en Spanish Railway](https://www.spanishrailway.com/5881/).
Se han acortado las distancias. Las tres paradas, los comercios, el carro
de flores, las señales y la conducción son una interpretación para el juego.

#### Santa Ana, el Espíritu Santo y el Pilar Nuevo

Modelos, jardines, ornamentos, animación de las fuentes y código originales de
CanaryQuest (GPL-3.0). Se conservan el trazado y la escala de la maqueta de
Vegueta. El paseo se contrastó con la [ruta del Cabildo](https://www.grancanaria.com/turismo/serviciosmultimedia/audioguias/las-palmas-de-gran-canaria/ruta-vegueta/),
la [guía histórica municipal](https://www.laspalmasgc.es/es/la-ciudad/rutas-por-la-ciudad/la-ciudad-historica/)
y las fichas de [Santa Ana](https://lpavisit.com/atractivo/plaza-de-santa-ana/),
[las Casas Consistoriales](https://lpavisit.com/atractivo/casas-consistoriales/)
y [el Pilar Nuevo](https://lpavisit.com/atractivo/plaza-del-pilar-nuevo/).

La posición de los canes, el hierro colado y su acabado verde siguen el
[inventario de Mapping Canarias](https://mappingcanarias.com/las-palmas-de-gran-canaria/mapa/grupo-escultorico-de-los-perros-de-la-plaza-santa-ana).
Se alternan cuatro siluetas inspiradas en el [catálogo de fundición](https://e-monumen.net/monumen/chiens-perros-8-vegueta-las-palmas-de-gran-canaria/).
La talla, los giros y el orden de las parejas son interpretaciones.
Para el templete de la [catedral](https://mappingcanarias.com/las-palmas-de-gran-canaria/mapa/catedral-de-santa-ana),
la celosía del [Palacio Episcopal](https://mappingcanarias.com/las-palmas-de-gran-canaria/mapa/palacio-episcopal)
y la forja de la [Casa Regental](https://mappingcanarias.com/las-palmas-de-gran-canaria/mapa/casa-regental)
se consultaron sus fichas de arquitectura. Para la calle del Castillo,
véase el [estudio sobre los balcones de madera](https://revistas.grancanaria.com/index.php/aea/article/download/1048/1040#page=25).

La pila circular y sus dos escalones se basan en el
[plan especial de Vegueta y Triana, ficha 08](https://www.laspalmasgc.es/export/sites/laspalmasgc/.galleries/documentos-urbanismo/DOC.2_VT_Mem_Inf_Vol2_med_amb.pdf#page=118).
Para la portada de piedra verde de la Casa de Colón y el jardín del templete se consultó
[Turismo de Gran Canaria](https://www.grancanaria.com/turismo/isla-de-gran-canaria/municipios-de-gran-canaria/las-palmas-de-gran-canaria/recorrervegueta/).
La disposición de la vegetación y el caudal de las fuentes se han adaptado al paseo.

La ronda de los canes es un sueño inventado para el juego. Lumbre,
Sombra, sus movimientos, los cuatro patios de juguete y la chapa son
diseños propios. Las acequias y los mecanismos son ficticios. El sonido
se sintetiza a partir de ondas y ruido, sin grabaciones externas.

Las variantes de Chispa en los paseos y los mapas reutilizan las figuras
y la postura de reposo propias del juego. Los ocho fotogramas de trote
por aspecto, el pañuelo y la cola se dibujan en el lienzo de Phaser.

### Teror, de la plaza a la calle Real

Diseño y modelado propios, con la licencia del proyecto. El trazado
es una maqueta girada y abreviada. Los bancales, la orientación de
las casas, la secuencia de escaparates, los rótulos y el horizonte
de medianías son interpretaciones. Se consultaron las descripciones
del Ayuntamiento de Teror sobre [las calles y plazas](https://teror.es/calles-y-plazas/),
[las casas históricas](https://teror.es/casas-historicas/),
[la Casa de los Henríquez](https://teror.es/casa-de-los-henriquez/)
y [la Casa de los Patronos](https://teror.es/casa-de-los-patronos/).
Las dos tallas del portal son alusiones sencillas a los escudos.

El sillón y las tijeras evocan la [antigua barbería de José Quesada](https://teror.es/2016-03-02-10-09-15/).
El escaparate de embutidos combina las dos variedades descritas en
[Productos típicos](https://teror.es/productos-tipicos/) y en la visita
de [Turismo de Gran Canaria](https://www.grancanaria.com/blog/es/article/teror-tiene-un-sabor-especial/).
La tienda es ficticia. No se han incorporado fotografías o grabaciones.

La fachada sigue el [inventario municipal](https://teror.es/wp-content/uploads/2010/03/Inventario%20servicios%20comunitarios%20y%20espacios%20libres.pdf#page=21)
y la [historia de la basílica](https://teror.es/basilica-del-pino/).
Para la silueta de la Torre Amarilla se consultó el [estudio de arquitectura canaria](https://www.gobiernodecanarias.org/cmsweb/export/sites/educacion/web/_galerias/descargas/contenidos_canarios/hacultartcan4.pdf#page=55).
Las voces de horas y cuartos, sus tamaños relativos y las tres
campanas de la torre se basan en el [inventario de campanas](https://campanasdemexico.com/torrepdf.php?numer=4973#page=1).
Los timbres son síntesis propia. Las notas y el ritmo del reloj
son de juego. El adorno del pilar evoca la [Cruz Verde](https://fiestadelpino.teror.es/historia-6/)
junto al [laurel de Indias](https://turismo.teror.es/que-ver/).

La [plaza Teresa de Bolívar](https://teror.es/calles-y-plazas/), de
Néstor Álamo y Santiago Santana, se interpreta con sus dos bancos, la
hornacina del pino y el pilar de piedra amarilla. Referencias para los
escudos de los bancos y la fuente en la [memoria del casco histórico](https://www.gobiernodecanarias.org/planificacionterritorial/descargas/Vice_Politica_Territorial/SJAP_Urb_ORI/EAEO/2022_37892_PEPCH_TEROR/DIFU_ENTREGA_firmado/02_DOCUMENTO_BORRADOR/MEM_BORRADOR.pdf#page=86)
y para las formas de la taza y la verja en [vistas de la plaza](https://www.tripadvisor.es/Attraction_Review-g1189139-d10136888-Reviews-Plaza_Teresa_de_Bolivar-Teror_Gran_Canaria_Canary_Islands.html).
Las tallas, los surtidores y las conexiones a pie son recreaciones.

La visita de una alpispa a la fuente es ficticia. La especie figura en
el [inventario de Teror](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/GC/Tror/532/TIP/pgo_tror_mi01/pgo_tror_mi01.pdf#page=62).
Plumaje, movimiento de la cola y caza de insectos basados en las
descripciones de [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Alpispa),
[Centinela](https://www.biodiversidadcanarias.es/centinela/especie/V00081)
y [Avifauna canaria](https://www.cabildofuer.es/documentos/Patrimonio_cultural/libros/avifauna_canaria_2.pdf#page=35).
Modelo y animación propios a escala ampliada, con la licencia del juego.

La [Alameda Pío XII](https://teror.es/calles-y-plazas/) y el
[Palacio Episcopal](https://teror.es/palacio-episcopal/) se recrean a
escala de paseo. La portada con escudo y el jardín porticado se inspiran
en las [vistas del palacio](https://www.fotopaises.com/foto/palacio-episcopal-teror-espana-668782)
y en el [proyecto de restauración](https://fiestadelpino.teror.es/wp-content/uploads/2019/02/1977.pdf#page=19).
La [Casa de la Cultura](https://teror.es/casa-de-la-cultura/) ocupa parte
del recinto. El Ayuntamiento documenta la Cruz del Siglo y la esfera
antigua en el patio. Para el paseo se han reunido los tres patios en un
solo jardín y se ha inventado un atajo a Osorio. La numeración, la aguja
de luz y la respuesta a los dos bronces son licencias del juego.
Geometría, ornamentación y animación propias, bajo la licencia del proyecto.

La jornada del [mercadillo dominical de Teror](https://teror.es/mercadillo-de-teror/)
se inspira en los oficios y alimentos descritos por el Ayuntamiento en
[Productos típicos](https://teror.es/productos-tipicos/) y el
[Rincón del Agricultor](https://teror.es/2018-04-18-09-38-38/).
Saro, Toño y Dori son personajes ficticios. El juego reúne en la Alameda
tres puestos representativos del mercado que se extiende por el casco.
Mesas, mercancías, rótulos y animaciones de creación propia, con la
licencia del proyecto.

La caja de Saro y su feria nocturna son un juguete ficticio del mercadillo.
Escenarios de plataformas, taracea, modelos de madera, animación y efectos
de sonido sintetizados para «Domingo de cuerda» son creaciones propias
bajo la licencia del proyecto.

El horno de Maruca es un obrador ficticio de la calle Real. El Ayuntamiento
de Teror documenta el [pan de leña, los dulces y el chorizo blanco y colorado](https://teror.es/productos-tipicos/).
La solera y la bóveda se inspiran en la [descripción de los hornos artesanales de Canarias](https://www.tbn.es/templates/images/documents/33_1.pdf#page=30).
En el plato del mostrador hay [truchas de batata](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Trucha_de_Batata).
El parentesco con Toño, la casa y el relato son inventados. La hornada
se condensa en unos segundos. Decorado, personaje y animación de creación
propia, con la licencia del proyecto.

## Candelaria y Joapira

La posición relativa de la [iglesia](https://mapcarta.com/es/W308728682),
el [campanario](https://mapcarta.com/es/W150678315) y el
[terrero](https://mapcarta.com/es/W135425351) se consultó en Mapcarta,
[© colaboradores de OpenStreetMap (ODbL)](https://www.openstreetmap.org/copyright).
Como referencia visual se usaron [Google Maps](https://www.google.com/maps/@27.7555,-18.0015,190m/data=!3m1!1e3)
y Street View de junio de 2025 desde [El Congreso](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.75550,-18.00133&heading=248&pitch=7),
[la HI-1](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.75512,-18.00145&heading=328&pitch=7)
y [El Hoyo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.75512,-18.00188&heading=350&pitch=7).
Las imágenes consultadas no se incorporan al juego. La orientación sigue
el eje de la iglesia. Las distancias, las gradas, los peldaños y las
fincas del valle se han adaptado a la escala del paseo.

Turismo de La Frontera describe las [tres naves de Candelaria](https://lafronteraturismo.com/iglesia-de-candelaria)
y la [construcción del campanario](https://lafronteraturismo.com/campanario-de-jopira).
Turismo insular documenta la [escalera de piedra](https://elhierro.travel/museos-y-visitas-de-interes/el-hierro/campanario-de-joapira/).
Para la grada en media luna y los círculos de cal, véanse la
[ficha del Ramón Méndez](https://www.meridianosau.es/ruta-de-la-serie-temporadas/terrero-de-lucha-ramon-mendez-la-frontera-t1-t2/)
y las [reglas de la Federación de Lucha Canaria](https://fedluchacanaria.com/archivos/reglasDeporteLuchaCanaria.pdf#page=2).
El vuelo, la maqueta, su postal y el repique sintetizado son de creación
propia y se distribuyen con la licencia del proyecto. El ritmo es inventado.

El saludo, la definición de caída y la ayuda para levantarse en
**Dos en la arena** se basan en las reglas primera y segunda de la
[Federación de Lucha Canaria](https://fedluchacanaria.com/archivos/reglasDeporteLuchaCanaria.pdf#page=2).
Los [ejercicios escolares de equilibrio](https://www.gobiernodecanarias.org/cmsgob1/export/sites/educacion/web/.content/publicaciones/archivos/documento/unidades_didactica_lucha_canaria.pdf#page=43)
sirvieron de referencia para plantear una actividad cooperativa.
Las tres series y las huellas móviles se inventaron para el juego.
Dácil y Yaiza son personajes ficticios. Modelos articulados, vestuario,
banderín, animación y efectos sonoros de creación propia, distribuidos
con la licencia del proyecto.

## De Caleta de Sebo a Pedro Barba

El orden de las calas, el pozo artesiano de la Caleta del Aguardiente,
las tres caleras y el aljibe siguen la [ruta 4 del OAPN](https://www.miteco.gob.es/content/dam/miteco/es/parques-nacionales-oapn/centros-fincas/graciosa/lgra_folleto_ruta_04_tcm30-281436.pdf#page=2).
La [memoria del Parque Natural del Archipiélago Chinijo](https://www.idecanarias.es/resources/PLA_ENP_URB/LZ/AD/L-02_Arhipielago_Chinijo/1006/TIP/prug_pn_achi_mi.pdf#page=144)
documenta las 17 construcciones y los jardines, las [dos escaleras,
la bajamar y la piscina del dique](https://www.idecanarias.es/resources/PLA_ENP_URB/LZ/AD/L-02_Arhipielago_Chinijo/1006/TIP/prug_pn_achi_mi.pdf#page=147) y la
[antigua escuela](https://www.idecanarias.es/resources/PLA_ENP_URB/LZ/AD/L-02_Arhipielago_Chinijo/1006/TIP/prug_pn_achi_mi.pdf#page=200). Para la evolución del caserío,
[Universidad de La Laguna](https://riull.ull.es/xmlui/bitstream/handle/915/792/Apuntes%20para%20el%20debate%20en%20torno%20a%20la%20tragedia%20de%20los%20comunes.pdf?isAllowed=y&sequence=1#page=125) y
[Turismo de Canarias](https://www.holaislascanarias.com/experiencias/lo-que-no-te-puedes-perder-de-la-graciosa/). Para el contraste entre
los afloramientos y el jable, [memoria geológica del IGME](https://info.igme.es/cartografiadigital/datos/magna50/memorias/MMagna1080IV.pdf#page=31).

El trazado es una interpretación a escala de juego con distancias
acortadas. El importador no obtuvo huellas de Catastro, IGN ni OSM.
La distribución de parcelas, el mural, las plantas, la forma del pozo
y la evolución de la marea son recreaciones. La maqueta, su postal,
las animaciones y los sonidos se distribuyen con la licencia del proyecto.
El paseo no sirve de guía para recorrer el litoral real.


## El agua y el jable

La maqueta se juega junto al aljibe de Pedro Barba. Recrea de forma
libre un episodio de las aguadas de **Caleta de Sebo**. Al quemar matos
para producir cal, las arenas avanzaron sobre los canales que recogían
agua de lluvia. Lo recoge la [investigación de la Universidad de La
Laguna](https://riull.ull.es/xmlui/bitstream/handle/915/792/Apuntes%20para%20el%20debate%20en%20torno%20a%20la%20tragedia%20de%20los%20comunes.pdf?isAllowed=y&sequence=1#page=125).
El trazado de los canales, las macetas y el jarrillo son invenciones del
juego. Los modelos, el dibujo del cuaderno, la animación y los sonidos
sintetizados son originales y se publican con la licencia del proyecto.

### Charco Azul y Los Mimbres · La Frontera

El nombre de Los Mimbres y la posición de las dos pozas proceden de
[La Frontera](https://lafronteraturismo.com/el-charco-azul). La referencia para el arco, las tarimas y las
escaleras es la [guía insular](https://elhierro.travel/piscinas-naturales/el-hierro/charco-azul/). El [mirador astronómico](https://lafronteraturismo.com/la-frontera-starlight/miradores-starlight/mirador-astronomico-charco-azul)
cuenta con una lama dirigida hacia la Polar. En el paseo la posición de la Polar
es aproximada y las otras estrellas son decorativas. Para la
orientación se consultó la [guía de la NASA](https://science.nasa.gov/solar-system/skywatching/what-is-the-north-star-and-how-do-you-find-it/).
En la carta giratoria se proyectan 19 estrellas con coordenadas J2000
y magnitudes visuales aproximadas del [catálogo de la UAI](https://iauarchive.eso.org/public/themes/naming_stars/)
y de TheSkyLive para [ε](https://theskylive.com/sky/stars/epsilon-ursae-minoris-star),
[ζ](https://theskylive.com/sky/stars/zeta-ursae-minoris-star) y [η de la Osa Menor](https://theskylive.com/sky/stars/eta-ursae-minoris-star)
y [γ de Casiopea](https://theskylive.com/sky/stars/gamma-cassiopeiae-star).
La regla sigue la [pista de las dos guías](https://earthsky.org/brightest-stars/polaris-the-present-day-north-star/).
El giro sigue el [día sidéreo](https://aa.usno.navy.mil/data/siderealtime).
La hora inicial se escogió para el juego. La carta omite la precesión
y la refracción. Las motas del fondo, la costa, la embarcación, los
instrumentos y los efectos de sonido son creaciones originales bajo la
licencia del proyecto.

La explicación de los prismas sigue al [IGME en El Hierro](https://info.igme.es/ielig/LIGInfo.aspx?Codigo=IC7021).
El [cesto de mano de Andrés Chávez Cabrera](https://cesteriacanariavadm.blogspot.com/2024/06/de-mimbre-y-cana-una-colaboracion-de-d_01025985382.html)
sirvió de referencia para el fondo cuadrado, la pared a dos con haces
de mimbre y luego caña, las puntas hacia dentro y el asa forrada.
La actividad reduce el número de varas y de vueltas para hacer
visibles los cruces. Nisa, su banco y sus diálogos son ficticios.
La cesta, la animación del tejido, el personaje y los sonidos se
crearon para el juego y se distribuyen bajo la licencia del proyecto.

Se consultaron visualmente el final de la [calle Charco Azul](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7610883,-18.0383296&heading=284)
en Street View de junio de 2025 y la [vista desde la orilla](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7619609,-18.0398441&heading=54)
de Ronan Jameson en Google Maps de noviembre de 2016. Se han acortado
y ensanchado los accesos para el paseo. Todo el relieve, el agua,
la vegetación, la maqueta, los sonidos y la postal son creaciones del
juego bajo la licencia del proyecto. No se incluyen imágenes, teselas,
texturas ni modelos extraídos de esas páginas.

## El Sabinar y La Dehesa

Se tomó como referencia la [ficha de la sabina de El Hierro](https://valconmac2.eu/asmacs/asmac-052-la-sabina-de-el-hierro/)
para la proporción del árbol, el tocón y el efecto del alisio. La
[ruta de Los Reyes a El Sabinar](https://www3.gobiernodecanarias.org/medusa/ecoescuela/recursosdigitales/files/formidable/6/cd-04-0000015-recorrido-elhierro.pdf)
describe los muros y las señales del sendero. La [ficha de SEO/BirdLife](https://seo.org/ave/bisbita-caminero/)
orientó el plumaje, la búsqueda de insectos y el reclamo del caminero.

Se consultaron el [claro en Google Maps](https://www.google.com/maps/@27.74886,-18.12698,190m/data=!3m1!1e3)
y las vistas de Adrian Candela de julio de 2018 desde el
[este](https://www.google.com/maps/@27.7489693,-18.127024,3a,75y,198.71h,65.18t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgID45OCx2gE!2e10!3e11)
y el [norte del cordón](https://www.google.com/maps/@27.7490402,-18.1270766,3a,75y,190.24h,82.44t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgID45NCUYQ!2e10!3e11).
La pista se ha acortado y el relieve, el mirador y el tamaño del ave
se han adaptado al paseo. El modelo, la vegetación, la animación,
los sonidos sintetizados y la postal son originales del juego bajo la
licencia del proyecto. No se incorporan fotos, grabaciones ni teselas.

En «A ras de hierba» el menú del caminero sigue la ficha de SEO/BirdLife.
El tamaño, el color, la respuesta a las pisadas y los tiempos de salto
de los insectos se han adaptado al juego. Los prados, las figuras
articuladas, el mecanismo de cuerda y sus sonidos sintetizados son
originales de CanaryQuest y se distribuyen con la licencia del proyecto.

## Santuario de Los Reyes

La descripción de la fachada, el campanario y la tradición de los pastores
se contrastó con [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Santuario_Insular_de_Nuestra_Virgen_de_Los_Reyes)
y [Turismo de La Frontera](https://lafronteraturismo.com/ermita-de-los-reyes).
Para la Cueva del Caracol y el relevo de Sabinosa se consultaron la
[etapa de Orchilla](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa4-gr)
y el [Camino de la Virgen](https://elhierro.travel/senderismo/el-hierro/camino-de-la-virgen/).

Se estudiaron el [recinto en Google Maps](https://www.google.com/maps/@27.73047,-18.12056,190m/data=!3m1!1e3),
la [HI-506](https://www.google.com/maps/@27.7297937,-18.1210738,698a,75y,37.61h,95.94t/data=!3m7!1e1!3m5!1sJulkOsOVjFJLN6Iqh91I0w!2e0)
y el [camino del corral](https://www.google.com/maps/@27.7303287,-18.1207718,707a,75y,86.79h,90t/data=!3m7!1e1!3m5!1s1a6D89jzPBoZWbk4mpXA1Q!2e0)
en Street View y las fotos del [patio por Francisco J Pichardo](https://www.google.com/maps/@27.7300582,-18.1207631,3a,75y,57.16h,110.98t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgIC04te1qAE!2e10!3e11),
la [cueva por Rita Hernández Monzón](https://www.google.com/maps/place/Cueva+del+Caracol/@27.7309089,-18.1210939,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIC-k4fCew!2e10!3e12)
y la [piedra por DJ Santi Rubio](https://www.google.com/maps/place/Piedra+de+los+Regidores/@27.7313074,-18.1182062,3a,75y,90t/data=!3m8!1e2!3m6!1sCIABIhAZPLXCF1mybwR-eco9EH1_!2e10!3e12).
El recorrido conserva la orientación de la nave y acorta las distancias
entre los desvíos. El relieve, la afinación de las campanas y la vegetación
son interpretaciones. Modelos, sonidos sintetizados y postal originales
bajo la licencia del proyecto. No se incorporan fotos ni teselas.

En el interior se siguieron las proporciones, el desnivel y las cuatro
hornacinas que describe el [inventario del paisaje cultural de la Virgen de los Reyes](https://www.gobiernodecanarias.org/boc/2022/112/007.html).
Para los bancos, la cubierta y el color del retablo se consultó la
[panorámica de Juan Luis Monsalve de septiembre de 2019](https://www.google.com/maps/@27.7299785,-18.1206591,3a,75y,52.4h,98.52t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgIC0ws7bNQ!2e10!3e11).
El [Obispado de Tenerife](https://comunicacionobispadodetenerife.blogspot.com/2010/09/)
documenta la reposición del retablo y el aprovechamiento de piezas de tea.
La luz a distintas horas, las tallas y el mobiliario son recreaciones
originales del juego bajo la licencia del proyecto.

Para el tabobo se consultaron la [ficha de Centinela para Canarias](https://www.biodiversidadcanarias.es/centinela/especie/V00015?lang=es),
los [nombres locales en CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Abubilla)
y la [descripción de la abubilla de SEO/BirdLife](https://seo.org/ave/abubilla-comun/).
Se ha ampliado su tamaño para ver las franjas de las alas y la cresta.
La visita a las campanas es una escena inventada. Modelo, animación y
reclamo sintetizado originales bajo la licencia del proyecto.

## Mirador de La Peña

El edificio de Guarazoca es obra de César Manrique. Para situar los
dos pisos se consultaron la [declaración de Bien de Interés Cultural](https://www.gobiernodecanarias.org/boc/2001/039/013.html)
y el [reportaje del Colegio de Aparejadores y Arquitectos Técnicos de Tenerife](https://www.coaat-tfe.com/images/boletin/bol07.pdf#page=12)
sobre el salón y su reforma. La ficha del [drago de CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Drago_%28Dracaena_draco_subsp._draco%29)
describe su ramificación.

Se contrastaron el [trazado en Google Maps](https://www.google.com/maps/@27.8070226,-17.9808216,95m/data=!3m1!1e3)
y la [llegada por carretera en Street View](https://www.google.com/maps/@27.8074136,-17.9806439,651a,75y,231.32h,90t/data=!3m7!1e1!3m5!1sLsAH7v5gMZ_0LIi-CXsePw!2e0)
con las panorámicas de [Ronan Jameson](https://www.google.com/maps/@27.807078,-17.980853,3a,75y,187.58h,79.09t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgICEq_i7mwE!2e10!3e11),
[Alberto José Mozo Sanz](https://www.google.com/maps/@27.8069187,-17.9807609,3a,75y,123.74h,77.58t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgICErOv6zwE!2e10!3e11)
y [Adrian Candela](https://www.google.com/maps/@27.8066915,-17.9807608,3a,75y,14.16h,92.87t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgID45JDSKQ!2e10!3e11).
La escala de la costa se comprime para reconocer el hotel desde el
pretil. Las pendientes, fincas, senderos, vehículos y el enlace directo
con Las Puntas son interpretaciones del juego. Maqueta, texturas y
postal originales bajo la licencia del proyecto. No se distribuyen
fotos, panorámicas ni teselas de mapa.

La visita al restaurante toma como referencia la escalera, el salón,
los materiales y la iluminación que recogen las fuentes anteriores.
Se consultaron también el [reportaje de Guía Repsol](https://www.guiarepsol.com/content/repsol-guia/es/home/viajar/vamos-de-excursion/mirador-pena-el-hierro.html)
y la [visita de El Giróscopo](https://elgiroscopo.es/cesar-manrique-el-hierro-mirador-de-la-pena-canarias/).
El relieve cerámico del lagarto es un diseño propio. El mobiliario,
las dimensiones interiores, la barra de repostería y Dácil son una
recreación para el juego. La [ficha de la quesadilla de El Hierro en CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Quesadilla_de_El_Hierro)
describe sus ingredientes y su forma. Modelos y texturas originales
bajo la licencia del proyecto.

**Las flores de Dácil** sigue la ficha anterior y el testimonio de
la familia de [Adrián Gutiérrez e Hijas en Cámaras de Comercio de Canarias](https://artsandculture.google.com/story/quesadillas-adri%C3%A1n-guti%C3%A9rrez-e-hijas-camaras-de-comercio-de-canarias/0wWRmfPc9EQwNA?hl=es).
La [Universidad de La Laguna](https://periodismo.ull.es/quesadillas-herrenas-un-dulce-que-representa-la-gastronomia-de-la-isla/)
describe también la producción en Guarazoca. Son licencias del juego
las tres vueltas del molino, la bandeja giratoria, los tiempos, los
avisos y la caja de regalo. No se pretende reproducir la receta de un
obrador concreto. Utensilios, comida, dibujo del hotel y muestras de
sonido originales bajo la licencia del proyecto.

**El ojo del cernícalo** reutiliza el macho articulado de El Julan.
El [inventario de fauna de Los Roquillos y Las Puntas](https://www.gobiernodecanarias.org/boc/2024/133/006.html)
cita la subespecie canaria. Para el cernido se consultaron la
[ficha de SEO/BirdLife](https://seo.org/ave/cernicalo-vulgar/) y las
[observaciones de vuelo de Videler y Groenewold](https://research.rug.nl/en/publications/field-measurements-of-hanging-flight-aerodynamics-in-the-kestrel-/).
La ruta de cuatro corrientes, la corona de hojas y la veleta son
invenciones de CanaryQuest. Las rachas y las notas se sintetizan en el
juego. Maqueta y sonido originales bajo la licencia del proyecto.

**La merienda del muelle** enlaza las quesadillas de La Peña con las
dos curvas de Las Puntas. El [restaurante de Puntagrande](https://hotelpuntagrande.com/es/dining/)
menciona quesos artesanos en su cocina. El encargo, la amistad entre
Dácil y Yaiza y el regalo de papel son una historia de ficción.
La bandeja, las animaciones de reparto, el plegado, el broche animado,
los reflejos de las alas y las muestras de sonido son originales de
CanaryQuest, bajo la licencia del proyecto.


**Pozo de la Salud**. Se consultaron [Google Maps](https://www.google.com/maps/@27.7564686,-18.1042245,95m/data=!3m1!1e3)
y [Street View en Casa Rosa](https://www.google.com/maps/@27.7563176,-18.1040977,3a,75y,99.39h,90t/data=!3m1!1e1)
para situar el balneario, las casas, la bajada al pozo y las puntas de lava.
El [tramo 15 del Camino Natural de El Hierro](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa15-circular)
describe el descenso de Sabinosa y el origen del pozo. El [estudio del
litoral del Gobierno de Canarias](https://www.gobiernodecanarias.org/medioambiente/descargas/Biodiversidad/documentos-interes/olitora_pozodelasalud.pdf#page=93)
recoge el relato de las coplas (pp. 93–94) y el inventario del horno y el
lavadero (pp. 108–109). Se recrean junto a la calle, sin indicar su estado
o ubicación actual. Se acortaron las distancias para el paseo. La maqueta,
las texturas de piedra, la animación y la postal son obras originales bajo
la licencia del proyecto. Ninguna imagen de los mapas se incluye en el juego.


**La fonda del viento**. El patio y sus huéspedes son imaginarios. La casa
se abre junto a Casa Rosa y evoca el relato de las coplas del estudio
citado arriba. [Rincones del Atlántico](https://www.rinconesdelatlantico.es/num6/lector.php?id=226)
recoge la tradición musical de Sabinosa en el entorno del pozo.
[Los instrumentos musicales tradicionales de El Hierro](https://www.bienmesabe.org/noticia/2013/Marzo/los-instrumentos-musicales-tradicionales-elemento-esencial-de-la-identidad-herrena-i)
describe cómo se sujetaba y tocaba el tambor en los bailes de casa. El
contraste entre un golpe y una pareja seguida se inspira en la descripción
de la meda en [Cantos y bailes herreños](https://www.bienmesabe.org/noticia/2014/octubre/dona-valentina-la-de-sabinosa-cantos-y-bailes-herrenos-folklore-de-las-islas-canarias).
Nela es un personaje de ficción. El modelo, los grabados, la copla,
las animaciones y los sonidos sintetizados son originales de CanaryQuest
y se publican bajo la licencia del proyecto.


**La respuesta de la fonda**. La alternancia de canto y tambor de Sabinosa
inspira el juego de pregunta y respuesta. Sus cuatro patrones, tempos y
cadencias son composiciones para el juego. La tablilla, las fichas, el
tambor de viaje, la copla y los sonidos se han creado para CanaryQuest
y comparten la licencia del proyecto.


**Cala de Tacorón**. La curva de la carretera y la bajada al quiosco
se han acortado para recorrerlas a pie. El trazado se inspira en la
[vista aérea](https://www.google.com/maps/@27.6708154,-18.0262773,190m/data=!3m1!1e3)
y las vistas de Street View del [mirador](https://www.google.com/maps/@27.6746448,-18.0247159,120a,75y,296.66h,79.12t/data=!3m7!1e1!3m5!1sgSDEvZGH2OYrIRD-ULRwew!2e0)
y el [acceso al quiosco](https://www.google.com/maps/@27.6717019,-18.0262325,23a,75y,228.11h,82.82t/data=!3m7!1e1!3m5!1stN5euyQDzSTY1YjtoVzcCQ!2e0)
de Google Maps (junio de 2025). También se consultaron las panorámicas
de J. M. Cano (febrero de 2014) y G. Rizzetto (mayo de 2017) para
los sombrajos y el borde de la colada. No se incorporan imágenes de
estos servicios. Referencias de [Turismo de El Hierro](https://elhierro.travel/piscinas-naturales/el-hierro/tacoron/),
[Caminos Naturales](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa4-circular)
y el [IGME, memoria de la hoja de La Restinga](https://info.igme.es/cartografiadigital/datos/magna50/memorias/MMagna1108IN.pdf#page=54).
El [guelde](https://www.fishipedia.es/pez/atherina-presbyter) figura entre
las especies del [Mar de las Calmas](https://www.miteco.gob.es/content/dam/miteco/es/parques-nacionales-oapn/participacion-publica/acuerdo-mar-de-las-calmas/Propuesta_declaracion_PN_Mar_de_las_Calmas_29072024.pdf#page=48).
El paso del cardumen junto a la escalerilla es una escena imaginada.
La maqueta, los materiales, las animaciones y la postal de la cala son
obras propias de CanaryQuest bajo la licencia del proyecto.


**El guincho de Tacorón**. El [plan de El Pinar, p. 42](https://www.idecanarias.es/resources/PLA_ENP_URB/URB_PLA/EH/Pina/PGO/TIP/pgo-epi-die-mi/pgo-epi-die-mi-01.pdf#page=42)
recoge el vuelo del águila pescadora sobre este tramo de costa.
El adulto, las alas y las fases del picado se basan en las descripciones
de [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Guincho),
[Centinela](https://www.biodiversidadcanarias.es/centinela/especie/V00037),
[SEO/BirdLife](https://seo.org/ave/aguila-pescadora/) y la
[guía de identificación en vuelo](https://internatura.org/guias/rapaces/ph/ON_MIRAR-Aguila_pescadora.pdf).
El encuentro con los gueldes es ficticio. El ave articulada, el movimiento,
la espuma y el sonido de la zambullida son originales de CanaryQuest
y comparten la licencia del proyecto.

**Dos cintas de plata**. La forma y el destello de los gueldes siguen
la [ficha de Atherina presbyter](https://turismo.santander.es/inventario-litoral/Atherina-presbyter).
La separación del banco se inspira en una [maniobra de evasión colectiva
estudiada en otros peces](https://pmc.ncbi.nlm.nih.gov/articles/PMC11603345/).
La disposición de los bajones y los encuentros bajo el guincho se inventaron
para el juego. La ensenada, la luz animada, los peces, el carrillón y sus
sonidos son originales de CanaryQuest, bajo la licencia del proyecto.

**La Caleta, paseo de poniente**. Además del trazado PNOA se consultaron
la [vista aérea de las piscinas](https://www.google.com/maps/@27.80061,-17.8874952,95m/data=!3m1!1e3)
y la [panorámica de Adrian Candela de 2018 en Street View](https://www.google.com/maps/@27.8003667,-17.887815,3a,75y,156.78h,67.09t/data=!3m8!1e1!3m6!1sCIHM0ogKEICAgID45NCUEQ!2e10!3e11).
La escalinata, los pretiles y la pasarela se adaptaron al tamaño del viajero.
El corte de la playa es una recreación ampliada de los materiales y restos
que describe el [IGME, ficha IC7018](https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC7018).
No indica dónde se encuentran los fósiles. Para las formas de los modelos
se consultaron [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Lapa_negra),
[el manual de especies del Cabildo de Gran Canaria](https://descargas.grancanaria.com/sectorprimario/pesca/gcmegusta2021/manuales/aplica-peces.pdf#page=47)
y [la descripción del género Cidaris de Educarm](https://servicios.educarm.es/paleontologia/cidaris.htm).
La roca, las conchas, el relieve, el paseo y el movimiento del agua son
originales de CanaryQuest, bajo la licencia del proyecto. No se incluyen
imágenes de los servicios consultados.


**Luz entre los charcos y Ventana de lava**. Se representan tres momentos
a partir del corte descrito por el [IGME en La Caleta](https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC7018).
La maqueta muestra el nivel relativo del mar. Las alturas y los intervalos
se han comprimido. Las plataformas y los espejos del puzle son imaginarios.
Los animales de la orilla se inspiran en la [descripción de La Caleta
del Ayuntamiento de Valverde](https://aytovalverde.org/ayuntamiento/el-municipio/).
Modelos, animaciones, sonidos, agua y lava originales de CanaryQuest,
bajo la licencia del proyecto.

**Puerto de La Estaca**. Se consultó la [vista aérea de Google Maps](https://www.google.com/maps/@27.785,-17.90175,760m/data=!3m1!1e3)
para orientar las dársenas. En Google Street View se observaron
[la marquesina de la estación](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.785959,-17.9007581&heading=103),
[las casas del risco](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7856738,-17.9027875&heading=318),
[las escaleras del Varadero](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7843657,-17.9043181&heading=74)
y [los relieves del espaldón](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7844421,-17.9007608&heading=45).
Visita de referencia del 20 de diciembre de 2026. La geometría, los rótulos,
las animaciones y la postal son obra original de CanaryQuest, bajo la
licencia del proyecto. No se distribuyen mapas ni imágenes de esos servicios.

Para el trazado se usaron la [descripción de los muelles en el BOE](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2015-7346),
la [estación de pasajeros](https://www.puertosdetenerife.org/negocio/terminales-de-pasajeros/)
y la [relación de balizas de la Autoridad Portuaria](https://www.puertosdetenerife.org/wp-content/uploads/2026/02/Puertos2024-.pdf#page=96).
El Cabildo documenta [el homenaje a Mundi](https://www.elhierro.es/es/el-hierro-rinde-homenaje-raimundo-sanchez)
y [las plataformas de baño](https://www.elhierro.es/es/finalizan-los-trabajos-de-mantenimiento-de-las-instalaciones-flotantes-del-puerto-de-la-estaca).
La placa se interpreta en la entrada. El ancla y el cartel de 1960
son recursos del juego para recordar [el atraque del Ciudad de Mahón](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa2-gr).
Se ha acortado el dique y el paso por [la calle García Escámez](https://caminosnaturales.es/es/red-de-caminos-naturales/camino-detalle/sector-canario/hierro/etapa8-circular).
Los carteles de la subida permiten saltar los tramos de monte.

**Estación marítima de La Estaca**. La distribución entre el vestíbulo
y el pabellón de la cafetería procede de la [Autoridad Portuaria](https://www.puertosdetenerife.org/negocio/terminales-de-pasajeros/).
Los [servicios de la terminal](https://www.fredolsen.es/es/terminal-valverde)
y la [receta de quesadillas del Cabildo](https://elhierro.travel/gastronomia-herrena/)
inspiran los detalles. La cinta, los prismáticos, la escalera y la exposición
son recreaciones del juego. Se condensan los edificios y las vistas para
que se puedan recorrer a pie. El baúl recuerda los [testimonios del puerto](https://www.eldiario.es/canariasahora/elhierroahora/isla/estaca-puerto-pasado-futuro_1_2151492.html).
La maqueta combina esos recuerdos de distintas épocas con la [primera escala
del Viera y Clavijo](https://www.trasmeships.es/los-buques/viera-y-clavijo/).
En «A remo al correíllo» se inventaron el viaje, los bajos y las maniobras
de carga. El recuerdo abre la máquina de triple expansión bajo el casco.
El tamaño relativo de los cilindros se inspira en los diámetros de la
ficha del buque (419, 686 y 1007 mm). La transmisión está simplificada.
Escenario, modelos, texturas, animaciones y sonidos originales de CanaryQuest,
bajo la licencia del proyecto.


**Árbol Garoé, Valverde**. Se consultaron el 20 de diciembre de 2026 la
[vista aérea de Google Maps](https://www.google.com/maps/@27.7961184,-17.9424456,190m/data=!3m1!1e3)
y las panorámicas públicas de Street View del [patio y la tienda](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDqjeGjXQ&heading=122),
[el recodo](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDqjdH8Og&heading=45),
[la bajada](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDqjeGjLQ&heading=144),
[las dos tarimas](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICcsNPVxwE&heading=31),
[el tronco](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIC6vZbspwE&heading=73)
y [la vista desde los bancos](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDq7ZPZYg&heading=11).
Se han acortado el acceso y la cuesta. La posición de los animales,
la escala de las hojas y el mobiliario se adaptan al paseo. El modelo,
las texturas, las animaciones, el sonido sintetizado y la postal en WebP
son originales de CanaryQuest, bajo la licencia del proyecto. Ningún
píxel de las imágenes de referencia forma parte del juego.

La historia del [Árbol Santo](https://www.meridianosau.es/centros/el-garoe-arbol-santo/)
y el [til actual](https://elhierro.travel/museos-y-visitas-de-interes/el-hierro/arbol-garoe/)
se han contrastado con el [Instituto de Estudios Hispánicos de Canarias](https://iehcan.com/wp-content/uploads/2014/11/4-Sanchez-2014.pdf#page=13).
La [ficha del IGME](https://info.igme.es/ielig/LIGInfo.aspx?Codigo=IC7020)
explica la infiltración y la circulación del agua sobre un paleosuelo.
Esa descripción inspira «El viaje de una gota». El corte del barranco es
un esquema. Los saltos, los poros comunicados y las tres gotas por tramo
son recursos del juego. La hoja, las orugas, los fondos, la roca, los
efectos de agua, los sonidos y el frasco de la «Nube de Ventejís» se
generan en el juego con código original y comparten su licencia.
Para la flora y la fauna se consultaron el [plan de Ventejís](https://www.gobiernodecanarias.org/planificacionterritorial/descargas/EENN/EL_HIERRO/H_06_PP_ventejis/Aprobacion_Definitiva/DocumentoInformativo.pdf#page=29)
y las fichas del [til](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Tilo),
el [herrerillo herreño](https://www.biodiversidadcanarias.es/centinela/especie/V00068/informe#page=1)
y la [ranita meridional](https://www3.gobiernodecanarias.org/aplicaciones/redexos/especies/1456).

## Timijiraque

El trazado sigue la [vista aérea de la cala](https://www.google.com/maps/@27.7703757,-17.9147646,190m/data=!3m1!1e3)
y las vistas públicas de [la salida del túnel](https://www.google.com/maps/@27.7707497,-17.9147441,3a,75y,57h,90t/data=!3m1!1e1)
y [la plaza y el paso de peatones](https://www.google.com/maps/@27.7699518,-17.9149154,3a,75y,339h,90t/data=!3m1!1e1)
de Google Street View de junio de 2025. El paseo en tres niveles se
contrastó con la esfera de Julio Martinez Cano tomada desde la arena en
febrero de 2014. La escena acorta distancias y simplifica los desniveles.
La geometría, los materiales, las animaciones, el sonido sintetizado y
la postal en WebP son obra original de CanaryQuest y comparten su licencia.
No se incluyen fotos, teselas ni modelos de esas fuentes.

El [Ayuntamiento de Valverde](https://aytovalverde.org/ayuntamiento/el-municipio/)
identifica en la boca del túnel «Te esperaré siempre», de Julio Nieto.
La figura de aros verdes representa el punto de encuentro. Las antiguas
salinas apenas se conservan. Nora y su maqueta de la plaza son ficción.
Las bombas proceden de la [descripción de las salinas herreñas](https://www.scielo.br/j/tem/a/q4kLNJGwYYPt8n83K4hFrrH/?lang=es).
«El agua que sube» sigue el recorrido descrito desde el mar al estanque,
al cocedero y a los tajos. Para la evaporación y la recogida se consultó
[Marino y las salinas](https://www3.gobiernodecanarias.org/medusa/ecoescuela/ensenaspatrimonio/files/2024/05/salinas_fuerteventura_v7.pdf#page=12),
del Gobierno de Canarias. La evaporación se acelera. Los corchos, las
ruedas y la disposición de los cuatro tajos se inventaron para el juego.
El molino de juguete se inspira en la bomba de viento de las salinas de
Punta Grande, en El Golfo, construidas en 1680. Su biela y su base son
un diseño libre. En el camino del Hotel Puntagrande a la ermita, la
mesa con el molino y la cenefa de olas son una parada ficticia para
probar el mecanismo. Modelos, animaciones y sonidos sintetizados
originales bajo la licencia del proyecto.

Para la arena y las lavas se consultaron la [ficha de la playa](https://elhierro.travel/playas/el-hierro/playa-de-timijiraque/)
y el [corte geológico de Tiñor del IGME](https://info.igme.es/ielig/LIGInfo.aspx?Codigo=IC7017).
El [Cabildo](https://www.elhierro.es/es/paisaje-protegido-de-timijiraque)
y el [plan del paisaje protegido](https://www.idecanarias.es/resources/PLA_ENP_URB/EH/AD/H-07_Timijiraque/1005/TIP/pe_pp_timi_mi.pdf#page=24)
describen la vegetación y la fauna. Referencias para los animales
del paseo en las fichas del [vencejo unicolor](https://seo.org/ave/vencejo-unicolor/)
y del [lagarto de El Hierro](https://www.vertebradosibericos.org/reptiles/identificacion/galcaeid.html).


### El Bajón, La Restinga

Las dos cumbres, la depresión y las especies de «Rizo y las dos cumbres»
se inspiran en [Turismo de El Hierro](https://elhierro.travel/puntos-de-inmersion/el-hierro/el-bajon/)
y en la [descripción de los bajones del Mar de las Calmas del MITECO, pp. 46 y 47](https://www.miteco.gob.es/content/dam/miteco/es/parques-nacionales-oapn/participacion-publica/acuerdo-mar-de-las-calmas/Propuesta_declaracion_PN_Mar_de_las_Calmas_29072024.pdf#page=46).
Para el aspecto de los animales se consultaron la ficha del [murión](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Muri%C3%B3n),
la del [chopón](https://fish-commercial-names.ec.europa.eu/fish-names/species/kyphosus-sectatrix_es)
y la [guía del Gobierno de Canarias, mero](https://www.gobiernodecanarias.org/medioambiente/descargas/Cofinanciacion-europea/PLANIFICACION_BLOQUE_B/Guia-visual-sp-litoral-RBA.pdf#page=132).
El relieve y las corrientes están simplificados para el juego. Rizo,
los amarres, la sonda y la campana son ficticios. Modelos, animaciones,
efectos de luz y sonidos sintetizados originales bajo la licencia del proyecto.

## Roque de la Bonanza y Las Playas

Referencias de situación y forma del túnel, curva de la HI-2, señales
y perfil de la costa en [Google Maps](https://www.google.com/maps/@27.7298296,-17.9419133,190m/data=!3m1!1e3)
y [Street View](https://www.google.com/maps/@27.7305285,-17.9417723,3a,75y,144.93h,90t).
Se consultaron las vistas de junio de 2025 y la panorámica de Adrián
Candela de julio de 2018 desde el mirador. Los recorridos están
comprimidos. La franja peatonal ampliada, los bancos y los carteles
del juego son ficticios. El ramal antiguo queda fuera del paseo.

El [IGME](https://info.igme.es/ielig/LIGInfo.aspx?codigo=IC7010) describe
las coladas y los diques de la bahía. Para el relieve del roque se
consultaron [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Roque_de_Bonanza)
y la [ficha de Turismo de El Hierro](https://elhierro.travel/puntos-de-inmersion/el-hierro/roque-de-la-bonanza/).
El [documento informativo del Monumento Natural de Las Playas](https://www.idecanarias.es/resources/PLA_ENP_URB/EH/AD/H-05_Las_Playas/111/TIP/nc_mn_play_mi.pdf#page=19)
recoge la presencia del charrán común. Se consultaron las fichas del
[charrán de SEO/BirdLife](https://seo.org/ave/charran-comun/) y de la
[irama del Jardín del Drago](https://www.aytolalaguna.es/servicios/medio-ambiente/guia-botanica-del-jardin-del-drago/Tabaibal-Cardonal/Schizogyne-sericea/index.html).
La maqueta, la postal tomada de ella, la animación y los efectos
sintetizados son originales y se distribuyen bajo la licencia del
proyecto. No se incluyen fotografías ni cartografía de terceros.


El vuelo de plata reutiliza el charrán articulado y el relieve del paseo.
El doble cruce es una licencia de la aventura. La peana de cuerda,
el banco de peces, el agua, el cielo y los sonidos se crearon para el
juego y se publican con la licencia del proyecto.


### El merendero de Las Playas

Como referencias del entorno se consultaron [la vista aérea de Google Maps](https://www.google.com/maps/@27.7288959,-17.9491205,190m/data=!3m1!1e3)
y [la parada de la HI-2 en Street View, junio de 2025](https://www.google.com/maps/@27.7291632,-17.949094,3a,75y,144.01h,69.83t).
La parte baja se inspira en las panorámicas de [Felipe Lorenzo desde la pasarela, noviembre de 2018](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.728657,-17.9486878&heading=330.87&pitch=-5.71)
y [Ayoze Sánchez Silva en los callaos, agosto de 2016](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=27.7287174,-17.9494157&heading=332.37&pitch=15.44).
La escena acorta distancias y recrea el mobiliario de aquellas vistas.
La maqueta, las figuras, el dibujo de la bajada, el cuaderno, la postal y
los sonidos son originales y se publican con la licencia del proyecto.
El juego prescinde de las imágenes y servicios de Google.

Dara y su cuento son ficticios. [Turismo insular](https://elhierro.travel/municipios/valverde/)
describe la Biblioplaya. El [censo de aves acuáticas invernantes de 2021](https://www.gobiernodecanarias.org/medioambiente/descargas/Biodiversidad/conservacion_especies/fauna/vertebrada/avifauna/acuaticas/Censo_Aves_%20Acuaticas_%20Invernantes%202021.pdf#page=37)
documenta el vuelvepiedras en la isla. El encuentro en esta playa es
imaginario. La anatomía, el plumaje y el uso del pico como palanca se
basan en [SEO/BirdLife](https://seo.org/ave/vuelvepiedras-comun/).
