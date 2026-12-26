// Finds mistakes and keeps the parts in sdd.yaml apart. Layout of the code is left alone.

import js from "@eslint/js";
import globals from "globals";

/** Forbids imports from the folders named, wherever the file is. */
const apartFrom = (...folders) => ({
  "no-restricted-imports": [
    "error",
    { patterns: [{ regex: `^(\\.\\.?/)+(${folders.join("|")})(/|$)`, message: "The parts stay apart (CONSTITUTION-04). See docs/ARCHITECTURE.md." }] },
  ],
});

export default [
  { ignores: ["dist/", "plates/", "node_modules/", "coverage/"] },
  js.configs.recommended,
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  {
    rules: {
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
    },
  },
  { files: ["**/*.mjs"], languageOptions: { globals: globals.node } },
  { files: ["src/**"], rules: apartFrom("engrave", "test") },
  { files: ["engrave/**"], rules: apartFrom("test") },
  // Every object starts from the same box of tools and uses what it needs.
  { files: ["engrave/objects/**"], rules: { "no-unused-vars": "off" } },
];
