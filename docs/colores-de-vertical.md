# Extensión del brandbook: colores de vertical

Propuesta para ampliar el Manual de Identidad Corporativa de Bisnes con una sección "colores de vertical", necesaria para las webs de dominio propio de Hotel, Travel y Transportistas. El ERP no cambia: conserva la línea gráfica del rediseño.

## 1. Principio

Una sola marca, un solo sistema de diseño y un tema por vertical. Lo fijo es la marca; lo que varía es la superficie y el acento. Quien entra a cualquier web de la familia debe reconocer Bisnes en dos segundos por logo, tipografía y botón naranja.

| Fijo en todas las webs | Varía por vertical |
| --- | --- |
| Imagotipo "bisnes", tipografía, formas redondeadas | Color de fondo del hero y del header |
| Botón naranja de acción | Color de acento y del nombre en el logo |
| Estructura de header, footer y componentes base | Textos, menú de producto, capturas, ilustraciones |
| Conmutador "Soluciones" y bloque "Familia Bisnes" | CTA principal (hoteles, Travel y Transportistas: cotización o demo) |

## 2. Tokens por vertical

| Token | ERP | Hotel | Travel | Transportistas |
| --- | --- | --- | --- | --- |
| `--vertical-bg` (hero) | `#b2c8e8` (azul `#0050b8` al 30 %) | `#e6eef8` (azul `#0050b8` al 10 %) | `#eae2b7` (arena, complementario) | `#17395c` (marino, complementario) |
| `--vertical-header` | `#e6eef8` | `#ffffff` | `#ffffff` | `#003049` |
| `--vertical-on` (texto sobre el fondo) | `#003049` | `#003049` | `#003049` | `#ffffff` |
| `--vertical-accent` | `#0050b8` | `#0050b8` | `#0050b8` | `#f1a000` |
| Nombre en el logo | sin nombre (eslogan "tu negocio, tu sistema") | `hotel` en `#0050b8` | `travel` en `#0050b8` | `transportistas` en `#f1a000` |
| Botón de acción | naranja `#ff7800`, texto `#003049` | igual | igual | igual |

Los tonos intermedios del azul se calculan con las tintas del brandbook (10 % a 100 % sobre blanco). Hotel y ERP usan solo la familia azul y no requieren excepción.

## 3. Reglas de uso

1. **Un color de vertical por composición.** Nunca se mezclan los de dos verticales en una misma pieza.
2. **Cumplir la regla de complementarios.** El manual limita los colores complementarios a un color por composición y a un 20 % del área. Esta extensión propone una excepción acotada: en el sitio de su propio vertical, arena y marino pueden ocupar el hero, la banda del header y el footer. Las secciones de contenido van sobre blanco o tintas azules al 10 %. Fuera de su sitio (redes, piezas impresas, conmutador de la familia) rige el 20 %.
3. **Los complementarios no sustituyen colores corporativos en el imagotipo.** El logo conserva sus colores; solo cambia la superficie sobre la que se coloca.
4. **El naranja es fijo.** Aparece en toda aplicación de la marca. En fondo marino o arena, el botón conserva su color y su texto oscuro.
5. **Los acentos tipográficos usan color corporativo, no complementario.** Por eso Travel usa `#0050b8` en el nombre del logo (el borrador usaba óxido `#c24229`, que sumaba un segundo complementario) y Transportistas usa el naranja corporativo `#f1a000` (el borrador usaba amarillo `#fcbf49`).

## 4. Contraste verificado (WCAG, relación calculada)

| Texto sobre fondo | Relación | Resultado |
| --- | --- | --- |
| `#003049` sobre `#ffffff` | 13.82 | Pasa |
| `#003049` sobre `#e6eef8` | 11.82 | Pasa |
| `#003049` sobre `#b2c8e8` | 8.11 | Pasa |
| `#003049` sobre `#eae2b7` | 10.57 | Pasa |
| `#ffffff` sobre `#17395c` | 11.82 | Pasa |
| `#ffffff` sobre `#003049` | 13.82 | Pasa |
| `#003049` sobre botón `#ff7800` | 5.23 | Pasa |
| `#ffffff` sobre botón `#ff7800` | 2.65 | No pasa: el botón usa texto oscuro |
| `#0050b8` sobre `#ffffff` | 7.40 | Pasa |
| `#0050b8` sobre `#eae2b7` | 5.66 | Pasa |
| `#f1a000` sobre `#17395c` | 5.50 | Pasa |

## 5. Estructura compartida

- **Header:** misma estructura en todas las webs (logo, menú, "Iniciar sesión", botón). El logo lleva el nombre del vertical en su lockup. El conmutador "Soluciones" está siempre presente. Menú propio por vertical; en Hotel, Travel y Transportistas el botón principal es "Solicitar demo" o "Solicitar cotización" porque no hay precio público.
- **Footer en dos niveles:** arriba, enlaces del vertical; abajo, un bloque idéntico "Familia Bisnes" con los cuatro productos, contacto, certificaciones ISO, redes y legales (incluido el libro de reclamaciones).
- **Componentes en tres capas:** globales idénticos (botones, navegación, FAQ, formularios, tarjetas); con tema por variables (hero, fondos, iconos, acentos); propios del vertical (demo de tarifas, flujo cotización a reserva, liquidación).
- **Código:** un solo código y un archivo de configuración por vertical con estos tokens, desplegado una vez por dominio.
- **Conmutación entre webs:** cada web de vertical tiene su propia sección "Hecho para tu rubro" que apunta de vuelta a la familia.

## 6. Decisiones cerradas (2026-12-16)

1. Logo sobre fondo marino: se permite una versión en negativo (blanco).
2. Travel: arena `#eae2b7` confirmado.
3. Excepción del 20 % de los complementarios: aceptada sin validación adicional.
4. Precios del rediseño (S/35, S/120, "A medida"): confirmados.

Pendiente: revisar si el CMS propio (`ThemeGuide`, `CustomSite`) admite temas por variables.
