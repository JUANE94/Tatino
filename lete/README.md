# Titanomaquia · Ecos del Lete

**[Descargar el capítulo jugable](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/Ecos-del-Lete.zip)**

![Lía ante el Atrio del Lete](portada.jpg)

Mi madre recogía las últimas palabras de los muertos. Cuando el río se llevó su voz, encontré un hilo rojo entre sus labios. Al otro extremo, bajo las raíces del Olimpo, una campana pronunció mi nombre.

## Prueba de poderes

Pulsa **T** en el título o toca **Probar todos los poderes**. Cada recorrido y cada duelo arranca con todos los dones y la barra de energía llena. Elige otra zona en la pausa o pulsa su número. Puedes volver al título con Q.

| Tecla | Zona | Objetivo |
| --- | --- | --- |
| 1 | Atrio del Lete | Cruza el abismo con el gancho y salta antes de que caigan las cornisas. |
| 2 | Ceto | Salta el aliento de la criatura y devuelve su ráfaga. |
| 3 | Jardín del sueño | Encadena el doble salto y el Velo entre las flores. |
| 4 | Morfeo | Ataca en el aire y evita su barrido y las columnas de luz. |
| 5 | Reloj del cielo | Pasa entre engranajes y anillas. |
| 6 | Helios | Esquiva su carga y sal de las marcas antes del impacto. |

- **Espacio dos veces** despliega las Alas del Sueño. Mantén un instante cada salto para ganar altura.
- **E** lanza el Gancho de Ariadna cuando se ilumina una anilla. La suelta es automática. Pulsa salto para soltarte antes.
- **K** usa el Velo en el suelo o en el aire. El gancho renueva el impulso aéreo.
- **J** encadena tres golpes al mantenerlo. Corta al caer para rebotar o al recibir una esfera para devolvérsela al enemigo.
- **L** lanza el Filo del Alba cuando la barra dorada está llena. Los impactos aceleran la recarga.
- **Esc** abre el selector. Con **I** alternas la invulnerabilidad y con **R** reinicias la zona. La pantalla táctil ofrece los mismos controles desde los botones o la pausa.

En cada ruta hay tres ecos opcionales que recargan el Filo y recuperan vida. Llega al portal para continuar. Si caes al vacío, reapareces en terreno firme. Al perder la última vida, el reintento conserva el último punto de control y los ecos de la ruta.

## Campaña

Descomprime el ZIP y abre `Ecos-del-Lete.html` en un navegador moderno. El archivo contiene todos los gráficos y el sonido funciona sin conexión. Si tienes el repositorio completo puedes abrir `lete/index.html`. La campaña de Titanomaquia V8 sigue en la raíz.

Pulsa **Intro** para jugar a la campaña. Esta aventura independiente tiene tres escenarios, tres recuerdos opcionales y dos finales. Las campanas y los recuerdos se conservan al morir. Cerrar la página o volver al título termina la partida.

| Acción | Teclado | Pantalla táctil horizontal |
| --- | --- | --- |
| Empezar o avanzar en el relato | Intro o E | Tocar la pantalla |
| Caminar y elegir | A y D o flechas | Flechas o tocar la elección |
| Saltar | Espacio o W | Salto |
| Atacar | J, se puede mantener | Corte |
| Escuchar o abrir una puerta | E | Usar |
| Impulso en el aire tras la primera campana | K o Mayús | Velo |
| Pausa | Esc o P | Icono superior derecho |
| Activar o silenciar el sonido | M | Volumen del dispositivo |

Ve al jardín del este. Cuando oigas la primera campana, vuelve al oeste. Para llegar a la otra orilla, corre hasta el borde, mantén el salto y usa el Velo en el punto más alto. Las gotas luminosas de las plataformas guardan recuerdos. Cada una te da un punto más de vida y te cura. La primera también te concede el doble salto. Puedes encadenar tres cortes y destruir proyectiles con un corte a tiempo.

## Los tres dones

[![Lía frente a Ceto, Morfeo y Helios](los-tres-dones.jpg)](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-extendido.mp4)

[Tráiler extendido · 57 segundos](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-extendido.mp4) · [Tráiler original · 36 segundos](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-conceptual.mp4)

La versión extendida sigue a Lía entre los tres duelos.

- **Atrio del Lete** · El puente se desmorona. Lía se balancea con el Gancho de Ariadna sobre las aguas de Ceto.
- **Jardín del sueño** · Cruza los espinos con el Velo y, tras conseguir las Alas del Sueño, usa el doble salto para alcanzar las flores más altas.
- **El reloj del cielo** · Encadena dos balanceos entre engranajes y se desliza bajo los rayos de Helios.

Los vídeos son conceptuales. La prueba incluye versiones jugables de los tres duelos, los cuatro dones y las rutas de plataformas. Las cámaras y la coreografía de los tráilers son cinematográficas.

## Desarrollo

El juego usa Canvas y Web Audio. La tipografía Cinzel se distribuye con su [licencia OFL](assets/OFL.txt).

Desde esta carpeta ejecuta `python3 build.py` para crear el HTML autónomo. Con Python, Playwright y Chromium instalados, ejecuta `python3 tests/check.py` para recorrer las tres rutas, vencer a los tres jefes, comprobar ambos finales y probar los controles táctiles sin acceso a la red.
