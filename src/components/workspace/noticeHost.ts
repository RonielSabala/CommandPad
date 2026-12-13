import { createContext } from "react";

/** The element a toast sits just above, in place of the window's bottom edge. */
export const NoticeHostContext = createContext<HTMLElement | null>(null);
