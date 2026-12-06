import { ExternalLinkIcon } from "lucide-react";
import { DefinitionList } from "@/components/common/layout/definition-list";
import { ExternalLink } from "@/components/common/links/external-link";
import { Instructions } from "@/components/steps/skill/instructions";
import { DEVELOPER_CONSOLE_URL, TEXT_LINK_CLASS } from "@/lib/constants";
import { LOCALES } from "@bridge/alexa/language/constants.ts";
import type { SkillLocale } from "@/lib/api";
import type { Fact } from "@/lib/types";

function choices(primaryLocale: SkillLocale | undefined): Fact[] {
  return [
    ["Name", "Anything, e.g. Sound Bridge"],
    ["Primary locale", primaryLocale ? LOCALES[primaryLocale].name : "The language of your Echos"],
    ["Experience", "Other"],
    ["Model", "Custom"],
    ["Hosting", "Alexa-hosted (Node.js)"],
    ["Template", "Start from Scratch"],
  ];
}

export function CreatePart({ primaryLocale }: { primaryLocale: SkillLocale | undefined }) {
  return (
    <Instructions>
      <p>
        Open the{" "}
        <ExternalLink className={TEXT_LINK_CLASS} href={DEVELOPER_CONSOLE_URL}>
          Alexa developer console <ExternalLinkIcon className="inline size-3.5" />
        </ExternalLink>{" "}
        with the Amazon account that owns your Echos, choose <b>Create Skill</b> and pick:
      </p>
      <DefinitionList rows={choices(primaryLocale)} />
    </Instructions>
  );
}
