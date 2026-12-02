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
  type ReactNode,
  startTransition,
  Suspense,
  useContext,
  useMemo,
  useState,
} from "react";
import { BoxArrowUpRight } from "react-bootstrap-icons";

import { EmbedScopeContext } from "../runbook/embedContext";
import "./VariableSourceTooltip.css";

const NO_KEYS: readonly string[] = [];

/** A key the span was worked out from. */
interface DerivedNode {
  key: string;
  at: number;
  children: DerivedNode[];
}

/** The `derivedFrom` paths as a tree, appending each key to `choices`. */
function derivedTree(
  paths: readonly string[],
  named: ReadonlySet<string>,
  choices: string[],
): DerivedNode[] {
  const roots: DerivedNode[] = [];

  for (const path of paths) {
    const keys = path.split(ReferenceConfig.CHAIN_SEPARATOR);
    if (keys.length === 1 && named.has(keys[0])) {
      continue;
    }

    let level = roots;
    for (const key of keys) {
      let node = level.find((child) => child.key === key);
      if (!node) {
        node = { key, at: choices.length, children: [] };
        choices.push(key);
        level.push(node);
      }

      level = node.children;
    }
  }

  return roots;
}

interface Props {
  source: string;
  /** The sources the span came through. */
  path: readonly string[];
  /** How the other keys an operation worked the span out from reached it. */
  derivedFrom?: readonly string[];
  operations?: string;
  resolved: boolean;
  tip: RichTooltipControls;
  /** Fills the blank `source` names in the command's own reference. */
  onFill?: () => void;
}

export function VariableSourceTooltip({
  source,
  path,
  derivedFrom = NO_KEYS,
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

  // The path, then the keys it was worked out from
  const { choices, derived } = useMemo(() => {
    const choices = [...path];
    const named = new Set(path.map(sourceKey));
    return { choices, derived: derivedTree(derivedFrom, named, choices) };
  }, [path, derivedFrom]);

  // The source the actions act on
  const [picked, setPicked] = useState<{
    choices: readonly string[];
    at: number;
  }>();
  const pickedAt = picked?.choices === choices ? picked.at : path.length - 1;
  const pickedKey = sourceKey(choices[pickedAt] ?? source);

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

  const separator = (text: string) => (
    <span className="variable-source-separator" aria-hidden>
      {text}
    </span>
  );

  // The choice at `at`, a button when there is a choice
  const choice = (at: number) => {
    const link = choices[at];
    const name = (
      <span className="variable-source-name">
        <VariableSourceName
          source={link}
          operations={at === path.length - 1 ? operations : undefined}
        />
      </span>
    );

    return choices.length === 1 ? (
      name
    ) : (
      <button
        type={ButtonType.BUTTON}
        className={classNames(
          "variable-source-link",
          at === pickedAt && CssClass.IS_SELECTED,
        )}
        aria-pressed={at === pickedAt}
        title={t.command.pickSourceTitle(titleName(sourceKey(link)))}
        onClick={() => setPicked({ choices, at })}
      >
        {name}
      </button>
    );
  };

  // The keys at `at` joined by `text`
  const joined = (at: readonly number[], text: string) =>
    at.map((link, i) => (
      <Fragment key={link}>
        {i > 0 && separator(text)}
        {choice(link)}
      </Fragment>
    ));

  const derivedRows = (
    nodes: readonly DerivedNode[],
    nested: boolean,
    followed: boolean,
  ): ReactNode => {
    // Keys side by side
    if (!nested && nodes.every((node) => node.children.length === 0)) {
      return joined(
        nodes.map((node) => node.at),
        ReferenceConfig.SHOWN_KEY_SEPARATOR,
      );
    }

    // Each key gets its own line, and the last line of every sibling
    return (
      <span className="variable-source-rows">
        {nodes.map((node, i) => {
          const line = [node];
          let last = node;

          while (last.children.length === 1) {
            last = last.children[0];
            line.push(last);
          }

          const { children } = last;
          const comma = followed || i < nodes.length - 1;

          return (
            <Fragment key={node.at}>
              <span className="variable-source-path">
                {nested && separator(ReferenceConfig.SHOWN_PATH_SEPARATOR)}

                {joined(
                  line.map((link) => link.at),
                  ReferenceConfig.SHOWN_PATH_SEPARATOR,
                )}

                {comma &&
                  children.length === 0 &&
                  separator(ReferenceConfig.SHOWN_KEY_SEPARATOR)}
              </span>

              {children.length > 0 && derivedRows(children, true, comma)}
            </Fragment>
          );
        })}
      </span>
    );
  };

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
          <span className="variable-source-names">
            <span className="variable-source-path">
              {joined(
                path.map((_, at) => at),
                ReferenceConfig.SHOWN_PATH_SEPARATOR,
              )}
            </span>

            {derived.length > 0 && (
              <span className="variable-source-path">
                <span className="variable-source-from">
                  {t.command.derivedFrom}
                </span>

                {derivedRows(derived, false, false)}
              </span>
            )}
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
