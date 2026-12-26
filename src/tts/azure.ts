import type { Tts } from './types'

const TIMEOUT_MS = 15000

const ERROR_HINTS: Record<number, string> = {
  400: '请求无效，请检查音色名',
  401: 'key 无效，或与区域不匹配',
  403: '没有权限，请检查 key 和资源状态',
  429: '请求太频繁或额度已用完'
}

function escapeXml(text: string) {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`)
}

export function createAzureTts({ key, region, voice }: { key: string, region: string, voice: string }): Tts {
  // The region becomes part of the host that receives the key.
  if (!/^[a-z0-9]+$/.test(region)) throw new Error(`Invalid Azure region: ${region}`)
  const url = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`
  const lang = voice.split('-').slice(0, 2).join('-')

  return {
    label: `Azure ${voice.split(':')[0]}`,
    async synthesize(text) {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': key,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
          'User-Agent': 'tts-client'
        },
        body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${escapeXml(lang)}">` +
          `<voice name="${escapeXml(voice)}">${escapeXml(text)}</voice></speak>`,
        signal: AbortSignal.timeout(TIMEOUT_MS)
      })
      if (!response.ok) {
        throw new Error(`Azure ${response.status}：${ERROR_HINTS[response.status] || response.statusText}`)
      }
      const audio = Buffer.from(await response.arrayBuffer())
      if (!audio.length) throw new Error('Azure 没有返回音频，请检查音色名和区域')
      return audio
    },
    dispose() {}
  }
}
