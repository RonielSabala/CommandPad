import { MonacoSelector } from "@/common/constants/dom";
import { SignatureToken } from "@/common/enums";
import { signatureText, type SignaturePart } from "@/utils/operationSignature";

import { getOverflowWidgetsRoot } from "./layers";

/** What each signature handed to Monaco is made of. */
const written = new Map<string, readonly SignaturePart[]>();

/** The text of a signature. */
export function writeSignature(parts: readonly SignaturePart[]): string {
  const text = signatureText(parts);
  written.set(text, parts);

  return text;
}

function highlightSignature(
  element: Element,
  highlights: Record<SignatureToken, Highlight>,
): void {
  const parts = written.get(element.textContent);
  if (!parts) {
    return;
  }

  const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nextText = () => nodes.nextNode() as Text | null;

  let node = nextText();
  let at = 0;

  for (const { text, token } of parts) {
    if (at === node?.length) {
      node = nextText();
      at = 0;
    }

    if (!node) {
      return;
    }

    const startOffset = at;
    at += text.length;

    highlights[token].add(
      new StaticRange({
        startContainer: node,
        startOffset,
        endContainer: node,
        endOffset: at,
      }),
    );
  }
}

let colored = false;

/** Color the signatures in Monaco's widgets. */
export function colorSignatures(): void {
  if (colored || !("highlights" in CSS)) {
    return;
  }

  colored = true;

  const highlights = Object.fromEntries(
    Object.values(SignatureToken).map((token) => [token, new Highlight()]),
  ) as Record<SignatureToken, Highlight>;

  Object.entries(highlights).forEach(([token, highlight]) =>
    CSS.highlights.set(token, highlight),
  );

  const root = getOverflowWidgetsRoot();

  new MutationObserver(() => {
    Object.values(highlights).forEach((highlight) => highlight.clear());
    root
      .querySelectorAll(MonacoSelector.SIGNATURE)
      .forEach((element) => highlightSignature(element, highlights));
  }).observe(root, { childList: true, subtree: true });
}
