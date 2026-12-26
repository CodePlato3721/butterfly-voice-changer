// Types shared by the main process, the preload script and the page.
export interface AppConfig {
  voice: string
  hotkey: string
  outputDevice: string
  maxTextLength: number
}

export interface ButterflyApi {
  getConfig(): Promise<AppConfig>
  /** Resolves to WAV audio. */
  synthesize(text: string): Promise<Uint8Array<ArrayBuffer>>
  hide(): void
  show(): void
  openCablePage(): void
}
