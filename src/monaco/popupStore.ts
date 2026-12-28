export function createPopupStore<T>() {
  let shown: T | null = null;
  const listeners = new Set<() => void>();

  return {
    get: (): T | null => shown,

    show(next: T | null): void {
      shown = next;
      listeners.forEach((listener) => listener());
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
