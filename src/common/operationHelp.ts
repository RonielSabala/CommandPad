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

const PRODUCTION = { key: "STAGE", value: "production" };

export const OPERATION_HELP: Record<OperationName, OperationHelp> = {
  slice: {
    section: DocsSectionId.VARIABLE_SLICING,
    sample: on("CODE", "a1b2c3d4", "slice(0; 6; 2)"),
  },
  len: {
    section: DocsSectionId.VARIABLE_LEN,
    sample: on("BRANCH", "main", "len"),
  },
  count: {
    section: DocsSectionId.VARIABLE_COUNT,
    sample: on("FOLDER", "/var/log/nginx", "count(/)"),
  },
  key: {
    section: DocsSectionId.VARIABLE_KEY,
    sample: on("REGION", "eu-west", "key"),
  },
  hash: {
    section: DocsSectionId.VARIABLE_HASH,
    sample: on("VERSION", "1.4.2", "hash"),
  },
  date: {
    section: DocsSectionId.VARIABLE_DATE,
    sample: unnamed("date(DD/MM/YYYY)"),
  },
  calc: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: unnamed("calc({MINUTES} * 60)", { key: "MINUTES", value: "5" }),
  },

  // Rounding
  round: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("LOAD", "2.718", "round(1)"),
  },
  floor: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("LOAD", "2.79", "floor(1)"),
  },
  ceil: {
    section: DocsSectionId.VARIABLE_CALC,
    sample: on("LOAD", "2.71", "ceil(1)"),
  },

  // Case
  snakecase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "snakecase"),
  },
  kebabcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "kebabcase"),
  },
  camelcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "camelcase"),
  },
  pascalcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "pascalcase"),
  },
  capitalize: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "capitalize"),
  },
  title: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "title"),
  },
  lowercase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "User Login", "lowercase"),
  },
  uppercase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "user login", "uppercase"),
  },
  swapcase: {
    section: DocsSectionId.VARIABLE_CASE,
    sample: on("NAME", "User Login", "swapcase"),
  },

  // Ends
  strip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("TITLE", '"draft"', 'strip(")'),
  },
  lstrip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("VERSION", "v1.4.2", "lstrip(v)"),
  },
  rstrip: {
    section: DocsSectionId.VARIABLE_STRIP,
    sample: on("FILE", "backup.zip", "rstrip(.zip)"),
  },
  fill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("TITLE", "Deploy", "fill(~; 3)"),
  },
  lfill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("TITLE", "Deploy", "lfill(~; 3)"),
  },
  rfill: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("TITLE", "Deploy", "rfill(~; 3)"),
  },
  just: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("SERVICE", "api", "just(~; 9)"),
  },
  ljust: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("SERVICE", "api", "ljust(~; 9)"),
  },
  rjust: {
    section: DocsSectionId.VARIABLE_FILL,
    sample: on("TICKET", "42", "rjust(0; 5)"),
  },

  // Parts
  replace: {
    section: DocsSectionId.VARIABLE_REPLACE,
    sample: on("BRANCH", "fix/login/form", "replace(/;-)"),
  },
  remove: {
    section: DocsSectionId.VARIABLE_REPLACE,
    sample: on("SIZE", "1,250,000", "remove(,)"),
  },
  index: {
    section: DocsSectionId.VARIABLE_INSERT,
    sample: on("FILE", "backup.zip", "index(.)"),
  },
  insert: {
    section: DocsSectionId.VARIABLE_INSERT,
    sample: on("FILE", "backup.zip", "insert(-old; 6)"),
  },

  // Questions
  isupper: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("REGION", "EU-WEST", "isupper"),
  },
  islower: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("REGION", "eu-west", "islower"),
  },
  istitle: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("NAME", "User Login", "istitle"),
  },
  isnumeric: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("RATIO", "½", "isnumeric"),
  },
  isdigit: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("PORT", "8080", "isdigit"),
  },
  isalnum: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("CODE", "a1b2c3d4", "isalnum"),
  },
  isalpha: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("CODE", "a1b2c3d4", "isalpha"),
  },
  isspace: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("NAME", "user login", "isspace"),
  },
  isascii: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("CITY", "Málaga", "isascii"),
  },
  isempty: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("BRANCH", "main", "isempty"),
  },
  startswith: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("BRANCH", "hotfix/login", "startswith(release/; hotfix/)"),
  },
  endswith: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("FILE", "photo.png", "endswith(.jpg; .png)"),
  },
  contains: {
    section: DocsSectionId.VARIABLE_BOOLEAN,
    sample: on("BRANCH", "hotfix/login", "contains(login; signup)"),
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
    sample: unnamed("EQUALS({STAGE}; production)", PRODUCTION),
  },
  NOTEQUALS: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("NOTEQUALS({STAGE}; staging)", PRODUCTION),
  },
  EQUALSIGNORECASE: {
    section: DocsSectionId.VARIABLE_LOGIC,
    sample: unnamed("EQUALSIGNORECASE({STAGE}; Production)", PRODUCTION),
  },
  IF: {
    section: DocsSectionId.VARIABLE_CONDITIONAL,
    sample: unnamed("IF({DEBUG}; verbose; quiet)", {
      key: "DEBUG",
      value: "true",
    }),
  },
};
