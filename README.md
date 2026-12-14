# Titanomaquia · El asalto al Olimpo

Prototipo de acción 2D con escenarios ilustrados, figuras articuladas y sonido sintetizado. Abre index.html en un navegador moderno. También puedes ejecutar `python3 -m http.server 8000` y visitar http://localhost:8000. Sin dependencias ni recursos externos.

Elige a Atlas, Cronos o Prometeo con 1, 2 o 3. Cruza el Tártaro y derrota a Ares, Poseidón y Zeus en una sola partida. Tienes una sola vida. El portal y las victorias ya no te curan automáticamente. Las franjas rojas anticipan los rayos de Zeus. Salta para alcanzarlo cuando se eleve.

## V7 · La mirada del Olimpo

![Atlas, Cronos y Prometeo en la selección de titanes](seleccion.png)

Atlas combate con los puños envueltos en bronce y una pesada cadena sobre el pecho. A Cronos lo delatan la capucha violeta y el reloj que gira tras su hombro. Prometeo corre con la bufanda al viento y una llama turquesa en la mano.

![Prometeo frente a Zeus en la cima del Olimpo](olimpo.png)

En los duelos, una aparición del dios domina el cielo. Sus ojos se encienden al preparar un ataque y su imagen se intensifica al entrar en furia. Ares arde bajo el eclipse, Poseidón agita las olas y Zeus despliega sus alas mientras cae la tormenta. Fíjate en la figura que lucha sobre las plataformas para calcular las distancias.

La V7 mantiene las rutas, los poderes y la dificultad de la V6. Las ilustraciones y el sonido están integrados en `index.html`. Basta con descargar ese archivo para jugar sin conexión.

## V6 · Los tesoros del Tártaro

Dos encrucijadas te esperan antes de Ares. Al aterrizar junto a una señal, elige entre visitar el bazar, desafiar al minijefe o seguir adelante. Puedes consultar los precios y salir sin comprar para elegir otro camino. Cada compra o combate consume ese desvío. Los tres guardianes de los sellos siguen siendo obligatorios.

![Caronte y la Hidra en la primera encrucijada](encrucijada.png)

**Prueba el recorrido de la demo** abriendo `index.html#0000005B` y eligiendo a Prometeo. Para compartir otra partida, copia las ocho cifras hexadecimales que aparecen en la pausa y ponlas después de `#`. Sin el código, cada intento nuevo genera una ruta al azar.

### Minijefes y objetos legendarios

En **la Cisterna**, la Hidra retrocede y dispara tres proyectiles. Cuando los ojos se iluminen, prepárate para esquivar. En **el Crisol**, Talos levanta los brazos antes de golpear el suelo. Salta para evitar la onda y vigila dónde aparecen las erupciones. Ambos entran en furia al perder la mitad de la vida.

![Prometeo invoca al fénix en la Cisterna](hidra.png)

Vencer te devuelve al lugar donde entraste con la vida que te quede y el poder listo. Cada victoria ofrece dos objetos distintos. Puedes llevarte uno con su maldición o renunciar a ambos por 10 óbolos extra. Las maldiciones se acumulan y aparecen en la pausa.

| Objeto | Ventaja | Maldición |
| --- | --- | --- |
| Corona solar | +8 de daño cuerpo a cuerpo | Cada ataque recibido causa 5 más de daño |
| Alas de Ícaro | Triple salto y +20 de alcance | Las curaciones se reducen a la mitad, redondeando hacia arriba |
| Égida de ónice | Bloquea uno de cada tres ataques que te alcanzarían | La esquiva tarda 0,37 s más en recargarse |
| Ojo del caos | Cada cuarto impacto cuerpo a cuerpo triplica el daño | El poder tarda 4 s más en recargarse |

### El bazar

Las sombras y los espíritus dan 3 óbolos, los guardianes 7 y los minijefes 6. Si llegas al portal de Ares con al menos 7, Hécate te ofrece una última compra.

- **7 óbolos** por ambrosía para recuperar hasta 30 de vida.
- **10 óbolos** por la Moneda de Estigia de Caronte, que cura 3 por enemigo derrotado, o el Ascua lunar de Hécate, que añade 2 de daño cuerpo a cuerpo. Si ya tienes el Ascua, Hécate ofrece Vigor, que aumenta la vida máxima en 12 y recupera hasta 12.
- **12 óbolos** por purificar la maldición más antigua. Esta opción sustituye al objeto del mercader cuando llevas una maldición. Conservas la ventaja del objeto legendario.

Los óbolos, las compras y los objetos legendarios se pierden al morir.

## V5 · Una vida por intento

Cada partida combina tres cruces de lava y cambia las patrullas, la altura de los guardianes y la posición de parte del botín. El Tártaro, las Catacumbas y la Forja conservan su orden. La semilla identifica el recorrido. Perder elimina todos los sellos, las reliquias y las mejoras del intento.

![Elección de reliquia y néctar](reliquias.png)

En cada cofre y después de vencer a Ares o Poseidón, elige una de tres cartas. Las reliquias duran hasta el final de la partida. Hay 12 distintas y las que ya llevas no vuelven a salir. Los pactos de la carta central ofrecen más fuerza a cambio de vida máxima o mayor daño recibido. Si ya llevas los tres pactos, la carta central ofrece otra reliquia sin coste. El néctar recupera hasta 18 de vida, 38 en el cofre secreto o 27 tras un duelo. Elegirlo implica renunciar a las dos reliquias.

Los guardianes se reparten tres habilidades. La barra bajo el nombre avisa de la próxima activación.

- **Brasa** marca una zona antes de que brote fuego. Salta o sal del área.
- **Eco** dispara en dos direcciones. Aprovecha el hueco entre los proyectiles.
- **Furia** encadena dos ataques. El segundo puede cambiar de dirección.

Al llegar a la mitad de su vida, Ares carga y deja una erupción, Poseidón lanza una descarga adicional y Zeus invoca rayos extra. Las flechas rojas indican la trayectoria de la embestida.

## Controles

- A y D o flechas para moverte.
- Espacio para saltar dos veces o tres con las Alas de Ícaro.
- Mantén J para atacar. K permite esquivar en la dirección en que miras.
- L o el botón Poder para activar la habilidad de tu titán. También puedes pulsar su indicador en la esquina inferior izquierda.
- Pulsa 1, 2 o 3 para elegir una carta, o tócala. También puedes usar las flechas y Enter.
- P para pausar y consultar las reliquias y la semilla. Al terminar, Enter vuelve al menú para una nueva ruta. R o el botón de repetición reinician la misma semilla con el mismo titán y sin mejoras. Si abres los mismos cofres y eliges las mismas cartas, las ofertas se repiten.
- En móvil usa los botones en horizontal y toca la barra superior para pausar.

La partida se reinicia al perder o recargar. En móvil, gira el dispositivo en horizontal para ver el recorrido completo.

## Nivel 1 · Las puertas del Tártaro

![Prometeo invoca al fénix ante el primer guardián](tartaro.png)

Recorre el Tártaro, las Catacumbas y la Forja de Ares. **Derrota a los tres guardianes con rombo dorado** para conseguir sus sellos. El indicador inferior derecho marca tu posición, los guardianes pendientes y el portal. Si te dejas alguno atrás, puedes volver a buscarlo. Las sombras atacan de cerca y los espíritus alados disparan a distancia. Cuando veas el signo de exclamación, prepárate para esquivar.

- Cruza los ríos de lava con el doble salto. Una caída cuesta 14 puntos de vida y te devuelve al último tramo de suelo firme.
- Acércate a los cinco cofres para abrirlos. Son opcionales y uno está oculto. Busca una grieta turquesa en lo alto de las Catacumbas.
- El portal recarga el poder y conserva la vida con la que llegas. Cruza a ras de suelo para enfrentarte a Ares. Conservas las mejoras de los cofres durante el resto de la partida.
- Tras Ares podrás elegir un don y continuar con los duelos de Poseidón y Zeus.

## Poderes de los titanes

El recorrido y cada duelo empiezan con el poder listo. Cuando termina el efecto empieza un temporizador de 8 segundos. Cada golpe cuerpo a cuerpo acertado desde que activaste el poder le resta 0,7 segundos. Durante el recorrido necesitas además conectar al menos tres golpes para volver a usarlo. Los puntos bajo la barra indican tu progreso. En los duelos basta con el temporizador. La pausa detiene ambos temporizadores.

| Titán | Poder | Efecto |
| --- | --- | --- |
| Atlas | Ira de la tierra | Hace brotar roca bajo el dios, inflige 36 de daño y bloquea los ataques durante 1,7 segundos. |
| Cronos | Tiempo detenido | Inmoviliza al dios, sus proyectiles y sus rayos durante 2 segundos. Puedes moverte y seguir golpeando. |
| Prometeo | Fénix celeste | Invoca un fénix que sigue al enemigo en el aire e inflige 48 de daño al alcanzarlo. |

## Combate y animación

![Cronos detiene el tiempo contra Poseidón](duelo.png)

El brazo del rival se ilumina justo antes de atacar. Salta o esquiva cuando veas el destello. La barra fina bajo tu vida se rellena cuando vuelve a estar disponible la esquiva. Al encadenar impactos cambian la postura y el arco del ataque. El tercer golpe tiene una pausa de impacto más larga. Recibir daño o pasar demasiado tiempo sin acertar reinicia el contador.

El juego usa Canvas 2D. La simulación avanza a 60 pasos por segundo en un espacio de 480 × 270 unidades. La resolución de dibujo se adapta a la pantalla hasta 1920 × 1080 píxeles. Las figuras se dibujan con curvas, degradados y articulaciones que siguen el movimiento de los luchadores. El zoom responde a la distancia entre ellos.

Las cuatro láminas WebP integradas al final del HTML contienen los retratos y los paisajes. Los retratos están organizados en tres columnas y los paisajes en tres filas.

## Pruebas opcionales

Con Python, Playwright y Chromium instalados, ejecuta `python tests/check.py`. Se comprueban los cruces generados con la velocidad de Atlas, las semillas, los controles táctiles, las dos arenas, la vuelta a la ruta, las compras, las maldiciones y la muerte en Chromium. También se comprueba la carga de las ilustraciones y el dibujo de las tres arenas al entrar en furia. La prueba de conectividad evalúa saltos sin enemigos.
