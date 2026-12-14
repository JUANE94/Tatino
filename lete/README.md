# Titanomaquia · Ecos del Lete

**[Descargar el capítulo jugable](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/Ecos-del-Lete.zip)**

![Lía ante el Atrio del Lete](portada.jpg)

Mi madre recogía las últimas palabras de los muertos. Cuando el río se llevó su voz, encontré un hilo rojo entre sus labios. Al otro extremo, bajo las raíces del Olimpo, una campana pronunció mi nombre.

## Jugar

Descomprime el ZIP y abre `Ecos-del-Lete.html` en un navegador moderno. El archivo contiene todos los gráficos y el sonido funciona sin conexión. Si tienes el repositorio completo puedes abrir `lete/index.html`. La campaña de Titanomaquia V8 sigue en la raíz.

Esta aventura independiente tiene tres escenarios, tres recuerdos opcionales y dos finales. Las campanas y los recuerdos se conservan al morir. Cerrar la página o volver al título termina la partida.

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

Ve al jardín del este. Cuando oigas la primera campana, vuelve al oeste. Para llegar a la otra orilla, corre hasta el borde, mantén el salto y usa el Velo en el punto más alto. Las gotas luminosas de las plataformas guardan recuerdos. Cada una te da un punto más de vida y te cura.

## Los tres dones

[![Lía frente a Ceto, Morfeo y Helios](los-tres-dones.jpg)](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-extendido.mp4)

[Tráiler extendido · 57 segundos](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-extendido.mp4) · [Tráiler original · 36 segundos](https://github.com/JUANE94/Tatino/raw/refs/heads/main/lete/trailer-conceptual.mp4)

La versión extendida sigue a Lía entre los tres duelos.

- **Atrio del Lete** · El puente se desmorona. Lía se balancea con el Gancho de Ariadna sobre las aguas de Ceto.
- **Jardín del sueño** · Cruza los espinos con el Velo y, tras conseguir las Alas del Sueño, usa el doble salto para alcanzar las flores más altas.
- **El reloj del cielo** · Encadena dos balanceos entre engranajes y se desliza bajo los rayos de Helios.

Ambos tráilers son conceptuales. La demo incluye los tres escenarios, el Velo y el combate con Helios. Las rutas animadas, el gancho, el doble salto, Ceto, Morfeo, las Alas del Sueño y el Filo del Alba se crearon para los vídeos.

## Desarrollo

El juego usa Canvas y Web Audio. La tipografía Cinzel se distribuye con su [licencia OFL](assets/OFL.txt).

Desde esta carpeta ejecuta `python3 build.py` para crear el HTML autónomo. Con Python, Playwright y Chromium instalados, ejecuta `python3 tests/check.py` para simular los dos finales, comprobar la conservación de recuerdos tras una derrota y probar el salto táctil sin acceso a la red.
