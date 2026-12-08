import { CssClass } from "@/common/constants/css";
import { DataAttr } from "@/common/constants/dom";
import type { PinnedPlace, VariableSection } from "@/common/types";
import { PinnedSection } from "@/components/common/PinnedSection";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import { pinnedVariableSections } from "@/utils/variableSections";
import { memo } from "react";

import { VariableSectionHeader } from "./VariableSectionHeader";

interface Props extends PinnedPlace {
  section: VariableSection;
  count: number;
}

const PinnedVariableSection = memo(function PinnedVariableSection({
  section,
  count,
  ...place
}: Props) {
  const t = useTranslation();
  const { toggleVariableSection } = useStoreActions();

  return (
    <PinnedSection
      id={section.id}
      rowAttr={DataAttr.VARIABLE_ID}
      lineClass={CssClass.VARIABLE_SECTION_HEADER}
      text={section.name}
      placeholder={t.variables.sectionPlaceholder}
      nameClass={CssClass.VARIABLE_SECTION_NAME}
      onFold={toggleVariableSection}
      {...place}
    >
      {(name, fold) => (
        <VariableSectionHeader
          collapsed={false}
          count={count}
          tabIndex={-1}
          onToggle={fold}
        >
          {name}
        </VariableSectionHeader>
      )}
    </PinnedSection>
  );
});

export const PinnedVariableSections = memo(function PinnedVariableSections({
  sections,
  total,
}: {
  sections: VariableSection[];
  total: number;
}) {
  return pinnedVariableSections(sections, total).map((pin) => (
    <PinnedVariableSection key={pin.section.id} {...pin} />
  ));
});
