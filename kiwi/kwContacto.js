// ══════════════════════════════════════════════════════════════════════════════
//  KIWI SYSTEMS · /kiwi/kwContacto.js — 7-dic-2026 · KWLANDING_CONTACTO_V1
//  LA ÚNICA FUENTE de los canales de contacto de la landing: el número de ventas, el Buzón de
//  KIWI MASTER y el correo (Formspree). Lo usan el formulario del inicio (window.kwContacto) y la
//  conversación de Kiwi (/kiwi/kwKiwiGuia.js). Antes vivían dentro de index.html (KWLANDING_BUZON_V1)
//  y en /kiwi/kwKiwiWa.js; se movieron aquí para que /pay los use sin copiarlos.
//
//  El Buzón es el insert público de la base de KIWI PAY (el mismo que usa el login de Pay). La base
//  (kw_contacto_filtro) exige nombre de 2 a 80, teléfono de 10 a 13 dígitos y, si viene, un correo
//  válido; tope de 3 por teléfono al día y 20 por hora. [stated] Oscar (29-oct): los dos WhatsApp de
//  KIWI SYSTEMS son válidos; desde el 19-nov aquí va el oficial (1510).
// ══════════════════════════════════════════════════════════════════════════════

export const KW_WA_VENTAS = '528122961510'
const KW_BUZON_URL  = 'https://hdkncsakshhzsyoenbpd.supabase.co/rest/v1/solicitudes_contacto'
const KW_BUZON_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhka25jc2Frc2hoenN5b2VuYnBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNTkxNzAsImV4cCI6MjA5NDYzNTE3MH0.0x3yZ_MGw6bZOMMt1HV1Yr61V59J3BrusEgEIlpPoc4'   // llave PÚBLICA (anon): solo permite dejar el mensaje
const KW_CORREO_URL = 'https://formspree.io/f/meewyzgy'

/** El enlace de WhatsApp con un mensaje ya escrito. */
export const enlaceWa = (mensaje) => 'https://wa.me/' + KW_WA_VENTAS + '?text=' + encodeURIComponent(mensaje)

/** Las mismas reglas que la base, para avisar ANTES de enviar. Devuelve el texto del error o ''. */
export function revisar ({ nombre, telefono, correo, correoObligatorio }) {
  if (!nombre || nombre.length < 2 || nombre.length > 80) return 'Revisa tu nombre.'
  const dig = String(telefono || '').replace(/\D/g, '')
  if (dig.length < 10 || dig.length > 13) return 'Revisa tu WhatsApp: 10 dígitos, con lada.'
  if ((correo || correoObligatorio) && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(correo || '')) return 'Ese correo no parece válido.'
  return ''
}

/** Al Buzón de KIWI MASTER. { ok } o { ok:false, tope, invalido } */
export async function alBuzon (r) {
  try {
    const res = await fetch(KW_BUZON_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KW_BUZON_ANON, Authorization: 'Bearer ' + KW_BUZON_ANON, Prefer: 'return=minimal' },
      body: JSON.stringify(r),
    })
    if (res.ok) return { ok: true }
    const t = await res.text().catch(() => '')
    return { ok: false, tope: /KW_CONTACTO_TOPE/.test(t), invalido: /KW_CONTACTO_INVALIDO/.test(t) }
  } catch (e) { return { ok: false } }
}

/** Al correo de KIWI SYSTEMS (Formspree). true si llegó. */
export async function alCorreo (datos) {
  try {
    const res = await fetch(KW_CORREO_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(datos),
    })
    return res.ok
  } catch (e) { return false }
}

//  Para el formulario del inicio (script clásico): window.kwContacto
window.kwContacto = { KW_WA_VENTAS, enlaceWa, revisar, alBuzon, alCorreo }
