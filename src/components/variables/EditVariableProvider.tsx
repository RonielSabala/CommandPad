import { RevealTone } from "@/common/enums";
import { VariableHover } from "@/components/common/editorHover/VariableHover";
import { useRichTooltip } from "@/components/common/tooltip/richTooltip";
import {
  buildVariableCompletions,
  type VariableCompletion,
} from "@/monaco/completions";
import {
  getActiveVariables,
  useStoreActions,
  useStoreApi,
} from "@/store/store";
import {
  getTabSecretKeys,
  getTabVariableMap,
  getVariableKey,
} from "@/utils/resolution";
import { useCallback, useState, type ReactNode } from "react";

import {
  EditVariableContext,
  type EditVariableRequest,
} from "./editVariableContext";
import { VariableTooltipEditor } from "./VariableTooltipEditor";

/** Opens the tooltip that edits a variable. */
export function EditVariableProvider({ children }: { children: ReactNode }) {
  const store = useStoreApi();
  const { revealVariable } = useStoreActions();
  const { open, pinned, render } = useRichTooltip();

  const [card, setCard] = useState<VariableCompletion>();
  const [request, setRequest] = useState<EditVariableRequest>();

  const editVariable = useCallback(
    (next: EditVariableRequest) => {
      setRequest(next);
      setCard(undefined);
      open(next.anchor);
    },
    [open],
  );

  const readCard = (variableId: string) => {
    const variables = getActiveVariables(store.getState());
    const variable = variables.find(({ id }) => id === variableId);

    return (
      variable &&
      buildVariableCompletions(
        getTabVariableMap(variables),
        getTabSecretKeys(variables),
      ).find(({ key }) => key === getVariableKey(variable))
    );
  };

  return (
    <EditVariableContext.Provider value={editVariable}>
      {children}

      {request &&
        pinned &&
        render(({ hide }) => {
          const { variableId, canGoTo } = request;
          const goToDefinition = canGoTo
            ? (id: string) => {
                hide();
                revealVariable(id, RevealTone.NEUTRAL);
              }
            : undefined;

          return card ? (
            <VariableHover
              variable={card}
              edit={() => setCard(undefined)}
              goToDefinition={
                goToDefinition && (() => goToDefinition(variableId))
              }
            />
          ) : (
            <VariableTooltipEditor
              key={variableId}
              variableId={variableId}
              goToDefinition={goToDefinition}
              onBack={() => {
                const next = readCard(variableId);
                if (next) {
                  setCard(next);
                } else {
                  hide();
                }
              }}
              onLeave={hide}
            />
          );
        })}
    </EditVariableContext.Provider>
  );
}
