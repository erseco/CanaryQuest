# Desarrollo continuo

## Puerto de Mogán

- El barranco y los bancales sustituyen la repetición del horizonte de costa en
  Mogán. El caserío, los frutales y las matas se apoyan en una ladera continua.
  Se revisaron seis encuadres con una simulación de la cámara y la geometría.
- En «La pesca del día», Tomás pide hielo y una red. La lonja, los tres rombos
  y el cuenco del alfar guardan los pasos válidos en `oficios`. Se puede practicar
  sin repetir premios. Se conservan los cuatro pasos v1 y la pesca de Lidia.
- En la simulación sin WebGL pasaron la misión en orden, el trabajo por adelantado
  y una partida v1 a mitad del encargo. Se montaron 38 lugares y se entró y salió
  de 84 casas. Son pruebas de navegación y estado, pendientes de contraste visual.
- Al cerrar la despedida Tomás se marcha en un pesquero propio. La lancha a
  Agaete sigue disponible. Con movimiento reducido se omite la animación.
  En la simulación se probó también reanudar la pesca de Lidia al identificar
  el pez, conservarlo o soltarlo y recibir un único catalejo.
- Las siete primeras casas tienen plantas, objetos o talleres propios. Nina, Mila e
  Inés dan pistas. Se probaron sus mesas y salidas con eventos de puntero en cuatro
  formatos, incluida la lonja en vertical. Falta validar en navegador los controles
  superpuestos, el regreso al segundo canal y el sonido silenciado.

- Las gaviotas pliegan las alas, planean y viran. En Mogán se posan en el
  muelle y el espigón, y levantan el vuelo si se acerca el viajero. Con
  movimiento reducido quedan solo las posadas. El barco de línea se ha
  separado del noray y lleva dos cabos.

- Lidia enseña ahora a lanzar y controlar la tensión en el agua de la maqueta.
  «Sin prisa» permite recoger y aflojar por turnos. Un lance interrumpido vuelve
  al espigón. Se mantienen los pasos de identificación, elección y viaje a
  Agaete. Se probaron en la simulación 25 cierres y reaperturas, el botón de
  pausa, la pérdida del puntero, ambas elecciones y el catalejo único.

## Maspalomas

- Hablar con el pastor descubre el rastro en la misma visita. Se guarda cada
  rescate con el identificador de Tiled. Las partidas v1 con contador siguen
  funcionando. Se probaron los seis órdenes de rescate y la repetición de eventos.
- E llama a la cabra más cercana. Tras reunir las tres hay que dejar sitio al
  cangrejo. El paso interno «derrotar» se mantiene por compatibilidad. Se vuelve
  al cartel al salir y al mapa de la isla si falló la apertura del 3D.
- Cada cabra vuelve al bebedero con el mismo pelaje. Se ha despejado la escalera
  del mirador y el pastor espera en lo alto. La arena se dibuja una vez por
  partida en una textura de 480 × 352 y se reutiliza al volver.
- Con Phaser 4.3.0, Canvas y Arcade en un DOM simulado se probó el recorrido
  desde la portada por Mogán y las dunas hasta el símbolo. La vista 3D usó
  Three.js 0.187.0 sin WebGL. Quedan pendientes el navegador, el rendimiento
  en móvil y el sonido. GitHub Actions pasó lint, las 234 pruebas y el build.

## Caminos y desniveles

- En Orchilla, una posición a 5 mm del borde era válida a pie, pero la ruta
  de vuelta quedaba vacía y la altura caía de 3,2 a 0. La ruta y la altura
  usan ahora el mismo margen de 1 cm que la marcha. Las rampas se limitan a
  sus extremos. Se probaron 1.513 puntos de borde y 1.206 rutas.

- Se han protegido los accesos laterales de Agaete, La Puntilla y el mirador
  de Maspalomas. En la simulación de 1.206 rutas a cuatro ritmos no hubo
  atascos ni saltos de más de 60 cm entre muestras separadas hasta 6 cm.

- El viajero anda o corre con Mayús o el botón «Correr». La zancada depende
  del desplazamiento tras las colisiones. Las suelas se han comprobado en 480
  poses y las rutas se repitieron a cuatro ritmos corriendo. El viajero usa 14
  mallas, incluida la mochila, los ojos y los dos brazos articulados.

- La cámara se centra al llegar, sigue la altura y se levanta ante una duna.
  En vertical se salía del encuadre en 53 de 440 puntos. Se comprobaron los
  440 y 804 rutas en cuatro formatos con el nuevo seguimiento. El puntero
  intersecta rampas, puentes y arena. En Chipude se probó el toque a la cima
  y en el paso estrecho, en Maspalomas por las escaleras.

- En 76 de las 804 rutas a 390 × 844 una casa se interponía. El recorte deja
  ver al viajero y el toque ignora las fachadas recortadas. El cartel de la
  lancha se levanta por encima de su cabeza. Se comprobaron cuatro formatos,
  incluida la entrada al patio por detrás de la lonja y la salida a Agaete.
- Al simular la escena con el renderizador por software de macOS se vieron
  huecos en triángulos grandes, también en un plano de prueba aislado. Para
  revisar el reflejo se subdividió el horizonte solo en la simulación.
  Queda pendiente contrastar en WebGL el recorte, el agua y su coste en móvil.

## Costa

- En 23 lugares el agua sigue los contornos de la costa y los cascos. El mar
  se ondula sobre una malla de 40 × 40. Al salir se libera el mapa de 512 KiB.
  En Agaete, con el viajero quieto, las sombras se actualizaron 47 veces en
  600 fotogramas simulados, frente a las 415 anteriores.
- La playa de Mogán tiene arena mojada y escolleras fuera del último paso.
  Se revisaron las dos orillas en la simulación y se repitieron la pesca, la
  lancha y el rescate desde la portada.

## Garajonay

- La turqué se adelanta por las barandas y se posa en una rama del til.
  La niebla y las hojas se detienen con movimiento reducido. Ada mira al
  viajero y señala el cuaderno. La cámara sigue al viajero entre las copas.
- Se revisaron las dos explanadas y el sendero en simulación. Se probaron
  los cambios de dirección del ave y se repitieron 1.206 rutas a cuatro ritmos.

- Ada abre un cuaderno en 3D con dos vuelos. El tercero se juega junto al
  til. Cada aro se guarda. En «Sin prisa» se vuela por turnos. Se conserva
  la llegada directa de las partidas v1 que ya pasaron las dos lecciones.
- En la simulación se probaron arrastre en cuatro formatos, teclado, pausa,
  16 cierres, las dos lecciones y el regreso al til, la entrega del símbolo
  y el repaso. La salida de audio se simuló con el reloj de Web Audio.
  Quedan pendientes en navegador la escucha y los controles superpuestos.

## Próximos recorridos

- Revisar el viento y la silueta de las palmeras.
- Betancuria y el queso majorero. Seguir con el Roque de los Muchachos,
  La Restinga y La Graciosa.
