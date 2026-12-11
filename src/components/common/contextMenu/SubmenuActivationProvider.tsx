import { useState, type ReactNode } from "react";

import { SubmenuActivationContext } from "./contextMenuActivation";

/** Keeps one submenu of a panel open at a time. */
export function SubmenuActivationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <SubmenuActivationContext.Provider value={{ activeId, setActiveId }}>
      {children}
    </SubmenuActivationContext.Provider>
  );
}
