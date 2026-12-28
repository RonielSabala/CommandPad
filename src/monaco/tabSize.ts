import { CodeMetricProperty, TabWidth } from "@/common/editorConfig";

let tabSize: number = TabWidth.DEFAULT;

export function getTabSize(): number {
  return tabSize;
}

export function publishTabSize(size: number): void {
  tabSize = size;
  document.documentElement.style.setProperty(
    CodeMetricProperty.TAB_SIZE,
    `${size}`,
  );
}
