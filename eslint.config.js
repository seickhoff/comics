import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";
import { cleanCodeRules, componentRules, constantsRules, infrastructureRules, ringRules } from "./eslint.clean-code.js";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended, prettier],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      prettier: prettierPlugin,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "prettier/prettier": "error",
    },
  },
  {
    // The desktop screens from before these rules existed are not held to them yet.
    files: [
      "server/src/**/*.ts",
      "scripts/**/*.ts",
      "src/{account,collection,comics,covers,infrastructure,mobile,shared}/**/*.{ts,tsx}",
      "src/*.{ts,tsx}",
      "src/pages/Account.tsx",
    ],
    rules: cleanCodeRules,
  },
  { files: ["**/*.constants.ts"], rules: constantsRules },
  { files: ["src/{account,mobile}/**/*.tsx", "src/pages/Account.tsx"], rules: componentRules },
  { files: ["server/src/infrastructure/**/*.ts", "src/infrastructure/**/*.ts"], rules: infrastructureRules },
  { files: ["{server/,}src/*/domain/**/*.ts"], rules: ringRules.domain },
  { files: ["{server/,}src/*/application/**/*.ts"], rules: ringRules.application },
  { files: ["{server/,}src/*/adapters/**/*.{ts,tsx}"], rules: ringRules.adapters },
  { files: ["src/mobile/**/*.{ts,tsx}", "src/*/ui/**/*.{ts,tsx}"], rules: ringRules.ui }
);
