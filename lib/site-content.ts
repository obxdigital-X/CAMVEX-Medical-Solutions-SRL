import { dict, contentDefaults, DEFAULT_LANG, type Lang } from "@/lib/i18n"

export type ContentField = {
  key: string
  label: string
  group: string
  type: "text" | "textarea" | "image"
  default: string
  hint?: string
  /** Same value in every language (phones, links, images): edited only in Spanish. */
  global?: boolean
}

// Shorthand for a text that already has a built-in translation in lib/i18n.ts.
// Its default comes from the Spanish dictionary, and each language falls back to
// its own dictionary entry until the admin saves an override.
const d = (key: string, label: string, group: string, type: "text" | "textarea" = "text", hint?: string): ContentField => ({
  key,
  label,
  group,
  type,
  default: dict[DEFAULT_LANG][key] ?? "",
  hint,
})

const G = {
  brand: "Marca e imágenes",
  menu: "Menú y botones generales",
  hero: "Portada (inicio)",
  about: "Quiénes somos",
  services: "Servicios",
  catalog: "Catálogo",
  process: "Cómo trabajamos",
  why: "Por qué elegirnos",
  partners: "Alianzas",
  testimonial: "Testimonio",
  contact: "Contacto",
  form: "Formulario de contacto",
  whatsapp: "Mensajes automáticos de WhatsApp",
  footer: "Pie de página",
}

// Single source of truth for every editable text and setting of the public
// site. The admin "Textos del sitio" panel is generated from this list, and the
// public site reads each key from the database first, then falls back to the
// default here (or to the built-in translation for other languages).
export const CONTENT_FIELDS: ContentField[] = [
  // ---- Marca e imágenes (same in every language) ----
  {
    key: "hero_image",
    label: "Foto principal de la portada",
    group: G.brand,
    type: "image",
    default: "/assets/hero-doctor.png",
    hint: "Ideal: foto cuadrada de al menos 1000 × 1000 px.",
    global: true,
  },
  {
    key: "contact_instagram",
    label: "Usuario de Instagram (sin @)",
    group: G.brand,
    type: "text",
    default: "camvexmedicalsolutions",
    global: true,
  },

  // ---- Menú ----
  d("nav_about", "Menú: Nosotros", G.menu),
  d("nav_services", "Menú: Servicios", G.menu),
  d("nav_catalog", "Menú: Catálogo", G.menu),
  d("nav_process", "Menú: Proceso", G.menu),
  d("nav_contact", "Menú: Contacto", G.menu),
  d("nav_sales", "Botón superior de ventas", G.menu),
  d("nav_admin", "Botón de acceso al panel", G.menu),
  d("language_label", "Etiqueta del selector de idioma", G.menu),

  // ---- Portada ----
  {
    key: "hero_eyebrow",
    label: "Etiqueta superior",
    group: G.hero,
    type: "text",
    default: "Santo Domingo · República Dominicana",
  },
  {
    key: "hero_title",
    label: "Título principal",
    group: G.hero,
    type: "textarea",
    default: "Equipos médicos y de laboratorio, con *respuesta real* cuando los necesitas.",
    hint: "El texto entre *asteriscos* se resalta en color cian.",
  },
  {
    key: "hero_lead",
    label: "Párrafo de introducción",
    group: G.hero,
    type: "textarea",
    default:
      "Comercializamos y distribuimos equipos, dispositivos, insumos y servicio de esterilización para clínicas, laboratorios de patología y centros médicos. No mostramos un catálogo interminable: identificamos la necesidad y encontramos la alternativa correcta.",
  },
  d("hero_cta_wa", "Botón principal (WhatsApp)", G.hero),
  d("hero_cta_catalog", "Botón secundario (catálogo)", G.hero),
  d("pillar_tech", "Pilar 1", G.hero),
  d("pillar_innovation", "Pilar 2", G.hero),
  d("pillar_trust", "Pilar 3", G.hero),
  d("pillar_results", "Pilar 4", G.hero),
  d("hero_float1", "Indicador 1 (junto al número de productos)", G.hero),
  d("hero_float2_a", "Indicador 2: valor", G.hero),
  d("hero_float2_b", "Indicador 2: texto", G.hero),

  // ---- Quiénes somos ----
  d("about_eyebrow", "Etiqueta de la sección", G.about),
  {
    key: "about_heading",
    label: "Título de la sección",
    group: G.about,
    type: "textarea",
    default: "Un socio estratégico para el sector salud, no solo un proveedor.",
  },
  {
    key: "about_text",
    label: "Descripción",
    group: G.about,
    type: "textarea",
    default:
      "CAMVEX Medical Solutions es una empresa dominicana enfocada en la comercialización y distribución de equipos médicos, dispositivos, materiales desechables e insumos especializados para instituciones y profesionales de la salud.",
  },
  d("mission_title", "Título: Misión", G.about),
  {
    key: "mission_text",
    label: "Texto de la misión",
    group: G.about,
    type: "textarea",
    default:
      "Distribuir equipos, dispositivos y suministros médicos confiables a clínicas, laboratorios y centros de salud en República Dominicana, garantizando disponibilidad, respaldo técnico y continuidad en cada suministro.",
  },
  d("mission_tag", "Valores de la misión", G.about),
  d("vision_title", "Título: Visión", G.about),
  {
    key: "vision_text",
    label: "Texto de la visión",
    group: G.about,
    type: "textarea",
    default:
      "Ser una empresa reconocida en República Dominicana por representar una nueva generación en la distribución de soluciones médicas, incorporando innovación, tecnología y productos de vanguardia al mercado nacional.",
  },
  d("vision_tag", "Valores de la visión", G.about),

  // ---- Servicios ----
  d("services_eyebrow", "Etiqueta de la sección", G.services),
  d("services_title", "Título", G.services, "textarea"),
  d("services_desc", "Descripción", G.services, "textarea"),
  d("svc_equipos_t", "Servicio 1: título", G.services),
  d("svc_equipos_d", "Servicio 1: descripción", G.services, "textarea"),
  d("svc_dispositivos_t", "Servicio 2: título", G.services),
  d("svc_dispositivos_d", "Servicio 2: descripción", G.services, "textarea"),
  d("svc_insumos_t", "Servicio 3: título", G.services),
  d("svc_insumos_d", "Servicio 3: descripción", G.services, "textarea"),
  d("svc_laboratorio_t", "Servicio 4: título", G.services),
  d("svc_laboratorio_d", "Servicio 4: descripción", G.services, "textarea"),
  d("svc_esterilizacion_t", "Servicio 5: título", G.services),
  d("svc_esterilizacion_d", "Servicio 5: descripción", G.services, "textarea"),
  d("svc_procurement_t", "Servicio 6: título", G.services),
  d("svc_procurement_d", "Servicio 6: descripción", G.services, "textarea"),

  // ---- Catálogo ----
  d("catalog_eyebrow", "Etiqueta de la sección", G.catalog),
  d("catalog_title", "Título", G.catalog, "textarea"),
  d("catalog_desc", "Descripción", G.catalog, "textarea"),
  d("catalog_filter_all", "Filtro: todos", G.catalog),
  d("catalog_consult", "Enlace de cada equipo", G.catalog),
  d("catalog_prev", "Paginación: anterior", G.catalog),
  d("catalog_next", "Paginación: siguiente", G.catalog),
  d("catalog_request_full", "Botón: pedir catálogo completo", G.catalog),

  // ---- Cómo trabajamos ----
  d("process_eyebrow", "Etiqueta de la sección", G.process),
  d("process_title", "Título", G.process, "textarea"),
  d("process_desc", "Descripción", G.process, "textarea"),
  d("step1_t", "Paso 1: título", G.process),
  d("step1_d", "Paso 1: descripción", G.process, "textarea"),
  d("step2_t", "Paso 2: título", G.process),
  d("step2_d", "Paso 2: descripción", G.process, "textarea"),
  d("step3_t", "Paso 3: título", G.process),
  d("step3_d", "Paso 3: descripción", G.process, "textarea"),
  d("step4_t", "Paso 4: título", G.process),
  d("step4_d", "Paso 4: descripción", G.process, "textarea"),
  d("step5_t", "Paso 5: título", G.process),
  d("step5_d", "Paso 5: descripción", G.process, "textarea"),

  // ---- Por qué elegirnos ----
  d("why_eyebrow", "Etiqueta de la sección", G.why),
  d("why_title", "Título", G.why, "textarea"),
  d("why_desc", "Descripción", G.why, "textarea"),
  d("why1_t", "Punto 1: título", G.why),
  d("why1_d", "Punto 1: descripción", G.why, "textarea"),
  d("why2_t", "Punto 2: título", G.why),
  d("why2_d", "Punto 2: descripción", G.why, "textarea"),
  d("why3_t", "Punto 3: título", G.why),
  d("why3_d", "Punto 3: descripción", G.why, "textarea"),
  d("why4_t", "Punto 4: título", G.why),
  d("why4_d", "Punto 4: descripción", G.why, "textarea"),
  d("why5_t", "Punto 5: título", G.why),
  d("why5_d", "Punto 5: descripción", G.why, "textarea"),
  d("why6_t", "Punto 6: título", G.why),
  d("why6_d", "Punto 6: descripción", G.why, "textarea"),

  // ---- Alianzas ----
  d("partners_eyebrow", "Etiqueta de la sección", G.partners),
  d("partners_title", "Título", G.partners),

  // ---- Testimonio ----
  d("testimonial_quote", "Cita", G.testimonial, "textarea"),
  {
    key: "testimonial_name",
    label: "Nombre de quien firma",
    group: G.testimonial,
    type: "text",
    default: "Jonatan Camacho",
    global: true,
  },
  d("testimonial_role", "Cargo", G.testimonial),

  // ---- Contacto ----
  d("contact_eyebrow", "Etiqueta de la sección", G.contact),
  d("contact_title", "Título", G.contact, "textarea"),
  d("contact_desc", "Descripción", G.contact, "textarea"),
  d("contact_channels", "Título de los canales", G.contact),
  {
    key: "contact_intro",
    label: "Texto de introducción",
    group: G.contact,
    type: "textarea",
    default: "Escríbenos por el canal que prefieras, respondemos en 24 a 48 horas hábiles.",
  },
  {
    key: "contact_whatsapp",
    label: "Número de WhatsApp / ventas",
    group: G.contact,
    type: "text",
    default: "829-862-2291",
    hint: "Todos los botones de WhatsApp del sitio usan este número.",
    global: true,
  },
  d("contact_wa_label", "Etiqueta del WhatsApp", G.contact),
  {
    key: "contact_phone",
    label: "Línea directa",
    group: G.contact,
    type: "text",
    default: "849-869-2292",
    global: true,
  },
  d("contact_phone_label", "Etiqueta de la línea directa", G.contact),
  {
    key: "contact_email",
    label: "Correo comercial",
    group: G.contact,
    type: "text",
    default: "ventas@camvexrd.com",
    global: true,
  },
  d("contact_email_label", "Etiqueta del correo", G.contact),
  d("contact_location_city", "Ciudad", G.contact),
  d("contact_location_country", "País", G.contact),

  // ---- Formulario ----
  d("form_title", "Título del formulario", G.form),
  d("form_subtitle", "Subtítulo", G.form, "textarea"),
  d("form_name", "Campo: nombre", G.form),
  d("form_name_ph", "Ejemplo dentro de: nombre", G.form),
  d("form_inst", "Campo: institución", G.form),
  d("form_inst_ph", "Ejemplo dentro de: institución", G.form),
  d("form_phone", "Campo: teléfono", G.form),
  d("form_phone_digits_label", "Ayuda: dígitos del teléfono", G.form),
  d("form_phone_invalid", "Error: teléfono no válido", G.form),
  d("form_country_search", "Buscador de país", G.form),
  d("form_country_none", "Sin resultados de país", G.form),
  d("form_interest", "Campo: me interesa", G.form),
  d("opt_equipos", "Opción 1", G.form),
  d("opt_dispositivos", "Opción 2", G.form),
  d("opt_insumos", "Opción 3", G.form),
  d("opt_laboratorio", "Opción 4", G.form),
  d("opt_esterilizacion", "Opción 5", G.form),
  d("opt_otro", "Opción 6", G.form),
  d("form_message", "Campo: mensaje", G.form),
  d("form_message_ph", "Ejemplo dentro de: mensaje", G.form),
  d("form_submit", "Botón de envío", G.form),
  d("form_note1", "Nota 1", G.form),
  d("form_note2", "Nota 2", G.form),

  // ---- WhatsApp ----
  d("wa_greeting", "Saludo del formulario", G.whatsapp, "text", "Se escribe antes del nombre de la persona."),
  d("wa_from", "Conector «de» (institución)", G.whatsapp),
  d("wa_interest", "Frase antes del interés", G.whatsapp),
  d("catalog_wa_item", "Mensaje al consultar un equipo", G.whatsapp, "text", "Se añade el nombre del equipo al final."),
  d("catalog_wa_full", "Mensaje al pedir el catálogo completo", G.whatsapp, "textarea"),

  // ---- Pie ----
  d("footer_brand_desc", "Descripción de la marca", G.footer, "textarea"),
  d("footer_nav", "Título: navegación", G.footer),
  d("footer_svc1", "Servicio 1", G.footer),
  d("footer_svc2", "Servicio 2", G.footer),
  d("footer_svc3", "Servicio 3", G.footer),
  d("footer_svc4", "Servicio 4", G.footer),
  d("footer_rights", "Derechos reservados", G.footer),
  d("footer_copy_location", "Ubicación", G.footer),
]

export const CONTENT_FIELD_MAP: Record<string, ContentField> = Object.fromEntries(CONTENT_FIELDS.map((f) => [f.key, f]))

/** What the site shows for a field in a language when nothing is saved for it. */
export function fieldDefault(field: ContentField, lang: Lang): string {
  if (lang === DEFAULT_LANG || field.global) return field.default
  return dict[lang]?.[field.key] ?? contentDefaults[lang]?.[field.key] ?? field.default
}

export type ContentMap = Record<string, string>

// Merge stored values over defaults so the site always has a complete set.
export function withDefaults(stored: ContentMap): ContentMap {
  const map: ContentMap = {}
  for (const f of CONTENT_FIELDS) {
    const v = stored[f.key]
    map[f.key] = v != null && v !== "" ? v : f.default
  }
  // Keep any stored key that is no longer listed, so nothing saved is lost.
  for (const [k, v] of Object.entries(stored)) if (!(k in map)) map[k] = v
  return map
}
