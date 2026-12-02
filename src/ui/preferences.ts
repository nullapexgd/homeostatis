import { useEffect, useState } from 'react'
import type { GraphicsPreset } from '../anatomy/types.ts'

export interface Preferences {
  graphics: GraphicsPreset
  motion: 'system' | 'reduced'
  advanced: boolean
  diagnostics: boolean
  sound: boolean
}

const defaults: Preferences = {
  graphics: 'auto', motion: 'system', advanced: false, diagnostics: false, sound: false,
}

export function storeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage is optional. */ }
}

export function readLocal<T>(key: string): T | undefined {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? undefined } catch { return undefined }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(() => {
    const saved = readLocal<Partial<Preferences>>('homeostasis.preferences.v1')
    return {
      graphics: saved?.graphics && ['auto', '2d', 'low', 'medium', 'high'].includes(saved.graphics)
        ? saved.graphics : defaults.graphics,
      motion: saved?.motion === 'reduced' ? 'reduced' as const : defaults.motion,
      advanced: saved?.advanced === true,
      diagnostics: saved?.diagnostics === true,
      sound: saved?.sound === true,
    }
  })
  const [systemMotion, setSystemMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setSystemMotion(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useEffect(() => storeLocal('homeostasis.preferences.v1', preferences), [preferences])
  return { preferences, setPreferences, reducedMotion: preferences.motion === 'reduced' || systemMotion }
}

let audio: AudioContext | undefined

export function playCue(enabled: boolean, success = false) {
  if (!enabled) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    const now = audio.currentTime
    tone.type = 'sine'
    tone.frequency.setValueAtTime(success ? 470 : 315, now)
    tone.frequency.exponentialRampToValueAtTime(success ? 720 : 460, now + .12)
    gain.gain.setValueAtTime(.035, now)
    gain.gain.exponentialRampToValueAtTime(.001, now + .18)
    tone.connect(gain).connect(audio.destination)
    tone.start()
    tone.stop(now + .19)
  } catch { /* Audio can be blocked on school devices. */ }
}
