// tsc only emits JavaScript, so copy the other runtime files next to it.
import { cpSync } from 'node:fs'

for (const file of ['renderer/index.html', 'renderer/style.css', 'tts/sapi-worker.ps1']) {
  cpSync(new URL(`../src/${file}`, import.meta.url), new URL(`../dist/${file}`, import.meta.url))
}
