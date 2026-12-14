# Titanomaquia · El asalto al Olimpo

Prototipo de acción 2D con arte pixelado y sonido sintetizado. Abre index.html en un navegador moderno. También puedes ejecutar `python3 -m http.server 8000` y visitar http://localhost:8000. Sin dependencias ni recursos externos.

Elige a Atlas, Cronos o Prometeo con 1, 2 o 3. Derrota a Ares, Poseidón y Zeus en una sola partida. Cada victoria intermedia restaura hasta 25 puntos de vida y ofrece tres mejoras al azar. Las franjas rojas anticipan los rayos de Zeus. Salta para alcanzarlo cuando se eleve.

- A y D o flechas para moverte.
- Espacio para saltar dos veces.
- Mantén J para atacar. K permite esquivar en la dirección en que miras.
- L o el botón Poder para activar la habilidad de tu titán. También puedes pulsar su indicador en la esquina inferior izquierda.
- P para pausar. Enter para volver al menú tras ganar o perder.
- En móvil usa los botones en horizontal y toca la barra superior para pausar.

La partida se reinicia al perder o recargar. Esta versión se centra en los tres duelos. No incluye campaña, compras ni anuncios.

## Poderes de los titanes · V3

![Selección de titanes](seleccion.png)

Cada duelo empieza con el poder listo. Cuando termina el efecto, la recarga dura hasta 8 segundos de juego. Cada golpe cuerpo a cuerpo acertado desde que activaste el poder le resta 0,8 segundos. La pausa detiene ambos temporizadores.

| Titán | Poder | Efecto |
| --- | --- | --- |
| Atlas | Ira de la tierra | Hace brotar roca bajo el dios, inflige 36 de daño y bloquea los ataques durante 1,7 segundos. |
| Cronos | Tiempo detenido | Inmoviliza al dios, sus proyectiles y sus rayos durante 2 segundos. Puedes moverte y seguir golpeando. |
| Prometeo | Fénix celeste | Invoca un fénix que sigue al enemigo en el aire e inflige 48 de daño al alcanzarlo. |

## Combate y animación

![Cronos detiene el tiempo contra Poseidón](duelo.png)

El brazo del rival se ilumina justo antes de atacar. Salta o esquiva cuando veas el destello. La barra fina bajo tu vida se rellena cuando vuelve a estar disponible la esquiva. Al encadenar impactos cambian la postura y el arco del ataque. El tercer golpe tiene una pausa de impacto más larga. Recibir daño o pasar demasiado tiempo sin acertar reinicia el contador.

El dibujo en Canvas 2D usa capas de fondo precalculadas y figuras articuladas. La simulación avanza a 60 pasos por segundo. El zoom sigue la separación de los luchadores. El eclipse de Ares, las galeras de Poseidón y los templos flotantes de Zeus distinguen las tres arenas.
