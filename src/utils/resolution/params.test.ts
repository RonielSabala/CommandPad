import { checkResolution, checkValues, partial } from "@/test";
import { describe, expect, it } from "vitest";

import { chainOperations, getTemplateParamNames, namedParams } from "./params";
import { splitReferenceBody } from "./token";

checkResolution("filling a template blank", {
  variables: {
    PROJECT: "projects/{;name}/src",
    GREETING: "Hi {;first} {;last}",
    NAME: "cp",
  },
  cases: [
    ["{PROJECT;name=cp}", "projects/cp/src"],
    ["{GREETING;first=Ada;last=Lovelace}", "Hi Ada Lovelace"],
    ["{PROJECT;name={NAME}}", "projects/cp/src"],
    ["{PROJECT; name = two words }", "projects/two words/src"],
    // An unfilled blank is a hole, not a failure
    ["{PROJECT}", partial("projects/{;name}/src")],
    ["{GREETING;first=Ada}", partial("Hi Ada {;last}")],
    // A transform over a value with a hole in it fails, showing the value
    ["{PROJECT|uppercase}", partial("{projects/{;name}/src|uppercase}")],
  ],
});

checkResolution("a blank declares its own default", {
  variables: {
    GREETING: "Hi {;name=Sam}",
    REPEATED: "{;a=1} {;a}",
    DISAGREE: "{;a=1} {;a=2}",
    BRANCH: "feature/{;name=none|kebabcase}",
    NESTED: "{;a} {;b={;a|uppercase}}",
    SELF: "{;a={;a}}",
    CHAINED: "{;a={;b=z}}",
  },
  cases: [
    ["{GREETING}", "Hi Sam"],
    ["{GREETING;name=Bob}", "Hi Bob"],
    ["{REPEATED}", "1 1"],
    ["{DISAGREE}", "1 1"],
    ["{BRANCH}", "feature/none"],
    ["{BRANCH;name=Add Login}", "feature/add-login"],
    ["{NESTED;a=hi}", "hi HI"],
    // A default that reads itself resolves to nothing
    ["{SELF}", partial("{;a={;a}}")],
    // A default's own blanks fall back on their defaults too
    ["{CHAINED}", "z"],
    ["{CHAINED;b=y}", "y"],
  ],
});

checkResolution("a blank carries operations of its own", {
  variables: {
    SHOUT: "x{;p|uppercase}y",
    CUT: "{;p|slice(0;2)}",
    NAMED: "{;p|key}",
  },
  cases: [
    ["{SHOUT;p=hello}", "xHELLOy"],
    ["{CUT;p=abcdef}", "ab"],
    ["{NAMED;p=ignored}", "NAMED"],
  ],
});

checkResolution("a blank's operation never reads a fill that holds a failure", {
  variables: {
    SHOUT: "x{;p|uppercase}y",
    HALF: "cp {missing}",
    TWO: "{;a}/{;p|uppercase}",
    DEFAULTED: "x{;p={HALF}|uppercase}y",
  },
  cases: [
    ["{SHOUT;p={HALF}}", partial("x{cp {missing}|uppercase}y")],
    ["{DEFAULTED}", partial("x{cp {missing}|uppercase}y")],
    ["{TWO;a=z;p={HALF}}", partial("z/{cp {missing}|uppercase}")],
  ],
});

checkResolution("filling a blank resolves what the fill produced", {
  variables: {
    TARGET: "projects/{;name}/src",
    OUTER: "{TARGET;name={;b_param}}",
    ESCAPED: String.raw`\{TARGET;name={;b_param}}`,
    HALF: "cp {missing}",
  },
  cases: [
    ["{OUTER;b_param=test}", "projects/test/src"],
    ["{ESCAPED;b_param=test}", "{TARGET;name=test}"],
    ["{TARGET;name={HALF}}", partial("projects/cp {missing}/src")],
  ],
});

checkResolution("a fill that reaches its own variable again is a loop", {
  variables: {
    PREFIXED: "x{;p={PREFIXED}}",
    BARE: "{;p={BARE}}",
    PING: "a{;p={PONG}}",
    PONG: "b{;q={PING}}",
    MISSES: "{;p={MISSING}}",
    FINE: "c{;p={OTHER}}",
    OTHER: "fine",
  },
  cases: [
    ["{PREFIXED}", partial("x{PREFIXED}")],
    ["{PREFIXED;p=ok}", "xok"],
    ["{BARE}", partial("{BARE}")],
    ["{PING}", partial("ab{PING}")],
    ["{PING|len}", partial("{ab{PING}|len}")],
    ["{MISSES}", partial("{MISSING}")],
    ["{MISSES|len}", partial("{{MISSING}|len}")],
    ["{FINE}", "cfine"],
  ],
});

checkResolution("only the variable that declares a blank can fill it", {
  variables: {
    TEMPLATE: "a {;x}",
    WRAPPED: "{TEMPLATE}",
    MIXED: "{TEMPLATE} {;y}",
    DEFAULTED: "{;x=d}",
    WRAPPED_DEFAULT: "{DEFAULTED}",
    FORWARDED: "{TEMPLATE;x={;y}}",
    SAME_NAME: "{TEMPLATE;x={;x}}",
    FORWARDED_DEFAULT: "{TEMPLATE;x={;y=d}}",
  },
  cases: [
    ["{TEMPLATE;x=z}", "a z"],
    ["{WRAPPED;x=z}", partial("a {;x}")],
    ["{WRAPPED}", partial("a {;x}")],
    ["{WRAPPED;x=z|len}", partial("{a {;x}|len}")],
    ["{MIXED;x=1;y=2}", partial("a {;x} 2")],
    ["{WRAPPED_DEFAULT;x=z}", "d"],
    ["{FORWARDED;y=z}", "a z"],
    ["{SAME_NAME;x=z}", "a z"],
    ["{FORWARDED_DEFAULT}", "a d"],
    ["{FORWARDED_DEFAULT;y=z}", "a z"],
  ],
});

checkResolution("a backslash makes a blank literal", {
  variables: {
    LITERAL: String.raw`a \{;b}`,
    VIA: "{LITERAL}",
    PLAIN: "a {;b}",
    MIXED: String.raw`\{;a} {;a}`,
  },
  cases: [
    ["{LITERAL}", "a {;b}"],
    ["{VIA}", "a {;b}"],
    ["{LITERAL;b=1}", "a {;b}"],
    ["{PLAIN;b=1}", "a 1"],
    ["{MIXED;a=1}", "{;a} 1"],
    ["{MIXED}", partial("{;a} {;a}")],
  ],
});

checkValues("an escaped blank keeps its backslash until a command reads it", {
  variables: {
    LITERAL: String.raw`a \{;b}`,
    VIA: "{LITERAL}",
  },
  expected: {
    LITERAL: String.raw`a \{;b}`,
    VIA: String.raw`a \{;b}`,
  },
});

checkValues("an operation never reads a blank that passes through", {
  variables: {
    PROJECT: "x{;p}y",
    SHOUT: "{;p|uppercase}",
    MEASURED: "{PROJECT|len}",
    LOUD: "{SHOUT;p={PROJECT}}",
    REPLACED: "{HOST|replace(o;{PROJECT})}",
    HOST: "host",
    FORWARDED: "{SHOUT;p={;q}}",
  },
  expected: {
    PROJECT: "x{;p}y",
    SHOUT: "{;p|uppercase}",
    MEASURED: "{x{;p}y|len}",
    LOUD: "{x{;p}y|uppercase}",
    REPLACED: "{HOST|replace(o;x{;p}y)}",
    HOST: "host",
    FORWARDED: "{SHOUT;p={;q}}",
  },
});

checkResolution(
  "a value's operation over a passing blank fails as in a command",
  {
    variables: {
      PROJECT: "x{;p}y",
      MEASURED: "{PROJECT|len}",
      FORWARDED: "{;q|uppercase}",
      LOUD: "{FORWARDED;q={;r}}",
      PICKED: "{|IF(true;{PROJECT};no)}",
    },
    cases: [
      ["{PICKED}", partial("x{;p}y")],
      ["{MEASURED}", partial("{x{;p}y|len}")],
      ["{MEASURED;p=z}", partial("{x{;p}y|len}")],
      ["{LOUD;r=z}", "Z"],
    ],
  },
);

checkValues("a blank stays a blank until something fills it", {
  variables: {
    PROJECT: "projects/{;name}/src",
    DEFAULTED: "Hi {;name=Sam}",
    VIA: "{DEFAULTED}",
  },
  expected: {
    PROJECT: "projects/{;name}/src",
    DEFAULTED: "Hi {;name=Sam}",
    VIA: "Hi Sam",
  },
});

describe("getTemplateParamNames", () => {
  it("is empty for a value with no blanks", () => {
    expect(getTemplateParamNames("plain text")).toEqual([]);
  });

  it("names every blank a value declares, once each", () => {
    expect(getTemplateParamNames("{;first} {;last} {;first}")).toEqual([
      "first",
      "last",
    ]);
  });

  it("names a blank that carries a default or operations", () => {
    expect(getTemplateParamNames("{;name=Sam|uppercase}")).toEqual(["name"]);
  });

  it("descends into a default, since that name is still fillable", () => {
    expect(getTemplateParamNames("{;b={;a|uppercase}}")).toEqual(["b", "a"]);
  });

  it("finds a blank sitting inside another reference's params", () => {
    expect(getTemplateParamNames("{LOG_DIR;service={;service}}/log")).toEqual([
      "service",
    ]);
  });

  it("ignores an escaped blank", () => {
    expect(getTemplateParamNames(String.raw`{;a} \{;b}`)).toEqual(["a"]);
  });

  it("ignores a brace group that is not a blank", () => {
    expect(getTemplateParamNames("awk '{;a;b}'")).toEqual([]);
  });
});

describe("namedParams", () => {
  const named = (raw: string) => namedParams(splitReferenceBody(raw));

  it("names every blank a param chunk writes, filled or not", () => {
    expect(named("HOST;env=prod; region ;zone=")).toEqual([
      "env",
      "region",
      "zone",
    ]);
  });

  it("reads past operations and inside no nested reference", () => {
    expect(named("HOST;a={X;b=1}|uppercase;c=2")).toEqual(["a", "c"]);
  });

  it("skips a chunk that names nothing", () => {
    expect(named("HOST;;=x")).toEqual([]);
  });
});

describe("chainOperations", () => {
  it.each([
    ["|slice(\n  0;\n  1\n)|len", ["slice(0;\n  1)", "len"]],
    ["|IF(\r\n\t{\r\n\tA\r\n\t|isempty}; a)", ["IF({A|isempty}; a)"]],
    ["|replace( ;-)|strip( x )", ["replace( ;-)", "strip( x )"]],
  ])("splits %j", (chain, operations) => {
    expect(chainOperations(chain)).toEqual(operations);
  });
});
