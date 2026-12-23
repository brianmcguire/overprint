![Overprint: 28 días de producción de imprenta en Proof room con el tema Night](../overprint.jpg)

# Overprint

Crea interfaces con abundantes datos y la tipografía de un taller de impresión.

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![Licencia MIT](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md)

Puedes usar Overprint con HTML y CSS sin framework, con los 52 componentes de SolidJS o con los diez componentes que ofrece cada adaptador para React, Vue y Svelte. Los titulares se componen en Geist y las cifras se alinean con Geist Mono. Usa las mismas escalas de tamaño de letra y espaciado para un catálogo de carteles, una cola de impresión o una traza de llamadas en paralelo a herramientas. Aplica el tema **Night** a un solo panel sin cambiar el resto de la página.

[Guía de integración](../../docs/guide.md) · [Catálogo de componentes](../../src/catalog.json) · [Documento de diseño](../../docs/spec.md) · [Historial de cambios](../../CHANGELOG.md)

## Prueba la galería

Ejecuta estos comandos desde la raíz del repositorio con Node.js 22.15+ y npm. El primer comando descarga las dependencias. La compilación genera la biblioteca, el complemento de diseño y la galería local.

```sh
npm ci
npm run build
npm run preview
```

Añade `?theme=night#proof` al final de la URL que aparece en la terminal y ábrela en el navegador. Las demos usan datos ficticios. No necesitas una clave de API ni un modelo.

**¿Qué categoría de impresión consumió más papel?** En **Proof room**, selecciona un día en **Production mix**. La clasificación que aparece debajo del gráfico y la fecha junto a Folio cambian a la vez. Pasa de **Counts** a **Share** para comparar la distribución por categorías entre los días de mayor y menor actividad. Elige **Summarise day** → **Send** para ver el número total de hojas y la categoría que más consumió. Luego selecciona **Save proof** → **Send** para revisar un borrador.

Pulsa **⌘K** o **Ctrl+K** para saltar de un ejemplo a otro, cambiar de tema o activar y desactivar las opciones **Paper** y **Compact**. En **Components**, abre **Source** para ver el código. En **Tokens** encontrarás la paleta y las escalas en uso.

## Seis ejemplos interactivos

[![Ver Paper Studies: Daybreak, Afterimage y Tiled garden](../paper-studies.jpg)](../previews/showcase.png)

Selecciona el nombre de una demo para ver la captura de pantalla de escritorio o usa la última columna para ver la versión móvil.

| Demo | Qué puedes probar | Móvil |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | Elige **Check stock** → **Send** y vuelve a intentar la llamada a la herramienta que falló. | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | Filtra por estado, selecciona varios trabajos y actualízalos a la vez. | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | Reproduce el proceso de generación de una descripción de imagen, examina un paso y compara dos evaluaciones. | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | Guarda una lámina y filtra la colección. | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | Escucha cuatro segundos de una pista de música sintetizada. | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | Filtra los talleres y añade una sesión a tu agenda del día. | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>Comparar diseños, exportar trabajos y trabajar sin conexión</summary>

Añade `?layout=press&theme=pop#admin` al final de la URL de vista previa. Alterna entre **Press** (secciones separadas por líneas y una cuadrícula) y **Cards** (paneles y un gráfico de anillo). Se conservan el período, la cola y los cambios. El archivo CSV incluye todas las filas que coinciden con el filtro. Las entregas de material son independientes de la cola de impresión.

En **Notifications**, selecciona **Keep available offline**. Espera a que aparezca **Ready offline** y vuelve a abrir la misma URL en el mismo navegador. Desactiva la opción para borrar la vista previa de la caché. Al recargar la página se restablecen los trabajos, las entregas, la actividad, la bandeja de entrada y las alertas de escritorio. El navegador recuerda las preferencias de visualización y puede conservar el permiso para mostrar notificaciones. [Uso sin conexión](../../docs/guide.md#feedback-and-offline-use)

</details>

## Usa Overprint en una aplicación

**HTML y CSS.** Copia `dist/library/overprint.css` junto con las dos fuentes y sus archivos de licencia. Carga la hoja de estilos y añade `class="op overprint-pop"` a un contenedor. Usa `overprint-mono` para la escala de grises u `overprint-night` para el tono ciruela oscuro. El [ejemplo en HTML](../../site/native.html) funciona sin JavaScript.

**SolidJS.** Ejecuta `npm pack` en este repositorio. En tu aplicación, instala el paquete local resultante y `solid-js@^1.9`. El punto de entrada de Solid incluye los 52 componentes compilados para el navegador. En este ejemplo se han aprobado 17 de las 24 pruebas de impresión.

```tsx
import "@vincentkoc/overprint/css"
import { Surface, Meter } from "@vincentkoc/overprint/solid"

export function Proofs() {
  return (
    <Surface theme="overprint-night">
      <Meter label="Proofs approved" value={17} max={24} />
    </Surface>
  )
}
```

**React, Vue y Svelte.** Instala el mismo paquete y el entorno de ejecución de Solid. Importa el CSS una sola vez. Los tres adaptadores ofrecen diez componentes: `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall` y `ApprovalPrompt`.

- [React 19 y React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

Consulta en la guía las secciones sobre los [compiladores de tokens y de TSX](../../docs/guide.md#choose-your-entry-point), el [complemento de Figma](../../docs/guide.md#design-tools) y la [búsqueda local de componentes mediante MCP](../../docs/guide.md#agent-tools).

## Verifica un cambio

Descarga Chromium para Playwright y ejecuta las comprobaciones. La prueba del paquete instala la copia local sin publicarla.

```sh
npx playwright install chromium
npm run check
```

Las imágenes de referencia se capturaron en macOS. Antes de actualizarlas, examina las diferencias en la representación de las fuentes. Las comprobaciones automáticas no sustituyen una [prueba paso a paso con un lector de pantalla](../../docs/guide.md#screen-reader-walkthrough).

El repositorio y el paquete de npm siguen siendo privados.

[Licencia MIT](../../LICENSE-MIT) · [Avisos de terceros](../../NOTICE.md) · [Cómo contribuir](../../CONTRIBUTING.md)
