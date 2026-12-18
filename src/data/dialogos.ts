/**
 * Textos de diálogo. Breves: una o dos líneas por personaje.
 * Castellano normal y, como mucho, algún canarismo documentado (Diccionario básico de canarismos
 * de la Academia Canaria de la Lengua); nada de muletillas inventadas ni tópicos.
 */
export const DIALOGOS: Record<string, string[]> = {
  'pastor-encargo': [
    'Al volver del mirador me faltan tres cabras. ¿Me ayudas a reunirlas?',
    'Busca «Rastro de las cabras». Verás las pezuñas marcadas en la arena. Si un cangrejo corta el paso, deja sitio para que se aparte.',
  ],
  'pastor-en-curso-cabras': ['Sigue el rastro de las cabras por las dunas.'],
  'pastor-en-curso-alimana': ['Dale espacio al cangrejo y guía a las cabras por el otro lado.'],
  // Puerto de Mogán — La pesca del día
  'pesca-encargo': [
    'Soy Tomás. El último tirón abrió tres rombos en la red. ¿Me echas una mano antes de zarpar?',
    'En la lonja te darán hielo si ayudas con las cajas. Después pasa por el taller de redes, junto al puente.',
  ],
  'pesca-de-mogan-en-curso': ['¿Cómo vas con los preparativos? En Misiones tienes apuntado lo que falta.'],
  'pesca-gracias': ['¡Qué bien quedó la red! Me llevo el hielo a bordo. Tú te ganas un corazón.', 'Busca a Lidia fuera de la lonja si te apetece pescar. ¡Hasta la vuelta!'],
  'pesca-de-mogan-completada': ['Esta tarde hay pescado fresco en la lonja.'],
  'pastor-gracias': [
    '¡Mis cabras! Toma, el símbolo guanche de Gran Canaria.',
    'Con los ocho, dicen, despierta el espíritu del Teide.',
  ],
  'pastor-completada': ['Las cabras están mejor que nunca. Gracias, mi niño.'],
  'abuela-encargo': [
    'Unas culebras reales se están comiendo los lagartos de la cumbre.',
    'En ese cofre está la espada de mi difunto. Espántame cinco.',
  ],
  'alimanas-del-pinar-en-curso': ['Las culebras andan por el pinar, entre los pinos y la presa.'],
  'abuela-gracias': [
    'La culebra real vino de fuera; aquí se la caza para salvar a los lagartos.',
    'Toma, un corazón más: aguantarás más golpes.',
  ],
  'alimanas-del-pinar-completada': ['Pasa cuando quieras, que siempre hay gofio.'],
  'cofre-espada': ['¡La espada del cabrero! ESPACIO para dar tajos.'],
  // Lanzarote — El agua de los Jameos
  'guardiana-encargo': [
    'En este lago vive el jameíto, un cangrejo ciego que solo existe aquí.',
    'Lleva un poco de su agua al cráter de Timanfaya. Está en el cofre del fondo.',
  ],
  'agua-de-los-jameos-en-curso': ['Lleva el agua al cráter de Timanfaya, en las Montañas del Fuego.'],
  'cofre-agua-jameos': ['¡Agua de los Jameos! Huele a mar y a volcán.'],
  'agua-de-los-jameos-fin': [
    'El agua cae en el cráter y sale un chorro de vapor: ahí abajo hay más de 400 grados.',
    '¡El símbolo guanche de Lanzarote!',
  ],
  'agua-de-los-jameos-completada': ['El volcán y el lago quedan en paz.'],

  // La Gomera — El silbo del bosque
  'silbo-leccion-1': [
    'Me llamo Ada. Mi madre me llamaba desde el otro lado del barranco. ¡Hasta me decía qué había de almuerzo!',
    'Con el silbo gomero podemos decir en español lo que queramos. Oye cómo cambia el tono y dónde se corta.',
    'Mira la turqué de mi cuaderno. Guíala como si su vuelo fuera la línea de un silbido. He inventado los sonidos para practicar, sin palabras.',
  ],
  'silbo-repetir': ['¿Seguimos? Te guardé la página del último vuelo.'],
  'silbo-leccion-2': [
    '¡Ahí está el corte! ¿Ves la franja clara de la cola, justo antes de la punta oscura? Así puedes reconocer a la turqué.',
    'Sigue el sendero al norte hasta el Corazón del bosque. Para el último dibujo, abre el cuaderno junto al til. Escucha qué bien se oye el monte en silencio.',
  ],
  'silbo-del-bosque-en-curso': ['Desde Laguna Grande sigue el sendero al norte hasta el Corazón del bosque.'],
  'silbo-del-bosque-fin': [
    'Cierras el cuaderno. Entre el goteo de las hojas y el canto de un mirlo, recuerdas la voz de Ada.',
    '¡Has conseguido el símbolo de La Gomera!',
  ],
  'silbo-del-bosque-completada': ['¿Volamos otra vez? Cada vez que abro este cuaderno me acuerdo de mi madre.'],

  // Fuerteventura — El queso majorero robado
  'quesera-encargo': [
    'Soy Rosa. Me han robado los quesos que llevaba a la plaza. Cada uno tiene un sol en las dos caras.',
    'En mi taller de Betancuria puedes probar la pinta de madera con la que los marqué.',
    'Busca al cabrero por el camino del malpaís. Desde allí vio a los ladrones.',
  ],
  'testigo-pista': ['Vi a unos tipos corriendo con quesos hacia Betancuria, al norte.'],
  'queso-majorero-en-curso': ['¿Has hablado ya con el cabrero? El rastro lleva a Betancuria.'],
  'quesera-taller': ['Con esta maqueta verás cómo la pleita trenzada marca el borde. Después gira la pinta para grabar el sol en las dos caras.'],
  'quesera-calco': ['Tu calco tiene ocho rayos, como mi pinta. Otras queseras usan también la pleita de palma. Fíjate en las caras.'],
  'quesera-gracias': ['¡Mis quesos! Ten, este es el símbolo de Fuerteventura. Gracias por traerlos de vuelta.'],
  'queso-majorero-completada': ['¿Un trocito de queso? Invita la casa.'],

  'proximamente': ['Esta isla llegará pronto.'],
  'comico-chistera': [
    '¿Vinieron en Binter o en barco? Da igual: el chiste del retraso es el mismo.',
    '¡Gracias, Chistera! La propina, en aplausos.',
  ],
  // Las Palmas de Gran Canaria — Rescata a Bizcocho
  'bizcocho-encargo': [
    '¡Ay, viajero! Mi gatito Bizcocho se asustó con el tráfico de Primero de Mayo y echó a correr por Domingo Guerra del Río arriba.',
    'Es muy desconfiado: cada vez que alguien se acerca se aparta. Si lo vas empujando hacia algún callejón sin salida de lo alto del Risco, seguro que logras cogerlo.',
  ],
  'bizcocho-en-curso': [
    '¿Viste a Bizcocho? Subió por Domingo Guerra del Río y se mete por las callejuelas de colores.',
  ],
  'bizcocho-gracias': [
    '¡Miau! (Bizcocho ya no tiene adónde escapar en el callejón y se deja coger entre ronroneos.)',
    'Al volver a los brazos de Doña Carmen, te regala un corazón: así aguantarás más golpes.',
  ],
  'bizcocho-completada': ['Bizcocho ronronea tranquilo junto a Doña Carmen, ya sin miedo.'],
};

/** Pantalla de ayuda del menú de pausa (ESC). */
export const AYUDA: string[] = [
  'CONTROLES',
  '',
  'Mover ............ Flechas / WASD, o toca/clic donde ir',
  'Atacar ........... ESPACIO (botón ⚔ en móvil)',
  'Hablar / abrir ... E o ENTER (o toca al personaje)',
  'Avanzar diálogo .. ESPACIO / ENTER',
  'Menú ............. ESC (botón ☰)',
  '',
  'CONSEJOS',
  '• Arriba a la izquierda verás tu misión y lo que te falta.',
  '• Pulsa M o toca la miniatura para ver la isla entera. C abre la carta de Canarias.',
  '• Las ★ del mapa de cada isla son zonas que puedes explorar.',
  '• Viaja entre islas en barco (⚓) o en avión (✈).',
  '• Los enemigos a veces sueltan corazones. ¡Reúne los 8 símbolos guanches!',
];

export const PUERTO = {
  titulo: 'Puerto de Mogán', lugar: 'Gran Canaria', marca: 'CanaryQuest',
  jornada: 'Diario de viaje', encargo: 'El rebaño del Roque Nublo',
  buscar: 'El pastor espera junto al puente.', acercar: 'Acercarse al pastor',
  hablar: 'Hablar con', pastor: 'El pastor', seguir: 'Continuar', cerrar: 'Cerrar',
  objetivo: 'Encuentra las cabras en las dunas de Maspalomas.',
  alimana: 'Deja paso al cangrejo sin acercarte demasiado.', entrega: 'Vuelve a hablar con el pastor.', completada: 'Has reunido al rebaño.',
  mapa: 'Mapa de la isla', dia: 'Día', noche: 'Noche', luz: 'Luz del puerto', pantalla: 'Pantalla completa',
  controles: 'Controles', correr: 'Correr',
  ayuda: 'Toca el suelo para caminar y arrastra para girar la vista. Activa «Correr» para ir más rápido. Con teclado, usa WASD o las flechas, mantén Mayús para correr, gira con Q y R y habla con E.',
  izquierda: 'Girar a la izquierda', derecha: 'Girar a la derecha', cerca: 'Acercar la vista', lejos: 'Alejar la vista',
  escena: 'Puerto de Mogán en tres dimensiones', salir: 'Volver al mapa',
};

export const PASEO = {
  lugares: 'Lugares del pueblo', entrar: 'Entrar en', dentro: 'Interior',
  puerta: 'Volver a la calle', muelle:'Embarcadero', camino:'Camino de la costa',
  ferry:'Embarcar hacia', lancha:'Tomar la lancha a Agaete', ir:'Viajar a',
  explorar:'Explora el pueblo o elige un lugar para caminar hasta él.',
  rincones:'Rincones', recorrer:'Recorre el lugar o elige un rincón para caminar hasta él.',
  enCasa:'Puedes recorrer la habitación y volver al pueblo por la puerta.',
  volverMuelle:'Volver al embarcadero',
};

export const CARTA = {
  carta: 'Carta', mando: 'E', titulo: 'Carta de Canarias', controles:'Controles', oceano: 'OCÉANO ATLÁNTICO', norte: 'N', visitar: 'Visitar',
  isla: 'Mapa de la isla', volver: 'Volver', pasear: 'Recorrer Vegueta y Triana',
  activar: ' · E o toca para entrar',
  rumbo: (nombre: string) => 'Hacia ' + nombre + ' · E o toca para parar',
  abreviados: {
    'las-palmas': 'Vegueta', 'gc-las-palmas': 'Puerto de Las Palmas', 'eh-aeropuerto': 'Aeropuerto',
    'tf-norte': 'Tenerife Norte', 'tf-sur': 'Tenerife Sur', 'gc-aeropuerto': 'Aeropuerto',
    'lp-aeropuerto': 'Aeropuerto', 'fv-aeropuerto': 'Aeropuerto', 'lg-aeropuerto': 'Aeropuerto',
    'lz-aeropuerto': 'Aeropuerto', 'las-teresitas': 'Las Teresitas',
  } as Record<string, string>,
  lugares: {teide:'Pico del Teide',caldera:'Caldera de Taburiente','montana-amarilla':'Montaña Amarilla',malpaso:'Pico de Malpaso',pueblo:'Puerto de Mogán','roque-nublo':'Roque Nublo',dunas:'Dunas de Maspalomas','las-palmas':'Las Palmas de Gran Canaria',isleta:'La Isleta'} as Record<string,string>,
  ortofoto:'Ortofoto PNOA © IGN',
  fuente: 'Relieve · MDT200 © Instituto Geográfico Nacional', sitios: 'Lugares visitables',
  ayuda: 'Toca el suelo para caminar. Arrastra para girar. Flechas o WASD para moverte.',
};
export const QUESERIA = {
  titulo: 'El queso majorero',
  buscar: 'Cruza el puente y entra en el taller de la quesera, junto al museo.',
  trabajo: 'Marcar el queso',
  mesa: 'En la mesa de la derecha puedes probar la pleita y la pinta de Rosa.',
  taller: 'El taller de Rosa',
  rosa: 'Hablar con Rosa',
  fases: {
    pleita: 'La pleita',
    arriba: 'La pinta · cara 1',
    vuelta: 'El primer sol',
    abajo: 'La pinta · cara 2',
    listo: 'Los dos soles',
  },
  recordatorio: 'Arrastra o usa ← → para girar · E para actuar · Esc para salir',
  pleita: (n: number) => n
    ? `Sigue hacia la derecha. La pleita de palma ya ha dejado ${n === 1 ? 'un rombo' : n + ' rombos'} de doce.`
    : 'Desliza a la derecha para rodear el queso con la pleita de palma trenzada.',
  ajuste: (n: number) => `Gira la pinta de madera hasta las doce. ${n === 1 ? 'Está a la una.' : 'Está a las ' + n + '.'}`,
  error: 'Todavía no encaja. ',
  apretar: '¡Encaja! Desliza hacia abajo o pulsa «Prensar» para dejar la huella.',
  vuelta: 'Ya se ve el sol de Rosa. Desliza hacia arriba o pulsa «Voltear» para marcar la otra cara.',
  listo: 'La pleita deja los rombos del borde y la pinta marca las dos caras. Guardas un calco del sol.',
  repaso: 'Dos soles y una vuelta completa de rombos. El calco sigue en tu inventario.',
  derecha: 'Girar a la derecha',
  izquierda: 'Girar a la izquierda',
  acciones: { pleita: 'Enrollar', arriba: 'Prensar', vuelta: 'Voltear', abajo: 'Prensar', listo: 'Volver' },
  repetir: 'Otra vez',
};

export const SILBO = {
  titulo: 'El silbo del bosque',
  buscar: 'Encuentra a Ada, la maestra silbadora, al pie del sendero de Laguna Grande.',
  vuelos: ['La subida', 'El corte', 'El eco del til'],
  nombres: ['Corte', 'Grave', 'Medio', 'Agudo'],
  guia: 'Lleva la turqué por los aros. Arrastra para subir o bajar, o pulsa un tono.',
  corte: 'El arco cuadrado marca un silencio. Baja hasta «Corte» para cruzarlo.',
  eco: 'Sigue la curva de Ada. Después del corte, vuelve al tono agudo.',
  guardar: 'Puedes cerrar el cuaderno. Guardamos cada aro que cruces.',
  practica: 'Vuelve a volar sin cambiar tu partida.',
  teclado: 'Usa ↑ ↓ o los números 0 a 3. Espacio para pausar.',
  zona: 'Mueve la paloma turqué',
  tocar: 'Oír el dibujo', parar: 'Parar', vuelo: 'Volar', pausa: 'Pausa', seguir: 'Seguir',
  lento: 'Sin prisa', normal: 'Vuelo continuo', fin: 'Volver', nuevo: 'Otro dibujo',
  sinAudio: 'El sonido está desactivado o no está disponible. Sigue los aros.',
  escuchar: 'Fíjate en qué momento cambia el tono.',
  ayuda: 'Elige el tono de cada aro. La turqué te espera.',
  acierto: ['¡Arriba y abajo! El siguiente dibujo tiene un corte.', '¡Has enlazado dos soplos!', '¡El último dibujo está completo!'],
  error: (tono: string) => `Esta vez toca «${tono}». Prueba otra vez desde aquí.`,
  proximo: (tono: string, n: number, total: number) => `Aro ${n} de ${total} · ${tono}`,
  pagina: (n: number) => `Dibujo ${n} de 3`,
};

export const RASTRO = {
  pista: 'Sigue las huellas · E para llamar',
  balido: '¡Beee!',
  reunidas: (n: number) => `Cabras reunidas · ${n}/3`,
  lejos: 'Entra en el círculo grande del cangrejo.',
  cerca: 'Retrocede hasta quedar entre los dos círculos.',
  libre: 'Guía al rebaño · Pulsa E o toca el cangrejo.',
  vuelta: 'Sal por el sur o pulsa E para volver.',
  listo: 'Rebaño a salvo',
  rastro: 'Hay huellas de pezuñas en la arena. En la reserva real, recuerda seguir siempre los senderos señalizados.',
  bicho: 'Deja paso al cangrejo',
  mando: 'E',
};

export const MASPALOMAS = {francia:'Av. de Francia · CITA',tirajana:'Av. de Tirajana · Dunas',pepe:'PEPE CHIRINGO',cita:'CITA',riu:'RIU PALACE'};
export const VISITAS = {
  dunas:{nombre:'Dunas de Maspalomas'},
  'la-restinga': {nombre:'La Restinga',zona:'El Pinar · El Hierro',descripcion:'Busca al mero Pancho en la plaza y prueba la cámara del centro de buceo.'},
  'orchilla': {nombre:'Faro de Orchilla',zona:'El Pinar · El Hierro',descripcion:'Sigue el destello de la torre octogonal entre las coladas de lava.'},
  'la-caleta': {
    nombre: 'Piscinas de La Caleta', zona: 'Valverde · El Hierro',
    descripcion: 'Pasea junto a las tres piscinas y prueba a saltar entre las lajas con el vuelvepiedras.',
  },
  'el-tamaduste': {
    nombre: 'El Tamaduste', zona: 'Valverde · El Hierro',
    descripcion: 'Baja desde las casas de postigos verdes al trampolín de El Río, una ensenada que se llena con el mar.',
  },
  'las-palmas': {
    nombre: 'Las Palmas de Gran Canaria', zona: 'Vegueta · Gran Canaria',
    descripcion: 'Cruza la plaza de Santa Ana entre la catedral y las Casas Consistoriales.',
  },
  'el-pinar': {
    nombre: 'El Pinar de El Hierro', zona: 'Taibique · El Hierro',
    descripcion: 'Recorre la Travesía del Pino, desde los bares de Taibique hasta la plaza del Mentidero.',
  },
  valverde: {
    nombre: 'Valverde', zona: 'Capital · El Hierro',
    descripcion: 'Sube por las calles empinadas hasta la iglesia de la Concepción, entre casas encaladas y bruma.',
  },
  frontera: {
    nombre: 'Hotel Puntagrande', zona: 'La Frontera · El Hierro',
    descripcion: 'Ven al antiguo embarcadero de Las Puntas y sigue la costa de El Golfo hasta las piscinas de La Maceta.',
  },
  'la-laguna': {
    nombre: 'San Cristóbal de La Laguna', zona: 'Casco histórico · Tenerife',
    descripcion: 'Recorre La Carrera desde la plaza del Adelantado hasta la torre de la Concepción, entre casas de colores y balcones de madera.',
  },
  'las-canteras': {
    nombre: 'Playa de Las Canteras', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Pasea de La Puntilla a la Peña de la Vieja, con La Barra calmando el mar frente a la arena dorada.',
  },
  isleta: {
    nombre: 'La Isleta', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Del Castillo de La Luz y el puerto, sube por las calles empinadas del barrio hasta el pie de los volcanes.',
  },
  'las-teresitas': {
    nombre: 'Playa de Las Teresitas', zona: 'San Andrés · Tenerife',
    descripcion: 'Pasea por la arena dorada entre palmeras, frente al rompeolas, hasta el castillo de San Andrés.',
  },
  chipude: {
    nombre: 'La Fortaleza de Chipude', zona: 'Vallehermoso · La Gomera',
    descripcion: 'De la plaza de Chipude, entre bancales, hasta la cima llana de la mesa de roca, con restos de los antiguos gomeros.',
  },
  'loro-parque': {
    nombre: 'Loro Parque', zona: 'Puerto de la Cruz · Tenerife',
    descripcion: 'Entra por el pabellón tailandés y pasea entre loros, pingüinos y orcas, con el Teide al fondo.',
  },
  yaiza: {
    nombre: 'Yaiza', zona: 'Sur · Lanzarote',
    descripcion: 'Pasea por la plaza de los Remedios entre casas blancas de carpintería verde, a las puertas de Timanfaya.',
  },
  cofete: {
    nombre: 'Cofete', zona: 'Jandía · Fuerteventura',
    descripcion: 'Baja por la pista de Morro Jable hasta la casa de la torre, sola entre la montaña y la playa salvaje.',
  },
  'roque-de-los-muchachos': {
    nombre: 'Roque de los Muchachos', zona: 'Cumbre · La Palma',
    descripcion: 'Sube al techo de La Palma: roques oscuros, el abismo de la Caldera y las cúpulas del observatorio sobre el mar de nubes.',
  },
  aridane: {
    nombre: 'Valle de Aridane', zona: 'Los Llanos · La Palma',
    descripcion: 'Pasea bajo los laureles de la plaza de España y asómate al valle, que baja entre plataneras hasta el mar.',
  },
  garajonay: {
    nombre: 'Parque Nacional de Garajonay', zona: 'Cumbre · La Gomera',
    descripcion: 'Camina por la laurisilva entre musgo y niebla, de la Laguna Grande al Alto de Garajonay.',
  },
  teror: {
    nombre: 'Teror', zona: 'Medianías del norte · Gran Canaria',
    descripcion: 'Pasea de la basílica del Pino y su Torre Amarilla a la calle Real, entre balcones de madera, y baja a la Fuente Agria.',
  },
  ajuy: {
    nombre: 'Ajuy', zona: 'Pájara · Fuerteventura',
    descripcion: 'Baja a la playa de arena negra y sigue el acantilado de capas blancas hasta los hornos de cal y las cuevas.',
  },
  canadas: {
    nombre: 'Las Cañadas del Teide', zona: 'Parque Nacional del Teide · Tenerife',
    descripcion: 'Rodea los Roques de García al pie del Teide y baja al Llano de Ucanca, entre coladas negras y tajinastes rojos.',
  },
  pajara: {
    nombre: 'Pájara', zona: 'Interior · Fuerteventura',
    descripcion: 'Descansa bajo los laureles de la plaza, junto a la vieja noria, y mira la portada labrada de la iglesia.',
  },
  garachico: {
    nombre: 'Garachico', zona: 'Isla Baja · Tenerife',
    descripcion: 'Del castillo de San Miguel y las piscinas de El Caletón, pasea hasta la plaza de la Libertad entre casas de balcones de madera.',
  },
  'los-gigantes': {
    nombre: 'Los Gigantes', zona: 'Santiago del Teide · Tenerife',
    descripcion: 'Pasea por el puerto deportivo hasta la playa de arena negra, al pie de unos acantilados de cientos de metros.',
  },
  'gran-tarajal': {
    nombre: 'Gran Tarajal', zona: 'Tuineje · Fuerteventura',
    descripcion: 'Pasea por la playa de arena negra y su paseo de palmeras, del puerto a la iglesia de la Candelaria.',
  },
  betancuria: {
    nombre: 'Betancuria', zona: 'Interior · Fuerteventura',
    descripcion: 'Pasea por la primera capital de la isla, de la iglesia de Santa María a las ruinas del convento, entre montañas pardas.',
  },
  'puerto-de-la-cruz': {
    nombre: 'Puerto de la Cruz', zona: 'Casco y costa · Tenerife',
    descripcion: 'Pasea del muelle de las barcas a la plaza del Charco y al Lago Martiánez, con el Teide al fondo del valle.',
  },
  'risco-san-nicolas': {
    nombre: 'Risco de San Nicolás', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Sube por las cuestas entre casitas de colores hasta el castillo de Mata, y busca a Bizcocho.',
  },
  triana: {
    nombre: 'Triana', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Pasea por la calle Mayor de Triana entre comercios con toldos, hasta el teatro Pérez Galdós.',
  },
};

/** Portada y pantalla de carga. */
export const PORTADA = {
  marca: 'CanaryQuest',
  lema: 'Una aventura gráfica por las Islas Canarias',
  islas: (lugares: number) => `Ocho islas · ${lugares} lugares para pasear`,
  continuar: 'Continuar',
  nueva: 'Nueva partida',
  controles: 'Ratón o flechas para andar · E para hablar · ESC para el menú',
  desde: 'De fondo',
  sonido: 'Sonido',
  silencio: 'Silenciar',
  error: 'No se pudo cargar',
  cargando: 'Cargando',
};

/** Lo que pide el diario de viaje en cada paso de las misiones de los personajes de los pueblos. */
export const OBJETIVOS: Record<string, { pasos: string[]; completada: string }> = {
  'queso-majorero': {
    pasos: [
      'Entra en el taller de la quesera, al otro lado del puente.',
      'Busca al cabrero por el Camino del malpaís.',
      'Acércate a la Iglesia de Santa María.',
      'Sigue a los ladrones por el Camino del malpaís.',
      'Vuelve al taller para entregarle los quesos a Rosa.',
    ],
    completada: 'Has devuelto los quesos. Puedes volver a practicar con la pinta de Rosa.',
  },
  'silbo-del-bosque': {
    pasos: ['', 'Practica los dos primeros vuelos con Ada, en Laguna Grande.', 'Busca el Corazón del bosque al norte del claro.'],
    completada: 'Has recuperado el símbolo de La Gomera. Con Ada puedes repasar los dibujos.',
  },
  'pastor-roque-nublo': {
    pasos: ['', 'Elige «Rastro de las cabras» y sigue las huellas.', 'Vuelve al rastro y deja paso al cangrejo.', 'Vuelve con el pastor.'],
    completada: 'Has reunido al rebaño.',
  },
  'pesca-de-mogan': {
    pasos: ['', 'Prepara una caja con hielo en la Lonja del muelle.', 'Remienda los tres rombos en el Taller de redes.', 'Lleva la red y el hielo a Tomás, junto al puente.'],
    completada: 'Tomás ha salido a faenar. Puedes pescar con Lidia en el espigón.',
  },
};

/** Selector para saltar a cualquier lugar 3D. */
export const LUGARES = {
  boton: 'Lugares',
  ver: 'Ver los lugares',
  titulo: 'Elige un lugar',
  intro: 'Elige una isla y luego un lugar.',
  anterior: 'Isla anterior',
  siguiente: 'Isla siguiente',
  islas: 'Islas con visitas',
  escoger: 'Elegir isla',
  aqui: 'Estás aquí',
  visitas: 'Destinos de',
  tecla: 'Cambia de isla con ← y →. Elige con ↑ y ↓.',
  ultima: 'Última visita',
  cerrar: 'Cerrar',
};

/** Primer tramo de La ruta de las señales, independiente de los encargos de cada pueblo. */
export const TRAMO = {
  nombre: 'La ruta de las señales',
  cerrar: 'Cerrar',
  inventario: 'Herramientas de la ruta',
  lonja: 'Lidia · Lonja del muelle',
  espigon: 'Pescar en el espigón',
  muelle: 'Vera · Muelle viejo',
  puntilla: 'Marisa · La Puntilla',
  destinos: {
    mogan: 'Puerto de Mogán · Busca a Lidia junto a la lonja.',
    agaete: 'Puerto de las Nieves · Busca a Vera en el Muelle viejo.',
    'las-canteras': 'Las Canteras · Acércate al banco de Marisa en La Puntilla.',
    isleta: 'La Isleta · Lleva la cuerda fina al taller del Castillo de La Luz.',
  },
  objetos: {
    'catalejo-pescadora': 'Catalejo de la pescadora',
    'filtro-antirreflejos': 'Filtro antirreflejos',
    'cuerda-fina': 'Cuerda fina',
  },
  falta: {
    'catalejo-pescadora': 'Necesitamos el catalejo. Lidia te lo puede prestar junto a la lonja del Puerto de Mogán.',
    'filtro-antirreflejos': 'Vera tiene la pieza que va delante del catalejo. Búscala en el Muelle viejo de Agaete.',
    'cuerda-fina': 'Marisa tiene cuerda fina en La Puntilla.',
  },
  irMogan: 'Buscar a Lidia en Mogán',
  irAgaete: 'Buscar a Vera en Agaete',
};

export const ESPECIES_MOGAN = [
  { nombre: 'Sargo', pista: 'Franjas verticales en el cuerpo y una mancha oscura donde empieza la cola.' },
  { nombre: 'Vieja', pista: 'Dientes unidos en dos placas que forman un pico.' },
  { nombre: 'Bocinegro', pista: 'Cuerpo ovalado de tonos plateados y rosados.' },
  { nombre: 'Salema', pista: 'Líneas doradas que recorren el cuerpo de la cabeza a la cola.' },
] as const;

export const MOGAN = {
  titulo: 'La primera picada',
  personaje: 'Lidia',
  encargo: [
    'Vera me espera en Agaete con una foto antigua. Quiere mi catalejo para encontrar el sitio desde donde se hizo. Si vas para allá, ¿se lo llevas?',
    'Antes, échame una mano con la guía de peces del puerto. Vamos al espigón. Si sacamos uno, tú le pones nombre y eliges qué hacer con él.',
  ],
  masTarde: 'Aquí estaré, al lado de la lonja.',
  reanudar: 'En el espigón dejé la caña. Cuando quieras, seguimos.',
  practica: '¿Se lo llevaste a Vera? Si quieres, puedes practicar con la caña otra vez.',
  pesca: {
    apuntar: 'Toca el agua dentro del aro o apunta con las flechas y lanza.',
    accesible: 'Sin prisa. El lance se orienta hacia el pez y tú decides cuándo recoger o aflojar.',
    lance: 'Ahí va el aparejo…',
    espera: 'Mira la boya. Espera a que se hunda.',
    picada: '¡Ha picado! Mantén pulsado «Recoger» o la barra espaciadora.',
    turno: '¡Ha picado! Recoge un poco de sedal.',
    tira: '¡El pez tira! Afloja para que no se suelte.',
    soltar: '¡El pez tira! Suelta el botón hasta que se calme.',
    calma: 'Ya puedes recoger. Suelta cuando el pez tire.',
    calmaTurno: 'El pez está tranquilo. Recoge un poco más.',
    tenso: 'El hilo está muy tenso. Afloja un poco.',
    fuera: 'Cayó lejos del pez. Prueba dentro del círculo blanco.',
    suelta: 'Se soltó. Deja de recoger cuando notes el tirón.',
    captura: '¡Ya lo tienes! Vamos a verlo de cerca.',
    pausa: 'Pesca en pausa. El pez te espera.',
    parar: 'Pausa', seguir: 'Seguir', turnos: 'Sin prisa', normal: 'Tiempo real',
    hilo: 'Tensión del sedal', aflojar: 'Aflojar', repetir: 'Otro lance',
    zona: 'Mueve la caña con las flechas. Usa la barra espaciadora para lanzar y recoger.',
  },
  capturada: 'Fíjate en el hocico. ¿Qué pez hemos sacado?',
  pregunta: '¿Qué pez has pescado?',
  reintentar: (nombre: string) => `Prueba otra opción. Compara el hocico con la ficha de ${nombre.toLowerCase()}.`,
  descripcion: 'Pez alargado, con escamas grandes y boca en forma de pico. Tiene el cuerpo rojo, una mancha gris y los ojos amarillos.',
  pistas: [
    'El color puede despistar. Amplía la boca y mira qué forma tiene.',
    'En la guía hay un pez con dientes unidos en placas, como un pico de loro. Busca esa pista en las cuatro fichas.',
  ],
  acierto: '¡Una vieja! El pico es la mejor pista. Esta es una hembra. ¿La devolvemos al agua o te la quedas para comer?',
  despedida: 'Me quedo con el dibujo para la guía. Toma el catalejo. Vera te enseñará a usarlo. Dile que mire primero la base del roque.',
  premio: 'Has conseguido el Catalejo de la pescadora.',
  agua: 'El pez vuelve al agua.',
  guardado: 'Te quedas con la vieja para la comida.',
  viaje: 'La lancha sale del embarcadero. En el paseo, busca «Tomar la lancha a Agaete».',
  memoria: 'Aquí hubo una fábrica de salazón. Hoy las barcas de pesca comparten el puerto con la marina y sus puentes. Si tienes tiempo, fíjate en cómo se usan las dos orillas.',
  botones: {
    aceptar: 'Vamos al espigón',
    masTarde: 'Más tarde',
    volver: 'Volver al paseo',
    irAlPunto: 'Ir al punto de pesca',
    practicar: 'Practicar',
    seguir: 'Seguir viaje',
    lanzar: 'Lanzar',
    recoger: 'Recoger',
    ampliar: 'Ampliar la boca',
    restaurar: 'Ver el pez entero',
    pista: 'Pista',
    otraPista: 'Otra pista',
    soltar: 'Soltar el pez',
    guardar: 'Quedarse con el pez para comer',
    embarcadero: 'Tomar la lancha a Agaete',
    viaje: '¿Cómo llego?',
    memoria: 'Cuéntame cómo era el puerto',
  },
  visual: {
    captura: 'Ilustración lateral de la captura',
    hocico: 'Detalle del hocico de la captura',
    catalejo: 'Catalejo de la pescadora, con tubos de latón, empuñadura de cuero y lente azul',
  },
} as const;

export const TRAMO_AGAETE = {
  titulo: 'La silueta que falta',
  vera: 'Vera',
  saludo: '¿Ese catalejo viene de Mogán? Quiero recuperar el encuadre de una foto antigua del Dedo de Dios. Tengo un dibujo del perfil, pero desde aquí no veo qué parte ha cambiado. ¿Probamos con el catalejo?',
  aceptar: 'Lidia dice que miremos primero la base',
  aplazar: 'Luego vuelvo',
  despedida: 'Aquí estaré, junto al muelle.',
  encargo: 'Buena pista. Empieza por encontrar un sitio desde el que se vean juntos la base del roque y el borde del acantilado.',
  reanudar: 'Retoma el encuadre donde lo dejaste.',
  retomarComparacion: 'El encuadre está listo. Solo falta marcar qué cambió.',
  usar: 'Usar catalejo',
  posicion: 'Posición',
  giro: 'Giro',
  aumento: 'Aumento',
  comprobar: 'Comprobar encuadre',
  ayuda: 'Pista',
  salir: 'Salir del visor',
  encuadre: 'Encaja la base del roque y el borde del acantilado con las dos marcas del perfil antiguo.',
  leyenda: 'La línea discontinua muestra el perfil anterior a 2005. El círculo marca la base del roque y el cuadrado, el borde del acantilado.',
  errorDarsena: 'Desde la dársena, las dos marcas no encajan a la vez. Busca otro ángulo.',
  errorPlaya: 'Aquí ves el roque desde más abajo. Prueba desde el muelle.',
  errorGiro: 'La base queda a la derecha de la marca. Gira el catalejo hacia ella.',
  errorPequeno: 'El roque se ve más pequeño que en el dibujo. Sube un punto el aumento.',
  errorGrande: 'El roque se ve más grande que en el dibujo. Baja un punto el aumento.',
  pistaMuelle: 'Desde el Muelle viejo verás las dos referencias juntas. Ajusta el giro antes de buscar el tamaño.',
  pistaCompleta: 'Prueba Muelle viejo, Derecha y Medio 1,5×. Luego comprueba el encuadre.',
  alineado: 'Las dos marcas encajan. Comprueba el encuadre.',
  aciertoEncuadre: '¡Ese es! Ya tenemos el mismo encuadre. Alterna las dos vistas y dime qué parte del roque cambió.',
  antes: 'Perfil anterior a 2005',
  actual: 'Vista actual',
  pregunta: '¿Qué parte del Dedo de Dios falta en la vista actual?',
  pistaCambio: 'En el perfil antiguo sobresale una punta estrecha por encima de la base. Cambia a la vista actual y comprueba si sigue ahí.',
  errorBase: 'Mira dónde la roca toca el agua. La base se ve en las dos vistas.',
  errorAcantilado: 'El borde del acantilado coincide en las dos vistas. Compara la parte del roque que queda por encima de la base.',
  aciertoCambio: 'Eso es. La punta del Roque Partido se desprendió con la tormenta tropical Delta en 2005. La base sigue ahí. Ya podemos marcar Agaete en la carta.',
  entrega: 'Llévate esto. Encaja delante del catalejo y ayuda a ver lo que hay bajo el reflejo del agua. En La Puntilla tienen una barquilla de prácticas esperándote.',
  premio: 'Has conseguido un Filtro antirreflejos',
  revisar: 'Tengo guardada la comparación. Si quieres, vuelve a mirar el antes y el después.',
  partida: 'Abre Lugares y elige Playa de Las Canteras. En La Puntilla, acopla el filtro al catalejo.',
  continuar: 'Ir a Las Canteras',
  cerrar: 'Volver al muelle',
  descripcionActual: 'Vista actual. El roque conserva una base ancha junto al acantilado.',
  descripcionAntigua: 'Perfil anterior a 2005. Del roque sobresale una punta estrecha por encima de la base.',
  visor: 'Comparación dibujada del Roque Partido y el acantilado de Agaete',
} as const;

export const CANTERAS = {
  titulo: 'La barquilla a control remoto',
  personaje: 'Marisa',
  encargo: 'Vera me avisó de que venías. ¿Ves las barquillas de La Puntilla? Esta es una copia en pequeño. Tengo un carrete para la boya de prácticas. ¿Te animas a llevarlo con el mando?',
  despedida: 'Aquí estaré. Cuando vuelvas, echamos la barquilla al agua del tablero.',
  visor: 'La Barra amortigua las olas que vienen de fuera. Por dentro el agua se ve más tranquila, pero hay piedras casi en la superficie. Tienes un filtro para quitar parte del brillo. Ponlo delante del catalejo y mira desde el banco.',
  reflejo: 'Es difícil distinguir el fondo con ese brillo. Prueba a acoplar la pieza que te dio Vera.',
  filtro: 'Con el filtro colocado se distinguen los dos bajos. Márcalos en el croquis.',
  unBajo: 'Ahí hay uno. La marca queda guardada en el croquis. Busca el otro antes de salir.',
  dosBajos: 'Listo. Aunque parezca que puedes pasar por encima, en esas dos casillas la barquilla toca fondo. Busca agua libre entre las marcas.',
  mando: 'Cada toque mueve la barquilla una casilla. La del carrete sale de La Puntilla. La boya cuadrada es la de entrega. Si te metes en un callejón, puedes deshacer el último movimiento.',
  croquis: 'Circuito de prácticas inspirado en Las Canteras.',
  avisos: {
    bajo: 'Poco fondo por ahí. La barquilla sigue donde estaba. Pasa por una casilla libre.',
    obstaculo: 'Por ahí sales del circuito o te encuentras con roca. Quédate en el agua libre que marca el croquis.',
    borde: 'Hasta aquí llega nuestro circuito. Prueba con otro rumbo.',
  },
  boya: 'Bien. Ya pasaste entre los dos bajos. Si sales ahora, podemos seguir desde esta boya.',
  reanudarSalida: 'La barquilla está otra vez en la salida. Tus marcas siguen en el croquis.',
  reanudarBoya: 'Te guardé el mando. La barquilla sigue en la boya intermedia. Vamos a por la boya de entrega.',
  entrega: 'Ahí llegó el carrete. Buen ojo para encontrar el paso. Quédate con este tramo de cuerda fina. En el Castillo de La Luz están montando una espiral que gira. Les falta una cuerda para unir la manivela con el móvil. La tuya les viene al pelo.',
  regreso: 'El carrete ya llegó. Si quieres volver a practicar, te dejo otra vez el mando.',
  ensayo: 'Ahí llegó el carrete. Ya tienes buen ojo para encontrar el paso.',
  preparada: 'La boya de entrega está al alcance. Entrega el carrete.',
  pistasVisor: [
    'Fíjate en lo que se ve debajo del brillo. Acopla el filtro al catalejo.',
    'Mira a ambos lados de la boya redonda. Marca el bajo que queda a su izquierda y el que queda a su derecha.',
  ],
  pistasMando: [
    'La salida hacia arriba parece libre, pero termina frente a una roca. Mira qué casillas tienes a la derecha.',
    'Hay paso por la columna C, entre los bajos de B3 y D3.',
    'Vuelve a la salida si te hace falta. Desde allí prueba derecha, derecha, arriba, arriba, derecha, derecha.',
  ],
  terreno: {
    exterior: 'Mar exterior', barra: 'La Barra', roca: 'Roca', agua: 'Agua libre',
    bajo: 'Bajo', boya: 'Boya intermedia', entrega: 'Boya de entrega', salida: 'Salida de La Puntilla',
  },
  acciones: {
    jugar: 'Vamos a probar', aplazar: 'Ahora vuelvo', cerrar: 'Volver al paseo',
    mirar: 'Usar catalejo', acoplar: 'Acoplar filtro antirreflejos',
    mando: 'Abrir el mando', pista: 'Pista', deshacer: 'Deshacer',
    reiniciar: 'Reiniciar tablero', entregar: 'Entregar carrete', isleta: 'Ir a La Isleta', repetir: 'Repetir circuito',
  },
  visorTitulo: 'Bajos del circuito',
  miraBoya: '○ Boya intermedia', bajoMarcado: 'Marcado',
  marcaBajo: (lugar: string) => `Marcar bajo ${lugar}`,
  posicion: (lugar: string, terreno: string) => `Barquilla en ${lugar} · ${terreno}`,
  marcaBarquilla: 'Barquilla', premio: 'Has conseguido la Cuerda fina',
  ensayoTerminado: 'Práctica completada',
  direcciones: { arriba: 'Arriba', abajo: 'Abajo', izquierda: 'Izquierda', derecha: 'Derecha' },
};

export const OFICIOS = {
  lonja: {
    vecina: 'Nina, de la lonja',
    consejo: 'La primera palada de hielo va al fondo. Si echas todo el hielo al final, los filetes de abajo tardan más en enfriarse.',
    titulo: 'Preparar la caja',
    inicio: 'Ayuda a enfriar los filetes de la última descarga. Hay que poner hielo por debajo y por encima.',
    fin: 'Caja lista. Al repartir el hielo por las dos caras, el centro se enfría antes. Ya tienes hielo para Tomás.',
  },
  red: {
    vecina: 'Mila, la redera',
    consejo: 'En la vida real paso la lanzadera por las mallas. En este juego, deja la vuelta al nudo 1 para el final.',
    titulo: 'Remendar la red',
    inicio: 'Lleva la lanzadera por las líneas de puntos. Cose los tres rombos de un tirón y vuelve al 1 sin repetir hilo.',
    fin: 'Tres rombos de la misma medida y la red lista. Llévate la lanzadera de repuesto.',
  },
  barro: {
    vecina: 'Inés, la alfarera',
    consejo: 'De pequeña le hacía cuencos a mi hermano Tomás. Yo subía la pared con churros y él me mojaba las manos.',
    titulo: 'Modelar un cuenco',
    inicio: 'En este alfar trabajamos sin torno. Ajusta cada rollo de barro, o churro, al dibujo y únelo al anterior.',
    fin: 'Dejamos tu pieza a la sombra antes de alisarla y cocerla. Puedes llevarte un cuenco ya cocido.',
  },
  hielo: 'Echar hielo', pescado: 'Colocar filetes', faltaHielo: 'Primero cubre el fondo con hielo.',
  faltaPescado: 'Ya hay hielo en el fondo. Coloca los filetes.', cubrir: 'Cubre también los filetes con hielo.',
  estrechar: 'Estrechar', ensanchar: 'Ensanchar', unir: 'Unir el churro',
  medida: (fila: number, ancho: number, meta: number) =>
    `Churro ${fila}. Anchura ${ancho}. El dibujo marca ${meta}. ${ancho < meta ? 'Ensánchalo.' : ancho > meta ? 'Estréchalo.' : 'Ya encaja.'}`,
  enCurso: 'Oficios de Mogán',
  aMedias: 'A medias',
  hecho: 'Terminado',
  nudo: (n: number) => `Nudo ${n + 1}`,
  seguir: (n: number, opciones: number[]) =>
    `Nudo ${n + 1}. Puedes ir al ${opciones.map(i => i + 1).join(' o al ')}.`,
  roto: 'Desde aquí no hay un hilo hasta ese nudo.',
  atascado: 'Quedan huecos al otro lado. Deshaz puntadas hasta llegar a la bifurcación.',
  pista: 'Pista', deshacer: 'Deshacer', reiniciar: 'Reiniciar', practicar: 'Practicar',
  ensayo: 'Práctica terminada. Tu trabajo anterior sigue guardado.',
  teclas: 'Usa los números del 1 al 9 y el 0 para el nudo 10, o toca los nudos.',
  repetido: 'Ese hilo ya está cosido.',
  faltaAjuste: 'Aún no encaja en el dibujo.',
  faltaCapa: 'Ese no es el orden.',
  listo: 'Trabajo terminado. Puedes practicar otra vez.',
};

export const CUADERNO = {
  inventario: 'Inventario',
  misiones: 'Misiones',
  vacio: 'Aún no llevas ningún objeto.',
  activas: 'En curso',
  terminadas: 'Completadas',
  pendientes: 'Por descubrir',
  recoger: 'Recoger',
  guardado: 'Guardado en el inventario',
  ver: 'Examinar',
  recuerdos: {
    'postal-de-puntagrande': 'La postal del hotel de Las Puntas tiene los sellos de Arturo, la brújula y el telégrafo. En la colección naval puedes volver a mirar las tres piezas.',
    'camion-de-lata': 'Celia aprovechó una lata de sardinas para construirlo. Por San Juan, en El Tamaduste, el ruido de la bocina lo hacían los propios niños. Vuelve a su casa para jugar.',
    'cuaderno-de-bajamar': 'El juyón se refugia bajo un callao. El burgado fabrica su concha. La brujita de roca busca una vacía. Vuelve a La Caleta para jugar otra vez.',
    'album-de-la-restinga': 'Un mero, un angelote y un pejeverde. En el centro de buceo de La Restinga puedes volver a ver tus fotos.',
    'manifiesto-de-la-punta': 'Recreación de una hoja de carga de Las Puntas. La falúa trajo legumbres, teja marsellesa y cemento. En 1934 la carretera de Valverde cambió el comercio del valle.',
    'calco-de-pinta': 'El sol de ocho rayos de la pinta de madera de Rosa. En el canto quedan los rombos de la pleita.',
    'cuaderno-de-mareas': 'Los pescadores se guiaban por la Piedra Picúa para saber si había suficiente agua para descargar la pesca.',
    'postal-del-canal': 'Una postal de Inés para su hermano Tomás. «Si ves la buganvilla desde el barco, ya te falta poco para llegar a casa».',
    'foto-de-la-charca': 'En la antigua charca de la playa de Mogán se varaban las barcas. Al volver de faenar, los pescadores se reunían allí.',
    'nota-de-salazon': 'Una fecha a lápiz, 1911. Aquel año se construyó en la playa una fábrica de salazón de pescado.',
  } as Record<string, string>,
  objetos: {
    'cuaderno-de-mareas': 'Cuaderno de mareas',
    'postal-del-canal': 'Postal del canal',
    'foto-de-la-charca': 'Foto de la charca',
    'nota-de-salazon': 'Apunte sobre la salazón',
    'lanzadera-de-redes': 'Lanzadera de redes',
    'cuenco-de-barro': 'Cuenco de barro',
    'postal-de-puntagrande': 'Postal de Puntagrande',
    'camion-de-lata': 'Camión de lata',
    'cuaderno-de-bajamar': 'Cuaderno de bajamar',
    'album-de-la-restinga': 'Álbum de La Restinga',
    'manifiesto-de-la-punta': 'Manifiesto de La Punta',
    'calco-de-pinta': 'Calco de la pinta de Rosa',
    espada: 'Espada',
    lente: 'Lente',
    'agua-jameos': 'Agua de los Jameos',
    'fragmento-petroglifo': 'Fragmento de petroglifo',
  } as Record<string, string>,
};

export const GOLFO = {
  hotel: 'Hotel Puntagrande',
  rotulo: 'HOTEL',
  escalera: 'Estás al pie del que fue el hotel más pequeño del mundo. En 1884 se levantó aquí un almacén que también sirvió de aduana. Sube a la puerta azul para ver la colección naval.',
  pescante: 'El pescante · Descargar la falúa',
  muelle: 'En 1908 instalaron aquí un pescante como este. Las falúas, unas barcas pequeñas, traían la carga de los barcos fondeados. El pescante la subía al muelle.',
  letrero: 'LA FRONTERA',
  aMaceta: 'La Maceta',
  aPuntas: 'Las Puntas',
  salida: 'Toca la puerta azul para entrar en el hotel o la señal para caminar a La Maceta. El pescante está detrás del hotel.',
  cargado: 'Las mercancías ya están en el muelle. La puerta azul del hotel da a la colección naval.',
  travesia: 'Toca una tarima para asomarte o elige un mirador en la lista de destinos.',
  vuelta: 'Toca el agua para acercarte a los charcos. Elige Las Puntas para volver a pie.',
  irMaceta: '← La Maceta',
  irPuntas: 'Las Puntas →',
  salirMaceta: 'Recorrer el sendero hasta las piscinas de La Maceta',
  salirPuntas: 'Recorrer el sendero hasta el Hotel Puntagrande en Las Puntas',
  parar: 'Detener paseo',
  mirador: 'Mirador de Puntagrande',
  camino: 'La escalera del hotel queda al final del istmo. Sigue el sendero con el mar a tu derecha para llegar a los charcos de La Maceta.',
  maceta: 'Piscinas de La Maceta',
  terrazas: 'Mirador de La Maceta',
  vistaPiscinas: 'Desde el paseo se distinguen los tres charcos. Baja entre las paredes de piedra y busca el paso en forma de Y que los separa.',
  merendero: 'El merendero',
  sombra: 'Bajo el cañizo se está a la sombra, pero el salitre llega hasta la mesa. Frente a ti, los dos charcos pequeños se separan del grande por una lengua de roca.',
  dragon: 'Roque del Dragón',
  cresta: 'Sigue con la vista el dique que sale de la piscina. Al otro lado de la rompiente asoma el lomo de piedra del Dragón. ¿Ves la cresta?',
  agua: 'El mar llena los charcos entre las coladas. Mira cómo cambia el agua al pasar la espuma por encima del borde.',
  paseo: 'Sendero litoral',
  plaza: {
    nombre: 'Plaza de Las Puntas',
    texto: 'El corazón del barrio costero, con casas encaladas y la parada de la guagua que recorre el Golfo.',
  },
  ermita: {
    nombre: 'Ermita de San Juan Bautista',
    texto: 'Mira el tejado desde la acera. ¿Ves cómo sube hacia la cruz? Alejandro Beautell aprovechó el solar triangular para que la nave se estreche y gane altura hasta llegar al altar, donde entra la luz.',
  },
  lavaderos: {
    nombre: 'Lavaderos de La Maceta',
    texto: 'El agua del pozo era salobre, con un poco de sal. Hasta aquí bajaban las familias del valle para lavar la ropa en las pilas. Imagina la vuelta con la cesta a cuestas.',
  },
  finca: {
    nombre: 'Muro de piedra seca',
    texto: 'Las piedras se sostienen unas a otras, sin cemento. Si miras de cerca la lava, verás puntitos de color. La haüyna es azul y el olivino, verde.',
  },
  miradores: {
    pozo: {
      nombre: 'Mirador Punta del Pozo',
      texto: 'Entra un momento en la punta. ¿Ves cómo la costa se pliega sobre sí misma? Al otro lado de la curva empiezan las terrazas de La Maceta.',
    },
    gusmines: {
      nombre: 'Los Gusmines',
      texto: 'Una lengua de lava se metió en el mar y se enfrió. A los lados, las olas han ido arrancando trozos. Hoy miras el Atlántico desde lo que quedó en pie.',
    },
    zamora: {
      nombre: 'Punta de Zamora',
      texto: 'Gira la vista hacia el valle. Las paredes de piedra que separan las fincas llegan casi hasta el borde del risco.',
    },
    columnas: {
      nombre: 'Columnas de basalto',
      texto: 'Parecen talladas a mano. Al enfriarse, la lava se contrajo y se fue agrietando en prismas. ¿Cuántos lados puedes contar en una de las columnas?',
    },
    izquierdo: {
      nombre: 'Punta Izquierdo',
      texto: 'La sombra de las tablas cae a rayas. Mira entre los postes, al pie del acantilado. Las olas dejan un hilo blanco en cada recodo de la lava.',
    },
    puntas: {
      nombre: 'Mirador de Las Puntas',
      texto: 'El sendero de tierra pasa entre dos muretes sobre el malpaís. Prueba a seguir con la vista una de las coladas hasta donde se pierde bajo el agua.',
    },
    rio: {
      nombre: 'Mirador de El Río',
      texto: 'Busca las pequeñas puntas de lava que se adentran en el agua. Son como una maqueta de toda la costa que recorre el sendero.',
    },
    arco: {
      nombre: 'Arco de Las Puntas',
      texto: '¡Una ventana en la roca! El mar ha ido abriendo este arco en la lengua de lava. Se ve mejor desde aquí, sin pisar la piedra que lo sostiene.',
    },
  },
  basalto: 'Las olas abren huecos en la lava. Las puntas de roca que resisten el oleaje dibujan este borde de sierra.',
};

export const PESCANTE = {
  lugar: 'Las Puntas · 1925',
  nombre: 'El pescante',
  jugar: 'Descargar',
  continuar: 'Continuar',
  otra: 'Otra vez',
  cerrar: 'Salir',
  practica: 'Practicar',
  repaso: 'Todo a salvo. La falúa está lista para volver al barco fondeado.',
  calmar: 'Sin prisa',
  activarCalma: 'Detener las olas y mover el gancho por pasos',
  activarOleaje: 'Restaurar el movimiento de las olas y el balanceo del gancho',
  izquierda: 'Mover la pluma a la izquierda',
  derecha: 'Mover la pluma a la derecha',
  guia: 'Toca el destino o arrastra el gancho. Usa ← y → para mover y E para accionar el torno.',
  bultos: { legumbres: 'Legumbres', tejas: 'Teja marsellesa', cemento: 'Cemento' },
  cuenta: (n: number) => `${n} de 3 en tierra`,
  proximo: (n: number) => `${n === 2 ? 'Queda un bulto' : 'Quedan dos bultos'}. Cada descarga queda guardada.`,
  fases: {
    buscar: 'Enganchar', enganchar: 'Bajando…', izar: 'Izando…',
    llevar: 'Depositar', depositar: 'Bajando…', recoger: 'Subiendo…', listo: 'Volver al muelle',
  },
  levantar: '¡Bien sujeto! El torno sube la carga por encima del muelle.',
  baja: 'Baja el gancho hasta la anilla de la carga.',
  apoyar: 'Despacio, hasta que el bulto toque la madera.',
  izado: 'En tierra. Recogemos el cable para el siguiente viaje.',
  buscar: 'Toca el bulto señalado en la falúa',
  llevar: 'Lleva la carga al hueco señalado del muelle',
  corrijo: 'Aún no.',
  hacia: { izquierda: 'a la izquierda', derecha: 'a la derecha' },
  centrado: '¡En línea! Engancha el bulto.',
  dejar: '¡En línea! Ya puedes depositarlo.',
  frenar: 'Suelta el mando y deja que se frene el balanceo.',
  paso: (n: number, direccion: string) => `${n} ${n === 1 ? 'paso' : 'pasos'} ${direccion}.`,
  fin: '¡Descarga completa!',
  premio: 'Guardas en el inventario el manifiesto de La Punta con los tres tipos de mercancía.',
};

export const RESTINGA = {
  pancho: {
    nombre: 'Plaza del mero Pancho',
    texto: '¡Ahí asoma Pancho! Los buceadores lo conocían en el mar de las Calmas. Fíjate en el labio de abajo. Ahora gira la vista para ver qué asoma por detrás.',
    reverso: '¡La cola redondeada de un mero! La Restinga le dedicó esta escultura en 2019. Desde la plaza puedes seguir la senda de lava hasta el muelle viejo.',
  },
  vereda: {
    nombre: 'Senda del malpaís',
    texto: 'Desde aquí se ve el perfil de la colada, lleno de entrantes. A un lado del sendero está la plaza del mero Pancho y al otro, el muelle viejo.',
  },
  orilla: {
    nombre: 'Playa de La Restinga',
    texto: 'Los callaos asoman en la arena negra. Prueba a caminar por la orilla y luego vuelve sobre tus huellas hasta el lavapiés, junto a la escalera.',
  },
  lavapies: {
    nombre: 'Lavapiés',
    texto: 'Al pisar la rejilla, un chorro de agua te quita la arena de los zapatos. ¿Puedes volver a la avenida por la rampa junto al muelle?',
  },
  pantalan: {
    nombre: 'Pantalán',
    texto: 'Mira las anillas de los pilotes. Guían la plataforma para que suba y baje con la marea. El muelle de hormigón se queda a la misma altura.',
  },
  centro: {
    nombre: 'Amarres del centro',
    texto: 'Desde el extremo de la T se ven los otros dos pantalanes. ¿Ves esas piezas con dos cuernos? Son cornamusas. En ellas se hacen firmes los cabos de amarre.',
  },
  rampa: {
    nombre: 'Pasarela de poniente',
    texto: 'Aquí la pasarela se apoya en el muelle viejo. Si baja la marea, el otro extremo baja con el pantalán y la cuesta se hace más empinada.',
  },
  viejo: {
    nombre: 'Muelle viejo',
    texto: 'El primer abrigo del pueblo. Sigue la pasarela junto a los barcos hasta la playa y podrás volver por la avenida.',
  },
  paseo: {
    nombre: 'Paseo alto del dique',
    texto: 'Desde aquí se ve cómo el dique resguarda a las barcas. Al otro lado de la bocana, el mar se abre hacia el sur.',
  },
  papel: {
    nombre: 'Barquitos de papel',
    texto: '¡Una flota de papel sobre el basalto! Mira las proas. ¿Has visto cómo se enroscan las olas bajo los barcos?',
  },
};

export const FOTOSUB = {
  lugar: 'La Restinga',
  nombre: 'Fotosub',
  buscar: 'Entra en el centro de buceo de la avenida para fotografiar los peces de la bocana.',
  mesa: 'Toca la cámara amarilla y busca tres peces en la bocana. Empieza por el arco de lava.',
  logro: 'Toca un marco para ampliar tu foto o usa la cámara para practicar.',
  abrir: 'Hacer fotos',
  ver: 'Ver mis fotos',
  hablar: 'Hablar con Naira',
  persona: 'Naira, fotógrafa',
  consejo: [
    'En El Hierro se celebra el Open Fotosub. A mí me gusta volver a tierra con un detalle que no había visto antes.',
    'Toca el pez para centrarlo y ajusta el zoom. ¿Ves el labio de abajo del mero? Ahora compáralo con el de la estatua de Pancho, en la plaza.',
    'Si se te escapan, pulsa «Sin prisa». El agua se queda quieta y puedes encuadrar a tu aire.',
  ],
  gracias: '¡Ahí está el angelote! Con esas aletas tan anchas parece una raya. Mira las dos aletas del lomo, casi en la cola.',
  cerrar: 'Salir',
  calmar: 'Sin prisa',
  pausa: 'Detén los peces mientras encuadras',
  nadar: 'Deja que vuelvan a nadar',
  disparar: 'Fotografiar',
  repetir: 'Practicar',
  seguir: 'Seguir',
  fin: 'Terminar',
  album: 'Álbum',
  anterior: 'Foto anterior',
  siguiente: 'Foto siguiente',
  acercar: 'Acercar',
  alejar: 'Alejar',
  tecla: 'Flechas para encuadrar · − y + para el zoom · E para disparar',
  mover: 'Toca un pez o arrastra el fondo',
  movil: 'Toca un pez para centrarlo',
  guardado: '¡Álbum en el inventario!',
  practica: 'Práctica',
  fallo: 'Ajusta el visor',
  listo: '¡Enfocado!',
  guia: {
    izquierda: '← Izquierda',
    derecha: 'Derecha →',
    arriba: '↑ Arriba',
    abajo: '↓ Abajo',
    acercar: 'Acércate con +',
    alejar: 'Aléjate con −',
    lista: '¡Dispara!',
  },
  pez: { mero: 'Mero', angelote: 'Angelote', pejeverde: 'Pejeverde' },
  ficha: {
    mero: 'Como Pancho, tiene la cola redondeada y la mandíbula de abajo un poco más larga.',
    angelote: 'Es un tiburón. De día se esconde en la arena con los ojos hacia arriba.',
    pejeverde: 'Sigue las líneas azules de la cara hasta el hocico puntiagudo.',
  },
  foto: (i: number, total: number) => `Foto ${i} de ${total}`,
  cuenta: (n: number) => `${n} de 3`,
};

export const CALETA = {
  aves: {
    nombre: 'Aves de bajamar',
    texto: 'Fíjate en las patas naranjas. El vuelvepiedras mete el pico bajo un callao y hace palanca. ¿Qué se esconde debajo?',
    reverso: 'Su vecino tiene las patas más claras y una ceja blanca. Hasta cuando se para, el andarríos chico balancea la cabeza y la cola.',
  },
  mirador: {
    nombre: 'Mirador de las piscinas',
    texto: 'Desde la azotea se entiende la forma de la costa. Un vaso junto a la caseta, dos al otro lado de las gradas y, al fondo, la escalera que baja directa al mar.',
  },
  solarium: {
    nombre: 'Solárium de las jardineras',
    texto: 'Tres palmeras y cuatro jardineras. Busca la que solo tiene verodes. Entre las piedras negras del picón asoman sus rosetas de hojas verdes.',
  },
  grabados: {
    nombre: 'Camino de la costa',
    texto: 'Los bimbaches grabaron signos en el basalto de La Caleta. Muchos se agrupan en líneas verticales. Son parte de la escritura líbico-bereber.',
  },
  curva: {
    nombre: 'Curva de la barandilla',
    texto: 'Sigue la línea blanca sobre la lava. Hacia la caseta redonda te lleva a las piscinas. Cuesta arriba, vuelve a las casas.',
  },
  mar: {
    nombre: 'Escalera al mar',
    texto: 'El pasamanos se pierde en el Atlántico. ¿Ves cómo la espuma rodea el último escalón?',
  },
  horno: {
    nombre: 'Calle El Horno',
    texto: 'Mira hacia el mar desde la baranda. ¿Distingues los tres vasos a dos alturas? Sigue la acera cuesta abajo y baja por la escalera hasta las cuatro jardineras.',
  },
};

export const BAJAMAR = {
  nombre: 'A salto de ola',
  jugar: 'Ser el vuelvepiedras',
  seguir: 'Volver a la laja',
  practicar: 'Otra vuelta',
  salir: 'Salir',
  calmar: 'Sin prisa',
  ritmo: 'Volver a jugar con olas',
  volver: 'Al paseo',
  tecla: 'Flechas o WASD para saltar · E para actuar · Esc para salir',
  inicio: 'Toca las rocas para saltar hasta el callao con estrella. También puedes seguir la flecha con el botón.',
  camino: 'La flecha indica el próximo salto. Cruza las lajas rayadas cuando baje el agua.',
  vuelta: '¡Tres hallazgos! Regresa por el nuevo paso hasta la huella de la salida.',
  ola: 'La ola tapa el paso. Saltarás en cuanto se retire.',
  seco: '¡A cubierto! Has volado hasta una roca seca. Se conservan tus hallazgos.',
  hueco: 'Por ahí no hay paso. Sigue la flecha hasta el callao con estrella.',
  huecoVuelta: 'Por ahí no hay paso. Sigue la flecha hasta la huella de la salida.',
  pico: 'Vuelve a pulsar cuando la marca esté entre las dos rayas.',
  levantar: 'Haz palanca con el pico para descubrir qué hay bajo la piedra.',
  pronto: 'Faltó meter un poco más el pico. Vuelve a probar.',
  tarde: 'El pico bajó demasiado. Vuelve a probar.',
  salto: 'Saltar',
  bajar: 'Meter el pico',
  fuerza: 'Hacer palanca',
  ahora: '¡Ahora!',
  paso: '¡Paso abierto!',
  esperar: 'Esperar la ola',
  continuar: 'Seguir',
  fin: 'Cuaderno de bajamar',
  estreno: 'Guardas los tres hallazgos en tu inventario. En la costa real observa desde el paseo y deja las piedras en su sitio.',
  hecho: 'Ya tienes las tres anotaciones en tu cuaderno. Puedes repetir el recorrido.',
  cuenta: (n: number) => `La Caleta · ${n} de 3`,
  animales: {
    juyon: 'Juyón',
    burgado: 'Burgado',
    ermitanio: 'Brujita de roca',
  },
  pista: {
    juyon: 'Este cangrejo se refugia bajo las piedras entre la pleamar y la bajamar. ¿Lo ves caminar de lado?',
    burgado: 'El burgado tiene una concha en espiral. Cuando se recoge, un tapón llamado opérculo cierra la entrada.',
    ermitanio: 'Es un cangrejo ermitaño. Vive dentro de una concha vacía y busca otra más grande cuando crece.',
  },
};


export const TAMADUSTE = {
  nombre: 'El Tamaduste',
  bienvenida: 'Sigue la tarima hasta la escalera azul. En la casa de postigos verdes, Celia te enseña a jugar con un camión de lata.',
  rio: {
    nombre: 'El Río',
    texto: '¿Dónde nace este río? Mira por dónde entra el agua. Aquí llamamos El Río al brazo de mar que se cuela entre las coladas.',
    reverso: 'Desde el trampolín se ve la entrada. Cuando la ola rompe en la punta, al fondo de la ensenada apenas se mueve el agua.',
  },
  gradas: {
    nombre: 'Gradas de la orilla',
    texto: 'El agua oscurece la piedra. Fíjate en los peldaños mojados que han quedado al aire. ¿Hasta dónde llegó la última ola?',
  },
  mirador: {
    nombre: 'Mirador del quiosco',
    texto: 'La punta de enfrente resguarda El Río. Ahora busca el blanco de las olas en la boca de la ensenada.',
  },
  escalera: {
    nombre: 'Escalera azul',
    texto: 'En la orilla la tabla sigue la curva de la lava. Por encima del muro, los cardones crecen en bancales de piedra seca.',
  },
  verodes: {
    nombre: 'Calle Los Verodes',
    texto: 'Mira el borde de la jardinera. El verode guarda agua en sus tallos carnosos. En la estación seca puede quedarse casi sin hojas.',
  },
  verano: {
    nombre: 'Las mudadas',
    texto: 'Por San Juan, muchas familias bajaban de Valverde a pasar el verano. Aquel traslado con cestos y alforjas se llamaba la mudada.',
    reverso: 'Algunos llegaban por el camino del Jable. Desde aquí abajo, Celia jugaba a adivinar quién venía al doblar la curva. Entra por la puerta verde para conocerla.',
  },
  cueva: {
    nombre: 'Frente a la Cueva de los Barcos',
    texto: 'Al otro lado del agua, en la base del risco, se abre la Cueva de los Barcos. Hay quien recuerda las paellas que se hacían a su sombra.',
  },
};

export const MUDADA = {
  casa: 'Casa del camión de lata',
  mesa: 'La pista recorre la mesa de Celia. Toca el camión para llevar los tres cestos de Valverde a El Tamaduste.',
  hecho: 'El camión de Celia ya está en tu mochila. Puedes volver a recorrer la pista.',
  abrir: 'Jugar a las mudadas',
  repetir: 'Otra mudada',
  continuar: 'Seguir la mudada',
  persona: 'Celia, veraneante',
  hablar: 'Hablar con Celia',
  consejo: [
    'Por San Juan nos mudábamos de Valverde al Tamaduste. En cuanto llegábamos, a esperar en la curva. ¡A ver quién veía primero a los amigos!',
    '¿Ves ese camión? Era una lata de sardinas. Dibujábamos la carretera en la tierra y la bocina la poníamos nosotros. ¡Pi, pi!',
    'Te toca. Gira hacia los cestos y toca la bocina en los cruces. Si prefieres ir por turnos, elige «Sin prisa».',
  ],
  gracias: '¡Juuu! Ese era nuestro saludo desde el camino del Jable. Guarda la lata, que otro verano habrá que volver.',
  nombre: 'El camión de lata',
  cuenta: (n: number) => `Cestos · ${n}/3`,
  mando: 'Empujar',
  ayuda: '← → o A D para girar · E para empujar o pitar · ↓ para frenar · Esc para salir',
  calma: 'Sin prisa',
  ritmo: 'Recuperar la velocidad normal',
  salir: 'Salir',
  practica: 'Practicar',
  volver: 'Volver a casa',
  izq: 'Izquierda',
  der: 'Derecha',
  frenar: 'Frenar',
  seguir: 'Seguir',
  bocina: '¡Pi, pi!',
  avanzando: 'En marcha',
  inicio: 'Empuja el camión y gira a la izquierda hacia la manta. También puedes tocar el cesto.',
  pausa: 'Camión parado. Empuja para seguir.',
  lento: 'El camión te espera ante cada curva. Pulsa el botón central para dar el siguiente paso.',
  cruce: '¡Viene otro camión! Toca la bocina para que se aparte.',
  sitio: 'Ya te deja pasar. ¡Adelante!',
  bultos: ['La manta, a la izquierda.', 'Los higos, a la derecha.', 'El caldero, a la izquierda.'],
  sortear: (lado: number) => lado < 0 ? 'Piedras en la curva. Pasa por la izquierda.' : 'Piedras en la curva. Pasa por la derecha.',
  recuerdos: [
    '¡La manta! En los años cincuenta, muchas familias hacían la mudada a pie, con cestos y alforjas.',
    'Higos para la merienda. Desde la curva del camino del Jable ya podíamos ver quién bajaba.',
    'El caldero, bien sujeto. En verano nos juntábamos a comer a la sombra de la Cueva de los Barcos.',
  ],
  meta: '¡Ya se ve El Río! Pasa bajo las banderas para entregar los tres cestos.',
  fin: '¡Llegó la mudada!',
  premio: 'Celia te regala el camión de lata.',
  regreso: '¡Los tres cestos en casa!',
  resultado: (n: number) => n === 0 ? '¡Sin frenazos de emergencia!' : n === 1 ? 'Un frenazo de emergencia.' : `${n} frenazos de emergencia.`,
};

export const COLECCION = {
  sala: 'Colección naval',
  ver: 'Examinar la colección',
  buscar: 'Toca a Arturo, la brújula o el telégrafo. Busca las tres marcas de tu postal.',
  postal: 'Tu postal ya lleva los tres sellos. Puedes volver a mirar las piezas del hotel.',
  abrir: 'Ver la postal',
  salir: 'Volver a la sala',
  cerrar: 'Cerrar',
  proxima: 'Otra pieza',
  sellar: 'Sellar',
  izquierda: 'Girar a la izquierda',
  derecha: 'Girar a la derecha',
  listo: '¡En posición! Pulsa Sellar.',
  ayuda: 'Arrastra para girar · ← → Girar · E Alinear y sellar · Esc Salir',
  piezas: 'Piezas de la colección',
  sellada: 'Sello conseguido',
  girando: 'Girando…',
  alinearIzq: 'Alinear ←',
  alinearDer: 'Alinear →',
  cuenta: (n: number) => `Puntagrande · ${n}/3 sellos`,
  corta: { arturo: 'Arturo', brujula: 'Brújula', telegrafo: 'Telégrafo' },
  nombre: { arturo: 'El buzo Arturo', brujula: 'La brújula', telegrafo: 'El telégrafo de máquinas', postal: 'Postal de Puntagrande' },
  busca: {
    arturo: 'Gira a Arturo hasta ver de frente la toma de aire de su casco.',
    brujula: 'Gira la caja hasta que la N coincida con la punta roja de la aguja.',
    telegrafo: 'Da la vuelta al telégrafo. Pon de frente la esfera con las dos agujas.',
  },
  nota: {
    arturo: 'En Las Puntas llaman Arturo a este buzo. Por la manguera de una escafandra como esta llegaba el aire desde la superficie.',
    brujula: '¿Viste la punta roja? Aunque gires la caja, la aguja imantada sigue señalando el norte magnético.',
    telegrafo: 'Según el hotel, el telégrafo venía del Viera y Clavijo. Una aguja indicaba la orden del puente y la otra, la respuesta de máquinas.',
    postal: 'De la aduana al hotel. Tu postal de Las Puntas ya está en la mochila. ¿Reconoces la escalera entre las olas?',
  },
};
