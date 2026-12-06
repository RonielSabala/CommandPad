import type { ReactNode } from "react";

import "./NoteLine.css";

interface Props {
  before?: ReactNode;
  after?: ReactNode;
  children: ReactNode;
}

/** A note's text with whatever sits beside it. */
export function NoteLine({ before, after, children }: Props) {
  if (!before && !after) {
    return children;
  }

  return (
    <div className="note-line">
      {before}
      {children}
      {after}
    </div>
  );
}
