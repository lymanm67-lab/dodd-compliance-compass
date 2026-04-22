// Speech synthesis utilities for natural-sounding TTS across the app

export type VoiceGender = "female" | "male" | "auto";

export interface VoicePreferences {
  preferredNames: string[];
  fallbackNames: string[];
  language: string;
}

// Voice preferences ranked by natural sound quality (auto / default order)
const VOICE_PREFERENCES: VoicePreferences = {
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
  fallbackNames: ["English", "Female", "Male"],
  language: "en",
};

// Gender-ranked preference lists. Names are matched case-insensitively as substrings.
const FEMALE_VOICE_NAMES = [
  "Aria",
  "Jenny",
  "Michelle",
  "Ana",
  "Zira",
  "Samantha",
  "Karen",
  "Allison",
  "Ava",
  "Susan",
  "Moira",
  "Google UK English Female",
  "Female",
];

const MALE_VOICE_NAMES = [
  "Guy",
  "Mark",
  "Daniel",
  "Google UK English Male",
  "Male",
];

const matchesAny = (haystack: string, needles: string[]) => {
  const lower = haystack.toLowerCase();
  return needles.some((n) => lower.includes(n.toLowerCase()));
};

/**
 * Returns whether at least one voice for each gender is available on this device.
 * Useful for hiding the selector on platforms that only ship one voice.
 */
export function getAvailableGenders(): { female: boolean; male: boolean } {
  if (!window.speechSynthesis) return { female: false, male: false };
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  return {
    female: voices.some((v) => matchesAny(v.name, FEMALE_VOICE_NAMES)),
    male: voices.some((v) => matchesAny(v.name, MALE_VOICE_NAMES)),
  };
}

/**
 * Gets the best available natural-sounding voice, optionally filtered by gender.
 * Falls back to the auto pick if no gender-matching voice is found.
 */
export function getNaturalVoice(gender: VoiceGender = "auto"): SpeechSynthesisVoice | null {
  if (!window.speechSynthesis) return null;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Gender-filtered selection takes priority when requested
  if (gender === "female" || gender === "male") {
    const targets = gender === "female" ? FEMALE_VOICE_NAMES : MALE_VOICE_NAMES;
    for (const name of targets) {
      const voice = voices.find(
        (v) =>
          v.name.toLowerCase().includes(name.toLowerCase()) &&
          v.lang.startsWith(VOICE_PREFERENCES.language),
      );
      if (voice) return voice;
    }
    // fall through to auto if no gendered match
  }

  // Try preferred voices first (in order of preference)
  for (const preferredName of VOICE_PREFERENCES.preferredNames) {
    const voice = voices.find(
      (v) =>
        v.name.includes(preferredName) && v.lang.startsWith(VOICE_PREFERENCES.language),
    );
    if (voice) return voice;
  }

  // Try fallback names
  for (const fallbackName of VOICE_PREFERENCES.fallbackNames) {
    const voice = voices.find(
      (v) =>
        v.name.includes(fallbackName) && v.lang.startsWith(VOICE_PREFERENCES.language),
    );
    if (voice) return voice;
  }

  // Last resort: any English voice
  const englishVoice = voices.find((v) => v.lang.startsWith("en"));
  if (englishVoice) return englishVoice;

  return voices[0] || null;
}

/**
 * Creates a natural-sounding speech utterance.
 */
export function createNaturalUtterance(
  text: string,
  gender: VoiceGender = "auto",
): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);

  const voice = getNaturalVoice(gender);
  if (voice) {
    utterance.voice = voice;
  }

  // Natural speech settings - slightly slower for clarity and comprehension
  utterance.rate = 0.92;
  utterance.pitch = 1.02;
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
 * Speaks text using natural-sounding TTS, optionally with a preferred voice gender.
 */
export function speakText(text: string, gender: VoiceGender = "auto"): void {
  if (!window.speechSynthesis) {
    console.warn("Speech synthesis not supported");
    return;
  }

  // Stop any current speech
  window.speechSynthesis.cancel();

  const utterance = createNaturalUtterance(addNaturalPauses(text), gender);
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
