type AudioClip = { url: string; label?: string };
const audioClips: Record<string, AudioClip> = {};

export function registerAudioClip(key: string, url: string, label?: string) {
  audioClips[key] = { url, label };
}

export function speak(text: string, rate = 0.88) {
  if (typeof window === 'undefined') return;
  const key = text.trim().toLocaleLowerCase('id-ID');
  const clip = audioClips[key];
  if (clip) {
    const audio = new Audio(clip.url);
    void audio.play().catch(() => fallbackSpeak(text, rate));
    return;
  }
  fallbackSpeak(text, rate);
}

function fallbackSpeak(text: string, rate: number) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = rate;
  utterance.pitch = 1.08;
  window.speechSynthesis.speak(utterance);
}
