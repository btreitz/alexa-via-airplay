import { OptionSelect } from "@/components/settings/controls/option-select";
import { SettingRow } from "@/components/settings/controls/setting-row";
import { SettingsGroup } from "@/components/settings/controls/settings-group";
import type { Settings, SettingsUpdate } from "@/lib/api";
import { AUTOMATIC_LANGUAGE, ECHO_LANGUAGE_OPTIONS } from "@/lib/settings-options";

export function LanguageSettings({
  settings,
  save,
}: {
  settings: Settings;
  save: (update: SettingsUpdate) => Promise<unknown>;
}) {
  return (
    <SettingsGroup title="Language">
      <SettingRow
        label="Start the skill in"
        htmlFor="echo-language"
        description="The bridge starts the skill with a phrase in the Echo's language, which it reads from your Amazon account. Choose a language only if that goes wrong. After a change, check the interaction models in step 3."
      >
        <OptionSelect
          id="echo-language"
          value={settings.echoLocale ?? AUTOMATIC_LANGUAGE}
          options={ECHO_LANGUAGE_OPTIONS}
          onChange={(value) => save({ echoLocale: value === AUTOMATIC_LANGUAGE ? null : value })}
        />
      </SettingRow>
    </SettingsGroup>
  );
}
