import { NOTICE_TIMEOUT_MS } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { AriaRole, ButtonType } from "@/common/constants/dom";
import { NoticeKind, SaveOutcome } from "@/common/enums";
import { Spinner } from "@/components/common/Spinner";
import { clippedTooltip, tooltip } from "@/components/common/tooltip/tooltip";
import { XIcon } from "@/components/icons";
import { PROVIDER_NAME } from "@/components/modals/cloud/cloudProviders";
import { useTranslation, type Messages } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import type { NoticeContent } from "@/store/types";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import { useContext, useEffect, useState, type ComponentType } from "react";
import {
  CheckCircleFill,
  ClipboardCheckFill,
  CloudSlashFill,
  ExclamationTriangleFill,
} from "react-bootstrap-icons";
import { createPortal } from "react-dom";

import "./Notice.css";
import { NoticeHostContext } from "./noticeHost";

type NoticeIcon = ComponentType<{ className?: string }>;

const SAVE_ICON: Record<SaveOutcome, NoticeIcon> = {
  [SaveOutcome.LOCAL]: CheckCircleFill,
  [SaveOutcome.SAVING]: Spinner,
  [SaveOutcome.SAVED]: CheckCircleFill,
  [SaveOutcome.UP_TO_DATE]: CheckCircleFill,
  [SaveOutcome.UPDATED]: CheckCircleFill,
  [SaveOutcome.SIGNED_OUT]: CloudSlashFill,
  [SaveOutcome.FAILED]: ExclamationTriangleFill,
};

const WARNING_OUTCOMES: ReadonlySet<SaveOutcome> = new Set([
  SaveOutcome.SIGNED_OUT,
  SaveOutcome.FAILED,
]);

interface NoticeView {
  Icon: NoticeIcon;
  text: string;
  warning: boolean;
}

function describeNotice(notice: NoticeContent, t: Messages): NoticeView {
  switch (notice.kind) {
    case NoticeKind.SAVE:
      return {
        Icon: SAVE_ICON[notice.outcome],
        text: t.notices.save[notice.outcome](
          notice.provider ? PROVIDER_NAME[notice.provider] : "",
        ),
        warning: WARNING_OUTCOMES.has(notice.outcome),
      };
    case NoticeKind.COPIED:
      return {
        Icon: ClipboardCheckFill,
        text: t.notices.copied[notice.copied],
        warning: false,
      };
    case NoticeKind.COPY_FAILED:
      return {
        Icon: ExclamationTriangleFill,
        text: t.notices.copyFailed,
        warning: true,
      };
    case NoticeKind.BLOCKS_COPIED:
      return {
        Icon: CheckCircleFill,
        text: t.notices.blocksCopied(
          notice.count,
          displayLabel(notice.tabLabel, t),
        ),
        warning: false,
      };
  }
}

/** A notice that stays until its work ends. */
function isBusy(notice: NoticeContent) {
  return (
    notice.kind === NoticeKind.SAVE && notice.outcome === SaveOutcome.SAVING
  );
}

export function Notice() {
  const t = useTranslation();
  const notice = useStore((state) => state.notice);
  const { dismissNotice: dismiss } = useStoreActions();
  const host = useContext(NoticeHostContext);

  const [shown, setShown] = useState(notice);
  const [closedByHand, setClosedByHand] = useState(false);
  if (notice && notice !== shown) {
    setShown(notice);
    setClosedByHand(false);
  }

  useEffect(() => {
    if (!notice || isBusy(notice)) {
      return;
    }

    const timer = window.setTimeout(
      () => dismiss(notice.id),
      NOTICE_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [notice, dismiss]);

  const view = shown && describeNotice(shown, t);
  const busy = shown !== null && isBusy(shown);

  const toast = (
    <div
      className={classNames(
        "notice",
        host && "is-hosted",
        busy && "is-busy",
        notice && "is-visible",
        closedByHand && "is-instant",
        view?.warning && "is-warning",
      )}
      role={AriaRole.STATUS}
      aria-live="polite"
    >
      {shown && view && (
        <>
          <view.Icon className={classNames("notice-icon", CssClass.ICON)} />
          <span className="notice-text" {...clippedTooltip(view.text)}>
            {view.text}
          </span>

          {!busy && (
            <button
              type={ButtonType.BUTTON}
              className="notice-close"
              {...tooltip(t.common.close)}
              aria-label={t.common.close}
              tabIndex={notice ? undefined : -1}
              onClick={() => {
                setClosedByHand(true);
                dismiss(shown.id);
              }}
            >
              <XIcon
                className={classNames(CssClass.ICON_SM, CssClass.ICON_BOLD)}
              />
            </button>
          )}

          {busy && <span className="notice-progress" aria-hidden={true} />}
        </>
      )}
    </div>
  );

  return host ? createPortal(toast, host) : toast;
}
