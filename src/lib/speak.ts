import { TextToSpeech } from '@capacitor-community/text-to-speech'

let speaking = false

export async function speak(text: string): Promise<'ok' | 'novoice' | 'error'> {
  try {
    await stop()
    speaking = true
    await TextToSpeech.speak({ text, lang: 'ar-SA', rate: 0.85, pitch: 1.05, volume: 1, category: 'playback' })
    speaking = false
    return 'ok'
  } catch (e) {
    speaking = false
    const msg = String((e as Error)?.message ?? e)
    if (/language|not supported|voice/i.test(msg)) return 'novoice'
    return 'error'
  }
}

export async function stop() {
  if (!speaking) return
  try {
    await TextToSpeech.stop()
  } catch {
    /* ignore */
  }
  speaking = false
}

export async function openVoiceInstall() {
  try {
    await TextToSpeech.openInstall()
  } catch {
    /* ignore */
  }
}
