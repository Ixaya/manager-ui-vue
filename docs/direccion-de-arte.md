# Dirección de arte — lenguaje de diseño de Ixaya

Decisión de `design-lead`, 16-dic-2026. Aplica a `@ixaya/manager-ui-vue`, a la tarjeta hermana de React y a
las plantillas que se construyan encima (backoffice, área pública, área de clientes).

## Punto de partida (lo que ya existía y no se tira)

El sitio de documentación de Manager ya está publicado con un sistema visual propio:
`--color-paper: #fcfbf8`, `--color-ink: #11161b`, `--color-accent: #0e4a67`, filetes de 1 px,
radio 6 px, cero sombras, sistema tipográfico del sistema operativo, y un guardián de 11 pares de
contraste en `check-build.mjs`. Ese archivo es el contrato de facto del producto; ignorarlo habría
creado dos aspectos distintos en la misma casa.

Lo que el sitio no tenía y este lenguaje añade: **roles semánticos** (el sitio usaba valores de color
con nombre de tinta y papel), **modo oscuro**, **estados** y **componentes**. El punto de partida se
respeta y se amplía; no se sustituye.

## Ruta A — «Instrumento» (recomendada, implementada)

Herramienta de precisión. La superficie es plana, el filete de 1 px hace el trabajo de separar, hay
un solo acento profundo y la elevación se reserva para lo que de verdad flota (menú, modal, panel
lateral). Tipografía del sistema a 14 px de base, controles de 32 px, filas de 42 px, dígitos
tabulados en cualquier columna numérica.

**Por qué gana:** un backoffice se lee de un vistazo y en diagonal. Con la misma altura de ventana,
la ruta A muestra más filas y más columnas sin scroll y sin convertir el texto en letra pequeña
ilegible: 42 px de fila es el mínimo en el que un dato con etiqueta y un badge caben en una línea.
El acento profundo (`#0e4a67`, 9,25:1 sobre el papel) es el único sitio donde el ojo puede ir
cuando algo es acción, enlace o foco; los estados (verde, ámbar, rojo) llegan solo cuando hay algo
que decir y viven en su superficie teñida, no en el texto de la página.

## Ruta B — «Escritorio de trabajo» (descartada)

Más aire y más volumen: base de 16 px, cabeceras de panel teñidas para agrupar, radios de 10 px en
todo, sombra suave bajo cada tarjeta, secciones codificadas por color.

**Por qué se descarta:** las tres razones son medibles, no de gusto.

1. **Densidad.** Con base de 16 px y sombra por tarjeta, una tabla de 8 columnas y 25 filas deja de
   caber en un portátil de 900 px de alto; hay que paginar de tres en tres, y paginar de tres en tres
   es trabajar con una ventana de 3 filas.
2. **Competencia por la atención.** Una cabecera teñida y un color por sección compiten con los
   colores de estado, que son los únicos que significan algo. Cuando todo está teñido, el rojo de
   «vencida» deja de ser una alarma y pasa a ser decoración.
3. **Continuidad.** El sitio publicado ya es plano con filetes; dos superficies distintas en el mismo
   producto se leen como dos productos.

Se conserva de la ruta B lo único que aportaba y no costaba nada: aire generoso **entre** bloques
(32/40 px entre secciones) y una escala tipográfica con más saltos. El aire va donde separa, no donde
empuja.

## Las decisiones que sostienen la ruta A

| Decisión | Valor | Por qué |
| --- | --- | --- |
| Tipografía | pila del sistema (`ui-sans-serif`) | Renderiza nítida a 13–14 px, pesa 0 kB y hace que la herramienta se sienta nativa en cada plataforma. La identidad la llevan el color, el ritmo y los filetes. Sobrescribible con `--mgr-font-family-sans` si un cliente impone su marca. |
| Densidad | control 32 px, fila 42 px, base 14 px | Es el punto donde una tabla de 8 columnas cabe en un portátil sin microtipografía. |
| Radios | 3 / 6 / 10 px | 6 px en controles y tarjetas (continuidad con el sitio), 3 px en badges, 10 px solo en modal y panel lateral. |
| Elevación | 4 niveles, solo para lo flotante | Una tarjeta es una sección con filete, no una hoja de papel flotando. En oscuro la sombra casi no existe: allí la elevación la da la superficie más un borde. |
| Acento | `#0e4a67` (claro) / `#6fb8dd` (oscuro) | Único color que puede significar «acción». En oscuro se invierte el par: acento claro con etiqueta oscura, porque un azul profundo sobre negro no llega a AA. |
| Movimiento | 90 / 140 / 220 ms | Solo para cambios de estado que responde a una acción: hover, abrir, cerrar. La única animación continua es el giro del spinner, y se detiene con `prefers-reduced-motion`. |
| Foco | contorno de 2 px a 2 px de distancia | Nunca se quita sin poner otro. Es el mismo en todos los controles, para que se reconozca al instante. |
| Modo oscuro | token, no filtro | `data-theme` en `<html>` o en cualquier subárbol; sin atributo manda la preferencia del sistema. Ningún componente pregunta en qué modo está. |

## Dos capas, no dos productos

La corrección de encargo del dueño (15-dic-2026) dejó claro que esto no es un catálogo de átomos: es la
interfaz de Manager. Por eso el paquete tiene dos capas, y la de arriba es la que justifica el paquete.

**Capa Manager** — los siete componentes que solo existen porque Manager existe: el slot del registry de
módulos, la puerta de permisos sobre `can()`, los cuatro estados con el contrato de errores REST dentro,
la lista con `data`/`total`/`filtered`, la ficha de módulo con el estado que dice el registry, las
sesiones abiertas y el formulario de entrada contra `/auth/api/login`.

**Capa sustrato** — los átomos y el mobiliario que esas pantallas usan: botón, campo, tabla, modal,
pestañas, menú, migas. No es un catálogo para lucirse: existe porque los siete de arriba lo necesitan, y
porque escribirlos dos veces (Vue y React) con dos aspectos distintos es el fallo que este repositorio
evita.

Tres reglas que se derivan de esa división y que valen para cualquier pantalla nueva:

1. **La plantilla no sabe qué módulo dibuja qué.** Si una pantalla necesita saberlo, se ha saltado el slot.
2. **Un permiso que falta se dice, no se esconde.** En una barra de navegación se oculta (un ítem que no
   puedes usar es ruido); en una región o una página se nombra el permiso (un hueco parece un error).
3. **El estado no se reinventa.** Los cuatro estados y sus palabras viven en `MgrState`; una pantalla que
   escribe su propio «Oops» está fuera del sistema.

## Lo que no entra, por decisión de marca

Gradientes púrpura o neón, glassmorphism, contadores numéricos inventados, barras de habilidades,
retratos sintéticos, fotos de stock, testimonios falsos, carruseles decorativos. Tampoco all-caps
como recurso por defecto ni etiquetas «eyebrow» encima de cada título: aquí el rótulo de sección es
información (dice en qué pantalla estás), no adorno.
