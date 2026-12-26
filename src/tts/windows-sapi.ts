import { spawn, type ChildProcessByStdio } from 'node:child_process'
import path from 'node:path'
import readline from 'node:readline'
import type { Readable, Writable } from 'node:stream'
import type { Tts } from './types'

type Worker = ChildProcessByStdio<Writable, Readable, null>

interface PendingRequest {
  resolve(audio: Buffer): void
  reject(error: Error): void
}

// Keeps one PowerShell process alive so that only the first call pays its startup cost.
// The worker answers in order, so replies are matched to requests first-in, first-out.
export function createWindowsSapiTts({ voice }: { voice: string }): Tts {
  let worker: Worker | null = null
  let pending: PendingRequest[] = []

  function start(): Worker {
    const child = spawn('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-File', path.join(__dirname, 'sapi-worker.ps1'), '-Voice', voice
    ], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] })

    const fail = (error: Error) => {
      if (worker !== child) return
      worker = null
      const waiting = pending
      pending = []
      waiting.forEach(p => p.reject(error))
    }
    child.on('error', fail)
    child.on('exit', code => fail(new Error(`TTS process exited (${code})`)))
    child.stdin.on('error', fail)

    readline.createInterface({ input: child.stdout }).on('line', line => {
      const [status, payload = ''] = line.split(' ')
      const data = Buffer.from(payload, 'base64')
      if (status === 'OK') pending.shift()?.resolve(data)
      else if (status === 'ERR') pending.shift()?.reject(new Error(data.toString('utf8')))
    })
    worker = child
    return child
  }

  start()

  return {
    label: voice,
    synthesize(text) {
      const { stdin } = worker ?? start()
      return new Promise((resolve, reject) => {
        pending.push({ resolve, reject })
        stdin.write(Buffer.from(text, 'utf8').toString('base64') + '\n')
      })
    },
    dispose() {
      worker?.kill()
    }
  }
}
