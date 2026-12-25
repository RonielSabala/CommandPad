import { charFlagTable } from "./charFlags";
import {
  ANY,
  DIGIT,
  ESCAPE,
  ESCAPE_CHAR,
  NEW_LINE,
  NON_WHITESPACE,
  WHITESPACE,
  after,
  anchored,
  anyOf,
  atEnd,
  atStart,
  before,
  dotAllRegex,
  either,
  escapeSyntax,
  globalRegex,
  group,
  named,
  noneOf,
  notAfter,
  oneOrMore,
  optional,
  sequence,
  zeroOrMore,
} from "./regex";

// References

export const VariableSyntax = {
  BRACE_OPEN: "{",
  BRACE_CLOSE: "}",
  PARAM_SEPARATOR: ";",
  PARAM_ASSIGNMENT: "=",
  OPERATION_SEPARATOR: "|",
  COPY_SUFFIX: "_COPY",
} as const;

const Ref = escapeSyntax(VariableSyntax);

export const ESCAPED_BRACE_OPEN = `${ESCAPE_CHAR}${VariableSyntax.BRACE_OPEN}`;

export const EscapedBraceOpenRegex = globalRegex(
  sequence(ESCAPE, Ref.BRACE_OPEN),
);

export const CopySuffixRegex = new RegExp(
  atEnd(sequence(Ref.COPY_SUFFIX, zeroOrMore(DIGIT))),
);

// Calls

export const CallSyntax = {
  ARGUMENT_OPEN: "(",
  ARGUMENT_CLOSE: ")",
  ARGUMENT_SEPARATOR: ";",
  VARIADIC: Number.POSITIVE_INFINITY,
} as const;

// Character classes

/** One bit per character splitting a reference body. */
export const SyntaxChar = {
  BRACE_OPEN: 1 << 0,
  BRACE_CLOSE: 1 << 1,
  PARAM_SEPARATOR: 1 << 2,
  OPERATION_SEPARATOR: 1 << 3,
  ARGUMENT_OPEN: 1 << 4,
  ARGUMENT_CLOSE: 1 << 5,
} as const;

export const SYNTAX_CHAR_FLAGS = charFlagTable([
  [VariableSyntax.BRACE_OPEN, SyntaxChar.BRACE_OPEN],
  [VariableSyntax.BRACE_CLOSE, SyntaxChar.BRACE_CLOSE],
  [VariableSyntax.PARAM_SEPARATOR, SyntaxChar.PARAM_SEPARATOR],
  [VariableSyntax.OPERATION_SEPARATOR, SyntaxChar.OPERATION_SEPARATOR],
  [CallSyntax.ARGUMENT_OPEN, SyntaxChar.ARGUMENT_OPEN],
  [CallSyntax.ARGUMENT_CLOSE, SyntaxChar.ARGUMENT_CLOSE],
]);

export const CallGroup = {
  KEYWORD: "keyword",
  ARGUMENTS: "args",
} as const;

const Call = escapeSyntax(CallSyntax);

const OPERATION_KEYWORD = named(
  CallGroup.KEYWORD,
  oneOrMore(noneOf(Call.ARGUMENT_OPEN, Call.ARGUMENT_CLOSE, WHITESPACE)),
);

export const OperationKeywordRegex = new RegExp(
  atStart(sequence(zeroOrMore(WHITESPACE), OPERATION_KEYWORD)),
);

/** One `keyword(a;b;c)` call. */
export const CallOperationRegex = dotAllRegex(
  anchored(
    sequence(
      zeroOrMore(WHITESPACE),
      OPERATION_KEYWORD,
      zeroOrMore(WHITESPACE),
      optional(
        group(
          sequence(
            Call.ARGUMENT_OPEN,
            named(CallGroup.ARGUMENTS, zeroOrMore(ANY)),
            Call.ARGUMENT_CLOSE,
          ),
        ),
      ),
      zeroOrMore(WHITESPACE),
    ),
  ),
);

const BROKEN_LINE = sequence(
  notAfter(WHITESPACE),
  zeroOrMore(noneOf(NON_WHITESPACE, NEW_LINE)),
  NEW_LINE,
  zeroOrMore(WHITESPACE),
);

/** A line break beside the syntax it lays out. */
export const LayoutBreakRegex = globalRegex(
  either(
    sequence(
      after(anyOf(Call.ARGUMENT_OPEN, Ref.BRACE_OPEN, Ref.OPERATION_SEPARATOR)),
      BROKEN_LINE,
    ),
    sequence(
      BROKEN_LINE,
      before(
        anyOf(
          Call.ARGUMENT_CLOSE,
          Call.ARGUMENT_SEPARATOR,
          Ref.BRACE_CLOSE,
          Ref.OPERATION_SEPARATOR,
        ),
      ),
    ),
  ),
);

// Booleans and negation

export const BooleanSyntax = {
  TRUE: "true",
  FALSE: "false",
  TRUE_ALT: "1",
  FALSE_ALT: "0",
  NEGATE: "!",
} as const;

const Bool = escapeSyntax(BooleanSyntax);

export const NegationPrefixRegex = new RegExp(
  atStart(sequence(zeroOrMore(WHITESPACE), Bool.NEGATE)),
);

// Operations without arguments

export const OperationSyntax = {
  LEN: "len",
  KEY: "key",
  HASH: "hash",
} as const;

const Operation = escapeSyntax(OperationSyntax);

export const LenOperationRegex = new RegExp(anchored(Operation.LEN));

export const KeyOperationRegex = new RegExp(anchored(Operation.KEY));

export const HashOperationRegex = new RegExp(anchored(Operation.HASH));

// Text operations

export const SliceSyntax = {
  KEYWORD: "slice",
  ARITY: 3,
  DEFAULT_STEP: 1,
} as const;

export const CountSyntax = {
  KEYWORD: "count",
  ARITY: 1,
} as const;

export const CaseSyntax = {
  SNAKE: "snakecase",
  KEBAB: "kebabcase",
  CAMEL: "camelcase",
  PASCAL: "pascalcase",
  CAPITALIZE: "capitalize",
  TITLE: "title",
  LOWER: "lowercase",
  UPPER: "uppercase",
  SWAP: "swapcase",
} as const;

export const StripSyntax = {
  BOTH: "strip",
  LEFT: "lstrip",
  RIGHT: "rstrip",
  ARITY: 1,
} as const;

export const FillSyntax = {
  BOTH: "fill",
  LEFT: "lfill",
  RIGHT: "rfill",
  ARITY: 2,
  MAX_TIMES: 10000,
} as const;

export const JustSyntax = {
  CENTER: "just",
  LEFT: "ljust",
  RIGHT: "rjust",
  ARITY: 2,
  MAX_WIDTH: 10000,
} as const;

export const ReplaceSyntax = {
  KEYWORD: "replace",
  ARITY: 2,
} as const;

export const RemoveSyntax = {
  KEYWORD: "remove",
  ARITY: 1,
} as const;

export const IndexSyntax = {
  KEYWORD: "index",
  ARITY: 1,
} as const;

export const InsertSyntax = {
  KEYWORD: "insert",
  ARITY: 2,
} as const;

// Dates

export const DateSyntax = {
  KEYWORD: "date",
  ARITY: 1,
  DEFAULT_FORMAT: "YYYY-MM-DD",
  PAD_LENGTH: 2,
  PAD_CHAR: "0",
} as const;

export const DateToken = {
  YEAR: "YYYY",
  YEAR_SHORT: "YY",
  MONTH: "MM",
  DAY: "DD",
  HOUR: "HH",
  MINUTE: "mm",
  SECOND: "ss",
} as const;

const DateTok = escapeSyntax(DateToken);

export const DateTokenRegex = globalRegex(
  either(
    DateTok.YEAR,
    DateTok.YEAR_SHORT,
    DateTok.MONTH,
    DateTok.DAY,
    DateTok.HOUR,
    DateTok.MINUTE,
    DateTok.SECOND,
  ),
);

// Arithmetic

export const CalcSyntax = {
  KEYWORD: "calc",
  ARITY: 1,
  PLUS: "+",
  MINUS: "-",
  MULTIPLY: "*",
  DIVIDE: "/",
  MODULO: "%",
  GROUP_OPEN: "(",
  GROUP_CLOSE: ")",
  DECIMAL_POINT: ".",
  EXPONENT: "e",
  EXPONENT_ALT: "E",
  PRECISION: 12,
} as const;

export const CalcGroup = {
  NUMBER: "number",
  SYMBOL: "symbol",
  SPACE: "space",
  INVALID: "invalid",
} as const;

const Calc = escapeSyntax(CalcSyntax);

const CALC_NUMBER = sequence(
  oneOrMore(DIGIT),
  optional(group(sequence(Calc.DECIMAL_POINT, oneOrMore(DIGIT)))),
  optional(
    group(
      sequence(
        anyOf(Calc.EXPONENT, Calc.EXPONENT_ALT),
        optional(anyOf(Calc.PLUS, Calc.MINUS)),
        oneOrMore(DIGIT),
      ),
    ),
  ),
);

export const CalcTokenRegex = globalRegex(
  either(
    named(CalcGroup.NUMBER, CALC_NUMBER),
    named(
      CalcGroup.SYMBOL,
      anyOf(
        Calc.PLUS,
        Calc.MULTIPLY,
        Calc.DIVIDE,
        Calc.MODULO,
        Calc.GROUP_OPEN,
        Calc.GROUP_CLOSE,
        Calc.MINUS,
      ),
    ),
    named(CalcGroup.SPACE, oneOrMore(WHITESPACE)),
    named(CalcGroup.INVALID, ANY),
  ),
);

export const NumberValueRegex = new RegExp(
  anchored(sequence(optional(anyOf(Calc.PLUS, Calc.MINUS)), CALC_NUMBER)),
);

export const RoundSyntax = {
  ROUND: "round",
  FLOOR: "floor",
  CEIL: "ceil",
  ARITY: 1,
  DEFAULT_DIGITS: 0,
  MAX_DIGITS: 12,
} as const;

// Predicates

export const TestSyntax = {
  IS_UPPER: "isupper",
  IS_LOWER: "islower",
  IS_TITLE: "istitle",
  IS_NUMERIC: "isnumeric",
  IS_DIGIT: "isdigit",
  IS_ALNUM: "isalnum",
  IS_ALPHA: "isalpha",
  IS_SPACE: "isspace",
  IS_ASCII: "isascii",
  IS_EMPTY: "isempty",
} as const;

export const MatchSyntax = {
  STARTS_WITH: "startswith",
  ENDS_WITH: "endswith",
  CONTAINS: "contains",
  ARITY: CallSyntax.VARIADIC,
} as const;

// Logic and conditions

export const LogicSyntax = {
  AND: "AND",
  OR: "OR",
  XOR: "XOR",
  NOT: "NOT",
  NOT_ARITY: 1,
  ARITY: CallSyntax.VARIADIC,
} as const;

export const CompareSyntax = {
  EQUALS: "EQUALS",
  NOT_EQUALS: "NOTEQUALS",
  EQUALS_IGNORE_CASE: "EQUALSIGNORECASE",
  ARITY: 2,
} as const;

export const IfSyntax = {
  KEYWORD: "IF",
  ARITY: 3,
} as const;

// Names

/** The keyword of every operation. */
export type OperationName =
  | (typeof OperationSyntax)[keyof typeof OperationSyntax]
  | (typeof CaseSyntax)[keyof typeof CaseSyntax]
  | (typeof TestSyntax)[keyof typeof TestSyntax]
  | typeof SliceSyntax.KEYWORD
  | typeof CountSyntax.KEYWORD
  | (typeof StripSyntax)["BOTH" | "LEFT" | "RIGHT"]
  | (typeof FillSyntax)["BOTH" | "LEFT" | "RIGHT"]
  | (typeof JustSyntax)["CENTER" | "LEFT" | "RIGHT"]
  | typeof ReplaceSyntax.KEYWORD
  | typeof RemoveSyntax.KEYWORD
  | typeof IndexSyntax.KEYWORD
  | typeof InsertSyntax.KEYWORD
  | typeof DateSyntax.KEYWORD
  | typeof CalcSyntax.KEYWORD
  | (typeof RoundSyntax)["ROUND" | "FLOOR" | "CEIL"]
  | (typeof MatchSyntax)["STARTS_WITH" | "ENDS_WITH" | "CONTAINS"]
  | (typeof LogicSyntax)["AND" | "OR" | "XOR" | "NOT"]
  | (typeof CompareSyntax)["EQUALS" | "NOT_EQUALS" | "EQUALS_IGNORE_CASE"]
  | typeof IfSyntax.KEYWORD;
