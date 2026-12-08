// ══════════════════════════════════════════════════════════════════════════════
//  KIWI SYSTEMS · /kiwi/kwKiwiGuia.js — 7-dic-2026 · KWLANDING_KIWI_GUIA_V1
//  KIWI EN LA LANDING: LA CONVERSACIÓN GUIADA. Reemplaza al globo de /kiwi/kwKiwiWa.js (paso 1).
//  [stated] Oscar (7-dic): «que la conversación inicial sea dentro del landing, y cuando haya más interés
//  dar la opción de contactar por WhatsApp o correo». Camino C: guiada con botones ahora; escribir libre
//  con IA después de la Puerta B. Menú con «Productos» y submenú; salidas WhatsApp, dejar mis datos
//  (nombre, WhatsApp y correo opcional → Buzón de Master y correo) y agendar demo; se muestra siempre.
//
//  🔑 KIWI NO INVENTA: cada respuesta es el texto LITERAL de una ficha aprobada en Master, leída en vivo
//  de KIWI CONNECT (Edge Function connect-web-fichas, solo lectura). Si Connect no responde, Kiwi lo dice
//  y ofrece las salidas; nunca un texto de respaldo. Todo texto se pinta con textContent (nunca innerHTML).
//  Kiwi (el dibujo) viene de kiwi-core por sync: NO se edita aquí. Sus caras reflejan lo que de verdad pasa.
// ══════════════════════════════════════════════════════════════════════════════
import { kwKiwiCara, kwKiwiCss } from '/core/personaje/kwKiwi.js'
import { enlaceWa, revisar, alBuzon, alCorreo } from '/kiwi/kwContacto.js'

//  Lo que cambia por país vive aquí (multi-país): el país de las fichas y la puerta de Connect
const KW_GUIA = {
  pais: 'MX',
  fichasUrl: 'https://gofqxqtvramucgfqenda.supabase.co/functions/v1/connect-web-fichas',
  mensajeWa: 'Hola, quiero información de KIWI SYSTEMS',
  demo: '/#franquicias',
  privacidad: 'https://app.kiwisystems.mx/privacidad',
  paleta: { cabeza: '#0B1628', marco: '#1E3A5F', acento: '#00D4FF' },   // el cian de la casa
}
//  Los botones del menú y qué tipo de ficha muestra cada uno (solo aparecen si hay ficha vigente)
const MENU = [
  { etiqueta: '¿Qué es KIWI SYSTEMS?', ids: ['que-es-kiwi'] },
  { etiqueta: 'Productos', submenu: 'producto' },
  { etiqueta: 'Precios y demostración', tipo: 'precios' },
  { etiqueta: 'Franquicias', tipo: 'franquicia' },
  { etiqueta: 'Horario y contacto', tipo: ['horario', 'contacto'] },
]

const CSS =
  '.kw-kiwi{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:800;' +
    'display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:Inter,sans-serif}' +
  '@media (min-width:768px){.kw-kiwi{right:32px;bottom:calc(40px + env(safe-area-inset-bottom,0px))}}' +
  '.kw-kiwi-btn{width:60px;height:60px;padding:2px;border-radius:18px;border:1px solid rgba(0,212,255,.25);' +
    'background:#0B1628;cursor:pointer;display:flex;align-items:center;justify-content:center;' +
    'box-shadow:0 8px 24px rgba(0,0,0,.45);transition:transform .2s,border-color .2s;animation:kwKiwiEntra .5s ease-out both}' +
  '.kw-kiwi-btn:hover{transform:translateY(-2px);border-color:rgba(0,212,255,.6)}' +
  '.kw-kiwi :focus-visible{outline:2px solid #00D4FF;outline-offset:2px}' +
  '@keyframes kwKiwiEntra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
  '.kw-kiwi-pan{width:min(360px,calc(100vw - 24px));height:min(560px,calc(100vh - 140px));background:#0B1628;' +
    'border:1px solid rgba(0,212,255,.18);border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.55);' +
    'display:flex;flex-direction:column;overflow:hidden;color:#fff}' +
  '.kw-kiwi-pan[hidden]{display:none}' +
  '.kw-kiwi-cab{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.07)}' +
  '.kw-kiwi-nom{flex:1;font-size:14px;font-weight:600;line-height:1.3}' +
  '.kw-kiwi-nom small{display:block;font-weight:400;font-size:11px;color:rgba(255,255,255,.6)}' +
  '.kw-kiwi-x{background:none;border:0;color:rgba(255,255,255,.65);font-size:22px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:6px}' +
  '.kw-kiwi-x:hover{color:#fff}' +
  '.kw-kiwi-hilo{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}' +
  '.kw-k,.kw-u{max-width:88%;font-size:13.5px;line-height:1.5;padding:9px 11px;white-space:pre-line;word-wrap:break-word}' +
  '.kw-k{align-self:flex-start;background:#12223B;color:rgba(255,255,255,.92);border-radius:4px 12px 12px 12px}' +
  '.kw-k small{display:block;margin-top:6px;font-size:11px;color:rgba(0,212,255,.8)}' +
  '.kw-u{align-self:flex-end;background:#00D4FF;color:#04202A;border-radius:12px 4px 12px 12px;max-width:80%}' +
  '.kw-kiwi-pie{padding:0 12px 12px}' +
  '.kw-ops{display:flex;flex-wrap:wrap;gap:6px}' +
  '.kw-op{background:transparent;border:1px solid rgba(0,212,255,.45);color:#00D4FF;border-radius:999px;' +
    'font:500 12.5px Inter,sans-serif;padding:7px 11px;cursor:pointer}' +
  '.kw-op:hover{background:rgba(0,212,255,.1)}' +
  '.kw-op.wa{background:#25D366;border-color:#25D366;color:#fff}.kw-op.wa:hover{background:#1ebe5a}' +
  '.kw-op.dm{background:#00D4FF;border-color:#00D4FF;color:#04202A}' +
  '.kw-fm{display:flex;flex-direction:column;gap:6px}' +
  '.kw-fm label{font-size:11.5px;color:rgba(255,255,255,.7)}' +
  '.kw-fm input{background:#050D18;border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:8px;padding:8px 10px;font:13.5px Inter,sans-serif}' +
  '.kw-fm input:focus{border-color:#00D4FF;outline:none}' +
  '.kw-fm p{font-size:11px;color:rgba(255,255,255,.6);margin:2px 0 0}.kw-fm p a{color:#00D4FF}' +
  '.kw-fm .err{color:#FF8A8A;font-size:12px}' +
  '@media (prefers-reduced-motion:reduce){.kw-kiwi-btn{animation:none;transition:none}}' +
  '@media print{.kw-kiwi{display:none}}'

let fichas = null          // null = sin leer; [] = Connect no respondió o no hay
let tema = ''              // el título de la última ficha vista (para el mensaje de WhatsApp y el Buzón)
let abiertoEn = 0          // contra bots: un envío en menos de 3 s no se guarda
let R = {}                 // los nodos

const el = (tag, cls, texto) => { const e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e }
const cara = (estado) => { R.cara.innerHTML = kwKiwiCara(estado, KW_GUIA.paleta, 34) }   // SVG propio de kiwi-core: sin datos del visitante

function k (texto, fuente) {
  const d = el('div', 'kw-k', texto)
  if (fuente) d.appendChild(el('small', null, 'Información aprobada por el equipo · ' + fuente))
  R.hilo.appendChild(d); R.hilo.scrollTop = R.hilo.scrollHeight
}
function u (texto) { R.hilo.appendChild(el('div', 'kw-u', texto)); R.hilo.scrollTop = R.hilo.scrollHeight }
function opciones (lista) {
  R.pie.replaceChildren()
  const c = el('div', 'kw-ops')
  for (const [texto, accion, cls] of lista) {
    const b = el('button', 'kw-op' + (cls ? ' ' + cls : ''), texto); b.type = 'button'
    b.addEventListener('click', accion); c.appendChild(b)
  }
  R.pie.appendChild(c)
}

async function leerFichas () {
  if (fichas) return fichas
  cara('pensando')
  try {
    const r = await fetch(KW_GUIA.fichasUrl + '?pais=' + encodeURIComponent(KW_GUIA.pais), { signal: AbortSignal.timeout(8000) })
    const j = r.ok ? await r.json() : null
    fichas = j && j.ok && Array.isArray(j.fichas) ? j.fichas.filter(f => f && typeof f.texto === 'string' && typeof f.titulo === 'string') : []
  } catch (e) { fichas = [] }
  cara(fichas.length ? 'reposo' : 'nopude')
  if (!fichas.length) fichas = null   // la próxima vez que se abra, vuelve a intentar
  return fichas || []
}

const porTipo = (lista, tipo) => lista.filter(f => (Array.isArray(tipo) ? tipo : [tipo]).includes(f.tipo))
function elegir (lista, item) {
  if (item.ids) return lista.filter(f => item.ids.includes(f.id))
  return porTipo(lista, item.tipo)
}

async function menu (primeraVez) {
  const lista = await leerFichas()
  if (!lista.length) {
    k('Ahora no puedo mostrarte la información aquí. Escríbenos y te atendemos.')
    return salidas()
  }
  if (!primeraVez) k('¿Qué más te gustaría saber?')
  const botones = []
  for (const item of MENU) {
    if (item.submenu) {
      const prods = porTipo(lista, item.submenu).filter(f => f.id !== 'que-es-kiwi')
      if (prods.length) botones.push([item.etiqueta, () => { u(item.etiqueta); submenu(prods) }])
    } else {
      const fs = elegir(lista, item)
      if (fs.length) botones.push([item.etiqueta, () => mostrar(item.etiqueta, fs)])
    }
  }
  botones.push(['Hablar con alguien', () => { u('Hablar con alguien'); k('Claro. Elige cómo prefieres que te contactemos.'); salidas() }])
  opciones(botones)
}

function submenu (prods) {
  k('Estos son nuestros productos. ¿Cuál te interesa?')
  opciones([...prods.map(f => [f.titulo, () => mostrar(f.titulo, [f])]), ['Volver', () => menu(false)]])
}

function mostrar (pregunta, fs) {
  u(pregunta)
  cara('hablando')
  for (const f of fs) k(f.texto, f.titulo)
  tema = fs.map(f => f.titulo).join(', ')
  setTimeout(() => cara('reposo'), 1200)
  k('¿Cómo seguimos?')
  salidas()
}

function salidas () {
  opciones([
    ['Agendar demo', agendar, 'dm'],
    ['Escribir por WhatsApp', whatsapp, 'wa'],
    ['Dejar mis datos', formulario],
    ['Ver otra cosa', () => menu(false)],
  ])
}

function agendar () {
  u('Agendar demo')
  const destino = new URL(KW_GUIA.demo, location.href)
  if (destino.pathname === location.pathname && document.querySelector(destino.hash)) {
    abrir(false)
    document.querySelector(destino.hash).scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => document.getElementById('f-nombre')?.focus({ preventScroll: true }), 700)
  } else {
    location.href = destino.href
  }
}

function whatsapp () {
  u('Escribir por WhatsApp')
  const msg = KW_GUIA.mensajeWa + (tema ? '. Me interesa: ' + tema : '')
  window.open(enlaceWa(msg), '_blank', 'noopener')
  k('Te abrí WhatsApp con nuestro número. Ahí te atiende el equipo en horario de atención.')
  opciones([['Ver otra cosa', () => menu(false)]])
}

function formulario () {
  u('Dejar mis datos')
  k('Déjame tu nombre y tu WhatsApp, y alguien del equipo te contacta. El correo es opcional.')
  abiertoEn = Date.now()
  const f = el('form', 'kw-fm'); f.noValidate = true
  const campo = (id, etq, tipo, ph, auto) => {
    const l = el('label', null, etq); l.htmlFor = id
    const i = el('input'); i.id = id; i.type = tipo; i.placeholder = ph; i.autocomplete = auto
    f.append(l, i); return i
  }
  const nombre = campo('kw-g-nombre', 'Nombre', 'text', 'Tu nombre', 'name')
  const tel = campo('kw-g-tel', 'WhatsApp', 'tel', '+52 81 0000 0000', 'tel')
  const correo = campo('kw-g-correo', 'Correo (opcional)', 'email', 'nombre@empresa.com', 'email')
  const trampa = el('input'); trampa.tabIndex = -1; trampa.autocomplete = 'off'; trampa.setAttribute('aria-hidden', 'true')
  trampa.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0'
  const err = el('div', 'err'); err.setAttribute('role', 'alert')
  const aviso = el('p', null, 'Usamos tus datos solo para contactarte. ')
  const a = el('a', null, 'Aviso de privacidad'); a.href = KW_GUIA.privacidad; a.target = '_blank'; a.rel = 'noopener'; aviso.appendChild(a)
  const env = el('button', 'kw-op dm', 'Enviar'); env.type = 'submit'
  const otra = el('button', 'kw-op', 'Ver otra cosa'); otra.type = 'button'; otra.addEventListener('click', () => menu(false))
  const ops = el('div', 'kw-ops'); ops.append(env, otra)
  f.append(trampa, err, aviso, ops)
  f.addEventListener('submit', async (e) => {
    e.preventDefault()
    const d = { nombre: nombre.value.trim(), telefono: tel.value.trim(), correo: correo.value.trim() }
    const malo = revisar(d)
    if (malo) { err.textContent = malo; return }
    err.textContent = ''; env.disabled = true; env.textContent = 'Enviando…'
    const listo = () => { cara('feliz'); k('Listo, ya lo recibimos. Te contactamos en horario de atención.'); opciones([['Ver otra cosa', () => menu(false)]]) }
    //  Un bot (llenó la trampa o mandó en menos de 3 s) ve «listo» y no se guarda nada
    if (trampa.value || Date.now() - abiertoEn < 3000) return listo()
    const [buzon, correoOk] = await Promise.all([
      alBuzon({ tipo: 'contratar', nombre: d.nombre, telefono: d.telefono, correo: d.correo || null,
        mensaje: 'Desde Kiwi en la web' + (tema ? ' · le interesó: ' + tema : ''), empresa_origen: 'Kiwi · kiwisystems.mx', estado: 'nuevo' }),
      alCorreo({ nombre: d.nombre, ...(d.correo ? { email: d.correo } : {}), whatsapp: d.telefono, origen: 'Kiwi en la web', interes: tema || '—' }),
    ])
    if (buzon.ok || correoOk) return listo()
    env.disabled = false; env.textContent = 'Enviar'
    cara('nopude')
    err.textContent = buzon.tope ? 'Ya recibimos tus mensajes. Te contactamos pronto.'
      : buzon.invalido ? 'Revisa tus datos: nombre, WhatsApp y correo.' : 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.'
  })
  R.pie.replaceChildren(f)
  nombre.focus()
}

function abrir (si) {
  R.pan.hidden = !si
  R.btn.setAttribute('aria-expanded', String(si))
  if (si && !R.hilo.childElementCount) {
    cara('feliz')
    k('Hola, soy Kiwi, el asistente virtual de KIWI SYSTEMS. ¿Qué te gustaría saber?')
    menu(true)
  }
  if (si) R.x.focus()
}

function montar () {
  if (document.querySelector('.kw-kiwi')) return   // una sola vez por página
  const est = document.createElement('style'); est.textContent = kwKiwiCss() + CSS; document.head.appendChild(est)

  const raiz = el('div', 'kw-kiwi')
  const pan = el('div', 'kw-kiwi-pan'); pan.id = 'kw-kiwi-pan'; pan.hidden = true
  pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Kiwi, asistente virtual de KIWI SYSTEMS')
  const cab = el('div', 'kw-kiwi-cab'); const caraBox = el('div')
  const nom = el('div', 'kw-kiwi-nom', 'Kiwi'); nom.appendChild(el('small', null, 'Asistente virtual · respuestas aprobadas por el equipo'))
  const x = el('button', 'kw-kiwi-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Cerrar')
  cab.append(caraBox, nom, x)
  const hilo = el('div', 'kw-kiwi-hilo'); hilo.setAttribute('aria-live', 'polite')
  const pie = el('div', 'kw-kiwi-pie')
  pan.append(cab, hilo, pie)
  const btn = el('button', 'kw-kiwi-btn'); btn.type = 'button'
  btn.setAttribute('aria-controls', 'kw-kiwi-pan'); btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-label', 'Hablar con Kiwi, el asistente virtual')
  btn.innerHTML = kwKiwiCara('reposo', KW_GUIA.paleta, 54)
  raiz.append(pan, btn); document.body.appendChild(raiz)
  R = { pan, hilo, pie, btn, x, cara: caraBox }
  cara('reposo')

  btn.addEventListener('click', () => abrir(pan.hidden))
  x.addEventListener('click', () => { abrir(false); btn.focus() })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pan.hidden) { abrir(false); btn.focus() } })
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar)
else montar()
