import { CssClass } from "@/common/constants/css";
import { IconButton } from "@/components/common/IconButton";
import { useLinkModeBodyClass } from "@/hooks/useBodyClasses";
import { useLinkActivation } from "@/hooks/useLinkActivation";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import { useState, type ReactNode } from "react";
import { ArrowCounterclockwise } from "react-bootstrap-icons";

import "./DocsDemo.css";

interface Props {
  children: ReactNode;
  onReset: () => void;
  className?: string;
}

export function DocsDemo({ children, onReset, className }: Props) {
  const t = useTranslation();
  const [spinning, setSpinning] = useState(false);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  useLinkActivation(root);
  useLinkModeBodyClass();

  const handleReset = () => {
    setSpinning(true);
    onReset();
  };

  return (
    <div ref={setRoot} className={classNames("docs-demo", className)}>
      <span className={classNames("docs-demo-label", CssClass.NO_USER_SELECT)}>
        {t.docs.demo.tryIt}
      </span>
      <IconButton
        className="docs-demo-reset"
        label={t.docs.demo.reset}
        onClick={handleReset}
      >
        <ArrowCounterclockwise
          className={classNames(CssClass.ICON, spinning && CssClass.ANIMATING)}
          onAnimationEnd={() => setSpinning(false)}
        />
      </IconButton>
      {children}
    </div>
  );
}
