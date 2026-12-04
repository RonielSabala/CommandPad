import type { ResolvedSpan } from "@/common/types";
import {
  CallGroup,
  CallOperationRegex,
  CallSyntax,
} from "@/common/variableSyntax";

import { hasUnresolvedOutside, sliceSpans, spanAt } from "../spans";
import type { OperationDefinition, OperationTransform } from "./types";

/** The spans of the argument at `index`. */
export type ArgumentSpans = (index: number) => ResolvedSpan[];

/**
 * Builds the transform behind one spelling of a call, or returns `null` when the
 * arguments are malformed. An empty list means the call was written without arguments.
 */
export type CallBuilder = (
  args: readonly string[],
  argumentSpans: ArgumentSpans,
) => OperationTransform | null;

export interface CallOperationSpec {
  /** How many arguments the call takes. */
  arity: number;
  /**
   * The first argument handed back verbatim rather than read, so a reference
   * that did not resolve inside it is content. Left out, every argument is read
   * and one unresolved reference fails the call.
   */
  verbatimFrom?: number;
  /** Whether a leading negation mark may flip the answer. */
  negatable?: true;
  /** Whether it never reads the incoming value. */
  ignoresInput?: true;
  /** Every keyword the call answers to, mapped to what that spelling builds. */
  builders: Record<string, CallBuilder | undefined>;
}

/** One argument, and where it begins inside the arguments it was split from. */
interface CallArgument {
  text: string;
  start: number;
}

/**
 * Splits the arguments at each separator written in the call itself. One that a
 * reference resolved into (`written` says no) is content.
 */
export function splitArguments(
  raw: string,
  arity: number,
  written: (index: number) => boolean,
): CallArgument[] {
  const args: CallArgument[] = [];
  let start = 0;

  for (
    let i = raw.indexOf(CallSyntax.ARGUMENT_SEPARATOR);
    i !== -1 && args.length < arity - 1;
    i = raw.indexOf(CallSyntax.ARGUMENT_SEPARATOR, i + 1)
  ) {
    if (!written(i)) {
      continue;
    }

    args.push({ text: raw.slice(start, i), start });
    start = i + CallSyntax.ARGUMENT_SEPARATOR.length;
  }

  args.push({ text: raw.slice(start), start });
  return args;
}

export function defineCallOperation(
  spec: CallOperationSpec,
): OperationDefinition {
  return {
    keywords: Object.keys(spec.builders).map((keyword) => ({
      keyword,
      arity: spec.arity,
    })),
    negatable: spec.negatable,
    ignoresInput: spec.ignoresInput,
    parse: (operation) => {
      const groups = CallOperationRegex.exec(operation.text)?.groups;
      const build = groups && spec.builders[groups[CallGroup.KEYWORD]];
      if (!build) {
        return null;
      }

      const raw = groups[CallGroup.ARGUMENTS] ?? "";
      const rawLength = raw.length;

      const spans = operation.spans ?? [];
      const offset =
        operation.text.indexOf(CallSyntax.ARGUMENT_OPEN) +
        CallSyntax.ARGUMENT_OPEN.length;

      const args = raw
        ? splitArguments(
            raw,
            spec.arity,
            (index) => !spanAt(spans, offset + index)?.depth,
          )
        : [];

      const verbatimStart =
        spec.verbatimFrom === undefined
          ? rawLength
          : (args[spec.verbatimFrom]?.start ?? rawLength);

      if (
        hasUnresolvedOutside(spans, offset + verbatimStart, offset + rawLength)
      ) {
        return null;
      }

      const argumentSpans: ArgumentSpans = (index) => {
        const arg = args[index];
        return arg
          ? sliceSpans(
              spans,
              offset + arg.start,
              offset + arg.start + arg.text.length,
            )
          : [];
      };

      return build(
        args.map((arg) => arg.text),
        argumentSpans,
      );
    },
  };
}
