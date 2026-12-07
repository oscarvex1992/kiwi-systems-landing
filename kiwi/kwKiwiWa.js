// ══════════════════════════════════════════════════════════════════════════════
//  KIWI SYSTEMS · /kiwi/kwKiwiWa.js — 7-dic-2026 · KWLANDING_KIWI_WA_V2 (V1 + más alto en escritorio)
//  PASO 1 DE KIWI EN LA LANDING: Kiwi flotante que lleva a WhatsApp.
//  [stated] Oscar (7-dic): cian de la casa · al tocarlo abre un globo · mensaje «Hola, quiero
//  información de KIWI SYSTEMS» · en el inicio y en /pay.
//
//  🔑 Kiwi NO responde aquí: se presenta y lleva al 1510, donde atiende KIWI CONNECT (Kiwi deja
//  un borrador y una persona lo aprueba). Por eso el globo no promete respuesta al instante:
//  dice el horario. No guarda nada ni llama a ningún servidor; solo arma un enlace wa.me.
//
//  El dibujo viene de kiwi-core (core/personaje/kwKiwi.js, por sync con candado): NO se edita aquí.
//  Este archivo es la ÚNICA fuente del número de ventas de la landing: el formulario del inicio
//  lo lee de window.KW_WA_VENTAS.
// ══════════════════════════════════════════════════════════════════════════════
import { kwKiwiCara, kwKiwiCss } from '/core/personaje/kwKiwi.js'

//  Los datos del canal, juntos: si mañana hay otro país, se cambia aquí y nada más
export const KW_WA_VENTAS = '528122961510'
const KW_KIWI_WA = {
  numero: KW_WA_VENTAS,
  mensaje: 'Hola, quiero información de KIWI SYSTEMS',
  horario: 'Lunes a sábado, 9:00 a 19:00 (hora de Monterrey)',
  //  El cian de la casa (--cyan de la landing) sobre el azul noche de sus tarjetas
  paleta: { cabeza: '#0B1628', marco: '#1E3A5F', acento: '#00D4FF' },
}
window.KW_WA_VENTAS = KW_WA_VENTAS

export const kwKiwiWaEnlace = () =>
  'https://wa.me/' + KW_KIWI_WA.numero + '?text=' + encodeURIComponent(KW_KIWI_WA.mensaje)

const CSS =
  '.kw-kiwi{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:800;' +
    'display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:Inter,sans-serif}' +
  '.kw-kiwi-btn{width:60px;height:60px;padding:2px;border-radius:18px;border:1px solid rgba(0,212,255,.25);' +
    'background:#0B1628;cursor:pointer;display:flex;align-items:center;justify-content:center;' +
    'box-shadow:0 8px 24px rgba(0,0,0,.45);transition:transform .2s,border-color .2s;animation:kwKiwiEntra .5s ease-out both}' +
  '.kw-kiwi-btn:hover{transform:translateY(-2px);border-color:rgba(0,212,255,.6)}' +
  '.kw-kiwi-btn:focus-visible,.kw-kiwi-x:focus-visible,.kw-kiwi-wa:focus-visible{outline:2px solid #00D4FF;outline-offset:3px}' +
  '@keyframes kwKiwiEntra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
  '.kw-kiwi-globo{width:min(280px,calc(100vw - 40px));background:#0B1628;border:1px solid rgba(0,212,255,.18);' +
    'border-radius:14px;padding:14px 16px;box-shadow:0 12px 32px rgba(0,0,0,.5);color:#fff}' +
  '.kw-kiwi-globo[hidden]{display:none}' +
  '.kw-kiwi-cab{display:flex;align-items:center;gap:10px}' +
  '.kw-kiwi-nom{flex:1;font-size:13px;font-weight:600;line-height:1.3}' +
  '.kw-kiwi-nom small{display:block;font-weight:400;font-size:11px;color:rgba(255,255,255,.55)}' +
  '.kw-kiwi-x{background:none;border:0;color:rgba(255,255,255,.6);font-size:20px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:6px}' +
  '.kw-kiwi-x:hover{color:#fff}' +
  '.kw-kiwi-txt{font-size:13.5px;line-height:1.5;color:rgba(255,255,255,.85);margin-top:10px}' +
  '.kw-kiwi-hor{font-size:11.5px;color:rgba(255,255,255,.55);margin-top:6px}' +
  '.kw-kiwi-wa{display:block;margin-top:12px;background:#25D366;color:#fff;border-radius:9px;padding:10px 12px;' +
    'text-align:center;text-decoration:none;font-family:Montserrat,sans-serif;font-weight:700;font-size:13px}' +
  '.kw-kiwi-wa:hover{background:#1ebe5a}' +
  //  KWLANDING_KIWI_WA_V2 · [stated] Oscar: «se ve muy hasta abajo». En pantalla ancha se despega más de la orilla
  '@media (min-width:768px){.kw-kiwi{right:32px;bottom:calc(40px + env(safe-area-inset-bottom,0px))}}' +
  '@media (prefers-reduced-motion:reduce){.kw-kiwi-btn{animation:none;transition:none}}' +
  '@media print{.kw-kiwi{display:none}}'

function montar () {
  if (document.querySelector('.kw-kiwi')) return   // una sola vez por página
  const est = document.createElement('style')
  est.textContent = kwKiwiCss() + CSS
  document.head.appendChild(est)

  const raiz = document.createElement('div')
  raiz.className = 'kw-kiwi'
  raiz.innerHTML =
    '<div class="kw-kiwi-globo" id="kw-kiwi-globo" role="dialog" aria-labelledby="kw-kiwi-nom" hidden>' +
      '<div class="kw-kiwi-cab">' + kwKiwiCara('feliz', KW_KIWI_WA.paleta, 34) +
        '<div class="kw-kiwi-nom" id="kw-kiwi-nom">Kiwi<small>Asistente virtual</small></div>' +
        '<button type="button" class="kw-kiwi-x" aria-label="Cerrar">×</button>' +
      '</div>' +
      '<p class="kw-kiwi-txt">Hola, soy Kiwi, el asistente virtual de KIWI SYSTEMS. ¿Te ayudo por WhatsApp?</p>' +
      '<p class="kw-kiwi-hor"></p>' +
      '<a class="kw-kiwi-wa" target="_blank" rel="noopener">Escribir por WhatsApp</a>' +
    '</div>' +
    '<button type="button" class="kw-kiwi-btn" aria-controls="kw-kiwi-globo" aria-expanded="false" ' +
      'aria-label="Kiwi, asistente virtual: escríbenos por WhatsApp">' + kwKiwiCara('reposo', KW_KIWI_WA.paleta, 54) + '</button>'
  raiz.querySelector('.kw-kiwi-hor').textContent = KW_KIWI_WA.horario
  raiz.querySelector('.kw-kiwi-wa').href = kwKiwiWaEnlace()
  document.body.appendChild(raiz)

  const btn = raiz.querySelector('.kw-kiwi-btn')
  const globo = raiz.querySelector('.kw-kiwi-globo')
  const abrir = (si) => {
    globo.hidden = !si
    btn.setAttribute('aria-expanded', String(si))
    if (si) raiz.querySelector('.kw-kiwi-wa').focus()
  }
  btn.addEventListener('click', () => abrir(globo.hidden))
  raiz.querySelector('.kw-kiwi-x').addEventListener('click', () => { abrir(false); btn.focus() })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !globo.hidden) { abrir(false); btn.focus() } })
  document.addEventListener('click', (e) => { if (!globo.hidden && !raiz.contains(e.target)) abrir(false) })
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar)
else montar()
