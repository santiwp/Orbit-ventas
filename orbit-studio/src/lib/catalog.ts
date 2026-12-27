import type { CatalogProject } from "./types";

export const CATALOGO: CatalogProject[] = [
  {
    id: "cuenta-corriente-mail",
    nombre: "Cuenta corriente por mail",
    descripcion:
      "Envío automático del estado de cuenta corriente por correo a cada cliente, solo con sus comprobantes y saldos vigentes.",
    beneficio: "Saca descargas manuales y evita mandar el estado de un cliente a otro.",
    horasBase: 18,
  },
  {
    id: "contratos-compra-granos",
    nombre: "Contratos de compra de granos",
    descripcion:
      "Carga ágil y ordenada de contratos de compra de granos dentro de Finnegans, con controles de campaña, producto y condiciones comerciales.",
    beneficio: "Acelera el alta de contratos y deja clara la mercadería comprometida.",
    horasBase: 24,
  },
  {
    id: "mermas-granos",
    nombre: "Mermas de granos",
    descripcion:
      "Cálculo automático y registro de mermas por secado, zarandeo y humedad en los movimientos de granos.",
    beneficio: "Evita planillas paralelas y mantiene el stock real conciliado.",
    horasBase: 20,
  },
  {
    id: "clasificacion-semillas",
    nombre: "Clasificación de semillas",
    descripcion:
      "Seguimiento de la clasificación de semillas por lote, variedad y rendimiento final en stock.",
    beneficio: "Deja a la vista las mermas de clasificación y lo disponible por lote.",
    horasBase: 22,
  },
  {
    id: "moneda-facturas-venta",
    nombre: "Moneda en facturas de venta",
    descripcion:
      "Control y ajuste de moneda y cotización al emitir facturas de venta, según las reglas comerciales de cada cliente.",
    beneficio: "Baja rechazos y refacturaciones por diferencias de moneda.",
    horasBase: 10,
  },
  {
    id: "migracion-maestros-erp",
    nombre: "Migración de maestros y datos desde otro ERP",
    descripcion:
      "Limpieza, transformación y carga ordenada de clientes, proveedores, artículos y saldos iniciales desde el sistema anterior hacia Finnegans.",
    beneficio: "Acelera la puesta en marcha sin perder el historial clave del negocio.",
    horasBase: 25,
  },
  {
    id: "tablero-embebido-finnegans",
    nombre: "Tableros a medida embebidos dentro de Finnegans",
    descripcion:
      "Panel visual integrado dentro de Finnegans, con indicadores, filtros y gráficos listos para dirección.",
    beneficio: "La información de gestión queda a mano, sin salir del sistema ni armar planillas.",
    horasBase: 28,
  },
  {
    id: "bot-pedidos-whatsapp-ia",
    nombre: "Bot de pedidos por WhatsApp con IA",
    descripcion:
      "Asistente por WhatsApp que recibe pedidos de clientes, valida artículos y los ingresa ordenados en Finnegans.",
    beneficio: "Atiende fuera de horario y baja la carga manual del equipo comercial.",
    horasBase: 32,
    alertaIa: true,
  },
  {
    id: "mantenimiento-a-compras",
    nombre: "Mantenimiento a compras",
    descripcion:
      "Vínculo directo entre órdenes de mantenimiento y pedidos de compra de repuestos e insumos, con seguimiento de estado.",
    beneficio: "Evita compras duplicadas y ayuda a tener los repuestos a tiempo.",
    horasBase: 18,
  },
  {
    id: "provincia-remitos-venta",
    nombre: "Actualización de provincia en remitos de venta y validación previa al guardado",
    descripcion:
      "Actualiza la provincia de origen según el depósito de despacho y controla el remito antes de guardar, para frenar emisiones incorrectas.",
    beneficio: "Evita errores de despacho y de facturación en el día a día.",
    horasBase: 10,
  },
  {
    id: "autorelleno-centro-costos",
    nombre: "Autorelleno de centro de costos (empleados y órdenes de mantenimiento)",
    descripcion:
      "Asigna solo el centro de costos al cargar empleados o maquinarias en órdenes de mantenimiento e insumos asociados.",
    beneficio: "Saca carga manual repetida y mejora la imputación.",
    horasBase: 12,
  },
];
