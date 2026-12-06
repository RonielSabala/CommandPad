import {
  SectionFoldCount,
  SectionFoldToggle,
} from "@/components/common/SectionFold";
import { useTranslation } from "@/i18n";

export interface HeadingFoldState {
  size: number;
  folded: boolean;
  onToggle: () => void;
}

export function HeadingFoldToggle({ fold }: { fold: HeadingFoldState }) {
  return <SectionFoldToggle collapsed={fold.folded} onToggle={fold.onToggle} />;
}

export function HeadingFoldCount({ fold }: { fold: HeadingFoldState }) {
  const t = useTranslation();
  if (!fold.folded) {
    return null;
  }

  return (
    <SectionFoldCount onToggle={fold.onToggle}>
      {t.note.sectionCount(fold.size)}
    </SectionFoldCount>
  );
}
