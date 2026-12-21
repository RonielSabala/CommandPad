import { FuzzyScore } from "@/common/config";
import {
  anyOf,
  globalRegex,
  LETTER,
  LOWERCASE_LETTER,
  NUMBER,
  oneOrMore,
  unicodeRegex,
  UPPERCASE_LETTER,
  WHITESPACE,
} from "@/common/regex";

// Types

export interface TextRange {
  start: number;
  end: number;
}

export interface FuzzyMatch {
  score: number;
  /** Where the query's characters sit in the text. */
  ranges: readonly TextRange[];
}

// Constants

const WHITESPACE_RUN = globalRegex(oneOrMore(WHITESPACE));
const WORD_CHAR = unicodeRegex(anyOf(LETTER, NUMBER));
const UPPERCASE = unicodeRegex(UPPERCASE_LETTER);
const LOWERCASE = unicodeRegex(LOWERCASE_LETTER);

const NO_MATCH = -Infinity;
const NO_INDEX = -1;

export const EMPTY_RANGES: readonly TextRange[] = Object.freeze([]);

const EMPTY_MATCH: FuzzyMatch = Object.freeze({
  score: 0,
  ranges: EMPTY_RANGES,
});

// Utils

/** Each UTF-16 unit lowercased alone. */
function lowerUnits(text: string): string[] {
  const units: string[] = [];
  for (let index = 0; index < text.length; index++) {
    units.push(text[index].toLowerCase());
  }

  return units;
}

/** What matching `text[at]` with `typed` is worth on its own. */
function characterScore(text: string, at: number, typed: string): number {
  let score = FuzzyScore.MATCH;

  if (text[at] === typed) {
    score += FuzzyScore.SAME_CASE;
  }

  if (at === 0) {
    return score + FuzzyScore.START;
  }

  const before = text[at - 1];
  if (!WORD_CHAR.test(before)) {
    return score + FuzzyScore.WORD_START;
  }

  if (UPPERCASE.test(text[at]) && LOWERCASE.test(before)) {
    return score + FuzzyScore.CAMEL_CASE;
  }

  return score;
}

function toRanges(indices: readonly number[]): TextRange[] {
  const ranges: TextRange[] = [];

  for (const index of indices) {
    const last = ranges.at(-1);

    if (last?.end === index) {
      last.end++;
    } else {
      ranges.push({ start: index, end: index + 1 });
    }
  }

  return ranges;
}

/** Whether `typed` appears in `text` in order. */
function isSubsequence(typed: readonly string[], text: readonly string[]) {
  let row = 0;

  for (let column = 0; column < text.length && row < typed.length; column++) {
    if (text[column] === typed[row]) {
      row++;
    }
  }

  return row === typed.length;
}

/** The parts of `ranges` inside `[start, end)`, measured from `start`. */
export function rangesWithin(
  ranges: readonly TextRange[],
  start: number,
  end: number,
): TextRange[] {
  const within: TextRange[] = [];

  for (const range of ranges) {
    const from = Math.max(range.start, start);
    const to = Math.min(range.end, end);

    if (from < to) {
      within.push({ start: from - start, end: to - start });
    }
  }

  return within;
}

// Matching

/**
 * A function finding the best way `query`'s characters appear in a text in
 * order, ignoring case and the query's whitespace.
 */
export function fuzzyMatcher(
  query: string,
): (text: string) => FuzzyMatch | null {
  const typed = query.replace(WHITESPACE_RUN, "");
  const loweredTyped = lowerUnits(typed);
  const rows = typed.length;

  if (!rows) {
    return () => EMPTY_MATCH;
  }

  return (text) => {
    const columns = text.length;
    if (rows > columns) {
      return null;
    }

    const loweredText = lowerUnits(text);
    if (!isSubsequence(loweredTyped, loweredText)) {
      return null;
    }

    const scores = new Float64Array(rows * columns).fill(NO_MATCH);
    const previous = new Int32Array(rows * columns);
    const runs = new Int32Array(rows * columns);

    for (let row = 0; row < rows; row++) {
      const above = (row - 1) * columns;
      let gappedBest = NO_MATCH;
      let gappedAt = NO_INDEX;

      // Leave room for the characters still to match
      for (let column = row; column <= columns - rows + row; column++) {
        // The previous character matched at least two columns back
        if (row > 0 && column >= 2 && scores[above + column - 2] > gappedBest) {
          gappedBest = scores[above + column - 2];
          gappedAt = column - 2;
        }

        if (loweredText[column] !== loweredTyped[row]) {
          continue;
        }

        const own = characterScore(text, column, typed[row]);
        const cell = row * columns + column;

        if (row === 0) {
          scores[cell] = own;
          continue;
        }

        const adjacent = above + column - 1;
        const run = runs[adjacent] + 1;
        const joined = scores[adjacent] + run * FuzzyScore.CONSECUTIVE;
        const gapped = gappedBest - FuzzyScore.GAP;

        if (joined >= gapped) {
          scores[cell] = joined + own;
          previous[cell] = column - 1;
          runs[cell] = run;
        } else {
          scores[cell] = gapped + own;
          previous[cell] = gappedAt;
        }
      }
    }

    // The query is a subsequence, so some last cell holds a match
    const last = (rows - 1) * columns;
    let end = rows - 1;

    for (let column = rows; column < columns; column++) {
      if (scores[last + column] > scores[last + end]) {
        end = column;
      }
    }

    const indices: number[] = [];
    for (let row = rows - 1, column = end; row >= 0; row--) {
      indices.push(column);
      column = previous[row * columns + column];
    }

    const whole = rows === columns ? FuzzyScore.WHOLE : 0;
    return {
      score: scores[last + end] + whole,
      ranges: toRanges(indices.reverse()),
    };
  };
}
