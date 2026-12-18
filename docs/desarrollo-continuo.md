# Desarrollo continuo

## Recorridos jugables

- **Puerto de Mogán**. Barranco propio, bancales, caserío, playa y espigón.
  Las siete primeras casas tienen plantas, objetos o talleres propios. Nina,
  Mila e Inés dan pistas. La lonja, los tres rombos y el cuenco guardan cada paso
  en `oficios`. Tomás pide hielo y una red y sale a faenar. Sigue la lancha
  a Agaete. Lidia enseña a lanzar y controlar la tensión del sedal, también
  por turnos. El catalejo se entrega una sola vez. Las gaviotas se posan en
  los norayes y levantan el vuelo al acercarse el viajero.
- **Maspalomas**. El pastor descubre el rastro. Se llama con E a la cabra más
  cercana. Se guarda el identificador de Tiled de cada una. Se mantienen los
  contadores v1 y el paso interno «derrotar» al dejar paso al cangrejo.
  Las cabras vuelven al bebedero con su pelaje. Escalera del mirador despejada.
- **Garajonay**. Entre niebla, hojas y helechos, la turqué se adelanta por
  la baranda y se posa en el til. Ada enseña dos vuelos y el tercero se juega
  en el bosque. Cada aro se guarda. «Sin prisa» permite volar por turnos.
  Las partidas v1 que ya pasaron las dos lecciones pueden llegar directamente.
- **Betancuria**. Al otro lado del puente está el taller de Rosa. Su mesa
  permite enrollar la pleita, orientar la pinta y marcar ambas caras.
  Se guardan los rombos y las fases en `pleita` y un único calco en el
  inventario. Se conserva el acceso al Camino del malpaís.
- **La Caleta**. Los tres vasos tienen fondo, escalas y reflejos junto
  al empedrado del solárium. Dos golpes de ola rompen en el pretil, salvo
  con movimiento reducido. Se verificaron 881 puntos mediante rayos y se
  protegieron las aristas donde el viajero podía pisar el agua.
  El Horno conecta por la acera y el paso de cebra con el aparcamiento.
  La vista hacia el mar reúne los tres vasos. Comprobados 106.408 puntos
  en la calle y la subida táctil desde el solárium en cuatro formatos.
  El paseo de la curva blanca está despejado hasta la plaza. Ajustados
  los peldaños, las escalas metálicas y las rampas del mirador y la cancha.
  Se revisaron 538.767 puntos y 320 recorridos de los ocho rincones.
  Toca la azotea verde de la caseta para mirar hacia las piscinas. Desde el
  solárium se ven tres palmeras y la jardinera pequeña de los verodes.
  Las frondas se mecen desde el cogollo. Con movimiento reducido se paran
  y los miradores cambian de vista sin barrido. Los siete peldaños del
  oeste quedan a la vista de perfil hasta que los cubre el agua.
  En «Aves de bajamar» se observa desde el paseo cómo levantan el vuelo
  el andarríos y el vuelvepiedras. Acercar, girar y cambiar de vista
  conserva el paseo al volver. Gaviotas en la azotea y la barandilla.
  Se repitieron 396 recorridos y dos ciclos de oleaje en cuatro formatos.
- **La Restinga**. El marcador de la carta se sitúa en el puerto. Desde
  el dique se ven las casas escalonadas bajo el cono y los lajiales.
  El velero deja libre la llegada. El paseo alto se recorre en ambos
  sentidos. Desde el vial inferior se ven los barquitos de papel.
  Tres pantalanes, nueve cabos a los cascos y tres bajadas a la orilla.
  La arena recoge la pisada de cada bota y la rejilla activa el lavapiés.
  En la avenida hay una travesía despejada entre las dos hileras de coches.
  El centro de buceo se distingue por su fachada azul. Se probaron las
  nueve puertas a cuatro tamaños y 160.417 apoyos del puerto.
  La plaza de Pancho y el muelle se unen por una senda sobre la colada.
  El primer plano permite rodear el mero. Las dos gaviotas despegan
  del pretil y del noray. Se probaron 483 rutas tras abrir el bucle.
  Naira presta la cámara para buscar tres peces en la bocana. En `fotosub`
  se guarda cada encuadre y el instante. La pared deja abrir cada toma.
  Se comprobó el zoom en cuatro formatos, la carga desde la portada, la
  repetición con el álbum previo y la liberación tras 20 reaperturas.
- **Las Puntas**. El Hotel Puntagrande se elige con ese nombre y conserva
  la clave `frontera`. Se toca su fachada para llegar a la escalera o la
  señal para caminar hasta La Maceta. El paso lateral conduce al pescante.
  El horizonte, la bruma y las sombras siguen al viajero por El Golfo.
  Ida, vuelta y selección táctil simuladas en cuatro formatos.
- **El pescante**. La falúa se descarga en tres viajes. Con oleaje se
  calcula la inercia del gancho. «Sin prisa» permite moverlo por pasos.
  Solo se guarda cada bulto al tocar el suelo. Se probaron 20 aperturas,
  el regreso desde la portada y la entrega única del manifiesto.
- **La Maceta**. Las tres piscinas se alcanzan por el sendero o desde
  Lugares. La partida v1 conserva en `escala` la entrada alternativa al
  llegar a los charcos. Se probaron la vuelta y «Continuar» en la portada.
  Se verificaron 1.137 puntos de agua y 873 de suelo. Se puede iniciar
  y detener la caminata en ambas direcciones. La partida cambia de extremo
  al entrar en la explanada, incluso por el desvío del mirador al pescante.
- **Sendero litoral**. Ocho tarimas táctiles, lavaderos, finca, arco,
  prismas de basalto y cinco gaviotas. El perfil en `sendero-plano.ts`
  gobierna tanto el terreno como las colisiones. Se probaron los 32
  toques, 240 recorridos, 5.572 apoyos y las doce paradas intermedias.

- **Las Puntas**. Se puede tocar la marquesina y la ermita triangular.
  La hoja de acero descubre la pila al acercarse. Se ajustó la fila de
  patios tras comprobar la visibilidad desde la acera en vertical.
  Se probaron cuatro tamaños, movimiento reducido y 27.267 apoyos.

## Navegación, costa y comprobaciones

- La carta de las islas y Lugares comparten relieve, selector y escalas.
  Se probaron las 39 entradas en siete tamaños, el acceso desde la portada,
  las flechas, la vuelta a la posición del mapa 2D y la partida guardada
  en La Maceta. El cierre detiene también el último fotograma de la vista.
  El selector se sitúa debajo de las acciones y cede el foco al paseo al
  elegir destino. Los tres juegos sobre el lienzo restauran el botón de origen.

- La marcha usa pasos cortos, apoyo de pies y carrera con Mayús o «Correr».
  Rutas y alturas respetan el mismo margen de 1 cm. Se protegieron las
  escaleras de Agaete, La Puntilla y el mirador de Maspalomas. La cámara
  sigue la altura y recorta fachadas. El puntero distingue puentes y rampas.
- Las gaviotas se desvanecen por separado si rozan la cámara. Se repitió
  el cruce ante la rompiente de La Caleta y se probaron cuatro formatos
  y tres distancias en cinco costas, con y sin movimiento reducido.
- El agua de 23 lugares sigue los contornos de la costa y los cascos.
  El mapa de 512 KiB se libera al salir. En Agaete en reposo la actualización
  de sombras pasó de 415 a 47 veces en 600 fotogramas simulados.
  El mar abierto toma su color del punto de unión con la pintura del
  horizonte. Se compararon 828 muestras del día a la noche en las 23 costas.
- Simulaciones con Phaser y Three.js en memoria. Se recorrieron 38 lugares,
  las 84 casas anteriores al taller, 1.257 rutas a cuatro ritmos, 804 rutas
  de cámara en cuatro formatos y los encargos desde la portada hasta el til.
  En el taller se probaron cuatro formatos táctiles y 18 cierres y reaperturas.
- Cada ruta usa una cuadrícula de medio metro y solo comprueba los cortes
  cercanos. Se compararon los puntos exactos de las 1.257 rutas anteriores
  y 73.170 cotas en 37 lugares. Se conserva el orden al elegir caminos.
- Las vistas por software no sustituyen al navegador. Quedan pendientes
  el recorte de fachadas, las capas de controles, la escucha y el rendimiento
  real en móvil. El renderizador de prueba de macOS dejó huecos en triángulos
  grandes, también en un plano de prueba. Se subdividió el horizonte solo
  en la simulación.

## Prioridades

- Dar el control de las aves en la bajamar y seguir ampliando El Hierro.
  Contrastar la costa, la piscina natural y el caserío de El Tamaduste.
- Ofrecer una vía pacífica en 3D para el cuarto paso del queso. Mejorar
  las palmeras del valle y continuar con el observatorio y La Graciosa.
