import type { LanguageText, LocaleInfo, SkillLocale } from "../types.ts";

export const LOCALES = {
  "ar-SA": { name: "Arabic (SA)", language: "ar" },
  "de-DE": { name: "German (DE)", language: "de" },
  "en-AU": { name: "English (AU)", language: "en" },
  "en-CA": { name: "English (CA)", language: "en" },
  "en-GB": { name: "English (UK)", language: "en" },
  "en-IN": { name: "English (IN)", language: "en" },
  "en-US": { name: "English (US)", language: "en" },
  "es-ES": { name: "Spanish (ES)", language: "es" },
  "es-MX": { name: "Spanish (MX)", language: "es" },
  "es-US": { name: "Spanish (US)", language: "es" },
  "fr-CA": { name: "French (CA)", language: "fr" },
  "fr-FR": { name: "French (FR)", language: "fr" },
  "hi-IN": { name: "Hindi (IN)", language: "hi" },
  "it-IT": { name: "Italian (IT)", language: "it" },
  "ja-JP": { name: "Japanese (JP)", language: "ja" },
  "nl-NL": { name: "Dutch (NL)", language: "nl" },
  "pt-BR": { name: "Portuguese (BR)", language: "pt" },
} as const satisfies Record<string, LocaleInfo>;

export const SKILL_LOCALES = Object.keys(LOCALES) as SkillLocale[];

export const DEFAULT_SKILL_LOCALE: SkillLocale = "en-US";

export const NAME_PLACEHOLDER = "{name}";

export const LANGUAGES = {
  en: {
    launch: "open {name}",
    launchWords: ["open", "start", "launch", "ask", "tell", "load", "begin", "enable", "run"],
    playSamples: ["play", "start", "start playing", "resume playing"],
    help: "This speaker plays what you send to it with AirPlay. Start AirPlay on your phone or computer.",
  },
  de: {
    launch: "öffne {name}",
    launchWords: ["öffne", "starte", "frage", "lade", "beginne", "aktiviere", "sage", "benutze"],
    playSamples: ["spiel", "spiele", "abspielen", "starte die wiedergabe", "wiedergabe fortsetzen"],
    help: "Dieser Lautsprecher spielt ab, was du ihm mit AirPlay schickst. Starte AirPlay auf deinem Handy oder Computer.",
  },
  fr: {
    launch: "ouvre {name}",
    launchWords: ["ouvre", "lance", "démarre", "commence"],
    playSamples: ["joue", "lis", "lance la lecture", "reprends la lecture"],
    help: "Cette enceinte joue ce que tu lui envoies avec AirPlay. Lance AirPlay sur ton téléphone ou ton ordinateur.",
  },
  it: {
    launch: "apri {name}",
    launchWords: ["apri", "apriamo", "avvia", "lancia", "comincia", "inizia", "chiedi"],
    playSamples: ["riproduci", "suona", "avvia la riproduzione", "riprendi la riproduzione"],
    help: "Questo altoparlante riproduce quello che gli invii con AirPlay. Avvia AirPlay sul telefono o sul computer.",
  },
  es: {
    launch: "abre {name}",
    launchWords: ["abre", "empieza", "lanza", "inicia"],
    playSamples: [
      "reproduce",
      "empieza a reproducir",
      "sigue reproduciendo",
      "continúa la reproducción",
    ],
    help: "Este altavoz reproduce lo que le envías con AirPlay. Inicia AirPlay en tu teléfono o computadora.",
  },
  pt: {
    launch: "abrir {name}",
    launchWords: ["abrir", "abra", "abre", "começar", "iniciar", "inicie"],
    playSamples: ["tocar", "toque", "começar a tocar", "continuar tocando"],
    help: "Este alto-falante toca o que você envia para ele pelo AirPlay. Inicie o AirPlay no seu celular ou computador.",
  },
  nl: {
    launch: "open {name}",
    launchWords: ["open", "start", "begin", "vraag", "lanceer", "laad"],
    playSamples: ["speel", "afspelen", "begin met afspelen", "ga verder met afspelen"],
    help: "Deze speaker speelt af wat je er met AirPlay naartoe stuurt. Start AirPlay op je telefoon of computer.",
  },
  ja: {
    launch: "{name}を開いて",
    launchWords: ["開いて", "起動して", "スタート"],
    playSamples: ["再生", "再生して", "再生を始めて", "再生を再開して"],
    help: "このスピーカーはAirPlayで送られた音声を再生します。スマートフォンかパソコンでAirPlayを始めてください。",
  },
  hi: {
    launch: "{name} खोलो",
    launchWords: ["खोलो", "शुरू", "चालू"],
    playSamples: ["चलाओ", "प्ले करो", "चलाना शुरू करो", "फिर से चलाओ"],
    help: "यह स्पीकर वही चलाता है जो आप इसे AirPlay से भेजते हैं। अपने फ़ोन या कंप्यूटर पर AirPlay शुरू करें।",
  },
  ar: {
    launch: "افتحي {name}",
    launchWords: ["افتحي", "ابدأ", "شغلي"],
    playSamples: ["شغل", "ابدئي التشغيل", "تابعي التشغيل"],
    help: "تشغّل هذه السماعة ما ترسله إليها عبر AirPlay. ابدأ AirPlay على هاتفك أو حاسوبك.",
  },
} satisfies Record<string, LanguageText>;

export const RESERVED_WORDS = [
  "alexa",
  "amazon",
  "echo",
  "computer",
  "ziggy",
  "skill",
  "app",
  "appli",
  "application",
  "aplicativo",
  "aplicación",
  "applicazione",
  "アレクサ",
  "アマゾン",
  "エコー",
  "スキル",
  "アプリ",
  "अलेक्सा",
  "एलेक्सा",
  "أليكسا",
];
