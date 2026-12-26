export interface Tts {
  label: string
  /** Resolves to WAV audio. */
  synthesize(text: string): Promise<Buffer>
  dispose(): void
}
