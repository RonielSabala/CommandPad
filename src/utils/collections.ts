/** A copy of `set` with `value` added when `member`, removed otherwise. */
export function withSetMember<T>(
  set: ReadonlySet<T>,
  value: T,
  member: boolean,
): Set<T> {
  const next = new Set(set);
  if (member) {
    next.add(value);
  } else {
    next.delete(value);
  }

  return next;
}

/** A copy of `set` without the members `dropped` has. */
export function withoutMembers<T>(
  set: ReadonlySet<T>,
  dropped: { has: (value: T) => boolean },
): Set<T> {
  return new Set([...set].filter((value) => !dropped.has(value)));
}

/** A copy of `record` without `key`. */
export function withoutKey<V>(
  record: Record<string, V>,
  key: string,
): Record<string, V> {
  const next = { ...record };
  delete next[key];
  return next;
}

/** Each item's 1-based position in `list`. */
export function positionsIn<T>(list: readonly T[]): Map<T, number> {
  return new Map(list.map((item, index) => [item, index + 1]));
}
