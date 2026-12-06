import { INVOCATION_WORD, MAX_INVOCATION_NAME_LENGTH, UNSPACED_SCRIPT } from "../constants.ts";
import { LANGUAGES, NAME_PLACEHOLDER, RESERVED_WORDS } from "../language/constants.ts";
import { languageOf } from "../language/locale.ts";
import type { SkillLocale } from "../types.ts";

const LAUNCH_WORDS = Object.values(LANGUAGES).flatMap((language) => language.launchWords);

function normalizeInvocationName(input: string): string {
  return input.normalize("NFC").trim().toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ");
}

function hasEnoughWords(words: string[]): boolean {
  return words.length >= 2 || UNSPACED_SCRIPT.test(words[0]);
}

function foundIn(name: string, candidates: string[]): string | undefined {
  const parts = name.split(/[ ']/);
  return candidates.find((candidate) =>
    UNSPACED_SCRIPT.test(candidate) ? name.includes(candidate) : parts.includes(candidate),
  );
}

export function validateInvocationName(input: string): string {
  const name = normalizeInvocationName(input);
  const words = name.split(" ");
  if (
    !name ||
    name.length > MAX_INVOCATION_NAME_LENGTH ||
    !words.every((word) => INVOCATION_WORD.test(word)) ||
    !hasEnoughWords(words)
  ) {
    throw new Error(
      "The invocation name needs at least two words, using only letters, apostrophes and spaces",
    );
  }
  const reserved = foundIn(name, RESERVED_WORDS);
  if (reserved) {
    throw new Error(
      `The invocation name must not contain "${reserved}": it's a wake word or a word Alexa reserves`,
    );
  }
  return name;
}

export function validateNewInvocationName(input: string): string {
  const name = validateInvocationName(input);
  const launchWord = foundIn(name, LAUNCH_WORDS);
  if (launchWord) {
    throw new Error(
      `The invocation name must not contain "${launchWord}": Alexa uses it to start skills`,
    );
  }
  return name;
}

export function launchPhrase(invocationName: string, locale: SkillLocale): string {
  const template = LANGUAGES[languageOf(locale)].launch;
  return template.replace(NAME_PLACEHOLDER, invocationName);
}
