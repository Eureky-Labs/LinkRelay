// Record a stage as a deterministic video. The page runs under the kit's
// virtual clock (kit/clock.ts), so time only moves when this script steps it,
// by exactly 1/fps per frame. Every frame is an element screenshot of the
// stage, then ffmpeg turns the numbered PNGs into MP4, WebM and GIF. Nothing
// depends on how fast the machine renders: the same page records the same
// frames every time.
//
//   node scripts/record.mjs "<url>" --out <basepath> [--select ".ss-stage"]
//        [--seconds 14] [--fps 30] [--scale 2] [--width 1280] [--skip 0]
//        [--formats mp4,webm,gif] [--gif-width 720] [--dark] [--keep-frames]
//
//   <url>         the page to record, e.g. "http://stageshow.localhost:1355/?capture=hero-demo".
//                 Use the playground's ?capture=<exampleId> route; it mounts one
//                 example with no chrome around it.
//   --out         base path for the outputs, no extension: writes <base>.mp4,
//                 <base>.webm, <base>.gif and <base>-poster.png. Its folder is
//                 created if missing.
//   --select      CSS selector of the element to record (first match). Default
//                 ".ss-stage". It is screenshotted as it is drawn, so pick the
//                 stage itself, or a wrapper if the crop should include more.
//   --seconds     length of the video, from the first captured frame. Default 14.
//                 Frames captured = round(seconds * fps).
//   --fps         frames per second of the virtual clock and the MP4/WebM.
//                 Default 30.
//   --scale       deviceScaleFactor. Output pixels = stage CSS size * scale.
//                 Default 2.
//   --width       viewport width in CSS px; the stage fits into it. Default 1280.
//   --skip        milliseconds of virtual time stepped through before the first
//                 captured frame, to start mid-loop. Default 0.
//   --formats     comma list of mp4, webm, gif. Default all three.
//   --gif-width   GIF width in px (never upscaled). Default 720. GIF frame rate
//                 is 15-20 fps, picked as a whole division of --fps.
//   --dark        prefers-color-scheme: dark, and the stage in its dark theme
//                 (the same way film.mjs does it).
//   --keep-frames keep the numbered PNG frames (in <out folder>/<name>-frames).
//
// Needs Google Chrome (or CHROME_PATH), playwright-core, ffmpeg and ffprobe
// (on PATH, in /opt/homebrew/bin or /usr/local/bin, or set FFMPEG / FFPROBE).

import { launch } from './browser.mjs'
import { mkdirSync, rmSync, readFileSync, writeFileSync, existsSync, statSync, copyFileSync, readdirSync } from 'node:fs'
import { dirname, basename, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const here = dirname(fileURLToPath(import.meta.url))

// ---- arguments -------------------------------------------------------------
const FLAGS = new Set(['dark', 'keep-frames', 'help'])
const VALUES = new Set(['out', 'select', 'seconds', 'fps', 'scale', 'width', 'skip', 'formats', 'gif-width'])
const argv = process.argv.slice(2)
const opts = {}
const positional = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a.startsWith('--')) {
    const k = a.slice(2)
    if (FLAGS.has(k)) opts[k] = true
    else if (VALUES.has(k)) {
      if (i + 1 >= argv.length) die(`--${k} needs a value`)
      opts[k] = argv[++i]
    } else die(`unknown option ${a}`)
  } else positional.push(a)
}
function die(msg) {
  console.error(`record: ${msg}`)
  process.exit(2)
}
if (opts.help || !positional.length) {
  console.error('usage: node scripts/record.mjs "<url>" --out <basepath> [--select ".ss-stage"] [--seconds 14] [--fps 30] [--scale 2] [--width 1280] [--skip 0] [--formats mp4,webm,gif] [--gif-width 720] [--dark] [--keep-frames]')
  process.exit(opts.help ? 0 : 2)
}
const num = (k, d, { min = 0, int = false } = {}) => {
  if (opts[k] === undefined) return d
  const n = Number(opts[k])
  if (!Number.isFinite(n) || n < min || (int && !Number.isInteger(n))) die(`--${k} must be ${int ? 'an integer' : 'a number'} >= ${min}`)
  return n
}
const url = positional[0]
if (!opts.out) die('--out <basepath> is required')
const select = opts.select ?? '.ss-stage'
const seconds = num('seconds', 14, { min: 0.05 })
const fps = num('fps', 30, { min: 1, int: true })
const scale = num('scale', 2, { min: 0.25 })
const width = num('width', 1280, { min: 100, int: true })
const skipMs = num('skip', 0, { min: 0 })
const gifWidth = num('gif-width', 720, { min: 16, int: true })
const formats = (opts.formats ?? 'mp4,webm,gif').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
for (const f of formats) if (!['mp4', 'webm', 'gif'].includes(f)) die(`unknown format "${f}" (mp4, webm, gif)`)
const dark = !!opts.dark
const frameCount = Math.round(seconds * fps)
const skipFrames = Math.round((skipMs * fps) / 1000)

const base = resolve(opts.out)
const outDir = dirname(base)
const name = basename(base)
mkdirSync(outDir, { recursive: true })
const framesDir = join(outDir, `${name}-frames`)

// ---- tools -----------------------------------------------------------------
const findTool = (name, env) => {
  const candidates = [process.env[env], name, `/opt/homebrew/bin/${name}`, `/usr/local/bin/${name}`, `/usr/bin/${name}`].filter(Boolean)
  for (const c of candidates) {
    const r = spawnSync(c, ['-version'], { encoding: 'utf8' })
    if (!r.error && r.status === 0) return c
  }
  return null
}
const ffmpeg = findTool('ffmpeg', 'FFMPEG')
if (!ffmpeg) die('ffmpeg not found. Install it (brew install ffmpeg) or set FFMPEG to its path.')

// ---- the virtual clock, as plain JS for an init script ---------------------
// kit/clock.ts is self-contained on purpose; esbuild strips its types.
async function clockSource() {
  let esbuild
  try {
    esbuild = await import('esbuild')
  } catch {
    die('esbuild is needed to turn kit/clock.ts into an init script (it ships with vite: run npm install).')
  }
  const src = readFileSync(resolve(here, '../kit/clock.ts'), 'utf8')
  const { code } = esbuild.transformSync(src, { loader: 'ts', format: 'iife', globalName: '__ssClockModule', target: 'es2022' })
  return code
}

// ---- record ----------------------------------------------------------------
const started = Date.now()
const browser = await launch()
let boxW = 0
let boxH = 0
let cleanFrames = true
try {
  const clockJs = await clockSource()
  const context = await browser.newContext({
    viewport: { width, height: 2000 },
    deviceScaleFactor: scale,
    reducedMotion: 'no-preference',
    colorScheme: dark ? 'dark' : 'light',
  })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error' || (m.type() === 'warning' && /stageshow/i.test(m.text()))) problems.push(`console ${m.type()}: ${m.text()}`)
  })

  // Before any page script: the theme hint film.mjs uses, then the clock. The
  // clock keeps whatever is already on window.__stageshow.
  await page.addInitScript(
    ({ code, fps, dark }) => {
      if (dark) window.__stageshow = { ...(window.__stageshow ?? {}), theme: 'dark' }
      ;(0, eval)(code)
      window.__ssClockModule.installVirtualClock({ fps })
    },
    { code: clockJs, fps, dark },
  )

  try {
    await page.goto(url, { waitUntil: 'load', timeout: 45000 })
  } catch (e) {
    die(`couldn't open ${url}: ${e.message.split('\n')[0]}`)
  }
  const hasClock = await page.evaluate(() => typeof window.__stageshow?.clock?.step === 'function')
  if (!hasClock) die('window.__stageshow.clock is missing after load: the virtual clock did not install.')

  const stage = page.locator(select).first()
  try {
    await stage.waitFor({ state: 'visible', timeout: 30000 })
  } catch {
    die(`nothing visible matches "${select}" at ${url} (is the example id right, or does it need a different --select?)`)
  }
  await page.evaluate(() => document.fonts?.ready)

  // One virtual frame, then any measurement work it queued (stage placement).
  const step = (n = 1) =>
    page.evaluate(async (n) => {
      const c = window.__stageshow.clock
      await c.step(n)
      for (let i = 0; i < 4 && c.layoutPending; i++) await c.flushLayout()
    }, n)

  // Let the app mount and place itself. Real time here is only for the native
  // IntersectionObserver / React startup; the virtual clock stays at frame 0.
  const settleLayout = async () => {
    for (let i = 0; i < 40; i++) {
      await page.evaluate(async () => {
        const c = window.__stageshow.clock
        await c.settle()
        for (let i = 0; i < 4 && c.layoutPending; i++) await c.flushLayout()
      })
      await page.waitForTimeout(60)
      const placed = await page.evaluate((sel) => {
        const el = document.querySelector(sel)
        const c = window.__stageshow.clock
        const stage = el && (el.matches('.ss-stage') ? el : el.querySelector('.ss-stage'))
        return !c.layoutPending && !(stage && stage.hasAttribute('data-placing'))
      }, select)
      if (placed && i >= 2) return
    }
  }
  await settleLayout()

  // Room for the whole stage in the viewport: it pauses when offscreen.
  const measure = () =>
    stage.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return { x: r.left, y: r.top, w: r.width, h: r.height }
    })
  let box = await measure()
  const needH = Math.ceil(box.y + box.h) + 16
  if (box.h * scale > 16000) die(`the stage is ${Math.round(box.h)} CSS px tall; at --scale ${scale} that is over Chrome's 16384 px screenshot limit. Lower --scale.`)
  if (needH > 2000) {
    await page.setViewportSize({ width, height: needH })
    await settleLayout()
    box = await measure()
  }
  if (box.w < 1 || box.h < 1) die(`"${select}" has no size (${box.w} x ${box.h}).`)

  if (skipFrames > 0) {
    process.stderr.write(`record: skipping ${skipFrames} frames (${skipMs} ms)\n`)
    for (let i = 0; i < skipFrames; i++) await step(1)
  }

  rmSync(framesDir, { recursive: true, force: true })
  mkdirSync(framesDir, { recursive: true })
  const pad = String(frameCount).length < 5 ? 5 : String(frameCount).length
  const tick = Math.max(1, Math.round(fps))
  for (let i = 0; i < frameCount; i++) {
    await step(1)
    const file = join(framesDir, `${String(i + 1).padStart(pad, '0')}.png`)
    // Element screenshot: PNG, opaque (no omitBackground). Animations stay as
    // the virtual clock holds them.
    await stage.screenshot({ path: file, type: 'png', animations: 'allow', caret: 'initial', timeout: 30000 })
    if ((i + 1) % tick === 0 || i + 1 === frameCount) process.stderr.write(`\rrecord: frame ${i + 1}/${frameCount}`)
  }
  process.stderr.write('\n')
  for (const p of [...new Set(problems)].slice(0, 10)) console.error(`record: ${p}`)
  await context.close()
} finally {
  await browser.close().catch(() => {})
}
const captured = Date.now()

// ---- encode ----------------------------------------------------------------
const pngs = readdirSync(framesDir).filter((f) => f.endsWith('.png')).sort()
if (pngs.length !== frameCount) die(`expected ${frameCount} frames, found ${pngs.length}`)
const pattern = join(framesDir, `%0${pngs[0].length - 4}d.png`)
const first = join(framesDir, pngs[0])
// PNG header: width at byte 16, height at byte 20
const hdr = readFileSync(first).subarray(0, 24)
boxW = hdr.readUInt32BE(16)
boxH = hdr.readUInt32BE(20)
const evenW = boxW - (boxW % 2)
const evenH = boxH - (boxH % 2)

const run = (label, args) => {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.status !== 0) die(`ffmpeg failed making ${label}:\n${r.stderr}`)
}
const inputArgs = ['-framerate', String(fps), '-i', pattern]
const outputs = []

// GIF frame rate: a whole division of fps landing in 15-20 fps; else 15.
const gifFps = (() => {
  if (fps <= 20) return fps
  for (let d = 1; d <= fps; d++) {
    const g = fps / d
    if (Number.isInteger(g) && g >= 15 && g <= 20) return g
    if (g < 15) break
  }
  return 15
})()

for (const f of formats) {
  const out = `${base}.${f}`
  if (f === 'mp4') {
    run('mp4', [...inputArgs, '-vf', `crop=${evenW}:${evenH}:0:0`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-r', String(fps), '-movflags', '+faststart', out])
  } else if (f === 'webm') {
    run('webm', [...inputArgs, '-vf', `crop=${evenW}:${evenH}:0:0`, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '32', '-b:v', '0', '-row-mt', '1', '-r', String(fps), out])
  } else {
    const w = Math.min(gifWidth, boxW)
    const vf = `fps=${gifFps},scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`
    run('gif', [...inputArgs, '-vf', vf, '-loop', '0', out])
  }
  outputs.push(out)
}
const poster = `${base}-poster.png`
copyFileSync(first, poster)
outputs.push(poster)

if (!opts['keep-frames']) rmSync(framesDir, { recursive: true, force: true })
else outputs.push(`${framesDir}/ (${pngs.length} PNG frames)`)
const done = Date.now()

// ---- report ----------------------------------------------------------------
const kb = (p) => {
  try {
    const s = statSync(p).size
    return s > 1048576 ? `${(s / 1048576).toFixed(2)} MB` : `${(s / 1024).toFixed(0)} KB`
  } catch {
    return ''
  }
}
console.log(`recorded ${frameCount} frames, ${seconds}s at ${fps} fps, ${boxW}x${boxH}px (${(boxW / scale).toFixed(1)}x${(boxH / scale).toFixed(1)} CSS px at ${scale}x)${skipFrames ? `, started ${skipMs} ms in` : ''}${dark ? ', dark' : ''}`)
if (formats.includes('mp4') || formats.includes('webm')) console.log(`video size ${evenW}x${evenH}${evenW !== boxW || evenH !== boxH ? ' (cropped to even)' : ''}`)
if (formats.includes('gif')) console.log(`gif ${Math.min(gifWidth, boxW)}px wide at ${gifFps} fps`)
for (const o of outputs) console.log(`  ${o}${existsSync(o) && !o.endsWith('/') ? `  ${kb(o)}` : ''}`)
const capS = (captured - started) / 1000
console.log(`time: capture ${capS.toFixed(1)}s, encode ${((done - captured) / 1000).toFixed(1)}s (${((done - started) / 1000 / seconds).toFixed(2)} s of wall time per s of video)`)
