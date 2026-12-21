import { getBlockSearchTexts } from "@/blocks";
import { ELLIPSIS, LibrarySearchConfig, LINE_BREAK } from "@/common/config";
import {
  SearchTargetKind,
  VariableEntryKind,
  type BlockType,
} from "@/common/enums";
import {
  anyOf,
  escapeLiteral,
  LETTER,
  lineSearchRegex,
  NUMBER,
  unicodeRegex,
  WHITESPACE,
} from "@/common/regex";
import type { LibraryRunbook, RunbookContent } from "@/common/types";

import type { TextRange } from "./fuzzy";
import { toVariableEntries } from "./variableSections";

// Types

export interface LibrarySearch {
  query: string;
  matchCase: boolean;
  wholeWord: boolean;
  regex: boolean;
}

export interface SearchPattern {
  regex: RegExp;
  wholeWord: boolean;
}

export type SearchTarget =
  | { kind: typeof SearchTargetKind.BLOCK; id: string; blockType: BlockType }
  | { kind: typeof SearchTargetKind.VARIABLE; id: string; isEnum: boolean }
  | { kind: typeof SearchTargetKind.SECTION; id: string };

/** One piece of text a runbook holds. */
export interface SearchField {
  target: SearchTarget;
  text: string;
  label?: string;
}

/** A line holding matches. */
export interface MatchedLine {
  key: string;
  target: SearchTarget;
  label?: string;
  text: string;
  ranges: TextRange[];
}

interface SearchableRunbook {
  runbook: LibraryRunbook;
  folders: readonly string[];
  fields: readonly SearchField[];
}

interface FieldMatches {
  lines: readonly MatchedLine[];
  count: number;
  truncated: boolean;
}

type FieldMatcher = (
  fields: readonly SearchField[],
  pattern: SearchPattern,
  limit: number,
) => FieldMatches;

interface RunbookMatches {
  runbook: LibraryRunbook;
  folders: readonly string[];
  lines: readonly MatchedLine[];
  count: number;
}

export interface LibrarySearchOutcome {
  runbooks: RunbookMatches[];
  count: number;
  truncated: boolean;
}

// Constants

const SPACE = unicodeRegex(WHITESPACE);
const WORD_CHAR = unicodeRegex(anyOf(LETTER, NUMBER, "_"));

export const EMPTY_LIBRARY_SEARCH: LibrarySearch = Object.freeze({
  query: "",
  matchCase: false,
  wholeWord: false,
  regex: false,
});

// Utils

const isWordChar = (char: string | undefined) =>
  char !== undefined && WORD_CHAR.test(char);

const isSpace = (char: string) => SPACE.test(char);

function isWholeWord(text: string, start: number, end: number): boolean {
  const opens = !isWordChar(text[start - 1]) || !isWordChar(text[start]);
  const closes = !isWordChar(text[end]) || !isWordChar(text[end - 1]);
  return opens && closes;
}

/** The search as a pattern. */
export function compileSearch({
  query,
  matchCase,
  wholeWord,
  regex,
}: LibrarySearch): SearchPattern | SyntaxError | null {
  if (!query) {
    return null;
  }

  try {
    return {
      regex: lineSearchRegex(regex ? query : escapeLiteral(query), !matchCase),
      wholeWord,
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return error;
    }

    throw error;
  }
}

/** Every match in `text`, at most `limit`. */
export function findMatches(
  text: string,
  { regex, wholeWord }: SearchPattern,
  limit: number,
): TextRange[] {
  const ranges: TextRange[] = [];
  regex.lastIndex = 0;

  let match: RegExpExecArray | null;
  while (ranges.length < limit && (match = regex.exec(text))) {
    const start = match.index;
    const end = start + match[0].length;

    if (end === start || (wholeWord && !isWholeWord(text, start, end))) {
      regex.lastIndex = start + 1;
      continue;
    }

    ranges.push({ start, end });
  }

  return ranges;
}

/** The text of `content`. */
export function searchFields(content: RunbookContent): SearchField[] {
  const fields: SearchField[] = [];
  const add = (field: SearchField) => {
    if (field.text) {
      fields.push(field);
    }
  };

  for (const block of content.blocks) {
    const target = {
      kind: SearchTargetKind.BLOCK,
      id: block.id,
      blockType: block.type,
    };

    for (const text of getBlockSearchTexts(block)) {
      add({ target, text });
    }
  }

  const { variables, variableSections } = content;

  for (const entry of toVariableEntries(variables, variableSections)) {
    if (entry.kind === VariableEntryKind.SECTION) {
      const { id, name } = entry.section;
      add({ target: { kind: SearchTargetKind.SECTION, id }, text: name });
      continue;
    }

    const { id, key, value, secret, options } = entry.variable;
    const target = { kind: SearchTargetKind.VARIABLE, id, isEnum: !!options };
    add({ target, text: key });

    // A secret is never shown
    for (const text of options ?? (secret ? [] : [value])) {
      add({ target, text, label: key });
    }
  }

  return fields;
}

/** `line` cut down around its first match. */
export function lineSnippet(
  line: string,
  ranges: readonly TextRange[],
): Pick<MatchedLine, "text" | "ranges"> {
  const { SNIPPET_LEAD, SNIPPET_MAX } = LibrarySearchConfig;
  const first = ranges[0]?.start ?? 0;
  const indent = line.length - line.trimStart().length;

  const cuts = first - indent > SNIPPET_LEAD;
  let from = cuts ? first - SNIPPET_LEAD : 0;

  while (from < first && isSpace(line[from])) {
    from++;
  }

  const prefix = cuts ? ELLIPSIS : "";
  const text = prefix + line.slice(from, from + SNIPPET_MAX).trimEnd();
  const shift = prefix.length - from;

  return {
    text,
    ranges: ranges
      .map(({ start, end }) => ({
        start: start + shift,
        end: Math.min(end + shift, text.length),
      }))
      .filter(({ start, end }) => start < end),
  };
}

/** Adds to `lines` the lines of `field` holding `ranges`. */
function addMatchedLines(
  lines: MatchedLine[],
  field: SearchField,
  fieldIndex: number,
  ranges: readonly TextRange[],
): void {
  const { text, target, label } = field;

  let lineStart = -1;
  let lineEnd = -1;
  let onLine: TextRange[] = [];

  const flush = () => {
    if (onLine.length > 0) {
      lines.push({
        key: `${target.id}:${fieldIndex}:${lineStart}`,
        target,
        label,
        ...lineSnippet(text.slice(lineStart, lineEnd), onLine),
      });
    }
  };

  for (const { start, end } of ranges) {
    if (start > lineEnd) {
      flush();
      lineStart = start === 0 ? 0 : text.lastIndexOf(LINE_BREAK, start - 1) + 1;

      const next = text.indexOf(LINE_BREAK, start);
      lineEnd = next < 0 ? text.length : next;
      onLine = [];
    }

    onLine.push({
      start: start - lineStart,
      end: Math.min(end, lineEnd) - lineStart,
    });
  }

  flush();
}

/** The matches of `pattern` in one runbook's fields, at most `limit`. */
export function matchFields(
  fields: readonly SearchField[],
  pattern: SearchPattern,
  limit: number,
): FieldMatches {
  const lines: MatchedLine[] = [];
  let count = 0;

  for (let index = 0; index < fields.length; index++) {
    const budget = limit - count;
    const ranges = findMatches(fields[index].text, pattern, budget + 1);

    const truncated = ranges.length > budget;
    if (truncated) {
      ranges.length = budget;
    }

    count += ranges.length;
    addMatchedLines(lines, fields[index], index, ranges);

    if (truncated) {
      return { lines, count, truncated };
    }
  }

  return { lines, count, truncated: false };
}

/** `matchFields`, giving back its last answer for the same fields and pattern. */
export function memoizedFieldMatcher(): FieldMatcher {
  const answers = new WeakMap<
    readonly SearchField[],
    { pattern: SearchPattern; matches: FieldMatches }
  >();

  return (fields, pattern, limit) => {
    const last = answers.get(fields);
    if (
      last?.pattern === pattern &&
      !last.matches.truncated &&
      last.matches.count <= limit
    ) {
      return last.matches;
    }

    const matches = matchFields(fields, pattern, limit);
    answers.set(fields, { pattern, matches });

    return matches;
  };
}

/** Every match of `pattern` in `runbooks`. */
export function searchLibrary(
  runbooks: readonly SearchableRunbook[],
  pattern: SearchPattern,
  limit: number = LibrarySearchConfig.MAX_MATCHES,
  match: FieldMatcher = matchFields,
): LibrarySearchOutcome {
  const found: RunbookMatches[] = [];
  let count = 0;

  for (const { runbook, folders, fields } of runbooks) {
    const {
      lines,
      count: matched,
      truncated,
    } = match(fields, pattern, limit - count);

    if (matched > 0) {
      found.push({ runbook, folders, lines, count: matched });
      count += matched;
    }

    if (truncated) {
      return { runbooks: found, count, truncated };
    }
  }

  return { runbooks: found, count, truncated: false };
}
