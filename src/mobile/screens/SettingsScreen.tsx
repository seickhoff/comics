import { useState } from "react";
import { useAppContext } from "../../hooks/useAppContext";
import { GradeCode } from "../../interfaces/ComicBook";
import type { AppSettings } from "../../interfaces/Settings";
import { useServices } from "../../shared/adapters/services";
import { APPEARANCES, type Appearance } from "../../shared/application/ports";
import { Group } from "../List";
import { BACK_TO_MORE } from "../routes.constants";
import { Screen } from "../Screen";
import { Segments } from "../Segments";
import { SettingRow } from "../settings/SettingRow";
import {
  DEFAULT_FIELDS,
  HEATMAP_FIELDS,
  LIMIT_FIELDS,
  REPORT_FIELDS,
  type SettingField,
} from "../settings/settingFields";

const APPEARANCE_LABELS: Record<Appearance, string> = { automatic: "Automatic", light: "Light", dark: "Dark" };

export function SettingsScreen() {
  return (
    <Screen title="Settings" back={BACK_TO_MORE}>
      <AppearanceSection />
      <Group title="Defaults">
        <SettingRows fields={DEFAULT_FIELDS} />
        <DefaultConditionRow />
      </Group>
      <Group title="Limits">
        <SettingRows fields={LIMIT_FIELDS} />
      </Group>
      <Group title="Overstreet Report">
        <SettingRows fields={REPORT_FIELDS} />
      </Group>
      <Group title="Heatmap Colors" note="Settings that only affect the desktop layout are changed there.">
        <SettingRows fields={HEATMAP_FIELDS} />
      </Group>
    </Screen>
  );
}

function SettingRows({ fields }: { fields: readonly SettingField[] }) {
  const { settings, setSettings } = useAppContext();
  const commit = (changed: Partial<AppSettings>) => setSettings((now) => ({ ...now, ...changed }));
  return fields.map((field) => (
    <SettingRow
      key={field.key}
      label={field.label}
      value={String(settings[field.key])}
      inputMode={field.inputMode}
      onCommit={(text) => field.accepts(text) && commit(field.read(text))}
    />
  ));
}

function DefaultConditionRow() {
  const { settings, setSettings } = useAppContext();
  const choose = (defaultCondition: GradeCode) => setSettings((now) => ({ ...now, defaultCondition }));
  return (
    <label className="field-row">
      <span className="field-row__label">Condition</span>
      <select
        className="field-row__input"
        value={settings.defaultCondition}
        onChange={(event) => choose(event.target.value as GradeCode)}
      >
        {Object.values(GradeCode).map((code) => (
          <option key={code}>{code}</option>
        ))}
      </select>
    </label>
  );
}

function AppearanceSection() {
  const { phoneLook } = useServices();
  const [appearance, setAppearance] = useState(() => phoneLook.chosenAppearance());
  const choose = (chosen: Appearance) => {
    setAppearance(chosen);
    phoneLook.chooseAppearance(chosen);
  };
  return (
    <section className="group">
      <h2 className="group__title">Appearance</h2>
      <Segments
        label="Appearance"
        options={APPEARANCES.map((value) => ({ value, label: APPEARANCE_LABELS[value] }))}
        value={appearance}
        onChange={choose}
      />
    </section>
  );
}
