# Desarrollo de Ecos de la Tierra

[Portada](README.md) · [Guía de campaña](lete/README.md) · [El asalto al Olimpo](ASALTO.md) · [Versiones históricas](HISTORIAL.md)

## Ejecutar el proyecto

Los juegos están escritos en JavaScript y usan Canvas 2D y Web Audio. El navegador carga los scripts en el orden de cada HTML. Para probar el código fuente con Python 3, ejecuta desde la raíz del repositorio

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

- [Ecos de la Tierra](http://127.0.0.1:8000/lete/) abre la aventura de Lía.
- [Selector de Titanomaquia](http://127.0.0.1:8000/) permite elegir cualquiera de los dos juegos.
- [Portada de publicación](http://127.0.0.1:8000/docs/) muestra la copia para GitHub Pages. Regenera esa copia si acabas de editar el código.

La campaña se ejecuta en el navegador. El guardado depende del almacenamiento del sitio. Cambiar de puerto, dominio, perfil o protocolo puede hacer que aparezca una partida distinta.

## Mapa del código

El nombre histórico `lete/` identifica la carpeta de **Ecos de la Tierra**. Los archivos de esta tabla son relativos a ella.

| Archivos | Responsabilidad |
| --- | --- |
| [index.html](lete/index.html), [game.js](lete/game.js) | Entrada, simulación a 60 pasos por segundo, escenas, movimiento de Lía, daño y dibujo. |
| [viaje.js](lete/viaje.js), [historia.js](lete/historia.js) | Prólogo, mapa del viaje, diálogos, Refugio, prisiones, carceleros y guardado. |
| [subsuelo.js](lete/subsuelo.js) | Cuenca, continuidad entre barrios, mapa, pozos, río, raíces, obstáculos y semillas. |
| [depths.js](lete/depths.js), [biomas.js](lete/biomas.js) | Plataformas, cámara vertical, mapas locales, reliquias y lugares ocultos. |
| [vigias.js](lete/vigias.js) | Cámaras, mecanismos, faros, tres duelos, dones, cartas, diario y Lumbre. |
| [linea.js](lete/linea.js) | Galerías, estaciones, viajes, cabinas, autómatas, colección y poderes de los engranajes. |
| [arsenal.js](lete/arsenal.js), [golpes.js](lete/golpes.js), [encargos.js](lete/encargos.js) | Armas, animaciones de ataque, cofres, ecos, compras y retos de los titanes. |
| [grabados.js](lete/grabados.js) | Recortes de las 16 criaturas, sus articulaciones, Lumbre, las medusas y los objetos de la cuenca. |
| [criaturas.js](lete/criaturas.js), [medusa.js](lete/medusa.js) | Ataques especiales, defensas, petrificación y Égida. |
| [tierra.js](lete/tierra.js), [vida.js](lete/vida.js), [cuerpo.js](lete/cuerpo.js), [zonas.js](lete/zonas.js) | Fondos, iluminación, partículas, animación de Lía y arte de cada zona. |
| [interfaz.js](lete/interfaz.js), [guia.js](lete/guia.js), [teclas.js](lete/teclas.js) | Menús, tutorial, dificultad, ajustes y teclas. |
| [ascent.js](lete/ascent.js), [trial.js](lete/trial.js), [bestias.js](lete/bestias.js), [score.js](lete/score.js) | Ascenso, Eclipse, prueba libre, guardianes y música de los duelos. |

El [index.html de la raíz](index.html) contiene el selector y la simulación del Asalto. Al elegir Ecos carga la aventura en un marco. [mandos.js](mandos.js), [voces.js](voces.js) y [opinion.js](opinion.js) dan servicio a los dos juegos. Los recursos se reparten entre [lete/assets](lete/assets), [arte](arte) y [musica](musica). La tipografía Cinzel se distribuye con su [licencia OFL](lete/assets/OFL.txt).

## Cómo se conectan las zonas

La campaña comienza con `start(true)` y `subsuelo.restore(0, true)`. El prólogo se puede escuchar en el árbol. `subsuelo.open()` delimita la cuenca. El Invernadero empieza en X = 2120. Al atravesar la pasarela, `shiftTo()` cambia el origen local de la cámara, Lía, enemigos, proyectiles y efectos sin reconstruir la sala. El subsuelo usa el mismo eje y calcula las pendientes y los límites del río en coordenadas globales.

1. **Entradas y combate.** En `game.js`, `interact()` resuelve la acción disponible. En los pozos de la cuenca, `subsuelo.ride()` controla el trayecto vertical. En la línea nueve, `linea.move()` desplaza a Lía con la cabina. En los demás pasos se procesa el movimiento normal. Los autómatas usan `linea.enemy()` para decidir el ataque y `linea.warning()` para dibujar su aviso.
2. **Salas.** Las cámaras y las galerías construyen una sala a partir de sus datos de plataformas y enemigos. `biomas.visit()` entra en ella y `room()` restablece los efectos transitorios. Los índices de cámaras y galerías se distinguen de los de las prisiones y los lugares ocultos.
3. **Progresión.** `vigias.has()` comprueba los dones obtenidos. `linea.access()` combina los dones con los motores reparados y las paradas descubiertas. Abrir la Mina exige el primer motor y el don de Dalia. El Observatorio exige el segundo motor y el don de Bronce.
4. **Mapas.** El atlas local se construye en `depths.js`. Las marcas de cada sala se añaden desde `biomas.js`, `vigias.js` y `linea.js`. El mapa narrativo está en `viaje.js`. El selector de destino que permite viajar pertenece a `linea.js`.

## Ilustraciones y animación

Las seis láminas WebP con transparencia de `lete/assets` se cargan en `vida.js`. El juego espera a que se decodifiquen antes de mostrar la portada. Al añadir otra lámina, revisa también `game.js`, `lete/build.py` y la prueba de recursos sin conexión.

- `bestiario` contiene ocho figuras terrestres y ocho voladoras o acuáticas. `grabados.js` separa las articulaciones al dibujarlas por primera vez y reutiliza los recortes en los fotogramas siguientes. `zonas.creature()` elige la familia según el lugar.
- `monumentos` y `cornisas` incluyen los hitos de cada zona, las plataformas y los objetos del subsuelo. `zonas.trim()` ajusta los módulos al ancho de cada superficie. La altura de colisión sigue definida por el nivel.
- `prision` y `gorgona` aportan las piezas de Talos, Hidra, Aelo y Medusa. `insignias` completa las figuras de Ceto, Morfeo y Helios en `bestias.js`. Los rectángulos de dibujo en `game.js` deben incluir las poses de ataque, en especial las alas y los cuellos extendidos.

## Guardado y compatibilidad

| Clave del navegador | Datos |
| --- | --- |
| `titanomaquia-ecos-partida` | Campaña, versión de formato `v: 1`. Incluye campanas, recuerdos, reliquias, voces, liberaciones, visitas, encargos y la bolsa del arsenal. |
| `lete.ascenso.1` | Progreso propio de Ascenso, escudos y acceso a Eclipse. |
| `titanomaquia-lia` | Desbloqueo de Lía para el Asalto al terminar la campaña. |
| `titanomaquia-ecos-teclas`, `titanomaquia-ecos-modo` | Teclas y dificultad. |

El campo opcional `cueva` indica el índice de la última raíz si Lía está bajo tierra. Un valor ausente o nulo conserva el retorno de las partidas anteriores. Las marcas `muro`, `contrapeso`, `vapor`, `brote0` a `brote2` y `jardinRaiz` se conservan en `told`. La vida máxima se calcula a partir de las semillas reunidas.

En la campaña, `camara` y `galeria` conservan la zona especial en curso. El conjunto `historia.told` se serializa como una lista. Guarda, entre otras marcas, `donN`, `faroN`, `dueloN`, `cartaN`, `andenN`, `releN`, `motorN` y `resinaNJ`. En esta última clave, N identifica la galería y J la pieza, ambas desde cero. El puente se reconstruye a partir del motor reparado. Las posiciones de las cabinas y los ataques en curso son transitorios.

Al cargar, `historia.resume()` recupera los datos y dirige la vuelta a la galería o a `vigias.resume()`. Esta última conserva el avance de los guardados anteriores a las cámaras. Si se añaden zonas, conviene mantener estables los identificadores existentes y probar también una partida antigua.

## Compilación y publicación

Los dos formatos autónomos se generan desde las fuentes. Elige el que necesites.

```sh
python3 lete/build.py Ecos-de-la-Tierra.html
python3 build.py Titanomaquia.html
```

El primero incluye solo la aventura de Lía. El segundo integra también el Asalto y el selector. Los ZIP con nombres antiguos y el paquete V35 corresponden a ediciones anteriores.

La portada de GitHub Pages, dedicada a Ecos de la Tierra, abre el juego en un marco y se edita en [docs/index.html](docs/index.html) y sus capturas están en [docs/img](docs/img). El script [web.py](web.py) reconstruye `docs/jugar/` y `docs/video/` desde las fuentes. Tras cambiar scripts, imágenes o recursos, ejecuta

```sh
python3 web.py
python3 web.py --comprobar
```

Si añades un script o una imagen a la aventura, revisa también [lete/build.py](lete/build.py) para que esté disponible sin conexión. Comprueba los cambios generados antes de incluirlos en Git. La ruta pública del juego es [Tatino/jugar/lete/](https://juane94.github.io/Tatino/jugar/lete/).

## Pruebas

Con Python 3, Playwright para Python y Chromium instalados, ejecuta desde la raíz

| Comando | Cobertura |
| --- | --- |
| `python3 lete/tests/zonas.py` y `python3 lete/tests/bestias.py` | Siluetas distintas, posturas de aviso, animación de guardianes y dibujo sin modificar la partida. |
| `python3 lete/tests/check.py` | Compilación autónoma, recursos sin red, dos finales, rutas de plataformas, duelos, Ascenso, Eclipse y salto táctil. |
| `python3 lete/tests/subsuelo.py` | Inicio, dos rutas con los controles de Lía, buceo, reja, válvula, túneles, semillas, ascensores, pasarela y recarga del guardado. |
| `python3 lete/tests/vigias.py` | Faros, reintentos, diario táctil, Lumbre y guardados anteriores. |
| `python3 lete/tests/linea.py` | Acceso a las galerías, cabinas, llamadas desde el otro piso, nueve piezas, puentes, poderes, atajos y recarga del progreso. |
| `python3 tests/web.py` | Copia para Pages bajo la ruta del repositorio, cuatro tamaños de pantalla, recursos, selector y regreso desde Ecos. |
| `python3 tests/check.py` y `python3 tests/controles.py` | Recorridos del Asalto y navegación con teclado, mando simulado y pantalla táctil. |

Las pruebas del Asalto abren archivos locales por defecto. En entornos que bloquean las URL de archivo se puede servir la raíz por HTTP local y usar la dirección del servidor para la navegación de prueba. El juego desplegado usa rutas relativas.
