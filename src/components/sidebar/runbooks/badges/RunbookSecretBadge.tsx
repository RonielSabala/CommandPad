import { CssClass } from "@/common/constants/css";
import { VaultStatus } from "@/common/enums";
import { IconButton } from "@/components/common/IconButton";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { classNames } from "@/utils/string";
import { ShieldCheck, ShieldSlash } from "react-bootstrap-icons";

import "./RunbookSecretBadge.css";

interface Props {
  runbookId: string;
}

export function RunbookSecretBadge({ runbookId }: Props) {
  const t = useTranslation();
  const { requestVaultUnlock, changeVaultPassphrase } = useStoreActions();
  const status = useStore(
    (state) => state.vaultStatus[runbookId] ?? VaultStatus.ABSENT,
  );

  const unprotected =
    status === VaultStatus.ABSENT || status === VaultStatus.UNSUPPORTED;

  return (
    <IconButton
      className={classNames(
        "runbook-secret",
        `secret-${status}`,
        CssClass.LIBRARY_RUNBOOK_BADGE,
      )}
      label={t.runbooks.secretStatus[status]}
      disabled={status === VaultStatus.UNSUPPORTED}
      onClick={() => {
        void (status === VaultStatus.UNLOCKED
          ? changeVaultPassphrase(runbookId)
          : requestVaultUnlock(runbookId));
      }}
    >
      {unprotected ? (
        <ShieldSlash className={CssClass.ICON_MD} />
      ) : (
        <ShieldCheck className={CssClass.ICON_MD} />
      )}
    </IconButton>
  );
}
