# Un paseo en grupo

La sala reúne de dos a nueve personas en un mismo paseo 3D. Cada una juega
desde su dispositivo y conserva sus misiones y su aspecto. Se puede jugar en el sitio estático o en la instalación del centro.
Las salas de ambos modos son independientes.

## Invitar a alguien

En la portada, **Jugar en grupo** abre el último pueblo guardado o Puerto
de Mogán. Para elegir otro, entra en él y usa **Menú → Jugar en grupo**.
Quien crea la sala puede leer el código, copiar el enlace o mostrar el QR.
El QR se genera en el dispositivo. Si el navegador bloquea el portapapeles,
selecciona el enlace que aparece y cópialo a mano.

Al abrir el enlace o escanear el QR en otro dispositivo, pulsa **Unirme a la partida**.
El juego abre el lugar con el código preparado. Revisa el aviso y pulsa
**Unirme a la partida** para conectarte. Si escribes el código en otro pueblo, pulsa
**Unirse en…** para ir al lugar correcto y confirma la entrada. La invitación va en el fragmento de la URL,
que se retira de la barra al cargar la portada. Evita publicar el enlace.

## GitHub Pages

Solo al crear una sala o confirmar la entrada se carga Trystero. Si la
conexión tarda más de 15 segundos, se reintenta hasta dos veces. Puedes
cancelar cerrando el panel. Si la sala está llena o cerrada, el juego
muestra el aviso sin insistir. Trystero usa relés
públicos de Nostr para presentar los navegadores y servidores STUN para
buscar rutas de conexión. Estos servicios reciben direcciones IP y datos
técnicos. Los participantes también pueden conocer las IP de sus compañeros.
No hay cuentas de juego. La identidad de Trystero es temporal. El navegador
anfitrión gestiona las plazas y distribuye el estado del grupo por WebRTC.

Mantén abierta y en primer plano la pestaña anfitriona. Si el móvil la
suspende, el grupo puede perder la conexión. La red puede bloquear los
relés o el tráfico directo. El juego no incluye un servidor TURN ni
cambia de modo automáticamente. Para redes restringidas o para evitar
los servicios externos, usa la instalación de aula. En ambos casos
se puede seguir jugando en solitario.

## En clase

1. Abran la dirección del centro y entren al mismo lugar. En **Menú → Mi
   viajero** cada participante puede elegir el color de su camisa.
2. Una persona abre **Menú → Jugar en grupo → Crear sala privada** y lee el
   código de ocho caracteres al resto del grupo. El código solo se comparte con
   el grupo. El resto lo introduce en **Jugar en grupo → Entrar**.
3. Elige entre Airam, Yaiza, Yeray, Ithaisa, Jonay, Guacimara, Ayoze,
   Guayarmina y Nauzet. Puedes cambiar de personaje antes de entrar,
   en la sala o en **Mi viajero**. Los personajes en uso aparecen tachados.
   Si tu preferido está ocupado al entrar, se te asigna otro libre para
   esa sala. Quien elige primero conserva el personaje hasta cambiarlo,
   salir o agotar la reserva de reconexión. Se puede
   caminar libremente, señalar el destino a los compañeros desde la sala o
   tocar **Ir al encuentro**. En Puerto de Mogán hay que llegar al faro del
   espigón. En cada paseo el punto es distinto.
4. Si todo el grupo se reúne, cada persona gana el sello **En equipo** en
   la postal del lugar. Se puede ver en **Menú → Postales**.
5. Cada participante puede salir de la sala y seguir jugando. Quien la creó
   también puede cerrarla para todos. Para cambiar de lugar el grupo abre
   una sala nueva en el siguiente paseo.

## Probar en un equipo

Con las dependencias habituales de CanaryQuest y [Bun](https://bun.com/)
instalado, ejecuta `npm run aula`. Este comando compila el juego e inicia
el servidor en `http://127.0.0.1:4174/`. Para simular participantes con
partidas independientes usa perfiles de navegador distintos. Las pestañas
de un mismo perfil comparten el guardado. Para parar el servidor usa Ctrl+C.

## Instalación del centro

El centro o su proveedor gestiona el acceso y el alojamiento. La aplicación
utiliza un proceso y el mismo origen para el juego y las salas. No requiere
cuentas de alumnado, un servicio externo de señalización ni una base de
datos. Los costes dependen del servidor y el tráfico que contrate el centro.

1. Prepara la versión elegida con `npm ci` y `npm run build` en la raíz.
   Conserva juntos `dist/`, `scripts/` y `src/` de esa versión.
2. Usa un dominio del centro con HTTPS y acceso limitado al grupo. Arranca
   el proceso en la raíz del proyecto. Sustituye el dominio de ejemplo por
   el origen público exacto, sin barra final.

   ```sh
   ORIGEN_AULA=https://canaryquest.centro.example bun scripts/aula.ts
   ```

3. El servidor escucha en la interfaz local. Configura el proxy del centro
   para dirigir la raíz completa a `127.0.0.1:4174` y admitir la actualización
   a WebSocket en `/sala`, conservando la cabecera `Origin`. Se puede elegir
   otro puerto con `PUERTO_AULA`. Una sola instancia debe atender al grupo.
4. Prueba la entrada, los movimientos, el límite de nueve, la reconexión y
   el cierre con dispositivos del centro antes de la sesión. Si el alumnado
   entra desde casa, comprueba también la conectividad desde otra red.
   Los navegadores guardan la partida por origen. Una partida de GitHub Pages
   permanece allí al cambiar a la dirección del centro.

## Datos y tiempos

- El grupo comparte el lugar de juego, la posición y orientación del personaje,
  el atuendo y una señal predefinida. Ninguna de estas coordenadas pertenece
  a la ubicación física del dispositivo. No hay texto libre, cámara ni micrófono.
- El código da acceso a la sala. No hay lista de salas. Tras perder la
  conexión se reserva la plaza durante 20 segundos con un identificador
  temporal que permanece en memoria. Al recargar se necesita el código.
- Las salas duran como máximo 45 minutos. Se borran al cerrarlas, al salir
  quien las creó o al parar el servidor o cerrar la pestaña anfitriona en P2P. El servidor del juego no escribe
  los movimientos en disco. El centro debe revisar los registros de acceso
  y la conservación de direcciones IP de su infraestructura.
- La pérdida de red no impide continuar individualmente. El sello de la
  postal se guarda con la partida local, sin códigos ni datos del grupo.

## Pruebas automáticas del modo P2P

Tras `npm ci`, instala el motor elegido con `npx playwright install chromium`
y ejecuta `node scripts/probar-grupo.mjs chromium`. También se admiten
`firefox` y `webkit`. La prueba utiliza el panel con las figuras del juego
sin dibujar el paisaje. Intercepta la señalización Nostr con un relé local
y requiere que el sistema permita conexiones WebRTC entre navegadores.
Comprueba el QR, las dos formas de entrada, las nueve plazas, el rechazo
de la décima, el encuentro y el cierre. La disponibilidad de los relés
públicos y la red del centro se comprueban aparte.


## Prueba manual con los relés públicos

En [Actions → Trystero · Relés públicos](https://github.com/erseco/CanaryQuest/actions/workflows/public-relays.yml)
pulsa **Run workflow**, elige una rama y selecciona el destino.

- **pages** prueba el sitio publicado. Usa `main` tras el despliegue. La
  prueba comprueba que el paquete servido coincide con el de la rama.
- **build** sirve temporalmente el juego de la rama seleccionada en el
  ejecutor de GitHub. No publica nada.

Cada ejecución abre dos sesiones independientes por motor (Chromium, Firefox
y WebKit). Comprueba tráfico Nostr real, QR, enlace, selección exclusiva,
señales, salida, reentrada por código y cierre. Los registros indican los
tiempos y los reintentos. La prueba depende de servicios externos y solo
se ejecuta a petición. No forma parte de la CI ni del despliegue.

Después se realiza una prueba de carga de la **rama seleccionada** en ambos
destinos. Usa el panel, las figuras y los canales reales sin renderizar el
paisaje, como en la prueba de grupo, pero conecta con los relés públicos.
Abre nueve sesiones independientes por sala, comprueba los nueve personajes,
la señal de la última plaza, 100 pasos por sesión, el movimiento de los ocho
compañeros en cada pantalla, los nombres en 390 × 720, los sellos y el cierre.
En WebKit se repite con una segunda sala y un navegador recién iniciado.
Para ejecutarla aparte, usa `node scripts/probar-carga.mjs webkit` o sustituye
`webkit` por `firefox` o `chromium`. No mide los FPS de un dispositivo físico.
