// Bundle the built site into a portable, local-only HTML file. No runtime
// network requests are required, even when opened with the file protocol.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import path from 'node:path'
const out = path.resolve(process.argv[2] || 'release/UC-Irvine-Explorer.html')
const root = path.resolve('dist')
const read = (file, enc) => readFileSync(path.join(root, file), enc)
const text = (file) => read(file, 'utf8')
const base64 = (file) => read(file).toString('base64')
const dataURI = (file, type) => 'data:' + type + ';base64,' + base64(file)
let html = text('index.html')
const jsTag = html.match(/<script [^>]*src="([^"]+)"[^>]*><\/script>/)
const cssTag = html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/)
if (!jsTag || !cssTag) throw Error('Build the Vite site first')
const asset = (filename, rel) => path.relative(root, path.resolve(root, path.dirname(filename), rel))
const style = text(cssTag[1]).replace(
  /url\(["']?([^"')]+\.woff2)["']?\)/g,
  (_, name) => 'url("' + dataURI(asset(cssTag[1], name), 'font/woff2') + '")'
)
const bundle = Object.fromEntries(
  readdirSync(path.join(root, 'data'))
    .sort()
    .map((file) => [file, base64('data/' + file)])
)
let script = 'globalThis.uciLocalFiles=' + JSON.stringify(bundle) + ';\n' + text(jsTag[1])
if (!script.includes('.uciLocalFiles;') && !script.includes('.uciLocalFiles,'))
  throw Error('Use a build with local data support')
script = script
  .replaceAll('./park-loop.mp3', dataURI('park-loop.mp3', 'audio/mpeg'))
  .replaceAll('./grove.mp3', dataURI('grove.mp3', 'audio/mpeg'))
  .replaceAll('./rain.mp3', dataURI('rain.mp3', 'audio/mpeg'))
  .replaceAll('./credits.txt', dataURI('credits.txt', 'text/plain'))
  .replace(/<\/script/gi, '<\\/script')
html = html
  .replace(jsTag[0], () => '<script type="module">' + script + '</script>')
  .replace(cssTag[0], () => '<style>' + style + '</style>')
  .replaceAll('./mark.svg', dataURI('mark.svg', 'image/svg+xml'))
if (
  html.includes('./grove.mp3') ||
  html.includes('./rain.mp3') ||
  html.includes('./assets/') ||
  html.includes('./park-loop.mp3') ||
  html.includes('./mark.svg')
)
  throw Error('Unresolved asset reference')
mkdirSync(path.dirname(out), { recursive: true })
writeFileSync(out, html)
console.log(path.basename(out), (Buffer.byteLength(html) / 1048576).toFixed(2), 'MiB')
