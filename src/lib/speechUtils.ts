// Speech synthesis utilities for natural-sounding TTS across the app

export interface VoicePreferences {
  preferredNames: string[];
  fallbackNames: string[];
  language: string;
}

// Voice preferences ranked by natural sound quality
const VOICE_PREFERENCES: VoicePreferences = {
  // Premium natural-sounding voices (prioritized)
  preferredNames: [
    // Microsoft Natural voices (Edge/Windows 11)
    "Microsoft Aria Online",
    "Microsoft Jenny Online", 
    "Microsoft Guy Online",
    "Microsoft Michelle Online",
    "Microsoft Ana Online",
    "Microsoft Zira",
    "Microsoft Mark",
    // Apple voices (macOS/iOS)
    "Samantha",
    "Karen",
    "Daniel",
    "Allison",
    "Ava",
    "Susan",
    "Moira",
    // Google voices (Chrome)
    "Google US English",
    "Google UK English Female",
    "Google UK English Male",
  ],
  // Fallback voices
  fallbackNames: [
    "English",
    "Female",
    "Male",
  ],
  language: "en",
};

/**
 * Gets the best available natural-sounding voice
 */
export function getNaturalVoice(): SpeechSynthesisVoice | null {
  if (!window.speechSynthesis) return null;
  
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Try preferred voices first (in order of preference)
  for (const preferredName of VOICE_PREFERENCES.preferredNames) {
    const voice = voices.find(v => 
      v.name.includes(preferredName) && v.lang.startsWith(VOICE_PREFERENCES.language)
    );
    if (voice) return voice;
  }

  // Try fallback names
  for (const fallbackName of VOICE_PREFERENCES.fallbackNames) {
    const voice = voices.find(v => 
      v.name.includes(fallbackName) && v.lang.startsWith(VOICE_PREFERENCES.language)
    );
    if (voice) return voice;
  }

  // Last resort: any English voice
  const englishVoice = voices.find(v => v.lang.startsWith("en"));
  if (englishVoice) return englishVoice;

  // Absolute fallback
  return voices[0] || null;
}

/**
 * Creates a natural-sounding speech utterance
 */
export function createNaturalUtterance(text: string): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  
  const voice = getNaturalVoice();
  if (voice) {
    utterance.voice = voice;
  }

  // Natural speech settings - slightly slower for clarity and comprehension
  utterance.rate = 0.92; // Slightly slower than default for warmth
  utterance.pitch = 1.02; // Very slight pitch increase for warmth
  utterance.volume = 1;

  return utterance;
}

/**
 * Wait for voices to be loaded (Chrome loads them async)
 */
export function waitForVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis?.getVoices();
    if (voices && voices.length > 0) {
      resolve(voices);
      return;
    }

    // Chrome loads voices asynchronously
    if (window.speechSynthesis) {
      // Set up the handler
      const handleVoicesChanged = () => {
        resolve(window.speechSynthesis.getVoices());
      };
      window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
      
      // Timeout fallback - don't hang forever if voices never load
      setTimeout(() => {
        const fallbackVoices = window.speechSynthesis?.getVoices() || [];
        resolve(fallbackVoices);
      }, 1000);
    } else {
      resolve([]);
    }
  });
}

/**
 * Adds natural pauses to text for better speech flow
 */
export function addNaturalPauses(text: string): string {
  return text
    // Add slight pause after periods
    .replace(/\. /g, ". ... ")
    // Add micro-pause after commas
    .replace(/, /g, ", ")
    // Add pause after colons
    .replace(/: /g, ": ... ")
    // Clean up multiple spaces
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Speaks text using natural-sounding TTS
 */
export function speakText(text: string): void {
  if (!window.speechSynthesis) {
    console.warn("Speech synthesis not supported");
    return;
  }
  
  // Stop any current speech
  window.speechSynthesis.cancel();
  
  const utterance = createNaturalUtterance(addNaturalPauses(text));
  window.speechSynthesis.speak(utterance);
}

/**
 * Stops current speech
 */
export function stopSpeaking(): void {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Pauses current speech
 */
export function pauseSpeaking(): void {
  if (window.speechSynthesis) {
    window.speechSynthesis.pause();
  }
}

/**
 * Resumes paused speech
 */
export function resumeSpeaking(): void {
  if (window.speechSynthesis) {
    window.speechSynthesis.resume();
  }
}

/**
 * Check if currently speaking
 */
export function isSpeaking(): boolean {
  return window.speechSynthesis?.speaking || false;
}

/**
 * Check if speech is paused
 */
export function isPaused(): boolean {
  return window.speechSynthesis?.paused || false;
}
