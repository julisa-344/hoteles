# Proyecto: sitio web de Bisnes Hotel

Responde siempre en español. Es la web de dominio propio de la vertical de hoteles de Bisnes, derivada del sitio principal (`../Bisnes`, leer su `CLAUDE.md` para marca, tokens y reglas de diseño). Aquí solo se documenta lo propio de la vertical.

## Estrategia
- Bisnes es la marca madre; Bisnes ERP, Hotel, Travel y Transportistas son productos hermanos con dominio propio. Header, footer y componentes base son idénticos; cambian superficie, acento, lockup del logo y contenido.
- Hotel: fondo azul `#0050b8` al 10 %, header blanco, texto `#003049`, acento `#0050b8`; lockup "bisnes" + "hotel". Botón naranja fijo con texto oscuro. CTA principal "Solicitar demo" (sin precio público).
- El footer tiene dos niveles: enlaces del hotel y bloque "Familia Bisnes" con los cuatro productos.
- Los enlaces a otras verticales usan `MAIN_URL`; los dominios definitivos están por definir (`data-pending`).

## Producto (fuente: documentación del módulo de hoteles)
- Dos modos según el plan: motor de reservas (`booking_engine`) y PMS (`property_management_system`).
- Housekeeping: estados Sucias, En limpieza, Limpias y Bloqueadas. Early check-in y late check-out. Cobros en la cuenta de la reserva, comprobantes FV y BO. Consumos del POS con cargo a la habitación. Motor de reservas con Niubiz e Izipay.
- No inventar clientes, cifras, logos ni integraciones (por ejemplo, Booking.com está sin confirmar).

## Reglas
- Datos faltantes: placeholder plano (`00 horas hábiles`, «Texto de respuesta de ejemplo.»), nunca con corchetes ni etiquetas tipo PENDIENTE. Lo pendiente se anota en la explicación.
- Un mensaje por sección; títulos de máximo 8 palabras, apoyo de máximo 20; texto de 16 px o más; contraste AA; móvil desde el inicio.
- CSS plano con variables. Lo propio de hoteles va en `src/assets/css/vertical/hotel.css`; no editar `site/` ni `linea/` salvo para replicar un cambio del sitio principal.

## Pendientes
- Testimonios reales de hoteles (la sección del inicio tiene 3 marcadores con texto de ejemplo).
- Capturas reales del calendario y del tablero de housekeeping (hoy son ilustraciones con datos de ejemplo).
- Dominio definitivo, políticas legales y enlaces de redes.
- Confirmar si el motor de reservas se conecta con canales como Booking.com.
- Tema Twig para el CMS (revisar `ThemeGuide` y `CustomSite`).
