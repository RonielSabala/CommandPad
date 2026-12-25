import { ReferenceConfig } from "@/common/config";
import { CssClass, SourceClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { AppMode, RevealTone } from "@/common/enums";
import type { SpanOrigin } from "@/common/types";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import type { RichTooltipControls } from "@/components/common/tooltip/richTooltip";
import {
  PLAIN_TOOLTIP_LINK,
  titleName,
} from "@/components/common/tooltip/tooltip";
import {
  SourceSeparator,
  VariableSourceName,
} from "@/components/common/VariableSourceName";
import {
  LazyVariableTooltipEditor,
  loadVariableTooltipEditor,
  preloadVariableTooltipEditor,
} from "@/components/variables/lazyVariableTooltipEditor";
import { VariablesViewContext } from "@/components/variables/variablesViewContext";
import { useTranslation } from "@/i18n";
import { getActiveTab, useStore, useStoreActions } from "@/store/store";
import { toPx } from "@/utils/dom";
import {
  getVariableKey,
  parseLink,
  pathLinks,
  sameOrigin,
  sourceKey,
  sourceParam,
} from "@/utils/resolution";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import {
  Fragment,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BoxArrowUpRight } from "react-bootstrap-icons";

import { EmbedScopeContext } from "../runbook/embedContext";
import "./VariableSourceTooltip.css";

const NO_ORIGINS: readonly SpanOrigin[] = [];

interface OriginNode {
  origin: SpanOrigin;
  /** Its choice, when it names a variable. */
  at?: number;
  /** The links read inside it. */
  children: OriginNode[];
  /** What its operations read. */
  from: OriginNode[];
}

const LINK_NAMES = `.${SourceClass.LINK} > .${SourceClass.NAME}`;

const PATH_ARROW = (
  <SourceSeparator text={ReferenceConfig.SHOWN_PATH_SEPARATOR} decorative />
);
const COMMA = (
  <SourceSeparator text={ReferenceConfig.SHOWN_KEY_SEPARATOR} decorative />
);

/** The height `element`'s children span. */
function childrenHeight(element: HTMLElement): number {
  const first = element.firstElementChild;
  const last = element.lastElementChild;

  return first && last
    ? last.getBoundingClientRect().bottom - first.getBoundingClientRect().top
    : 0;
}

/**
 * Stacks `actions` when they sit beside `root`'s names and those are as tall,
 * then narrows each picking link's name to its longest line.
 */
function fitSourceLayout(root: HTMLElement, actions: HTMLElement | null) {
  const names = [...root.querySelectorAll<HTMLElement>(LINK_NAMES)];
  for (const name of names) {
    name.style.width = "";
  }

  // The names wrap in the room the actions leave
  if (actions && actions.childElementCount > 1) {
    actions.classList.add(SourceClass.STACKED);
    const beside =
      actions.getBoundingClientRect().top < root.getBoundingClientRect().bottom;

    actions.classList.toggle(
      SourceClass.STACKED,
      beside && childrenHeight(actions) <= childrenHeight(root),
    );
  }

  // Every read before any write
  const range = document.createRange();
  const widths = names.map((name) => {
    const box = name.getBoundingClientRect();
    range.selectNodeContents(name);

    let right = box.left;
    for (const line of range.getClientRects()) {
      right = Math.max(right, line.right);
    }

    return Math.min(Math.ceil(right - box.left), box.width);
  });

  names.forEach((name, i) => {
    name.style.width = toPx(widths[i]);
  });
}

/** The choice `link` gives, when it names a variable. */
function linkChoice(link: string, choices: string[]): number | undefined {
  if (!sourceKey(link)) {
    return undefined;
  }

  choices.push(link);
  return choices.length - 1;
}

function originTree(
  origins: readonly SpanOrigin[],
  choices: string[],
): OriginNode[] {
  const roots: OriginNode[] = [];

  for (const { path, operations, derivedFrom } of origins) {
    const links = pathLinks(path);

    let level = roots;
    for (const [i, link] of links.entries()) {
      // Only the last link ran the operations
      const origin: SpanOrigin =
        i === links.length - 1
          ? { path: link, operations, derivedFrom }
          : { path: link };

      let node = level.find((child) => sameOrigin(child.origin, origin));
      if (!node) {
        node = {
          origin,
          at: linkChoice(link, choices),
          children: [],
          from: origin.derivedFrom
            ? originTree(origin.derivedFrom, choices)
            : [],
        };

        level.push(node);
      }

      level = node.children;
    }
  }

  return roots;
}

interface Props {
  source: string;
  /** The links the span came through. */
  path: readonly string[];
  /** What the operations that worked the span out read. */
  derivedFrom?: readonly SpanOrigin[];
  operations?: string;
  resolved: boolean;
  tip: RichTooltipControls;
  /** Fills the blank `source` names in the command's own reference. */
  onFill?: () => void;
}

export function VariableSourceTooltip({
  source,
  path,
  derivedFrom = NO_ORIGINS,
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

  // The path, then the links it was worked out along
  const { choices, pathAt, innermostAt, derived } = useMemo(() => {
    const choices: string[] = [];
    const pathAt = path.map((link) => linkChoice(link, choices));

    return {
      choices,
      pathAt,
      innermostAt: Math.max(choices.length - 1, 0),
      derived: originTree(derivedFrom, choices),
    };
  }, [path, derivedFrom]);

  // The source the actions act on, the innermost the path names by default
  const [picked, setPicked] = useState<{
    choices: readonly string[];
    at: number;
  }>();

  const pickedAt = picked?.choices === choices ? picked.at : innermostAt;
  const pickedKey = sourceKey(choices[pickedAt] ?? source);

  // Pinned while editing
  const [editingId, setEditingId] = useState<string>();
  const editedId = tip.pinned ? editingId : undefined;

  // Any action shown or hidden changes the room the names wrap in
  const namesRef = useRef<HTMLSpanElement>(null);
  const actionsRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (namesRef.current) {
      fitSourceLayout(namesRef.current, actionsRef.current);
    }
  });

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

  const edit = (variableId: string) => {
    tip.pin();
    void loadVariableTooltipEditor().then(() => setEditingId(variableId));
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
        <IconButton
          look={IconButtonLook.FLAT}
          label={t.command.goToDefinition}
          tip={null}
          title={title}
          onClick={goToDefinition}
        >
          <BoxArrowUpRight className={CssClass.ICON_SM} />
        </IconButton>
      );

  const editLink = hostVariable && (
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
  );

  // `link` with the operations it went through
  const linkName = (
    link: string,
    at: number | undefined,
    chain: string | undefined,
  ) => {
    const parts = parseLink(link);
    const name = (
      <span className={SourceClass.NAME}>
        <VariableSourceName
          source={parts.source}
          operations={(parts.operations ?? "") + (chain ?? "") || undefined}
        />
      </span>
    );

    return at === undefined || choices.length === 1 ? (
      name
    ) : (
      <button
        type={ButtonType.BUTTON}
        className={classNames(
          SourceClass.LINK,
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

  // `node`'s name, then a comma
  const nodeName = (node: OriginNode, comma: boolean) => {
    const name = linkName(node.origin.path, node.at, node.origin.operations);

    return comma ? (
      <span className="variable-source-item">
        {name}
        {COMMA}
      </span>
    ) : (
      name
    );
  };

  // `nodes` side by side
  const nameList = (nodes: readonly OriginNode[]) =>
    nodes.map((node, i) => (
      <Fragment key={i}>{nodeName(node, i < nodes.length - 1)}</Fragment>
    ));

  // `nodes` along one path
  const pathLine = (nodes: readonly OriginNode[], comma: boolean) =>
    nodes.map((node, i) => (
      <Fragment key={i}>
        {i > 0 && PATH_ARROW}
        {nodeName(node, comma && i === nodes.length - 1)}
      </Fragment>
    ));

  // `nodes` read side by side
  const originRows = (
    nodes: readonly OriginNode[],
    nested: boolean,
  ): ReactNode => {
    if (
      !nested &&
      nodes.every((node) => !node.children.length && !node.from.length)
    ) {
      return nameList(nodes);
    }

    // Each node gets its own line, which a comma ends when a sibling follows
    return (
      <span className={SourceClass.ROWS}>
        {nodes.map((node, i) => {
          const line = [node];
          let last = node;

          while (last.children.length === 1) {
            last = last.children[0];
            line.push(last);
          }

          const { children, from } = last;

          return (
            <Fragment key={i}>
              <span className={SourceClass.PATH}>
                {nested && PATH_ARROW}
                {pathLine(line, i < nodes.length - 1)}
              </span>

              {children.length > 0 && originRows(children, true)}
              {from.length > 0 && (
                <span className={SourceClass.ROWS}>{fromLine(from)}</span>
              )}
            </Fragment>
          );
        })}
      </span>
    );
  };

  // What `nodes`' operations read
  const fromLine = (nodes: readonly OriginNode[]) => (
    <span className={SourceClass.PATH}>
      <span className="variable-source-from">{t.command.derivedFrom}</span>

      {originRows(nodes, false)}
    </span>
  );

  return (
    <>
      {editedId ? (
        <LazyVariableTooltipEditor
          variableId={editedId}
          actions={goToText}
          onBack={() => setEditingId(undefined)}
        />
      ) : (
        <div
          className={classNames(
            "variable-source-tooltip",
            CssClass.TOOLTIP_DIVIDED,
          )}
        >
          <span
            ref={namesRef}
            className={classNames("variable-source-names", SourceClass.ROWS)}
          >
            <span className={SourceClass.PATH}>
              {path.map((link, i) => (
                <Fragment key={i}>
                  {i > 0 && PATH_ARROW}
                  {linkName(
                    link,
                    pathAt[i],
                    i === path.length - 1 ? operations : undefined,
                  )}
                </Fragment>
              ))}
            </span>

            {derived.length > 0 && fromLine(derived)}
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

          {(editLink || goToLink) && (
            <span
              ref={actionsRef}
              className={classNames(
                "variable-source-actions",
                CssClass.TOOLTIP_DIVIDED,
              )}
            >
              {editLink}
              {goToLink}
            </span>
          )}

          {!embed && !hostVariable && !readMode && !!key && (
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
        </div>
      )}
    </>
  );
}
