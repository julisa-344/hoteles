import site from "./site.js";

const pending = "enlace por definir";
const main = site.mainUrl;

export default {
  producto: {
    label: "Funciones",
    id: "dd-producto",
    columns: [
      { title: "Recepción", items: [
        { label: "Reservas y calendario", hint: "Ocupación y tarifas por habitación", href: "/reservas-y-calendario/" },
        { label: "Check-in y check-out", hint: "Early y late check-out incluidos", href: "/#dia" },
      ] },
      { title: "Housekeeping", items: [
        { label: "Tablero de limpieza", hint: "Estado de cada habitación en vivo", href: "/#dia" },
      ] },
      { title: "Ventas directas", items: [
        { label: "Motor de reservas", hint: "Reserva y pago en tu propia web", href: "/#dia" },
      ] },
      { title: "Administración", items: [
        { label: "Facturación y contabilidad", hint: "Comprobantes SUNAT y asientos", href: "/#conectado" },
        { label: "Punto de venta", hint: "Consumos del restaurante a la habitación", href: "/#pos" },
      ] },
    ],
    all: { label: "Ver una estadía completa →", href: "/#dia" },
  },
  rubros: {
    label: "Soluciones",
    id: "dd-soluciones",
    items: [
      { label: "Bisnes ERP", hint: "Comercio, distribución y servicios", href: `${main}/comercio/`, image: "/assets/img/fotos/menu-erp-foto.jpg", external: true },
      { label: "Bisnes Hotel", hint: "ERP y PMS: reservas, housekeeping y motor de reservas", href: "/", image: "/assets/img/fotos/menu-hotel-foto.jpg", rubro: true },
      { label: "Bisnes Travel", hint: "ERP con motor de reservas: contratos, paquetes y reservas", href: `${main}/agencias-de-viaje/`, image: "/assets/img/fotos/menu-travel-foto.jpg", rubro: true, external: true, pending: "dominio por definir" },
      { label: "Bisnes Transportistas", hint: "Guías de transportista y liquidaciones", href: `${main}/cotizar/`, image: "/assets/img/fotos/menu-transportistas-foto.jpg", rubro: true, external: true, pending: "dominio por definir" },
    ],
  },
  precios: { label: "Precios", href: "/precios/" },
  faq: { label: "Preguntas frecuentes", href: "/#preguntas" },
  acceso: { login: site.appLoginUrl, demo: "/solicitar-demo/" },
  footer: [
    { title: "Funciones", links: [
      { label: "Reservas y calendario", href: "/reservas-y-calendario/" },
      { label: "Tablero de housekeeping", href: "/#dia" },
      { label: "Motor de reservas", href: "/#dia" },
      { label: "Facturación y contabilidad", href: "/#conectado" },
    ] },
    { title: "Hotel", links: [
      { label: "Una estadía completa", href: "/#dia" },
      { label: "Cada puesto del hotel", href: "/cada-puesto/" },
      { label: "Precios", href: "/precios/" },
      { label: "Preguntas frecuentes", href: "/#preguntas" },
      { label: "Agendar una demo", href: "/solicitar-demo/" },
      { label: "Iniciar sesión", href: site.appLoginUrl },
    ] },
    { title: "Legal", links: [
      { label: "Política de privacidad", pending },
      { label: "Términos y condiciones", pending },
      { label: "Política de cookies", pending },
      { label: "Libro de reclamaciones", pending },
    ] },
  ],
  familia: [
    { label: "Bisnes ERP", hint: "Comercio, distribución y servicios", href: `${main}/comercio/` },
    { label: "Bisnes Hotel", hint: "Estás aquí", href: "/", current: true },
    { label: "Bisnes Travel", hint: "Contratos, paquetes y reservas", href: `${main}/agencias-de-viaje/`, pending: "dominio por definir" },
    { label: "Bisnes Transportistas", hint: "Guías de transportista y liquidaciones", href: `${main}/cotizar/`, pending: "dominio por definir" },
  ],
};
