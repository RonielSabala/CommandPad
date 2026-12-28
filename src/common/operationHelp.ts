import { DocsSectionId } from "./constants/docs";
import type { OperationName } from "./variableSyntax";

interface OperationSample {
  variable?: { key: string; value: string };
  call: string;
  unnamed?: true;
}

interface OperationHelp {
  section: DocsSectionId;
  sample: OperationSample;
}

function on(key: string, value: string, call: string): OperationSample {
  return { variable: { key, value }, call };
}

function unnamed(
  call: string,
  variable?: OperationSample["variable"],
): OperationSample {
  return { call, variable, unnamed: true };
}

export const OPERATION_HELP: Record<OperationName, OperationHelp> = {
  slice: {
    section: DocsSectionId.VARIABLE_SLICING,
    sample: on("WORD", "notebook", "slice(0; 4)"),
  },
  len: {
    section: DocsSectionId.VARIABLE_LEN,
    sample: on("WORD", "hello", "len"),
  },
  count: {
    section: DocsSectionId.VARIABLE_COUNT,
    sample: on("WORD", "banana", "count(a)"),
  },
  key: {
    section: DocsSectionId.VARIABLE_KEY,
    sample: on("CITY", "Paris", "key"),
  },
  hash: {
    section: DocsSectionId.VARIABLE_HASH,
    sample: on("WORD", "hello", "hash"),
  },
  date: {
    section: DocsSectionId.VARIABLE_DATE,
    sample: unnamed("date(DD/MM/YYYY)"),
  },
  calc: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: unnamed("calc(10 + 5)"),
  },

  // Rounding
  round: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("PRICE", "4.76", "round(1)"),
  },
  floor: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("PRICE", "4.76", "floor(1)"),
  },
  ceil: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("PRICE", "4.71", "ceil(1)"),
  },

  // Case
  snakecase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "snakecase"),
  },
  kebabcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "kebabcase"),
  },
  camelcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "camelcase"),
  },
  pascalcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "pascalcase"),
  },
  capitalize: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "capitalize"),
  },
  title: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "title"),
  },
  lowercase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "GOOD MORNING", "lowercase"),
  },
  uppercase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "good morning", "uppercase"),
  },
  swapcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("GREETING", "Good Morning", "swapcase"),
  },

  // Ends
  strip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("WORD", '"hello"', 'strip(")'),
  },
  lstrip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("PRICE", "$25", "lstrip($)"),
  },
  rstrip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("FILE", "photo.jpg", "rstrip(.jpg)"),
  },
  fill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("WORD", "sale", "fill(★; 3)"),
  },
  lfill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("WORD", "sale", "lfill(★; 3)"),
  },
  rfill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("WORD", "sale", "rfill(★; 3)"),
  },
  just: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("WORD", "sale", "just(★; 8)"),
  },
  ljust: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("WORD", "sale", "ljust(★; 6)"),
  },
  rjust: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("NUMBER", "7", "rjust(0; 3)"),
  },

  // Parts
  replace: {
    section: DocsSectionId.VARIABLE_REPLACE,
    sample: on("PET", "black cat", "replace(cat;dog)"),
  },
  remove: {
    section: DocsSectionId.VARIABLE_REPLACE,
    sample: on("PHONE", "555-1234", "remove(-)"),
  },
  index: {
    section: DocsSectionId.VARIABLE_INSERT,
    sample: on("WORD", "hello", "index(o)"),
  },
  insert: {
    section: DocsSectionId.VARIABLE_INSERT,
    sample: on("PHONE", "5551234", "insert(-; 3)"),
  },

  // Questions
  isupper: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "HELLO", "isupper"),
  },
  islower: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "hello", "islower"),
  },
  istitle: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("GREETING", "Good Morning", "istitle"),
  },
  isnumeric: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("AMOUNT", "½", "isnumeric"),
  },
  isdigit: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("AGE", "25", "isdigit"),
  },
  isalnum: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("CODE", "abc123", "isalnum"),
  },
  isalpha: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "hello", "isalpha"),
  },
  isspace: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "hello", "isspace"),
  },
  isascii: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "café", "isascii"),
  },
  isempty: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "hello", "isempty"),
  },
  startswith: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "sunflower", "startswith(sun)"),
  },
  endswith: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "sunflower", "endswith(flower)"),
  },
  contains: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("WORD", "sunflower", "contains(flow)"),
  },

  // Logic
  AND: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("AND(true; false)"),
  },
  OR: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("OR(true; false)"),
  },
  XOR: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("XOR(true; true)"),
  },
  NOT: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("NOT(true)"),
  },
  EQUALS: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("EQUALS(hello; hello)"),
  },
  NOTEQUALS: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("NOTEQUALS(hello; goodbye)"),
  },
  EQUALSIGNORECASE: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("EQUALSIGNORECASE(hello; HELLO)"),
  },
  IF: {
    section: DocsSectionId.VARIABLE_CONDITIONAL,
    sample: unnamed("IF({RAINING}; umbrella; sunglasses)", {
      key: "RAINING",
      value: "true",
    }),
  },
};
