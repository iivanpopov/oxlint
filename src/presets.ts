import type { DummyRuleMap, ExternalPluginEntry } from "./types"

export const DEFAULT_IGNORE_PATTERNS = ["**/dist/**", "**/generated/**"] as const

export const DEFAULT_CONFIG_FILES = [
  "**/*.config.{js,mjs,cjs,ts,mts,cts}",
  "**/*.d.{ts,mts,cts}",
] as const

export const DEFAULT_TEST_FILES = [
  "**/*.{test,spec,browser}.{js,jsx,ts,tsx}",
  "**/test/**/*.{js,jsx,ts,tsx}",
  "**/tests/**/*.{js,jsx,ts,tsx}",
] as const

export const SVELTE_IGNORE_PATTERNS = ["**/.svelte-kit/**", "**/.svelte-check/**"] as const

export const SVELTE_DEFAULT_EXPORT_FILES = ["**/*.svelte"] as const

export const NEXTJS_IGNORE_PATTERNS = ["**/.next/**"] as const

export const NEXTJS_DEFAULT_EXPORT_FILES = [
  "**/app/**/{page,layout,loading,error,global-error,not-found,template,default,middleware,proxy}.{js,jsx,ts,tsx}",
  "**/pages/**/*.{js,jsx,ts,tsx}",
] as const

export const NEXTJS_ALLOWED_EXPORT_NAMES = [
  "metadata",
  "generateMetadata",
  "viewport",
  "generateViewport",
  "generateStaticParams",
  "dynamic",
  "revalidate",
  "runtime",
  "preferredRegion",
  "maxDuration",
] as const

export const VUE_DEFAULT_EXPORT_FILES = ["**/*.vue"] as const

export const TANSTACK_ROUTER_IGNORE_PATTERNS = [
  "**/routeTree.gen.ts",
  "**/route-tree.gen.ts",
] as const

export const TANSTACK_ROUTER_ROUTE_FILES = [
  "**/routes/**/*.{ts,tsx}",
  "**/app/**/*.{ts,tsx}",
] as const

export const TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES = [
  "**/_/**",
  "**/-components/**",
  "**/components/**",
] as const

export const TANSTACK_ROUTER_ALLOWED_EXPORT_NAMES = ["Route"] as const

export const IIVANPOPOV_PLUGIN: ExternalPluginEntry = {
  name: "iivanpopov",
  specifier: "@iivanpopov/oxlint/plugin",
}

export const IIVANPOPOV_RULES: DummyRuleMap = {
  "iivanpopov/query-naming": "error",
  "iivanpopov/no-query-destructuring": "error",
}

export const VITE_PLUS_PLUGIN: ExternalPluginEntry = {
  name: "vite-plus",
  specifier: "vite-plus/oxlint-plugin",
}

export const BASE_RULES: DummyRuleMap = {
  "no-unused-vars": [
    "error",
    {
      argsIgnorePattern: "^_",
      varsIgnorePattern: "^_",
      caughtErrorsIgnorePattern: "^_",
      destructuredArrayIgnorePattern: "^_",
      ignoreRestSiblings: true,
    },
  ],
  "accessor-pairs": "error",
  "array-callback-return": "error",
  eqeqeq: ["error", "always"],
  "grouped-accessor-pairs": "error",
  "no-alert": "error",
  "no-array-constructor": "error",
  "no-case-declarations": "error",
  "no-constructor-return": "error",
  "no-div-regex": "error",
  "no-empty": ["error", { allowEmptyCatch: false }],
  "no-extend-native": "error",
  "no-extra-bind": "error",
  "no-fallthrough": "error",
  "no-implied-eval": "error",
  "no-lone-blocks": "error",
  "no-loop-func": "error",
  "no-multi-assign": "error",
  "no-new": "error",
  "no-new-func": "error",
  "no-new-wrappers": "error",
  "no-object-constructor": "error",
  "no-param-reassign": ["error", { props: false }],
  "no-proto": "error",
  "no-prototype-builtins": "error",
  "no-regex-spaces": "error",
  "no-return-assign": "error",
  "no-script-url": "error",
  "no-self-compare": "error",
  "no-sequences": "error",
  "no-shadow": "error",
  "no-template-curly-in-string": "error",
  "no-unmodified-loop-condition": "error",
  "no-var": "error",
  "prefer-const": "error",
  "prefer-numeric-literals": "error",
  "prefer-object-has-own": "error",
  "prefer-regex-literals": "error",
  "preserve-caught-error": "error",
  radix: "error",
  "symbol-description": "error",
  "unicode-bom": "error",
  "oxc/approx-constant": "error",
  "oxc/bad-bitwise-operator": "error",
  "oxc/branches-sharing-code": "error",
  "oxc/misrefactored-assign-op": "error",
  "oxc/no-const-enum": "error",
  "oxc/no-this-in-exported-function": "error",
}

export const STYLISTIC_RULES: DummyRuleMap = {
  "arrow-body-style": ["error", "as-needed"],
  curly: ["error", "multi-line"],
  "default-case-last": "error",
  "default-param-last": "error",
  "func-style": ["error", "expression", { overrides: { namedExports: "expression" } }],
  "logical-assignment-operators": ["error", "always"],
  "no-else-return": "error",
  "no-lonely-if": "error",
  "no-negated-condition": "error",
  "no-nested-ternary": "error",
  "no-unneeded-ternary": "error",
  "no-useless-computed-key": "error",
  "no-useless-concat": "error",
  "no-useless-constructor": "error",
  "no-useless-return": "error",
  "object-shorthand": "error",
  "operator-assignment": ["error", "always"],
  "prefer-arrow-callback": "error",
  "prefer-exponentiation-operator": "error",
  "prefer-object-spread": "error",
  "prefer-rest-params": "error",
  "prefer-spread": "error",
  "prefer-template": "error",
  yoda: "error",
}

export const TYPESCRIPT_RULES: DummyRuleMap = {
  "typescript/adjacent-overload-signatures": "error",
  "typescript/array-type": ["error", { default: "array-simple" }],
  "typescript/ban-ts-comment": [
    "error",
    {
      "ts-expect-error": "allow-with-description",
      "ts-ignore": true,
      "ts-nocheck": true,
      "ts-check": false,
    },
  ],
  "typescript/ban-tslint-comment": "error",
  "typescript/consistent-generic-constructors": ["error", "constructor"],
  "typescript/consistent-indexed-object-style": ["error", "record"],
  "typescript/consistent-type-assertions": [
    "error",
    {
      assertionStyle: "as",
      objectLiteralTypeAssertions: "allow-as-parameter",
    },
  ],
  "typescript/consistent-type-definitions": ["error", "interface"],
  "typescript/consistent-type-imports": [
    "error",
    { prefer: "type-imports", fixStyle: "separate-type-imports" },
  ],
  "typescript/method-signature-style": ["error", "property"],
  "typescript/no-confusing-non-null-assertion": "error",
  "typescript/no-dynamic-delete": "error",
  "typescript/no-empty-object-type": "off",
  "typescript/no-explicit-any": "error",
  "typescript/no-extraneous-class": "error",
  "typescript/no-import-type-side-effects": "error",
  "typescript/no-inferrable-types": "error",
  "typescript/no-invalid-void-type": "error",
  "typescript/no-namespace": "error",
  "typescript/no-non-null-asserted-nullish-coalescing": "error",
  "typescript/no-non-null-assertion": "error",
  "typescript/no-require-imports": "error",
  "typescript/no-unnecessary-type-constraint": "error",
  "typescript/no-unsafe-function-type": "error",
  "typescript/prefer-function-type": "error",
  "typescript/unified-signatures": "error",
}

export const TYPESCRIPT_TYPE_AWARE_RULES: DummyRuleMap = {
  "typescript/consistent-type-exports": [
    "error",
    { fixMixedExportsWithInlineTypeSpecifier: false },
  ],
  "typescript/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
  "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
  "typescript/no-mixed-enums": "error",
  "typescript/no-unnecessary-boolean-literal-compare": "error",
  "typescript/no-unnecessary-qualifier": "error",
  "typescript/no-unnecessary-template-expression": "error",
  "typescript/no-unnecessary-type-arguments": "error",
  "typescript/no-unnecessary-type-assertion": "error",
  "typescript/no-unnecessary-type-conversion": "error",
  "typescript/no-unsafe-enum-assignment": "error",
  "typescript/no-unsafe-enum-comparison": "error",
  "typescript/only-throw-error": "error",
  "typescript/prefer-nullish-coalescing": [
    "error",
    { ignorePrimitives: { boolean: true }, ignoreBooleanCoercion: true },
  ],
  "typescript/prefer-optional-chain": "error",
  "typescript/prefer-promise-reject-errors": "error",
  "typescript/prefer-reduce-type-parameter": "error",
  "typescript/related-getter-setter-pairs": "error",
  "typescript/require-await": "error",
  "typescript/restrict-plus-operands": "error",
  "typescript/return-await": ["error", "in-try-catch"],
  "typescript/switch-exhaustiveness-check": ["error", { considerDefaultExhaustiveForUnions: true }],
  "typescript/use-unknown-in-catch-callback-variable": "error",
}

export const IMPORTS_RULES: DummyRuleMap = {
  "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
  "import/first": "error",
  "import/newline-after-import": "error",
  "import/no-absolute-path": "error",
  "import/no-amd": "error",
  "import/no-anonymous-default-export": "error",
  "import/no-commonjs": "error",
  "import/no-cycle": "error",
  "import/no-default-export": "error",
  "import/no-duplicates": "error",
  "import/no-empty-named-blocks": "error",
  "import/no-mutable-exports": "error",
  "import/no-named-as-default": "error",
  "import/no-named-as-default-member": "error",
  "import/no-named-default": "error",
  "import/no-self-import": "error",
  "import/no-webpack-loader-syntax": "error",
}

export const UNICORN_RULES: DummyRuleMap = {
  "unicorn/catch-error-name": ["error", { name: "error" }],
  "unicorn/consistent-date-clone": "error",
  "unicorn/consistent-empty-array-spread": "error",
  "unicorn/consistent-existence-index-check": "error",
  "unicorn/consistent-template-literal-escape": "error",
  "unicorn/error-message": "error",
  "unicorn/escape-case": "error",
  "unicorn/explicit-length-check": ["error", { "non-zero": "greater-than" }],
  "unicorn/explicit-timer-delay": "error",
  "unicorn/filename-case": ["error", { case: "kebabCase" }],
  "unicorn/new-for-builtins": "error",
  "unicorn/no-abusive-eslint-disable": "error",
  "unicorn/no-accessor-recursion": "error",
  "unicorn/no-array-fill-with-reference-type": "error",
  "unicorn/no-array-method-this-argument": "error",
  "unicorn/no-array-reverse": "error",
  "unicorn/no-array-sort": "error",
  "unicorn/no-await-expression-member": "error",
  "unicorn/no-confusing-array-with": "error",
  "unicorn/no-console-spaces": "error",
  "unicorn/no-hex-escape": "error",
  "unicorn/no-instanceof-builtins": "error",
  "unicorn/no-length-as-slice-end": "error",
  "unicorn/no-negation-in-equality-check": "error",
  "unicorn/no-new-buffer": "error",
  "unicorn/no-object-as-default-parameter": "error",
  "unicorn/no-static-only-class": "error",
  "unicorn/no-this-assignment": "error",
  "unicorn/no-typeof-undefined": "error",
  "unicorn/no-unnecessary-array-flat-depth": "error",
  "unicorn/no-unnecessary-array-splice-count": "error",
  "unicorn/no-unnecessary-slice-end": "error",
  "unicorn/no-unreadable-array-destructuring": "error",
  "unicorn/no-unreadable-iife": "error",
  "unicorn/no-useless-collection-argument": "error",
  "unicorn/no-useless-error-capture-stack-trace": "error",
  "unicorn/no-useless-promise-resolve-reject": "error",
  "unicorn/no-useless-switch-case": "error",
  "unicorn/no-useless-undefined": "error",
  "unicorn/no-zero-fractions": "error",
  "unicorn/numeric-separators-style": "error",
  "unicorn/prefer-add-event-listener": "error",
  "unicorn/prefer-array-flat": "error",
  "unicorn/prefer-array-some": "error",
  "unicorn/prefer-at": "error",
  "unicorn/prefer-blob-reading-methods": "error",
  "unicorn/prefer-classlist-toggle": "error",
  "unicorn/prefer-date-now": "error",
  "unicorn/prefer-default-parameters": "error",
  "unicorn/prefer-dom-node-append": "error",
  "unicorn/prefer-dom-node-dataset": "error",
  "unicorn/prefer-dom-node-remove": "error",
  "unicorn/prefer-dom-node-text-content": "error",
  "unicorn/prefer-export-from": "error",
  "unicorn/prefer-includes": "error",
  "unicorn/prefer-keyboard-event-key": "error",
  "unicorn/prefer-logical-operator-over-ternary": "error",
  "unicorn/prefer-modern-dom-apis": "error",
  "unicorn/prefer-modern-math-apis": "error",
  "unicorn/prefer-negative-index": "error",
  "unicorn/prefer-node-protocol": "error",
  "unicorn/prefer-number-properties": "error",
  "unicorn/prefer-object-from-entries": "error",
  "unicorn/prefer-optional-catch-binding": "error",
  "unicorn/prefer-query-selector": "error",
  "unicorn/prefer-regexp-test": "error",
  "unicorn/prefer-response-static-json": "error",
  "unicorn/prefer-spread": "error",
  "unicorn/prefer-string-replace-all": "error",
  "unicorn/prefer-string-slice": "error",
  "unicorn/prefer-string-trim-start-end": "error",
  "unicorn/prefer-structured-clone": "error",
  "unicorn/prefer-type-error": "error",
  "unicorn/relative-url-style": ["error", "never"],
  "unicorn/require-array-join-separator": "error",
  "unicorn/require-module-specifiers": "error",
  "unicorn/require-number-to-fixed-digits-argument": "error",
  "unicorn/require-post-message-target-origin": "error",
  "unicorn/switch-case-braces": ["error", "avoid"],
  "unicorn/throw-new-error": "error",
}

export const PROMISE_RULES: DummyRuleMap = {
  "promise/no-multiple-resolved": "error",
  "promise/no-nesting": "error",
  "promise/no-promise-in-callback": "error",
  "promise/no-return-wrap": "error",
  "promise/param-names": "error",
  "promise/prefer-await-to-then": "error",
}

export const VITE_PLUS_RULES: DummyRuleMap = {
  "vite-plus/prefer-vite-plus-imports": "error",
}

export const REACT_CORE_RULES: DummyRuleMap = {
  "react/button-has-type": "error",
  "react/checked-requires-onchange-or-readonly": "error",
  "react/exhaustive-deps": "error",
  "react/hook-use-state": "error",
  "react/iframe-missing-sandbox": "error",
  "react/jsx-handler-names": [
    "error",
    {
      eventHandlerPrefix: "handle",
      eventHandlerPropPrefix: "on",
    },
  ],
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-script-url": "error",
  "react/jsx-no-target-blank": "error",
  "react/jsx-no-useless-fragment": "error",
  "react/jsx-pascal-case": "error",
  "react/no-clone-element": "error",
  "react/no-namespace": "error",
  "react/no-react-children": "error",
  "react/no-unknown-property": "error",
  "react/no-unstable-nested-components": "error",
  "react/prefer-function-component": "error",
  "react/refs": "error",
  "react/rules-of-hooks": "error",
  "react/style-prop-object": "error",
}

export const REACT_STYLISTIC_RULES: DummyRuleMap = {
  "react/function-component-definition": [
    "error",
    { namedComponents: "arrow-function", unnamedComponents: "arrow-function" },
  ],
  "react/jsx-boolean-value": ["error", "never"],
  "react/jsx-curly-brace-presence": ["error", { props: "never", children: "never" }],
  "react/jsx-fragments": ["error", "syntax"],
  "react/self-closing-comp": "error",
}

export const REACT_19_RULES: DummyRuleMap = {
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "react",
          importNames: ["useContext"],
          message: "Use `use` from 'react' instead of `useContext`.",
        },
        {
          name: "react",
          importNames: ["default"],
          message: "Use named imports from 'react' instead of default `import React`.",
        },
      ],
    },
  ],
}

export const VITEST_RULES: DummyRuleMap = {
  "vitest/consistent-test-it": ["error", { fn: "it", withinDescribe: "it" }],
  "vitest/consistent-vitest-vi": ["error", { fn: "vi" }],
  "vitest/no-alias-methods": "error",
  "vitest/no-commented-out-tests": "error",
  "vitest/no-disabled-tests": "error",
  "vitest/no-duplicate-hooks": "error",
  "vitest/no-focused-tests": "error",
  "vitest/no-identical-title": "error",
  "vitest/no-import-node-test": "error",
  "vitest/no-test-prefixes": "error",
  "vitest/no-test-return-statement": "error",
  "vitest/no-unneeded-async-expect-function": "error",
  "vitest/prefer-called-once": "error",
  "vitest/prefer-comparison-matcher": "error",
  "vitest/prefer-equality-matcher": "error",
  "vitest/prefer-expect-resolves": "error",
  "vitest/prefer-hooks-in-order": "error",
  "vitest/prefer-hooks-on-top": "error",
  "vitest/prefer-mock-promise-shorthand": "error",
  "vitest/prefer-mock-return-shorthand": "error",
  "vitest/prefer-spy-on": "error",
  "vitest/prefer-to-be": "error",
  "vitest/prefer-to-contain": "error",
  "vitest/prefer-to-have-length": "error",
  "vitest/prefer-todo": "error",
  "typescript/no-non-null-assertion": "off",
  "typescript/unbound-method": "off",
}

export const NODE_RULES: DummyRuleMap = {
  "node/no-exports-assign": "error",
  "node/no-new-require": "error",
  "node/no-path-concat": "error",
}

export const JSDOC_RULES: DummyRuleMap = {
  "jsdoc/no-bad-blocks": "error",
  "jsdoc/no-blank-blocks": "error",
  "jsdoc/require-asterisk-prefix": "error",
}
