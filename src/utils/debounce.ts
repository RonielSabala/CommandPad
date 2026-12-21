// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Debounced<Args extends any[]> {
  (...args: Args): void;
  flush(): void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<Args extends any[]>(
  fn: (...args: Args) => void,
  ms: number,
): Debounced<Args> {
  let timer: ReturnType<typeof setTimeout>;
  let pending: Args | null = null;

  const flush = () => {
    clearTimeout(timer);

    if (pending) {
      const args = pending;
      pending = null;

      fn(...args);
    }
  };

  const debounced = (...args: Args): void => {
    pending = args;

    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  };

  return Object.assign(debounced, { flush });
}
