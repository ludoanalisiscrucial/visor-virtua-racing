<table><tr>
<td><a href="https://www.youtube.com/@ludoanalisiscrucial"><img src="recursos/logo-ludoanalisis-crucial.png" width="64" alt="LudoAnálisis Crucial"></a></td>
<td>Una herramienta de <b><a href="https://www.youtube.com/@ludoanalisiscrucial">LudoAnálisis Crucial</a></b>, el canal de análisis técnico de videojuegos retro.<br>
🎬 <a href="https://www.youtube.com/@ludoanalisiscrucial">Ver el vídeo: Virtua Racing en Mega Drive y en Super Nintendo</a> · 📺 <a href="https://www.youtube.com/@ludoanalisiscrucial?sub_confirmation=1">Suscríbete al canal</a></td>
</tr></table>

# Visor 3D de Virtua Racing: Mega Drive frente a Super Nintendo

Abre los modelos 3D de **Virtua Racing** de Mega Drive (el del chip SVP de SEGA) y de **Super Virtua Racing**, el port
casero para Super Nintendo con Super FX 2 de Retro Lab Conversion, y míralos **lado a lado**: los coches, los
circuitos polígono a polígono, el pit stop, las letras de la intro… y el **coche de 279 caras** que está guardado en el
cartucho de Mega Drive y el juego nunca enseña.

Lo hicimos para el vídeo de **LudoAnálisis Crucial** sobre Virtua Racing, y aquí lo tienes para que lo explores tú.

![Big Forest en las dos consolas](capturas/03_big_forest.png)

*Big Forest entero en las dos versiones: 3.264 caras en Mega Drive y 3.042 en Super Nintendo.*

*[English summary below](#english)*

---

## Qué necesitas

- **Un navegador moderno** (Chrome, Edge o Firefox) en un PC con Windows, Mac o Linux.
- **Internet la primera vez**: el dibujo 3D usa [three.js](https://threejs.org/), que se carga de internet.
- **Las dos ROMs**, en estas versiones exactas (el visor las reconoce solo y avisa si es otra):

| Consola | Juego | Tamaño | MD5 |
|---|---|---|---|
| Mega Drive / Genesis | **Virtua Racing (USA)**, tu propio cartucho volcado | 2 MB | `3d4e16e2743d453f206b1c305b12cd27` |
| Super Nintendo | **Super Virtua Racing**, versión NTSC (`update3`, 22/11/2026) | 2 MB | `1409ffacaaa6ae8b6b1c9f4c5bde1e36` |

Super Virtua Racing es gratis y la reparte su autor en su página de
[lanzamientos de Retro Lab Conversion](https://github.com/retrolabconversion/rlc-releases/releases).

**Aquí no hay ROMs ni datos de los juegos, ni enlaces a la ROM de SEGA.** El visor no trae ningún modelo: los lee de tus
ROMs, en tu navegador, cada vez que lo abres.

## Cómo se usa

1. Descarga este repositorio (botón verde **Code → Download ZIP**) y descomprímelo.
2. Doble clic en **`VISOR.bat`** (o abre `visor.html` con el navegador, en Mac y Linux).
3. La primera vez te pide las ROMs: **arrástralas a la ventana** o haz clic para elegirlas. Da igual el orden.

   ![Pantalla para cargar las ROMs](capturas/01_cargar_roms.png)

4. Listo. Las ROMs se quedan guardadas **en tu navegador, en tu PC** (no se suben a ningún sitio), así que la próxima
   vez abre directamente. Para cambiarlas, botón **Cambiar las ROMs** arriba del todo.

Arranca con los dos coches de la carrera, uno al lado del otro:

![Los coches de carrera de las dos consolas](capturas/02_coches.png)

## Qué puedes hacer

**Elegir qué ver.** En **Vista**, «Uno» o «Lado a lado». En cada lado eliges el modelo en el desplegable, agrupados así:

| Grupo | Mega Drive | Super Nintendo |
|---|---|---|
| **Coche** | El de la carrera (48 caras), las 26 libreas y versiones de los rivales, llamas del escape, chispas, **el coche escondido de 279 caras** con su kit (llamas y polvo) y ruedas sueltas | El coche de 156 caras, el de 121 con sus 12 niveles de detalle, el de 109 y los 31 coches con librea de equipo |
| **Circuitos** | Big Forest, Bay Bridge y Acropolis | Big Forest |
| **Pit stop** | Los mecánicos (28 fotogramas) y sus objetos | Los mecánicos (28 fotogramas) y sus piezas |
| **Menús y textos** | Las letras de SEGA en 3D de la intro, el título, los menús, GOAL y GAME OVER | GOAL y GAME OVER |

Arriba de cada vista, un rótulo te dice cuántas caras y vértices tiene el modelo, cuántos triángulos y cuadriláteros,
cuántas caras llevan el **damero** de Mega Drive y en qué dirección de la ROM está.

**Moverte.** Arrastra para girar, rueda para acercar, botón derecho para desplazar. Botones **Encuadrar**, **Frente**,
**Lado** y **Arriba**. Las dos vistas comparten cámara: lo que mires en una lo miras en la otra.

**Pasear por dentro del circuito.** En **Cámara**, activa **Paseo**: bajas al punto que estabas mirando, a la altura de
un coche.

| Acción | Teclas |
|---|---|
| Avanzar / retroceder | W / S o ↑ / ↓ |
| De lado | A / D |
| Girar | ← / → |
| Mirar | arrastrar con el ratón |
| Bajar / subir | Q / E |
| Rápido | Mayúsculas |

**Montar el circuito trozo a trozo.** Con un circuito elegido, **▶ Montar trozo a trozo** lo va armando como lo guarda
el juego (128 trozos en Mega Drive, 232 en Super Nintendo), o arrastra la barra **Trozos montados**.

**Poner coches y el pit stop en la pista y conducir.** En **Escena**, «＋ Coche» o «＋ Coche con pit stop» pone el coche de
cada consola en el mismo sitio del circuito. **Ctrl + clic** en el suelo lo lleva ahí. Marca **Conducir** y llévalo
con W/S y A/D (o las flechas), con la cámara de persecución. **Animar el pit stop** mueve a los mecánicos.

**Cambiar cómo se dibuja.**

- **Caras**, **Caras + aristas** o **Aristas** (el «alambre» que ve la consola).
- **Damero de Mega Drive**: el tramado de dos colores que usaba la Mega Drive para fingir más colores. Quítalo y verás el
  color medio.
- **Resolución de consola**: dibuja a 224 líneas, como la consola.
- **Encuadre 4:3** (como se veía en la tele) o **8:7** (los 256×224 píxeles tal cual).
- **Despiece**: separa las caras para ver cómo está montado el modelo.
- **Pintado soñado** (esto no es de la consola): los mismos polígonos con barniz, cromo, goma y brillos. Con el coche de
  279 caras se ve cómo habría quedado.

  ![El coche escondido de 279 caras con el pintado soñado](capturas/04_coche_escondido.png)

**Colores.** Por defecto, los reales: los de la memoria de color de cada consola durante la carrera, que el visor saca de
las ROMs. En **Colores** puedes probar otras paletas o los «falsos» (un tono por índice, para distinguir las piezas). En
**Pintar a mano**, cada color del modelo tiene su muestra para cambiarlo. **Alt + clic** en una cara abre el suyo.

**Guardar encuadres y hacer viajes de cámara.** **★ Guardar plano** guarda dónde estás mirando. En **Tomas**, elige dos
planos y **↔ Crear viaje**: la cámara vuela suave de uno a otro. **⏺ Grabar toma** guarda lo que hagas para repetirlo con
▶. Planos y tomas se quedan en tu navegador; **⬇ Descargar planos** los guarda en un archivo.

**Fotos y vídeo.**

- **P** saca una foto a 1920×1080 (.png).
- **V** empieza y para un vídeo (.webm) de lo que se ve.

Van a tu carpeta de descargas, sin el panel ni los rótulos y con «MEGA DRIVE» / «SUPER NINTENDO» arriba (se quita en
**Dibujo**). Truco: pulsa **V**, dale a ▶ en un viaje y vuelve a pulsar **V** al acabar.

## Limitaciones

- **Solo esas dos versiones de las ROMs.** Las direcciones de los modelos son las de esas versiones; con otra (Europa,
  Japón, la PAL de Super Virtua Racing) el visor te dice que no la reconoce.
- **En Super Nintendo solo está Big Forest**: el port es un prototipo de un circuito.
- **Las ruedas del coche de carrera de Mega Drive van aparte en la ROM** (el juego las coloca al dibujar). Aquí están
  puestas a ojo.
- **El orden de los fotogramas del pit stop de Super Nintendo es el de la ROM**, sin comprobar en el juego.
- El dibujo no imita cómo pinta cada consola (orden de pintado, recortes, niebla): muestra los modelos tal cual están
  guardados. El **Sombreado de ayuda** y el **Pintado soñado** son añadidos nuestros para verlos mejor.

## Cómo funciona

Todo pasa en tu navegador, en `roms.js`:

- **Mega Drive**: los modelos del SVP están en la ROM como listas de caras. Cada cara lleva un byte con dos colores de la
  paleta (si son distintos, es damero), un byte de opciones (triángulo o cuadrilátero, tipo de damero…) y 3 o 4
  vértices de 16 bits (x, y, z). Los circuitos son tablas de punteros a trozos (Big Forest en `138000`, Bay Bridge en
  `14C000`, Acropolis en `164000`), y los objetos del pit stop, otra tabla en `113408`. Las paletas de cada circuito
  están en `1D3020`, `1D30A0` y `1D3120`. Así lo guarda también la herramienta
  svp-blender de Ralakimus, en la que nos basamos para entender el formato.
- **Super Nintendo**: el autor del port guarda cada modelo como una lista de vértices compartidos y detrás sus caras;
  cada cara dice cuántos lados tiene, su color (el mismo byte de Mega Drive) y qué vértices usa. El visor recorre la
  ROM entera buscando ese patrón y encuentra 1.333 modelos. Del circuito se quedan los trozos que coinciden con el Big
  Forest de Mega Drive.
- **El coche escondido**: justo detrás del coche de 279 caras y sus ruedas están sus llamas (4 fotogramas) y sus nubes
  de polvo (4 fotogramas), en sus mismas medidas. Parcheando la ROM en un emulador comprobamos que no sale en la
  carrera. Para el pintado soñado, cada cara toma el color de la cara más parecida del coche que sí corre.

Las direcciones de cada modelo están en `roms.js`.

## Créditos y licencia

- Visor: **LudoAnálisis Crucial**. Licencia MIT (archivo `LICENSE`): úsalo, cámbialo y compártelo.
- **Virtua Racing** es de SEGA (1994 en Mega Drive). **Super Virtua Racing** es obra de
  [Retro Lab Conversion](https://github.com/retrolabconversion/rlc-releases); este visor solo lee sus modelos.
- El formato de los modelos de Mega Drive lo documentó Ralakimus en su herramienta svp-blender para Blender.
- Dibujo 3D con [three.js](https://threejs.org/) (MIT). Letra [Bangers](https://fonts.google.com/specimen/Bangers) de
  Vernon Adams (SIL Open Font License).

¿Has encontrado algo curioso dentro de los cartuchos? Cuéntalo en los comentarios del vídeo.

---

## English

**3D model viewer for Virtua Racing: Mega Drive (SEGA's SVP chip) vs Super Virtua Racing, Retro Lab Conversion's
homebrew Super Nintendo port with Super FX 2.** Cars, tracks polygon by polygon, the pit stop crew, the 3D SEGA letters
from the intro… and the **279-face car** hidden in the Mega Drive cartridge that the game never shows.

- **Needs** a modern browser (internet the first time, for three.js) and both ROMs: **Virtua Racing (USA)** for Mega
  Drive/Genesis (MD5 `3d4e16e2743d453f206b1c305b12cd27`) and **Super Virtua Racing** NTSC `update3`
  (MD5 `1409ffacaaa6ae8b6b1c9f4c5bde1e36`, free from
  [Retro Lab Conversion](https://github.com/retrolabconversion/rlc-releases/releases)). **No ROMs or game data here.**
- **Use**: double-click `VISOR.bat` (or open `visor.html`) and drop both ROMs on the window. They are kept in your
  browser (IndexedDB, never uploaded); **Cambiar las ROMs** forgets them.
- **Mouse**: drag to orbit, wheel to zoom, right button to pan. **Paseo** (walk mode): W A S D / arrows, Q E down/up,
  Shift fast. **Escena**: put cars and the pit stop on the track, Ctrl+click to move them, **Conducir** to drive.
- **P** saves a 1920×1080 PNG, **V** starts/stops a WebM video (both to your downloads folder).
- How it works: the Mega Drive models are read from the SVP data tables (format documented by Ralakimus'
  svp-blender); the Super Nintendo models are found by scanning the ROM for
  the port's vertex + face lists. All addresses are in `roms.js`.
- The interface is in Spanish.

MIT licence.
