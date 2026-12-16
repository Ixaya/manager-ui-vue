# Paridad con React — contrato para `@ixaya/manager-ui-react`

Escrito por `design-lead` para la tarjeta hermana. La regla del dueño es una: **misma API semántica,
mismo aspecto**. Esto es lo que hay que cumplir, y lo que se puede discutir.

## Lo que se copia sin interpretar

1. **Los nombres.** `MgrTable`, `MgrFormField`, `MgrCombobox`… con la misma ortografía. En React el
   componente se exporta con el mismo nombre y las props son las mismas palabras en `camelCase`.
2. **Las props y sus valores por omisión.** Están en `docs/api-manager-ui-vue.md`, generado desde el mismo
   registro que pinta la galería. Si una prop falta en React, es un hueco, no una decisión.
3. **Los eventos.** `update:modelValue` → `onChange`; el resto (`activate`, `select`, `change`,
   `reject`, `action`, `close`) con el mismo nombre, en `onXxx`.
4. **Los cuatro estados.** Un `MgrState` con las mismas cuatro variantes y las mismas palabras por
   defecto. Cambiar el copy en un lado y no en el otro rompe la promesa.
5. **Los tokens.** `@ixaya/manager-design-tokens`, la misma versión, `@ixaya/manager-design-tokens/css` importado.
   Ningún valor de color, radio o duración escrito a mano: el guardián de React debe comprobar lo
   mismo que `scripts/check-no-magic-values.mjs` comprueba aquí (incluida la fase que verifica que
   cada `var(--mgr-*)` existe en la hoja de tokens).

## Lo que es propio del framework y no hay que igualar

| Vue | React | Nota |
| --- | --- | --- |
| `v-model` | `value` + `onChange` | Mismo significado, misma forma de dato. |
| `<slot name="cell-total">` | `columns[i].render` | En Vue el slot permite una celda a medida; en React el equivalente natural es una función en la columna. Documentar el equivalente en el README de React. |
| `<slot name="footer">` | `footer` prop (`ReactNode`) | |
| `MgrModal` con `v-model` | `open` + `onClose` | El foco, el `aria-modal` y la devolución de foco tienen que comportarse igual. |
| `defineExpose({ focus })` | `ref` con `useImperativeHandle` | Solo `MgrCombobox` lo expone. |

## Las trampas que ya costaron tiempo aquí (no repetirlas)

- **`offsetParent` no sirve para saber si un elemento es enfocable.** Es `null` en jsdom y poco fiable
  dentro de paneles fijos. En Vue se cambió por `hidden` + `getComputedStyle`.
- **Un `<input type="file">` dentro de un `MgrFormField` tiene que tomar el `id` del campo**, o la
  etiqueta apunta a un id que no existe y el control se queda sin nombre accesible. axe lo caza con
  `label`; el test unitario también, si se compara `label[for]` con el `id` del input.
- **Dos paginaciones en la misma página necesitan dos nombres de landmark.** `MgrTable` pasa
  `Pagination for <label de la tabla>`; sin eso, axe da `landmark-unique`.
- **El foco inicial de un diálogo va al panel, no al primer control.** El primer control de un modal
  destructivo suele ser «cerrar», y quien abrió con Enter no debe aterrizar sobre lo que cancela.
- **`transition` no se asienta en jsdom.** En los tests, stub de `Transition` / `v-if` inmediato; en
  el navegador, comprobar de verdad.
- **Un grupo anidado de tokens (`size.control.md`) que no se aplana se publica como
  `[object Object]`** y el control cae a su tamaño por defecto sin avisar. De ahí la comprobación de
  variables y la captura en navegador: sin esas dos, el defecto pasó los 41 tests.

## Cómo se demuestra la paridad

1. Una tabla en el README de React con los componentes de este paquete y su equivalente: **cero
   huecos**, o hueco declarado con motivo.
2. La captura del mismo formulario (el de `gallery/src/pages/Forms.vue`: nombre, correo, país,
   responsable, importe, plan, casilla, nota y adjunto) en las dos implementaciones, a 1440.
3. El mismo test de axe por componente, en verde, y el guardián de tokens en el build.
