import { TextToSpeech } from '@capacitor-community/text-to-speech'

// الصوت: ملفات مسجّلة مسبقاً بصوت طبيعي (public/audio). إذا ماكو ملف، نستخدم صوت التلفون.
let manifest: Record<string, string> | null = null
let loading: Promise<void> | null = null
let audio: HTMLAudioElement | null = null
let ttsOn = false
let onEndCb: (() => void) | null = null

function loadManifest() {
  if (manifest) return Promise.resolve()
  if (!loading) {
    loading = fetch('audio/manifest.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((m) => { manifest = m })
      .catch(() => { manifest = {} })
  }
  return loading
}
loadManifest()

export async function hasRecorded(key: string) {
  await loadManifest()
  return !!manifest?.[key]
}

export async function stop() {
  if (audio) { audio.pause(); audio.src = ''; audio = null }
  if (ttsOn) { try { await TextToSpeech.stop() } catch { /* */ } ttsOn = false }
  const cb = onEndCb; onEndCb = null; cb?.()
}

/** يشغّل الصوت. يرجع لما يخلص. */
export async function play(key: string, fallbackText: string, onEnd?: () => void): Promise<'ok' | 'novoice' | 'error'> {
  await stop()
  onEndCb = onEnd ?? null
  await loadManifest()
  const f = manifest?.[key]
  if (f) {
    return new Promise((resolve) => {
      const a = new Audio('audio/' + f)
      audio = a
      const done = (r: 'ok' | 'error') => { if (audio === a) { audio = null; const cb = onEndCb; onEndCb = null; cb?.() } resolve(r) }
      a.onended = () => done('ok')
      a.onerror = () => done('error')
      a.play().catch(() => done('error'))
    })
  }
  try {
    ttsOn = true
    await TextToSpeech.speak({ text: fallbackText, lang: 'ar-SA', rate: 0.85, pitch: 1, volume: 1, category: 'playback' })
    ttsOn = false
    const cb = onEndCb; onEndCb = null; cb?.()
    return 'ok'
  } catch (e) {
    ttsOn = false
    const cb = onEndCb; onEndCb = null; cb?.()
    return /language|not supported|voice/i.test(String((e as Error)?.message ?? e)) ? 'novoice' : 'error'
  }
}

export async function openVoiceInstall() {
  try { await TextToSpeech.openInstall() } catch { /* */ }
}
