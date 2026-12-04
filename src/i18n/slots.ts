export const MessageSlot = {
  PROVIDER: "{provider}",
  LABEL: "{label}",
  PROBLEMS: "{problems}",
  BLOCKS: "{blocks}",
} as const;
export type MessageSlot = (typeof MessageSlot)[keyof typeof MessageSlot];

export function splitAtSlot(
  message: string,
  slot: MessageSlot,
): [before: string, after: string] {
  const index = message.indexOf(slot);
  if (index < 0) {
    return [message, ""];
  }

  return [message.slice(0, index), message.slice(index + slot.length)];
}

export interface SlotPiece<S extends MessageSlot> {
  slot: S;
}

/** Splits a message at every occurrence of the given slots. */
export function splitAtSlots<S extends MessageSlot>(
  message: string,
  slots: readonly S[],
): (string | SlotPiece<S>)[] {
  const pieces: (string | SlotPiece<S>)[] = [];
  const next = slots.map((slot) => message.indexOf(slot));
  let from = 0;

  for (;;) {
    let first = -1;
    next.forEach((index, at) => {
      if (index >= 0 && (first < 0 || index < next[first])) {
        first = at;
      }
    });

    if (first < 0) {
      break;
    }

    const slot = slots[first];
    const index = next[first];
    if (index > from) {
      pieces.push(message.slice(from, index));
    }

    pieces.push({ slot });
    from = index + slot.length;
    next[first] = message.indexOf(slot, from);
  }

  if (from < message.length) {
    pieces.push(message.slice(from));
  }

  return pieces;
}
