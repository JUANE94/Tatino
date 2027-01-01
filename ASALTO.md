# Titanomaquia · El asalto al Olimpo

[Elegir juego](https://juane94.github.io/Tatino/jugar/) · [Ecos de la Tierra](README.md) · [Historial de versiones](HISTORIAL.md)

Elige a Atlas, Cronos o Prometeo y enfréntate a Ares, Poseidón y Zeus. Al terminar la historia de Lía en el mismo navegador, también puedes elegirla para el asalto. El prólogo se puede saltar y volver a ver en el mapa.

Cada intento tiene su propia semilla. Los sellos, las reliquias y los pactos duran hasta el final de ese intento. El portal y las victorias conservan la vida que te quede. Puedes practicar los combates por separado o jugar el desafío del día.

En el Tártaro, consigue tres sellos para retar a Ares. En el Reino de las Mareas, busca las perlas antes del duelo con Poseidón. En la cima, sal de las franjas rojas que anuncian los rayos de Zeus. Consulta las notas sobre [las perlas y el altar](HISTORIAL.md#las-tres-perlas), [el bazar](HISTORIAL.md#el-bazar) y [las reliquias](HISTORIAL.md#v19--reliquias-que-cambian-la-pelea).

## Controles

![Pantalla de controles](controles.png)

| Acción | Teclado | Mando | Móvil |
| --- | --- | --- | --- |
| Moverse | A y D o flechas | Palanca o cruceta | Arrastra el pulgar izquierdo |
| Saltar, dos veces en el aire | Espacio, W o ↑ | A | Salto |
| Golpear, se puede mantener | J o X | X | Golpe |
| Esquivar | K o Mayús | B o RB | Esquiva |
| Poder | L o C | Y o RT | Poder |
| Pausa | P o Esc | Menú | Toca el rombo superior |
| Pantalla completa | F | | Botón de la portada o la pausa |
| Sonido | M | | Menú o pausa |

En los menús usa las flechas e Intro, la cruceta y A, o toca la opción. También puedes elegir carta con 1, 2 o 3. En «Controles» puedes cambiar la tecla principal de cada acción; el navegador la recuerda.

La pausa muestra las reliquias y la semilla. «Repetir intento», o R al terminar, reinicia la misma semilla con el mismo titán y sin mejoras: si abres los mismos cofres y eliges las mismas cartas, las ofertas se repiten. La partida se reinicia al perder o recargar. En el móvil, gira el dispositivo en horizontal.

## Nivel 1 · Las puertas del Tártaro

![Atlas ante el primer guardián](tartaro.png)

Recorre el Tártaro, las Catacumbas y la Forja de Ares. **Derrota a los tres guardianes con rombo dorado** para conseguir sus sellos. El indicador inferior derecho marca tu posición, los guardianes pendientes y el portal. Si te dejas alguno atrás, puedes volver a buscarlo. Las sombras atacan de cerca y los espíritus alados disparan a distancia. Cuando veas el signo de exclamación, prepárate para esquivar.

- Cruza los ríos de lava con el doble salto. Una caída cuesta 14 puntos de vida y te devuelve al último tramo de suelo firme.
- Acércate a los cinco cofres para abrirlos. Son opcionales y uno está oculto. Busca una grieta turquesa en lo alto de las Catacumbas.
- El portal recarga el poder y conserva la vida con la que llegas. Cruza a ras de suelo para enfrentarte a Ares. Conservas las mejoras de los cofres durante el resto de la partida.
- Tras Ares podrás elegir un don y continuar en el Reino de las Mareas.

## Poderes de los titanes

![Selección de titanes](seleccion.png)

El recorrido y cada duelo empiezan con el poder listo. Cuando termina el efecto empieza un temporizador de 8 segundos. Cada golpe cuerpo a cuerpo acertado desde que activaste el poder le resta 0,7 segundos. Durante el recorrido necesitas además conectar al menos tres golpes para volver a usarlo. Los puntos bajo la barra indican tu progreso. En los duelos basta con el temporizador. La pausa detiene ambos temporizadores.

| Titán | Poder | Efecto |
| --- | --- | --- |
| Atlas | Ira de la tierra | Hace brotar roca bajo el dios, inflige 36 de daño y bloquea los ataques durante 1,7 segundos. |
| Cronos | Tiempo detenido | Inmoviliza al dios, sus proyectiles y sus rayos durante 2 segundos. Puedes moverte y seguir golpeando. |
| Prometeo | Fénix celeste | Invoca un fénix que sigue al enemigo en el aire e inflige 48 de daño al alcanzarlo. |

## Combate y animación

![Cronos detiene el tiempo contra Poseidón](duelo.png)

El brazo del rival se ilumina justo antes de atacar. Salta o esquiva cuando veas el destello. La barra fina bajo tu vida se rellena cuando vuelve a estar disponible la esquiva. Al encadenar impactos cambian la postura y el arco del ataque. El tercer golpe tiene una pausa de impacto más larga. Recibir daño o pasar demasiado tiempo sin acertar reinicia el contador.

El dibujo en Canvas 2D usa capas de fondo precalculadas y figuras articuladas. La simulación avanza a 60 pasos por segundo. El zoom sigue la separación de los luchadores. `arena.js` dibuja los personajes y las arenas, `reino.js` los recorridos y las criaturas, `pantallas.js` el marcador y los menús, `luz.js` la iluminación y la bruma, `piezas.js` los titanes, los dioses, las criaturas y los campeones ilustrados por piezas, y `efectos.js` los impactos y las transiciones. `musica.js` reproduce la música y los golpes. Ninguno modifica la simulación. `mandos.js` reúne la palanca táctil, el mando y la pantalla completa de los dos juegos. La tipografía Cinzel se distribuye con su [licencia OFL](arte/OFL.txt).


![El trono de Zeus](olimpo.png)

## Pruebas opcionales

Con Python, Playwright y Chromium instalados, ejecuta `python tests/check.py` y `python tests/controles.py`. La segunda recorre los menús con teclado, dedo y un mando simulado, y entra y sale de Ecos de la Tierra. Se dibujan los nueve duelos posibles y se verifica que el arte no altera el combate. Se comprueban en Chromium los cruces de ambos niveles con la velocidad de Atlas, las semillas, los controles táctiles, los desvíos, las compras, las maldiciones, las mareas y las transiciones de campaña y práctica. La prueba de conectividad evalúa saltos sin enemigos.
