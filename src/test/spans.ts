import type { ResolvedSpan } from "@/common/types";

/** `spans` without the chains they came through, for asserting nesting alone. */
export function nesting(
  spans: readonly ResolvedSpan[] = [],
): Omit<ResolvedSpan, "via">[] {
  return spans.map(({ via: _via, ...span }) => span);
}
