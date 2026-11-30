import { ReferenceConfig } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { AppMode, RevealTone } from "@/common/enums";
import type { RichTooltipControls } from "@/components/common/tooltip/richTooltip";
import {
  PLAIN_TOOLTIP_LINK,
  titleName,
} from "@/components/common/tooltip/tooltip";
import { VariableSourceName } from "@/components/common/VariableSourceName";
import {
  LazyVariableTooltipEditor,
  preloadVariableTooltipEditor,
} from "@/components/variables/lazyVariableTooltipEditor";
import { VariablesViewContext } from "@/components/variables/variablesViewContext";
import { useTranslation } from "@/i18n";
import { getActiveTab, useStore, useStoreActions } from "@/store/store";
import { getVariableKey, sourceKey, sourceParam } from "@/utils/resolution";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import {
  Fragment,
  startTransition,
  Suspense,
  useContext,
  useState,
} from "react";
import { BoxArrowUpRight } from "react-bootstrap-icons";

import { EmbedScopeContext } from "../runbook/embedContext";
import "./VariableSourceTooltip.css";

interface Props {
  source: string;
  /** The sources the span came through. */
  path: readonly string[];
  operations?: string;
  resolved: boolean;
  tip: RichTooltipControls;
  /** Fills the blank `source` names in the command's own reference. */
  onFill?: () => void;
}

export function VariableSourceTooltip({
  source,
  path,
  operations,
  resolved,
  tip,
  onFill,
}: Props) {
  const t = useTranslation();
  const embed = useContext(EmbedScopeContext);
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const activeTabId = useStore((state) => getActiveTab(state)?.id);
  const { revealVariable, revealEmbeddedVariable, defineVariable } =
    useStoreActions();

  // The source the actions act on
  const [picked, setPicked] = useState<{
    path: readonly string[];
    at: number;
  }>();
  const pickedAt = picked?.path === path ? picked.at : path.length - 1;
  const pickedKey = sourceKey(path[pickedAt] ?? source);

  // Pinned while editing
  const [editingId, setEditingId] = useState<string>();
  const editedId = tip.pinned ? editingId : undefined;
  const hostVariable = useStore((state) => {
    const variables = embed ? undefined : getActiveTab(state)?.variables;
    return editedId
      ? variables?.find((v) => v.id === editedId)
      : variables?.find((v) => getVariableKey(v) === pickedKey);
  });

  const key = hostVariable ? getVariableKey(hostVariable) : pickedKey;
  const defined = embed
    ? embed.variables.some((v) => getVariableKey(v) === key)
    : !!hostVariable;

  // Only a panel that can show the variables view can go to a definition
  const canGoTo = useContext(VariablesViewContext) && defined;

  const title = embed
    ? t.command.goToEmbeddedDefinitionTitle(
        titleName(key),
        titleName(
          embed.source.local
            ? displayLabel(embed.source.local.label, t)
            : embed.source.cloud.path,
        ),
      )
    : t.command.goToDefinitionTitle(titleName(key));

  const goToDefinition = () => {
    const tone = resolved ? RevealTone.RESOLVED : RevealTone.UNRESOLVED;
    tip.hide();
    if (embed) {
      void revealEmbeddedVariable(embed.source, key, tone);
    } else if (hostVariable) {
      revealVariable(hostVariable.id, tone);
    }
  };

  const edit = (variableId: string | undefined) => {
    tip.pin();
    startTransition(() => setEditingId(variableId));
  };

  const create = () => {
    const variableId = activeTabId && defineVariable(activeTabId, key);
    if (variableId) {
      edit(variableId);
    }
  };

  const goToText = canGoTo && (
    <button
      type={ButtonType.BUTTON}
      className={PLAIN_TOOLTIP_LINK}
      title={title}
      onClick={goToDefinition}
    >
      {t.command.goToDefinition}
      <BoxArrowUpRight className={CssClass.ICON_SM} />
    </button>
  );

  const goToLink = embed
    ? goToText
    : canGoTo && (
        <button
          type={ButtonType.BUTTON}
          className={classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON)}
          aria-label={t.command.goToDefinition}
          title={title}
          onClick={goToDefinition}
        >
          <BoxArrowUpRight className={CssClass.ICON_SM} />
        </button>
      );

  return (
    <Suspense>
      {editedId ? (
        <LazyVariableTooltipEditor variableId={editedId} header={goToText} />
      ) : (
        <div
          className={classNames(
            "variable-source-tooltip",
            CssClass.TOOLTIP_DIVIDED,
          )}
        >
          <span className="variable-source-path">
            {path.map((link, i) => {
              const name = (
                <span className="variable-source-name">
                  <VariableSourceName
                    source={link}
                    operations={i === path.length - 1 ? operations : undefined}
                  />
                </span>
              );

              return (
                <Fragment key={i}>
                  {i > 0 && (
                    <span className="variable-source-separator" aria-hidden>
                      {ReferenceConfig.SHOWN_PATH_SEPARATOR}
                    </span>
                  )}

                  {path.length === 1 ? (
                    name
                  ) : (
                    <button
                      type={ButtonType.BUTTON}
                      className={classNames(
                        "variable-source-link",
                        i === pickedAt && CssClass.IS_SELECTED,
                      )}
                      aria-pressed={i === pickedAt}
                      title={t.command.pickSourceTitle(
                        titleName(sourceKey(link)),
                      )}
                      onClick={() => setPicked({ path, at: i })}
                    >
                      {name}
                    </button>
                  )}
                </Fragment>
              );
            })}
          </span>

          {onFill && !readMode && (
            <button
              type={ButtonType.BUTTON}
              className={PLAIN_TOOLTIP_LINK}
              title={t.command.fillBlankTitle(
                titleName(sourceParam(source) ?? ""),
              )}
              onClick={() => {
                tip.hide();
                onFill();
              }}
            >
              {t.command.fillBlank}
            </button>
          )}

          {hostVariable && (
            <button
              type={ButtonType.BUTTON}
              className={PLAIN_TOOLTIP_LINK}
              title={
                readMode
                  ? t.command.editValueTitle(titleName(key))
                  : t.command.editVariableTitle(titleName(key))
              }
              onPointerEnter={preloadVariableTooltipEditor}
              onFocus={preloadVariableTooltipEditor}
              onClick={() => edit(hostVariable.id)}
            >
              {t.command.editVariable}
            </button>
          )}

          {!embed && !hostVariable && !readMode && (
            <button
              type={ButtonType.BUTTON}
              className={PLAIN_TOOLTIP_LINK}
              title={t.tabs.defineVariableTitle(titleName(key))}
              onPointerEnter={preloadVariableTooltipEditor}
              onFocus={preloadVariableTooltipEditor}
              onClick={create}
            >
              {t.tabs.defineVariable}
            </button>
          )}

          {goToLink}
        </div>
      )}
    </Suspense>
  );
}
