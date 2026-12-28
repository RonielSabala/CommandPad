import { RevealTone } from "@/common/enums";
import { InfoDismissContext } from "@/components/common/info/infoTooltipContext";
import { EditVariableContext } from "@/components/variables/editVariableContext";
import { VariablesViewContext } from "@/components/variables/variablesViewContext";
import type { VariableLinks } from "@/monaco/completions";
import {
  getActiveVariables,
  useStoreActions,
  useStoreApi,
} from "@/store/store";
import { getVariableKey } from "@/utils/resolution";
import { useContext, useMemo } from "react";

/** What the variables written in an editor lead to. */
export function useVariableLinks(): VariableLinks {
  const store = useStoreApi();
  const canGoTo = useContext(VariablesViewContext);
  const editVariable = useContext(EditVariableContext);
  const dismiss = useContext(InfoDismissContext);
  const { revealVariable, revealEmbeddedVariable } = useStoreActions();

  return useMemo(() => {
    const findId = (key: string) =>
      getActiveVariables(store.getState())
        .filter((entry) => getVariableKey(entry) === key)
        .at(-1)?.id;

    const goToDefinition: VariableLinks["goToDefinition"] = ({
      key,
      origin,
    }) => {
      dismiss();

      if (origin?.embed) {
        void revealEmbeddedVariable(origin.embed, key, RevealTone.NEUTRAL);
        return;
      }

      const variableId = findId(key);
      if (variableId) {
        revealVariable(variableId, RevealTone.NEUTRAL);
      }
    };

    const edit: VariableLinks["edit"] = ({ key }, anchor) => {
      const variableId = findId(key);
      if (variableId) {
        editVariable?.({ variableId, anchor, canGoTo });
      }
    };

    return {
      goToDefinition: canGoTo ? goToDefinition : undefined,
      edit: editVariable ? edit : undefined,
    };
  }, [
    store,
    canGoTo,
    editVariable,
    dismiss,
    revealVariable,
    revealEmbeddedVariable,
  ]);
}
