/*
 * Detects the language of typed text from its script, so the preview can switch to a voice
 * that can actually pronounce it. Latin-script text (English, French, Spanish…) cannot be told
 * apart reliably, so it uses the voice selected in Voice settings.
 */
const SCRIPTS = [
  { re: /[ఀ-౿]/, lang: 'te', name: 'Telugu' },
  { re: /[ऀ-ॿ]/, lang: 'hi', name: 'Hindi', alt: ['mr', 'ne'] },
  { re: /[஀-௿]/, lang: 'ta', name: 'Tamil' },
  { re: /[ಀ-೿]/, lang: 'kn', name: 'Kannada' },
  { re: /[ഀ-ൿ]/, lang: 'ml', name: 'Malayalam' },
  { re: /[ঀ-৿]/, lang: 'bn', name: 'Bengali', alt: ['as'] },
  { re: /[઀-૿]/, lang: 'gu', name: 'Gujarati' },
  { re: /[਀-੿]/, lang: 'pa', name: 'Punjabi' },
  { re: /[଀-୿]/, lang: 'or', name: 'Odia' },
  { re: /[؀-ۿ]/, lang: 'ar', name: 'Arabic / Urdu', alt: ['ur', 'fa'] },
  { re: /[぀-ヿ]/, lang: 'ja', name: 'Japanese' }, // before Chinese: Japanese also uses Han
  { re: /[가-힯ᄀ-ᇿ]/, lang: 'ko', name: 'Korean' },
  { re: /[一-鿿]/, lang: 'zh', name: 'Chinese' },
  { re: /[Ѐ-ӿ]/, lang: 'ru', name: 'Russian', alt: ['uk', 'bg', 'sr'] },
  { re: /[฀-๿]/, lang: 'th', name: 'Thai' },
  { re: /[Ͱ-Ͽ]/, lang: 'el', name: 'Greek' },
  { re: /[֐-׿]/, lang: 'he', name: 'Hebrew' }
];

export function detectLanguage(text) {
  return SCRIPTS.find((s) => s.re.test(text)) ?? null;
}

const speaks = (voice, codes) => codes.some((code) => voice.lang.toLowerCase().replace('_', '-').startsWith(code));

/**
 * Which voice should read `text`: the selected voice if it fits the language,
 * otherwise the best installed voice for that language.
 */
export function voiceForText(voices, selectedVoice, text) {
  const language = detectLanguage(text);
  if (!language) return { language: null, voice: selectedVoice, missing: false };
  const codes = [language.lang, ...(language.alt ?? [])];
  if (selectedVoice && speaks(selectedVoice, codes)) return { language, voice: selectedVoice, missing: false };
  const candidates = voices.filter((v) => speaks(v, codes));
  const voice = candidates.find((v) => /online|natural|google/i.test(v.name)) || candidates[0] || null;
  return { language, voice, missing: !voice };
}
