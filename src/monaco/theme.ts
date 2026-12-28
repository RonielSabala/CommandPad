import { CssClass } from "@/common/constants/css";
import { HtmlTag } from "@/common/constants/dom";
import {
  ColorToken,
  MonacoTheme,
  MonacoTokenScope,
} from "@/common/editorConfig";
import { Theme } from "@/common/enums";

import { monaco } from "./setup";

const HEX_RADIX = 16;
const HEX_DIGITS = 2;
const CHANNEL_MAX = 255;
const OPAQUE = 1;
const NUMBER_PATTERN = /[\d.]+/g;

let probe: HTMLElement | null = null;

/** Resolve a color token to literal hex, scaling alpha by `opacity`. */
function resolveColor(token: string, opacity: number = OPAQUE): string {
  if (!probe) {
    probe = document.createElement(HtmlTag.SPAN);
    probe.style.display = "none";
    document.body.appendChild(probe);
  }

  probe.style.color = `var(${token})`;

  const parts = getComputedStyle(probe).color.match(NUMBER_PATTERN) ?? [];
  const [red = 0, green = 0, blue = 0, alpha = OPAQUE] = parts.map(Number);

  return `#${[red, green, blue, alpha * opacity * CHANNEL_MAX]
    .map((channel) =>
      Math.round(channel).toString(HEX_RADIX).padStart(HEX_DIGITS, "0"),
    )
    .join("")}`;
}

function withTheme<T>(theme: Theme, read: () => T): T {
  const root = document.documentElement;
  const wasLight = root.classList.contains(CssClass.THEME_LIGHT);
  const wantLight = theme === Theme.LIGHT;

  if (wasLight === wantLight) {
    return read();
  }

  root.classList.toggle(CssClass.THEME_LIGHT, wantLight);
  try {
    return read();
  } finally {
    root.classList.toggle(CssClass.THEME_LIGHT, wasLight);
  }
}

function resolveThemeColors() {
  return {
    accent: resolveColor(ColorToken.ACCENT),
    accentDim: resolveColor(ColorToken.ACCENT_DIM),
    accentText: resolveColor(ColorToken.ACCENT_TEXT),
    border: resolveColor(ColorToken.BORDER),
    borderFocus: resolveColor(ColorToken.BORDER_FOCUS),
    constantText: resolveColor(ColorToken.CONSTANT_TEXT),
    danger: resolveColor(ColorToken.DANGER),
    diffInsertedLine: resolveColor(
      ColorToken.SUCCESS,
      MonacoTheme.DIFF_LINE_OPACITY,
    ),
    diffInsertedText: resolveColor(
      ColorToken.SUCCESS,
      MonacoTheme.DIFF_TEXT_OPACITY,
    ),
    diffRemovedLine: resolveColor(
      ColorToken.DANGER,
      MonacoTheme.DIFF_LINE_OPACITY,
    ),
    diffRemovedText: resolveColor(
      ColorToken.DANGER,
      MonacoTheme.DIFF_TEXT_OPACITY,
    ),
    flagText: resolveColor(ColorToken.FLAG_TEXT),
    scrollbarThumb: resolveColor(ColorToken.SCROLLBAR_THUMB),
    scrollbarThumbHover: resolveColor(ColorToken.SCROLLBAR_THUMB_HOVER),
    sliderIdle: resolveColor(
      ColorToken.MINIMAP_SLIDER,
      MonacoTheme.SLIDER_OPACITY,
    ),
    sliderHover: resolveColor(
      ColorToken.MINIMAP_SLIDER,
      MonacoTheme.SLIDER_HOVER_OPACITY,
    ),
    sliderActive: resolveColor(
      ColorToken.MINIMAP_SLIDER,
      MonacoTheme.SLIDER_ACTIVE_OPACITY,
    ),
    selection: resolveColor(ColorToken.SELECTION),
    success: resolveColor(ColorToken.SUCCESS),
    surface: resolveColor(ColorToken.SURFACE),
    surfaceAlt: resolveColor(ColorToken.SURFACE_ALT),
    textMuted: resolveColor(ColorToken.TEXT_MUTED),
    textMutedDim: resolveColor(
      ColorToken.TEXT_MUTED,
      MonacoTheme.GUIDE_DIM_OPACITY,
    ),
    textPrimary: resolveColor(ColorToken.TEXT_PRIMARY),
    textSecondary: resolveColor(ColorToken.TEXT_SECONDARY),
    warning: resolveColor(ColorToken.WARNING),
  };
}

function buildTheme(theme: Theme): monaco.editor.IStandaloneThemeData {
  const c = withTheme(theme, resolveThemeColors);
  const guideActive = c.textMuted;
  const guideDim = c.textMutedDim;

  return {
    base:
      theme === Theme.LIGHT ? MonacoTheme.BASE_LIGHT : MonacoTheme.BASE_DARK,
    inherit: true,
    rules: [
      { token: MonacoTokenScope.NUMBER, foreground: c.constantText },
      { token: MonacoTokenScope.CONSTANT, foreground: c.constantText },
      { token: MonacoTokenScope.KEYWORD, foreground: c.accentText },
      { token: MonacoTokenScope.TYPE, foreground: c.accentText },
      { token: MonacoTokenScope.TAG, foreground: c.accentText },
      { token: MonacoTokenScope.VARIABLE, foreground: c.success },
      { token: MonacoTokenScope.REGEXP, foreground: c.success },
      { token: MonacoTokenScope.ATTRIBUTE_NAME, foreground: c.flagText },
      { token: MonacoTokenScope.DELIMITER, foreground: c.textSecondary },
      {
        token: MonacoTokenScope.COMMENT,
        foreground: c.textMuted,
        fontStyle: MonacoTheme.ITALIC,
      },
      { token: MonacoTokenScope.JSON_KEY, foreground: c.accentText },
      { token: MonacoTokenScope.JSON_NUMBER, foreground: c.constantText },
      { token: MonacoTokenScope.JSON_KEYWORD, foreground: c.constantText },
      {
        token: MonacoTokenScope.SQL_STRING,
        foreground:
          theme === Theme.LIGHT
            ? MonacoTheme.BASE_STRING_LIGHT
            : MonacoTheme.BASE_STRING_DARK,
      },
      { token: MonacoTokenScope.SQL_PREDEFINED, foreground: c.accentText },
      { token: MonacoTokenScope.SQL_OPERATOR, foreground: c.accentText },
    ],
    colors: {
      "editor.background": MonacoTheme.TRANSPARENT,
      "editorGutter.background": MonacoTheme.TRANSPARENT,
      "minimap.background": c.surfaceAlt,

      "minimapSlider.background": c.sliderIdle,
      "minimapSlider.hoverBackground": c.sliderHover,
      "minimapSlider.activeBackground": c.sliderActive,

      "editor.foreground": c.textPrimary,
      "editor.placeholder.foreground": c.textMuted,
      "editorCursor.foreground": c.textPrimary,
      "editorLineNumber.foreground": c.textSecondary,
      "editorLineNumber.activeForeground": c.textPrimary,
      "editor.selectionBackground": c.selection,
      "editor.inactiveSelectionBackground": c.selection,
      "editor.selectionHighlightBackground": MonacoTheme.TRANSPARENT,

      "editorIndentGuide.background1": guideDim,
      "editorIndentGuide.activeBackground1": guideActive,
      "editorBracketPairGuide.background1": guideDim,
      "editorBracketPairGuide.background2": guideDim,
      "editorBracketPairGuide.background3": guideDim,
      "editorBracketPairGuide.background4": guideDim,
      "editorBracketPairGuide.background5": guideDim,
      "editorBracketPairGuide.background6": guideDim,
      "editorBracketPairGuide.activeBackground1": guideActive,
      "editorBracketPairGuide.activeBackground2": guideActive,
      "editorBracketPairGuide.activeBackground3": guideActive,
      "editorBracketPairGuide.activeBackground4": guideActive,
      "editorBracketPairGuide.activeBackground5": guideActive,
      "editorBracketPairGuide.activeBackground6": guideActive,

      "editor.hoverHighlightBackground": c.accentDim,
      "editorLink.activeForeground": c.accentText,

      "editorBracketMatch.background": MonacoTheme.TRANSPARENT,
      "editorBracketMatch.border": c.textMuted,
      "editorWhitespace.foreground": c.textMuted,
      "editorOverviewRuler.border": MonacoTheme.TRANSPARENT,

      "diffEditor.insertedLineBackground": c.diffInsertedLine,
      "diffEditor.insertedTextBackground": c.diffInsertedText,
      "diffEditor.removedLineBackground": c.diffRemovedLine,
      "diffEditor.removedTextBackground": c.diffRemovedText,
      "diffEditor.border": c.border,
      "diffEditor.diagonalFill": c.textMutedDim,
      "diffEditor.unchangedRegionBackground": c.surfaceAlt,
      "diffEditor.unchangedRegionForeground": c.textSecondary,

      "editorError.foreground": c.danger,
      "editorWarning.foreground": c.warning,

      focusBorder: c.borderFocus,
      "editorWidget.background": c.surface,
      "editorWidget.foreground": c.textPrimary,
      "editorWidget.border": c.border,
      "editorHoverWidget.background": c.surface,
      "editorHoverWidget.border": c.border,
      "editorHoverWidget.highlightForeground": c.accentText,
      "editorSuggestWidget.background": c.surface,
      "editorSuggestWidget.border": c.border,
      "editorSuggestWidget.foreground": c.textPrimary,
      "editorSuggestWidget.selectedBackground": c.accentDim,
      "editorSuggestWidget.selectedForeground": c.textPrimary,
      "editorSuggestWidget.selectedIconForeground": c.accent,
      "editorSuggestWidget.highlightForeground": c.accent,
      "editorSuggestWidget.focusHighlightForeground": c.accent,

      "menu.background": c.surface,
      "menu.foreground": c.textPrimary,
      "menu.border": c.border,
      "menu.selectionBackground": c.accentDim,
      "menu.selectionForeground": c.textPrimary,
      "menu.selectionBorder": MonacoTheme.TRANSPARENT,
      "menu.separatorBackground": c.border,

      "input.background": c.surfaceAlt,
      "input.foreground": c.textPrimary,
      "input.border": c.border,
      "scrollbarSlider.background": c.scrollbarThumb,
      "scrollbarSlider.hoverBackground": c.scrollbarThumbHover,
      "scrollbarSlider.activeBackground": c.scrollbarThumbHover,
    },
  };
}

export function monacoThemeName(theme: Theme): string {
  return theme === Theme.LIGHT ? MonacoTheme.LIGHT : MonacoTheme.DARK;
}

const defined = new Set<string>();

export function ensureMonacoTheme(theme: Theme): string {
  const name = monacoThemeName(theme);

  if (!defined.has(name)) {
    monaco.editor.defineTheme(name, buildTheme(theme));
    defined.add(name);
  }

  return name;
}

export function applyMonacoTheme(theme: Theme): void {
  monaco.editor.setTheme(ensureMonacoTheme(theme));
}
