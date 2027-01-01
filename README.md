# Ecos de la Tierra

**[Jugar a Ecos de la Tierra](https://juane94.github.io/Tatino/jugar/lete/)** · [Guía de campaña](lete/README.md) · [Jugar sin conexión](#jugar-sin-conexión) · [Desarrollo y pruebas](DESARROLLO.md)

El mar cubrió las ciudades. Para que los cultivos sobrevivieran a la oscuridad, ingenieros y magos encendieron un sol artificial. Helios cobra un recuerdo por cada amanecer. Siete generaciones después, una semilla brota en la máscara de **Lía** y transmite la voz de su madre, **Mnemósine**.

[![Portada actual de Ecos de la Tierra con Lía y su máscara de lechuza](docs/img/portada-ecos.png)](https://juane94.github.io/Tatino/jugar/lete/)

Ecos de la Tierra es una aventura de acción y plataformas 2D con exploración interconectada. En las ruinas del metro hay máquinas que aún funcionan, puertas que responden a la magia y caminos a los que puedes volver con nuevas habilidades. Las máscaras de lechuza de Lía y Mnemósine, el hilo rojo y las semillas enlazan la historia de la familia con la del reactor.

## Tu primera partida

Elige **Empezar la historia**. Tras el prólogo y el mapa, Lía aparece junto a un andén de la Ciudad sumergida. Hay dos caminos desde el principio.

- **Para seguir la voz de Mnemósine**, avanza a la derecha hasta el Invernadero. La primera campana abre el Vivero de cristal. Dalia guarda el poder que permite cruzar el abismo del oeste.
- **Para explorar la línea nueve**, pulsa **E** junto a la cabina inicial y elige **Colmena de Ámbar**. Puedes volver a la Ciudad por el mismo andén. Esta ruta es opcional.

Muévete con **A/D**, mantén **Espacio** para saltar más alto, ataca con **J** y usa **E** para interactuar. **Tab** abre el mapa local y **Esc** muestra el equipo, el mapa del viaje y el diario. En móvil juega en horizontal y toca **Usar** junto a las máquinas. [Todos los controles](lete/README.md#controles).

## El camino hasta el reactor

| Etapa | Qué hacer | Qué cambia |
| --- | --- | --- |
| Vivero de cristal | Abre el capullo y vence a Dalia | El Velo de espinas permite cruzar abismos y romper barreras rojas. |
| Estación de bombeo | Regresa al oeste, drena la cámara y vence a Bronce | El Impulso de marea concede doble salto y activa los surtidores. |
| Archivo de las horas | Vuelve al sello central, detén el péndulo y vence al Archivista | El Eco del filo refuerza el tercer golpe y se abre el Refugio. |
| Refugio | Libera a Atlas, Cronos y Prometeo en el orden que prefieras | Cada rescate abre otra arma, habilidades y encargos. |
| Reactor solar | Abre el reloj con los tres titanes libres y enfréntate a Helios | Una última elección conduce a uno de dos finales. |

| Dalia en el Vivero | Bronce en la estación | El Archivista |
| --- | --- | --- |
| ![Dalia invoca espinas en el invernadero](docs/img/dalia.jpg) | ![Lía frente a Bronce en la estación inundada](docs/img/bronce.jpg) | ![Haces de luz en la sala del Archivista](docs/img/archivista.jpg) |

## La línea nueve

La red enlaza **tres galerías y seis paradas**. Cada galería tiene dos ascensores, un relé que guarda tu avance y un motor que despliega un puente permanente. Puedes llamar a una cabina desde el otro piso. Los faros de las cámaras se convierten en destinos al descubrirlos.

| Galería | Acceso | Poder al reunir dos engranajes de esa zona |
| --- | --- | --- |
| Colmena de Ámbar | Desde el inicio | **Aguijón** potencia el primer impacto aéreo de cada salto. |
| Mina del Leviatán | Motor de la Colmena y victoria sobre Dalia | **Coraza de nácar** proporciona un escudo al entrar en una sala. |
| Observatorio lunar | Motor de la Mina y victoria sobre Bronce | **Pulso astral** libera una onda cada cuatro impactos. |

| Red de ascensores | Mina del Leviatán |
| --- | --- |
| ![Selector de galerías y paradas](docs/img/andenes.jpg) | ![Lía asciende por el pozo entre cadenas y contrapesos](docs/img/ascensor.jpg) |

## Más allá del recorrido principal

- **Nueve engranajes**. Hay tres por galería. La colección completa suma dos puntos de vida máxima.
- **Tres cartas**. Reúne las de los vigías para ganar un punto de vida máxima. Entrégalas en el Correo del Refugio para despertar a Lumbre, la lechuza que intercepta proyectiles.
- **Cuatro lugares ocultos**. Busca puertas por encima y por debajo de la Ciudad y del Invernadero. Cada lugar tiene tres voces y un recuerdo.
- **El arsenal**. Combina cuatro armas, doce habilidades que se compran con ecos y seis encargos de los titanes. El Jardín de Piedra guarda un encuentro opcional con Medusa.

[Consulta los mapas, los enemigos y las recompensas en la guía](lete/README.md). Para practicar, elige **Probar los poderes** en la portada. **Ascenso** tiene su propia progresión y da acceso a **Eclipse**.

## Partida guardada

El juego guarda el progreso de la historia en el navegador. Elige **Continuar** para retomar la campaña desde el punto de retorno correspondiente. La posición exacta y los combates en curso se reinician. Usa el mismo navegador, perfil y dirección para conservar la partida. El archivo descargado y la web pueden tener guardados distintos. **Nueva partida** pide confirmación antes de reemplazar la anterior.

## Jugar sin conexión

Con el repositorio descargado y Python 3 instalado, ejecuta desde la raíz del proyecto

```sh
python3 lete/build.py Ecos-de-la-Tierra.html
```

Abre el archivo generado en un navegador moderno. Puedes copiarlo a otro equipo. Para reunir los dos juegos con su selector, ejecuta `python3 build.py Titanomaquia.html`.

## Qué cambió en Tatino

La aventura antes llamada *Ecos del Olympo* pasó a ser **Ecos de la Tierra**. La campaña sigue a Lía en una Tierra posapocalíptica donde sobreviven la ciencia y la magia. Los vigías, las prisiones y la red de ascensores forman parte de un mismo mundo. La carpeta `lete/` conserva su nombre para mantener las rutas de acceso.

**[El asalto al Olimpo](ASALTO.md)** sigue disponible como juego independiente en el [selector de Titanomaquia](https://juane94.github.io/Tatino/jugar/). Al terminar la campaña de Ecos, Lía se desbloquea para el asalto en el mismo navegador.

[Historial hasta la V35](HISTORIAL.md) · [Arquitectura, guardado y publicación](DESARROLLO.md)
