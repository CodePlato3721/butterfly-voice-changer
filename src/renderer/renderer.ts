const input = document.getElementById('text') as HTMLInputElement
const statusEl = document.getElementById('status')!
const installButton = document.getElementById('install') as HTMLButtonElement

let config: Awaited<ReturnType<typeof window.butterfly.getConfig>>
let queue: Promise<void> = Promise.resolve()

function setStatus(message: string, isError = false) {
  statusEl.textContent = message
  statusEl.classList.toggle('error', isError)
}

async function findOutput() {
  const devices = await navigator.mediaDevices.enumerateDevices()
  // "default" and "communications" are aliases that follow the system setting, so skip them.
  return devices.find(d => d.kind === 'audiooutput' &&
    !['default', 'communications'].includes(d.deviceId) &&
    d.label.includes(config.outputDevice))
}

async function refreshDevice() {
  const device = await findOutput()
  installButton.hidden = Boolean(device)
  if (device) setStatus(`${config.voice} · 输出到 ${config.outputDevice} · ${config.hotkey} 呼出/关闭`)
  else setStatus(`没有找到 ${config.outputDevice}，请先安装 VB-CABLE`, true)
  return device
}

async function play(wav: Uint8Array<ArrayBuffer>) {
  const device = await findOutput()
  // Never fall back to the default speakers: the user would think teammates heard it.
  if (!device) throw new Error(`没有找到 ${config.outputDevice}`)
  const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
  try {
    const audio = new Audio(url)
    await audio.setSinkId(device.deviceId)
    await new Promise<void>((resolve, reject) => {
      audio.onended = () => resolve()
      audio.onerror = () => reject(new Error('音频播放失败'))
      audio.play().catch(reject)
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function speak(text: string) {
  // Synthesis starts right away, playback waits for its turn.
  const wav = window.butterfly.synthesize(text)
  wav.catch(() => {})
  queue = queue.then(async () => play(await wav)).catch(error => {
    setStatus(`发送失败：${error.message}`, true)
    window.butterfly.show()
  })
  return queue
}

document.getElementById('form')!.addEventListener('submit', async event => {
  event.preventDefault()
  const text = input.value.trim()
  if (!text || !(await refreshDevice())) return
  input.value = ''
  speak(text)
})

document.getElementById('close')!.addEventListener('click', () => window.butterfly.hide())
window.addEventListener('focus', () => input.focus())
installButton.addEventListener('click', () => window.butterfly.openCablePage())

async function init() {
  config = await window.butterfly.getConfig()
  input.maxLength = config.maxTextLength
  navigator.mediaDevices.addEventListener('devicechange', refreshDevice)
  await refreshDevice()
}
init().catch(error => setStatus(`启动失败：${error.message}`, true))
