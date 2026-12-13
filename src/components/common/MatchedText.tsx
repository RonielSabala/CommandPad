import type { TextRange } from "@/utils/fuzzy";
import type { ReactNode } from "react";

interface Props {
  text: string;
  ranges: readonly TextRange[];
}

/** `text` with the parts a search matched in bold. */
export function MatchedText({ text, ranges }: Props) {
  const parts: ReactNode[] = [];
  let shown = 0;

  for (const { start, end } of ranges) {
    parts.push(
      text.slice(shown, start),
      <strong key={start}>{text.slice(start, end)}</strong>,
    );

    shown = end;
  }

  parts.push(text.slice(shown));
  return parts;
}
