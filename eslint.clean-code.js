/** The machine-checked part of this project's clean code and clean architecture rules. Only ever tighten them. */

const MAX_FUNCTION_LINES = 20;
const MAX_COMPONENT_LINES = 60;
const MAX_PARAMETERS = 2;
const MAX_FILE_LINES = 300;
const PERMITTED_NUMBERS = [0, 1];

const EQUALITY = "/^[!=]==?$/";
const NULL = {
  // React's own refs start as null.
  selector: "Literal[raw='null']:not(CallExpression[callee.name='useRef'] > Literal), TSNullKeyword",
  message: "Use undefined or a special case, not null.",
};
const FLAG_ARGUMENT = {
  selector: ":function > Identifier[typeAnnotation.typeAnnotation.type='TSBooleanKeyword']",
  message: "A flag argument means the function does two things. Split it, or name the choice in an object.",
};
const RAW_STRING_COMPARISON = {
  selector:
    `BinaryExpression[operator=${EQUALITY}]:not([left.operator='typeof'])` +
    `:matches([left.type='Literal'][left.raw=/^["']/], [right.type='Literal'][right.raw=/^["']/])`,
  message: "Compare with a named constant, not raw text.",
};
const SWITCH = { selector: "SwitchStatement", message: "Use a lookup table or polymorphism." };
const DEFAULT_EXPORT = { selector: "ExportDefaultDeclaration", message: "Use a named export." };

const SHARED_BANS = [FLAG_ARGUMENT, RAW_STRING_COMPARISON, SWITCH, DEFAULT_EXPORT];

const lines = (max) => ["error", { max, skipBlankLines: true, skipComments: true }];

export const cleanCodeRules = {
  "max-lines": lines(MAX_FILE_LINES),
  "max-lines-per-function": lines(MAX_FUNCTION_LINES + 2),
  "max-params": ["error", MAX_PARAMETERS],
  "no-restricted-syntax": ["error", NULL, ...SHARED_BANS],
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-magic-numbers": [
    "error",
    { ignore: PERMITTED_NUMBERS, enforceConst: true, ignoreReadonlyClassProperties: true, ignoreEnums: true },
  ],
};

/** Files of named constants may work one constant out from another. */
export const constantsRules = { "@typescript-eslint/no-magic-numbers": "off" };

/** A component is mostly markup, which is measured more loosely than logic. */
export const componentRules = { "max-lines-per-function": lines(MAX_COMPONENT_LINES) };

/** SQL and browser APIs answer with null; the outer ring turns it into something better. */
export const infrastructureRules = { "no-restricted-syntax": ["error", ...SHARED_BANS] };

const onlyInward = (outerRings, message) => ({
  "no-restricted-imports": ["error", { patterns: [{ regex: outerRings, message }] }],
});

/** Source dependencies point inward: domain, then application, then adapters, then infrastructure and UI. */
export const ringRules = {
  domain: onlyInward(
    "/(application|adapters|infrastructure|ui|mobile|context)/|^[^.]",
    "The domain names nothing outside itself."
  ),
  application: onlyInward(
    "/(adapters|infrastructure|ui|mobile|context)/|^[^.]",
    "Use cases name only the domain and their own ports."
  ),
  adapters: onlyInward("/(infrastructure|ui|mobile)/", "Adapters do not know the frameworks around them."),
  ui: onlyInward("/infrastructure/", "Screens receive their services from main."),
};
