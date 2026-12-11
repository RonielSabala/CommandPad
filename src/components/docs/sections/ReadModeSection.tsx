import { AppMode } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { useTranslation } from "@/i18n";

import { Prose } from "../Prose";
import { useShortcutLabel } from "../useShortcutLabel";

export function ReadModeDocs() {
  const t = useTranslation();
  const modeKey = useShortcutLabel(KeyBinding.TOGGLE_MODE);
  const { modes } = t.header;

  return (
    <>
      <Prose text={t.docs.readMode.intro(modes[AppMode.READ])} />
      <Prose text={t.docs.readMode.rules} />
      <Prose text={t.docs.readMode.persisted} />
      <Prose text={t.docs.readMode.exit(modes[AppMode.EDIT], modeKey)} />
    </>
  );
}
