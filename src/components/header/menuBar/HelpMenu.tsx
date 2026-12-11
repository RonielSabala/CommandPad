import { SiteLink } from "@/common/config";
import { DocsSectionId } from "@/common/constants/docs";
import { Anchor } from "@/common/constants/dom";
import { AppRoute } from "@/common/constants/routes";
import { SettingsCategory } from "@/common/enums";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { useTranslation } from "@/i18n";
import { useNavigate } from "react-router-dom";

export function HelpMenu() {
  const t = useTranslation();
  const navigate = useNavigate();

  return (
    <>
      <ContextMenuItem onSelect={() => void navigate(AppRoute.DOCS)}>
        {t.docs.meta.title}
      </ContextMenuItem>

      <ContextMenuItem
        onSelect={() =>
          void navigate({
            pathname: AppRoute.DOCS,
            hash: DocsSectionId.KEYBOARD_SHORTCUTS,
          })
        }
      >
        {t.settings.categories[SettingsCategory.KEYBOARD]}
      </ContextMenuItem>

      <ContextMenuSeparator />

      <ContextMenuItem
        onSelect={() =>
          window.open(SiteLink.REPOSITORY, Anchor.TARGET_BLANK, Anchor.REL)
        }
      >
        GitHub
      </ContextMenuItem>

      <ContextMenuItem onSelect={() => void navigate(AppRoute.PRIVACY)}>
        {t.footer.privacy}
      </ContextMenuItem>

      <ContextMenuItem onSelect={() => void navigate(AppRoute.TERMS)}>
        {t.footer.terms}
      </ContextMenuItem>
    </>
  );
}
