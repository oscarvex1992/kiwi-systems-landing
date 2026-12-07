// ══════════════════════════════════════════════════════════════════════════════
//  KIWI · src/core/ai/kwKiwi.js — 6-dic-2026 · lote_g272 · KWKIWI_AVATAR_V1
//  KIWI, EL PERSONAJE DE KIWI IA. [stated] Oscar: «un muñeco, que interactúe, se mueva»; nombre «Kiwi»; con piernas;
//  «el color es acorde al usuario que lo esté usando, recuerda que el chat cambia de acuerdo al rol»; prototipo del chat
//  aprobado («así está bien la primera versión, si hay que hacer ajuste le damos»).
//
//  Sale de la identidad de la casa: el MARCO compartido es su cabeza, el brazo de la K es su antena (desborda arriba a
//  la derecha, el gesto del logo) y lleva la K en el pecho. Sin fruta (KIWI es solo un nombre).
//
//  🔑 KIWI NO TIENE LÓGICA PROPIA: pone cara a lo que el chat YA sabe (escribiendo, escuchando, pensando, respondió,
//  no pudo, hablando). Si dice «no pude» es porque el chat de verdad no pudo — nunca sale contento sobre un error.
//
//  Una sola pieza de dibujo; el COLOR es un dato (la paleta del chat del rol). Solo cadenas SVG: sin imágenes ni
//  librerías, pesa nada y se dibuja sin señal. Puro: se prueba en Node.
// ══════════════════════════════════════════════════════════════════════════════

export const KW_KIWI_ESTADOS = ['reposo', 'escribiendo', 'escuchando', 'pensando', 'feliz', 'nopude', 'hablando']

const _est = e => (KW_KIWI_ESTADOS.includes(e) ? e : 'reposo')
const _col = (C, k, d) => String((C && C[k]) || d).replace(/[^#0-9a-fA-F]/g, '')   // los colores van dentro de atributos

/** Un color más apagado (la antena sin señal): mezcla con negro. */
function _apagado (hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ''))
  if (!m) return '#475569'
  return '#' + [m[1], m[2], m[3]].map(h => Math.round(parseInt(h, 16) * 0.45).toString(16).padStart(2, '0')).join('')
}

/** Los ojos según el estado (en el lienzo 240×320 del personaje). */
function _ojos (est, a, g) {
  if (est === 'pensando') return '<rect x="102" y="94" width="15" height="24" rx="7.5" fill="' + a + '"/><rect x="140" y="94" width="15" height="24" rx="7.5" fill="' + a + '"/>'
  if (est === 'escuchando') return '<rect class="kk-barra" x="96" y="100" width="11" height="32" rx="5.5" fill="' + a + '"/><rect class="kk-barra kk-b2" x="114.5" y="100" width="11" height="32" rx="5.5" fill="' + a + '"/><rect class="kk-barra kk-b3" x="133" y="100" width="11" height="32" rx="5.5" fill="' + a + '"/>'
  if (est === 'feliz') return '<path d="M89 125 Q100 103 111 125" fill="none" stroke="' + a + '" stroke-width="' + (9 + g) + '" stroke-linecap="round"/><path d="M129 125 Q140 103 151 125" fill="none" stroke="' + a + '" stroke-width="' + (9 + g) + '" stroke-linecap="round"/>'
  if (est === 'nopude') return '<path d="M90 118 L110 122" stroke="' + a + '" stroke-width="' + (8 + g) + '" stroke-linecap="round"/><path d="M130 122 L150 118" stroke="' + a + '" stroke-width="' + (8 + g) + '" stroke-linecap="round"/>'
  const dy = est === 'escribiendo' ? 8 : 0   // mira al cuadro de texto
  return '<rect class="kk-ojo" x="92" y="' + (100 + dy) + '" width="16" height="28" rx="8" fill="' + a + '"/><rect class="kk-ojo" x="132" y="' + (100 + dy) + '" width="16" height="28" rx="8" fill="' + a + '"/>'
}

/**
 * La CARA de Kiwi (cabecera del chat y junto a cada respuesta).
 * @param estado uno de KW_KIWI_ESTADOS (otro → reposo)
 * @param C la paleta del chat del rol: { cabeza, marco, acento }
 * @param tam lado en px (a 30 px o menos los trazos engordan, como la versión mini del kit)
 */
export function kwKiwiCara (estado, C, tam) {
  const est = _est(estado), t = Math.max(12, Number(tam) || 36), g = t <= 30 ? 2 : 0
  const cab = _col(C, 'cabeza', '#0b1220'), mar = _col(C, 'marco', '#64748b'), a = _col(C, 'acento', '#e2e8f0')
  const antena = est === 'nopude' ? _apagado(a) : a
  const late = est === 'pensando' || est === 'escuchando' ? ' class="kk-pulso"' : ''
  return '<svg width="' + t + '" height="' + t + '" viewBox="36 12 168 168" aria-hidden="true" focusable="false" style="display:block;flex:none" data-kiwi="' + est + '">' +
    '<rect x="36" y="12" width="168" height="168" rx="40" fill="' + cab + '"/>' +
    '<path d="M150 72 L186 34" stroke="' + a + '" stroke-width="' + (10 + g) + '" stroke-linecap="round"/>' +
    '<circle' + late + ' cx="191" cy="29" r="' + (11 + g / 2) + '" fill="' + antena + '"/>' +
    '<rect x="50" y="70" width="140" height="100" rx="28" fill="' + cab + '" stroke="' + mar + '" stroke-width="' + (10 + g) + '"/>' +
    _ojos(est, a, g) +
    (est === 'hablando' ? '<ellipse class="kk-habla" cx="120" cy="151" rx="11" ry="8" fill="' + a + '"/>' : '') +
    '</svg>'
}

/**
 * KIWI DE CUERPO ENTERO (la bienvenida del chat): respira, saluda con la mano y, si `llega`, entra caminando.
 * @param C la paleta del chat: { cabeza, cuerpo, marco, acento }
 * @param op { llega: boolean, alto: px }
 */
export function kwKiwiCuerpo (C, op) {
  const o = op || {}, alto = Math.max(80, Number(o.alto) || 150), ancho = Math.round(alto * 240 / 310)
  const cab = _col(C, 'cabeza', '#0b1220'), cue = _col(C, 'cuerpo', '#111827'), mar = _col(C, 'marco', '#64748b'), a = _col(C, 'acento', '#e2e8f0')
  const llega = !!o.llega
  return '<svg width="' + ancho + '" height="' + alto + '" viewBox="0 0 240 310" aria-hidden="true" focusable="false" style="display:block;margin:0 auto;overflow:visible" data-kiwi="cuerpo">' +
    '<ellipse cx="120" cy="302" rx="50" ry="7" fill="rgba(0,0,0,.35)"/>' +
    '<g' + (llega ? ' class="kk-llega"' : '') + '><g class="kk-respira">' +
      '<g' + (llega ? ' class="kk-paso-i"' : '') + '><path d="M104 236 L102 286" stroke="' + mar + '" stroke-width="13" stroke-linecap="round"/><rect x="86" y="282" width="28" height="14" rx="7" fill="' + a + '"/></g>' +
      '<g' + (llega ? ' class="kk-paso-d"' : '') + '><path d="M136 236 L138 286" stroke="' + mar + '" stroke-width="13" stroke-linecap="round"/><rect x="126" y="282" width="28" height="14" rx="7" fill="' + a + '"/></g>' +
      '<rect x="80" y="168" width="80" height="78" rx="24" fill="' + cue + '" stroke="' + mar + '" stroke-width="6"/>' +
      '<path d="M112 193 L112 221 M114 207 L127 195 M114 207 L128 220" fill="none" stroke="' + a + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M150 72 L186 34" stroke="' + a + '" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="191" cy="29" r="11" fill="' + a + '"/>' +
      '<rect x="50" y="70" width="140" height="100" rx="28" fill="' + cab + '" stroke="' + mar + '" stroke-width="10"/>' +
      '<rect class="kk-ojo" x="92" y="100" width="16" height="28" rx="8" fill="' + a + '"/><rect class="kk-ojo" x="132" y="100" width="16" height="28" rx="8" fill="' + a + '"/>' +
      '<path d="M110 144 Q120 154 130 144" fill="none" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="rotate(12 82 185)"><path d="M82 185 L78 228" stroke="' + mar + '" stroke-width="12" stroke-linecap="round"/><circle cx="78" cy="232" r="10" fill="' + a + '"/></g>' +
      '<g class="' + (llega ? 'kk-saluda kk-saluda-tarde' : 'kk-saluda') + '" transform="rotate(-12 158 185)"><path d="M158 185 L162 228" stroke="' + mar + '" stroke-width="12" stroke-linecap="round"/><circle cx="162" cy="232" r="10" fill="' + a + '"/></g>' +
    '</g></g></svg>'
}

/**
 * La cara MINI de línea (el botón de KIWI IA del encabezado): toma el color del botón (currentColor), como los demás
 * íconos de esa barra. Parpadea con .kk-ojo (el encabezado trae su propia animación: kwEncabezado.js).
 */
export function kwKiwiMini (tam) {
  const t = Math.max(14, Number(tam) || 22)
  return '<svg width="' + t + '" height="' + t + '" viewBox="36 12 168 168" aria-hidden="true" focusable="false" style="display:block">' +
    '<path d="M150 72 L184 36" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>' +
    '<circle cx="190" cy="29" r="15" fill="currentColor"/>' +
    '<rect x="52" y="72" width="136" height="96" rx="28" fill="none" stroke="currentColor" stroke-width="16"/>' +
    '<rect class="kk-ojo" x="90" y="98" width="20" height="32" rx="10" fill="currentColor"/><rect class="kk-ojo" x="130" y="98" width="20" height="32" rx="10" fill="currentColor"/>' +
    '</svg>'
}

/** Las animaciones de Kiwi (prefijo kk-). Solo se mueve cuando pasa algo; en reposo, un parpadeo cada ~4 s. */
export function kwKiwiCss () {
  return [
    '.kk-ojo{transform-box:fill-box;transform-origin:center;animation:kkParp 4.2s infinite}',
    '@keyframes kkParp{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}',
    '.kk-pulso{animation:kkPulso 1s ease-in-out infinite}@keyframes kkPulso{0%,100%{opacity:.3}50%{opacity:1}}',
    '.kk-barra{transform-box:fill-box;transform-origin:center;animation:kkBarra .8s ease-in-out infinite}',
    '.kk-b2{animation-delay:.12s}.kk-b3{animation-delay:.24s}@keyframes kkBarra{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}',
    '.kk-habla{transform-box:fill-box;transform-origin:center;animation:kkHabla .9s steps(1) infinite}',
    '@keyframes kkHabla{0%{transform:scaleY(.25)}15%{transform:scaleY(1)}30%{transform:scaleY(.5)}45%{transform:scaleY(.9)}60%{transform:scaleY(.2)}75%{transform:scaleY(.8)}90%{transform:scaleY(.4)}}',
    '.kk-respira{transform-box:fill-box;transform-origin:center bottom;animation:kkResp 3.2s ease-in-out infinite}@keyframes kkResp{50%{transform:scaleY(1.025)}}',
    '.kk-llega{animation:kkLlega 1.6s ease-out both}@keyframes kkLlega{from{transform:translateX(-260px)}to{transform:none}}',
    '.kk-paso-i{transform-box:view-box;transform-origin:104px 240px;animation:kkPaso .38s ease-in-out 4 alternate}',
    '.kk-paso-d{transform-box:view-box;transform-origin:136px 240px;animation:kkPaso .38s ease-in-out 4 alternate-reverse}',
    '@keyframes kkPaso{from{transform:rotate(20deg)}to{transform:rotate(-20deg)}}',
    //  saluda y BAJA la mano: el último cuadro es la mano en reposo (con `both` se queda ahí)
    '.kk-saluda{transform-box:view-box;transform-origin:158px 185px;animation:kkSaluda 2.6s ease-in-out both}',
    '.kk-saluda-tarde{animation-delay:1.6s}',
    '@keyframes kkSaluda{0%,100%{transform:rotate(-12deg)}14%{transform:rotate(-150deg)}26%{transform:rotate(-122deg)}38%{transform:rotate(-162deg)}50%{transform:rotate(-122deg)}62%{transform:rotate(-162deg)}76%{transform:rotate(-130deg)}90%{transform:rotate(-12deg)}}',
    '@media (prefers-reduced-motion:reduce){.kk-ojo,.kk-pulso,.kk-barra,.kk-habla,.kk-respira,.kk-llega,.kk-paso-i,.kk-paso-d,.kk-saluda{animation:none}}',
  ].join('')
}
