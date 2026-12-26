import { createAzureTts } from './azure'
import type { Tts } from './types'
import { createWindowsSapiTts } from './windows-sapi'

// The only place that knows which provider is in use.
export function createTts(env = process.env): Tts {
  const key = env.AZURE_SPEECH_KEY?.trim()
  if (key) {
    return createAzureTts({
      key,
      region: env.AZURE_SPEECH_REGION?.trim() || 'eastus',
      voice: env.AZURE_SPEECH_VOICE?.trim() || 'zh-CN-Xiaoke:DragonHDFlashLatestNeural'
    })
  }
  return createWindowsSapiTts({ voice: 'Microsoft Huihui Desktop' })
}
