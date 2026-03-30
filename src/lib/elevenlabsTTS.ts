/**
 * ElevenLabs TTS with browser Speech API fallback.
 * Used by the Welcome Overview narration for natural-sounding voice.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Simple in-memory cache to avoid re-fetching the same scene audio
const audioCache = new Map<string, string>();

/**
 * Fetches audio from ElevenLabs via edge function.
 * Returns an object URL for the audio blob, or null on failure.
 */
async function fetchElevenLabsAudio(text: string): Promise<string | null> {
  // Check cache first
  const cacheKey = text.slice(0, 80);
  if (audioCache.has(cacheKey)) return audioCache.get(cacheKey)!;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/welcome-tts`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({ text }),
      }
    );

    if (!response.ok) return null;

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    audioCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

export interface TTSPlayback {
  /** Stops and cleans up playback */
  stop: () => void;
}

/**
 * Speaks text using ElevenLabs, falling back to browser TTS if unavailable.
 * Returns a playback controller.
 */
export async function speakWithElevenLabs(
  text: string,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): Promise<TTSPlayback> {
  let stopped = false;
  let audio: HTMLAudioElement | null = null;

  const stop = () => {
    stopped = true;
    if (audio) {
      audio.pause();
      audio.src = "";
      audio = null;
    }
    window.speechSynthesis?.cancel();
  };

  // Try ElevenLabs first
  const audioUrl = await fetchElevenLabsAudio(text);

  if (stopped) return { stop };

  if (audioUrl) {
    audio = new Audio(audioUrl);
    audio.onplay = () => callbacks.onStart?.();
    audio.onended = () => {
      if (!stopped) callbacks.onEnd?.();
    };
    audio.onerror = () => {
      if (!stopped) {
        // Fallback to browser TTS
        console.warn("ElevenLabs audio playback failed, falling back to browser TTS");
        fallbackBrowserTTS(text, callbacks, () => stopped);
      }
    };
    try {
      await audio.play();
    } catch {
      if (!stopped) {
        fallbackBrowserTTS(text, callbacks, () => stopped);
      }
    }
  } else {
    // ElevenLabs unavailable, use browser TTS
    fallbackBrowserTTS(text, callbacks, () => stopped);
  }

  return { stop };
}

function fallbackBrowserTTS(
  text: string,
  callbacks: { onStart?: () => void; onEnd?: () => void; onError?: () => void },
  isStopped: () => boolean
) {
  if (!window.speechSynthesis) {
    callbacks.onError?.();
    return;
  }

  // Import dynamically to avoid circular deps
  import("@/lib/speechUtils").then(({ createNaturalUtterance }) => {
    if (isStopped()) return;
    const utterance = createNaturalUtterance(text);
    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = () => { if (!isStopped()) callbacks.onEnd?.(); };
    utterance.onerror = () => { if (!isStopped()) callbacks.onError?.(); };
    window.speechSynthesis.speak(utterance);
  });
}

/**
 * Pre-fetches audio for upcoming scenes in the background.
 */
export function prefetchAudio(texts: string[]): void {
  texts.forEach((text) => {
    fetchElevenLabsAudio(text).catch(() => {});
  });
}
