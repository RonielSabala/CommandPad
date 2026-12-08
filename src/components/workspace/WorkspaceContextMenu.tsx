import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { PanelSide, RunbookView } from "@/common/enums";
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  type ContextMenuAnchor,
} from "@/components/common/contextMenu/ContextMenu";
import { FoldMenuItem } from "@/components/common/contextMenu/FoldMenuItem";
import { CopyIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import {
  foldsAllSections,
  getActiveTab,
  getRunbookView,
  useStore,
  useStoreActions,
} from "@/store/store";
import { Spellcheck } from "react-bootstrap-icons";

interface Props {
  anchor: ContextMenuAnchor;
  onClose: () => void;
}

/** Folds or unfolds the headings. */
function SectionsToggleItem() {
  const t = useTranslation();
  const { toggleAllSectionsFolded } = useStoreActions();

  const folds = useStore(foldsAllSections);
  const inVariables = useStore(
    (state) => getRunbookView(state) === RunbookView.VARIABLES,
  );

  return (
    <FoldMenuItem
      folds={folds}
      collapseLabel={
        inVariables
          ? t.contextMenu.collapseSections
          : t.contextMenu.collapseHeadings
      }
      expandLabel={
        inVariables
          ? t.contextMenu.expandSections
          : t.contextMenu.expandHeadings
      }
      onSelect={toggleAllSectionsFolded}
    />
  );
}

export function WorkspaceContextMenu({ anchor, onClose }: Props) {
  const t = useTranslation();
  const isEmpty = useStore((state) => !getActiveTab(state)?.blocks.length);
  const minimapEnabled = useStore((state) => state.minimapEnabled);
  const minimapOnLeft = useStore(
    (state) => state.minimapPosition === PanelSide.LEFT,
  );
  const spellcheckEnabled = useStore((state) => state.spellcheckEnabled);
  const {
    copyRunbookMarkdown,
    toggleMinimap,
    toggleMinimapPosition,
    toggleSpellcheck,
  } = useStoreActions();

  return (
    <ContextMenu anchor={anchor} onClose={onClose}>
      <ContextMenuItem
        icon={<CopyIcon className={STANDARD_ICON_CLASS} />}
        disabled={isEmpty}
        onSelect={() => void copyRunbookMarkdown()}
      >
        {t.contextMenu.copyMarkdown}
      </ContextMenuItem>

      <SectionsToggleItem />

      <ContextMenuSeparator />

      <ContextMenuItem
        icon={<Spellcheck className={CssClass.ICON_MD} />}
        checked={spellcheckEnabled}
        onSelect={toggleSpellcheck}
      >
        {t.contextMenu.spellcheck}
      </ContextMenuItem>

      <ContextMenuSeparator />

      <ContextMenuItem checked={minimapEnabled} onSelect={toggleMinimap}>
        {t.contextMenu.minimap}
      </ContextMenuItem>

      {minimapEnabled && (
        <ContextMenuItem onSelect={toggleMinimapPosition}>
          {minimapOnLeft
            ? t.contextMenu.moveMinimapRight
            : t.contextMenu.moveMinimapLeft}
        </ContextMenuItem>
      )}
    </ContextMenu>
  );
}
