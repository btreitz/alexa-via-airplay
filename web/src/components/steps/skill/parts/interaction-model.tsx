import { LOCALES } from "@bridge/alexa/language/constants.ts";
import { CodeBlock } from "@/components/common/code-block";
import { Instructions } from "@/components/steps/skill/instructions";
import { InvocationNameForm } from "@/components/steps/skill/invocation-name-form";
import { LoadingFiles } from "@/components/steps/skill/loading-files";
import { ModelInstructions } from "@/components/steps/skill/model-instructions";
import type { SkillResponse } from "@/lib/api";

export function InteractionModelPart({
  skill,
  invocationName,
}: {
  skill: SkillResponse | null;
  invocationName: string;
}) {
  const languages = skill?.languages ?? [];
  return (
    <div className="space-y-4">
      <Instructions path={["Build", "Interaction Model", "JSON Editor"]}>
        <ModelInstructions count={languages.length} />
      </Instructions>
      {skill ? (
        languages.map((language) => (
          <CodeBlock
            key={language.locale}
            label={`Interaction model, ${LOCALES[language.locale].name} (JSON)`}
            code={language.interactionModel}
            lang="json"
          />
        ))
      ) : (
        <LoadingFiles />
      )}
      <InvocationNameForm
        invocationName={invocationName}
        launchPhrases={languages.map((l) => l.launchPhrase)}
      />
    </div>
  );
}
