// ══════════════════════════════════════════════════════════════════════════════
//  KIWI CORE · scripts/kiwi_core.mjs — TRAER EL NÚCLEO A UN PRODUCTO, Y VIGILARLO
//  Fuente única: oscarvex1992/kiwi-core (sync/). En los productos es copia generada.
//
//  Vercel no puede bajar un repo PRIVADO como dependencia, así que cada producto
//  lleva una COPIA del núcleo y un kiwi-core.lock.json con la versión y la huella
//  (sha256) de cada archivo. La copia NO se edita a mano: `check` lo detecta.
//
//    node scripts/kiwi_core.mjs sync v0.1.0   ← baja esa versión (git) y la copia
//    node scripts/kiwi_core.mjs check         ← ¿la copia es idéntica a la versión?
//
//  El destino de cada carpeta del núcleo lo dice el lock (`destinos`), que se fija
//  la primera vez:  node scripts/kiwi_core.mjs sync v0.1.0 ai=src/core/ai
//
//  MARCA: KWCORE_SYNC_TS_V1 · desde v1.0.0 también copia y vigila los .ts de
//  servidor/ (Deno). Un producto solo recibe las carpetas que su lock declara.
// ══════════════════════════════════════════════════════════════════════════════
import fs from 'fs'
import path from 'path'
import os from 'os'
import crypto from 'crypto'
import { execFileSync } from 'child_process'
import { fileURLToPath } from 'url'

const REPO = process.env.KIWI_CORE_REPO || 'https://github.com/oscarvex1992/kiwi-core.git'   // la variable: solo para probar con una copia local
const LOCK = 'kiwi-core.lock.json'
//  Huella sin importar CRLF/LF (Windows y git autocrlf no deben dar falsa alarma)
//  Lo que el núcleo trae y el sync copia: .js y .mjs (navegador) y .ts (servidor, Deno)
export const ES_DEL_NUCLEO = (f) => /\.(m?js|ts)$/.test(f)
export const huella = (buf) => crypto.createHash('sha256').update(String(buf).replace(/\r\n/g, '\n')).digest('hex')

export function leerLock(raiz = process.cwd()) {
  const p = path.join(raiz, LOCK)
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null
}

/** Revisa que la copia sea la de la versión del lock. Devuelve { ok, problemas[] } */
export function revisar(raiz = process.cwd()) {
  const lock = leerLock(raiz)
  if (!lock) return { ok: false, problemas: ['no hay ' + LOCK] }
  const problemas = []
  for (const [rel, h] of Object.entries(lock.archivos || {})) {
    const p = path.join(raiz, rel)
    if (!fs.existsSync(p)) { problemas.push('falta ' + rel); continue }
    if (huella(fs.readFileSync(p)) !== h) problemas.push('editado a mano: ' + rel)
  }
  //  Un archivo del núcleo que no está en el lock (copia vieja o agregado a mano)
  for (const dest of Object.values(lock.destinos || {})) {
    const d = path.join(raiz, dest)
    if (!fs.existsSync(d)) continue
    for (const f of fs.readdirSync(d)) {
      const rel = path.posix.join(dest.split(path.sep).join('/'), f)
      if ((/^kwAI\.[\w.]+\.js$/.test(f) || /\.ts$/.test(f)) && !(rel in lock.archivos)) problemas.push('no es de la versión ' + lock.version + ': ' + rel)
    }
  }
  return { ok: problemas.length === 0, problemas, version: lock.version }
}

/** Copia de `origen` (una versión del núcleo) a `raiz` SOLO las carpetas de `destinos`.
 *  Borra antes lo de la versión anterior (una sola versión). Devuelve { ruta: huella }. */
export function copiar(origen, raiz, destinos, archivosPrevios = {}, version = '') {
  const archivos = {}
  for (const rel of Object.keys(archivosPrevios || {})) { try { fs.unlinkSync(path.join(raiz, rel)) } catch (e) {} }
  for (const [carpeta, dest] of Object.entries(destinos)) {
    const de = path.join(origen, carpeta)
    if (!fs.existsSync(de)) throw new Error('la versión ' + version + ' no trae ' + carpeta + '/')
    fs.mkdirSync(path.join(raiz, dest), { recursive: true })
    for (const f of fs.readdirSync(de).filter(ES_DEL_NUCLEO)) {
      const buf = fs.readFileSync(path.join(de, f))
      fs.writeFileSync(path.join(raiz, dest, f), buf)
      archivos[path.posix.join(dest.split(path.sep).join('/'), f)] = huella(buf)
    }
  }
  return archivos
}

function sync(version, mapas) {
  const raiz = process.cwd()
  const prev = leerLock(raiz) || {}
  const destinos = Object.assign({}, prev.destinos || {}, mapas)
  if (!Object.keys(destinos).length) throw new Error('falta el destino la primera vez, p. ej.: ai=src/core/ai')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kiwi-core-'))
  execFileSync('git', ['-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1', '--branch', version, REPO, tmp], { stdio: 'inherit' })
  const commit = execFileSync('git', ['-C', tmp, 'rev-parse', 'HEAD']).toString().trim()
  const archivos = copiar(tmp, raiz, destinos, prev.archivos, version)
  //  El propio script también viene del núcleo
  const yo = path.join(tmp, 'sync', 'kiwi_core.mjs')
  if (fs.existsSync(yo)) { fs.mkdirSync(path.join(raiz, 'scripts'), { recursive: true }); fs.copyFileSync(yo, path.join(raiz, 'scripts', 'kiwi_core.mjs')); archivos['scripts/kiwi_core.mjs'] = huella(fs.readFileSync(yo)) }
  fs.writeFileSync(path.join(raiz, LOCK), JSON.stringify({ repo: 'oscarvex1992/kiwi-core', version, commit, destinos, archivos }, null, 2) + '\n')
  fs.rmSync(tmp, { recursive: true, force: true })
  console.log('kiwi-core ' + version + ' (' + commit.slice(0, 7) + ') → ' + Object.keys(archivos).length + ' archivos')
}

const [, , cmd, ver, ...resto] = process.argv
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (cmd === 'sync' && ver) {
    sync(ver, Object.fromEntries(resto.filter(x => x.includes('=')).map(x => x.split('='))))
  } else if (cmd === 'check') {
    const r = revisar()
    if (r.ok) console.log('kiwi-core ' + r.version + ': copia idéntica ✓')
    else { console.log('kiwi-core: la copia NO es la versión del lock:\n  ' + r.problemas.join('\n  ')); process.exit(1) }
  } else {
    console.log('uso: node scripts/kiwi_core.mjs sync <version> [carpeta=destino]  |  check'); process.exit(1)
  }
}
