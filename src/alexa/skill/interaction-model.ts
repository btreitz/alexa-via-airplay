import { BUILT_IN_INTENTS } from "../constants.ts";
import { LANGUAGES } from "../language/constants.ts";
import { languageOf } from "../language/locale.ts";
import type { SkillLocale } from "../types.ts";

export function interactionModel(invocationName: string, locale: SkillLocale): string {
  const model = {
    interactionModel: {
      languageModel: {
        invocationName,
        intents: [
          { name: "PlayIntent", samples: LANGUAGES[languageOf(locale)].playSamples },
          ...BUILT_IN_INTENTS.map((name) => ({ name, samples: [] })),
        ],
        types: [],
      },
    },
  };
  return `${JSON.stringify(model, null, 2)}\n`;
}
