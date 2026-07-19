let sharedCtx: AudioContext | null = null

function getContext(): AudioContext {
  if (!sharedCtx) {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    sharedCtx = new Ctx()
  }
  return sharedCtx
}

export function playOrganChord() {
  const ctx = getContext()
  const now = ctx.currentTime
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.4)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 4)
  gain.connect(ctx.destination)
  // C minor chord, cathedral register: C3, G3, C4, Eb4
  for (const freq of [130.81, 196.0, 261.63, 311.13]) {
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = freq
    osc.connect(gain)
    osc.start(now)
    osc.stop(now + 4)
  }
}
