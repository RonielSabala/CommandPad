import { afterScrollRestore } from "./dom";

/**
 * Reports when a surface starts scrolling and when it has been still for
 * `idleMs`.
 */
export function trackScrollActivity(
  subscribe: (onScroll: () => void) => () => void,
  onChange: (scrolling: boolean) => void,
  idleMs: number,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const settle = () => {
    timer = undefined;
    onChange(false);
  };

  const onScroll = () => {
    if (timer === undefined) {
      onChange(true);
    } else {
      clearTimeout(timer);
    }

    timer = setTimeout(settle, idleMs);
  };

  let unsubscribe = afterScrollRestore(() => {
    unsubscribe = subscribe(onScroll);
  });

  return () => {
    unsubscribe();

    if (timer !== undefined) {
      clearTimeout(timer);
      settle();
    }
  };
}
