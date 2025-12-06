import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import turboPlugin from "eslint-plugin-turbo";
import tseslint from "typescript-eslint";
import onlyWarn from "eslint-plugin-only-warn";
import prettier from "eslint-plugin-prettier";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginImport from "eslint-plugin-import";
import globals from "globals";

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const config = [
  js.configs.recommended,
  eslintConfigPrettier,
  ...tseslint.configs.recommended,
  {
    ignores: ["dist/**", "build/**", "out/**"],
  },
  {
    languageOptions: {
      parser: tseslint.parser,
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      turbo: turboPlugin,
      onlyWarn,
      prettier,
      react: pluginReact,
      "react-hooks": pluginReactHooks,
      tseslint: tseslint.plugin,
      import: pluginImport,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      ...pluginReact.configs.flat.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/no-unused-prop-types": "error",
      "react/no-unescaped-entities": "off",
      "react/prop-types": "off",
      "tseslint/no-explicit-any": "error",
      "tseslint/explicit-function-return-type": "off",
      "import/first": "error",
      "import/no-duplicates": "error",
      "import/prefer-default-export": "off",
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
            "object",
            "type",
          ],
        },
      ],
      "prettier/prettier": ["error"],
    },
  },
];
