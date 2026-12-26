# @iivanpopov/oxlint

This package exports a shared [Oxlint](https://oxc.rs/docs/guide/usage/linter) configuration for [Vite+](https://viteplus.dev) (`vite.config.ts`) and `oxlint.config.ts`. It has no runtime dependencies.

## Install

```bash
pnpm add -D @iivanpopov/oxlint
```

## Usage

### Use with Vite+

Pass `oxlint()` to the `lint` field in `vite.config.ts`:

```ts
import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: oxfmt(),
  lint: oxlint({
    vitePlus: true,
    vitest: true,
  }),
})
```

### Use with `oxlint.config.ts`

Re-export the default configuration object:

```ts
export { default } from "@iivanpopov/oxlint"
```

Call `oxlint()` to pass project options:

```ts
import { oxlint } from "@iivanpopov/oxlint"

export default oxlint({
  react: { a11y: true },
  tanstackRouter: true,
  vitest: true,
})
```

### Override rules and merge configs

Pass `rules` inside a preset option or at the top level to change individual rules. Pass additional `OxlintConfig` objects after the options object to merge `plugins`, `jsPlugins`, `ignorePatterns`, `categories`, `options`, `env`, `globals`, `settings`, `rules`, and `overrides` in order:

```ts
import { oxlint } from "@iivanpopov/oxlint"
import { architectureRules } from "@rofd/lint/presets"
import { defineConfig } from "vite-plus"

export default defineConfig({
  lint: oxlint(
    {
      vitePlus: true,
      react: true,
      tanstackRouter: true,
      vitest: true,
      unicorn: {
        rules: {
          "unicorn/filename-case": "off",
        },
      },
    },
    {
      jsPlugins: [{ name: "rofd", specifier: "@rofd/lint" }],
      rules: architectureRules,
    },
  ),
})
```

## Presets

Each preset option accepts a boolean or an options object with `rules`. Set an enabled option to `false` to disable that preset.

### Enabled by default

| Option       | Default | Rules and behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript` | `true`  | Enables `typescript`, `typeAware`, and `typeCheck` (off with `svelte`). Enforces `no-explicit-any`, `no-non-null-assertion`, `no-unsafe-function-type`, `only-throw-error`, `array-type` (`array-simple`), `method-signature-style` (`property`), `consistent-type-definitions` (`interface`), `consistent-type-assertions`, separate type imports and exports, `ban-ts-comment`, `prefer-nullish-coalescing`, `prefer-optional-chain`, `require-await`, `return-await`, `switch-exhaustiveness-check`, and `no-misused-promises`. Disables `no-empty-object-type`. Accepts `{ typeAware, typeCheck, rules }`. |
| `imports`    | `true`  | Enables `import`. Enforces `no-default-export` and `no-anonymous-default-export` (off for `*.config.*` and `*.d.ts`), `no-cycle`, `no-self-import`, `no-duplicates`, `newline-after-import`, and top-level type specifiers.                                                                                                                                                                                                                                                                                                                                                                                    |
| `unicorn`    | `true`  | Enables `unicorn`. Enforces `filename-case` (`kebabCase`), `explicit-length-check` (`.length > 0` and `.length === 0`), `catch-error-name` (`error`), `no-abusive-eslint-disable`, `prefer-node-protocol`, `no-array-sort`, `no-array-reverse`, `prefer-at`, `numeric-separators-style`, and modern DOM, string, array, and error methods.                                                                                                                                                                                                                                                                     |
| `promise`    | `true`  | Enables `promise` with `prefer-await-to-then`, `no-nesting`, `no-return-wrap`, `no-multiple-resolved`, `no-promise-in-callback`, and `param-names`.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `stylistic`  | `true`  | Enforces `func-style` (`expression`), `prefer-arrow-callback`, `arrow-body-style`, `curly` (`multi-line`), `logical-assignment-operators`, `operator-assignment`, `object-shorthand`, `prefer-template`, `no-else-return`, `no-lonely-if`, `no-negated-condition`, `no-nested-ternary`, and `no-unneeded-ternary`.                                                                                                                                                                                                                                                                                             |
| `perf`       | `true`  | Sets `categories.perf` to `"error"`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### Opt-in

| Option           | Default | Rules and behavior                                                                                                                                                                                                                                                                                                                                                               |
| ---------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vitePlus`       | `false` | Adds `vite-plus/oxlint-plugin` to `jsPlugins` and enables `vite-plus/prefer-vite-plus-imports`.                                                                                                                                                                                                                                                                                  |
| `react`          | `false` | Enables `react`, hooks rules, `hook-use-state`, `jsx-handler-names` (`handle*` and `on*`), `only-export-components` (with `allowCompoundComponents: true`), arrow component definitions, JSX rules, and React 19 import restrictions (`use` instead of `useContext`, named imports). Leaves `react/no-multi-comp` off for compound components. Accepts `{ a11y, files, rules }`. |
| `a11y`           | `false` | Enables the `jsx-a11y` plugin.                                                                                                                                                                                                                                                                                                                                                   |
| `tanstackRouter` | `false` | Disables `typescript/only-throw-error` for `redirect()` and `notFound()`. Disables `react/only-export-components` in route files (`routes/` and `app/` outside component folders). Ignores generated route trees.                                                                                                                                                                |
| `svelte`         | `false` | Ignores `.svelte-kit` and `.svelte-check`. Sets `typeAware` and `typeCheck` defaults to `false`. Allows default exports in `*.svelte`.                                                                                                                                                                                                                                           |
| `nextjs`         | `false` | Enables `nextjs`, ignores `.next`, allows Next.js route exports in `react/only-export-components`, and allows default exports in route files.                                                                                                                                                                                                                                    |
| `vue`            | `false` | Enables `vue` and allows default exports in `*.vue`.                                                                                                                                                                                                                                                                                                                             |
| `vitest`         | `false` | Adds a `DEFAULT_TEST_FILES` override with `vitest`, `consistent-test-it` (`it`), `consistent-vitest-vi` (`vi`), `no-import-node-test`, matcher rules, and hook rules. Disables `typescript/no-non-null-assertion`, `typescript/unbound-method`, and `react/only-export-components` in tests. Accepts `{ files, typecheck, rules }`.                                              |
| `node`           | `false` | Enables `node` and sets `env.node` to `true`.                                                                                                                                                                                                                                                                                                                                    |
| `jsdoc`          | `false` | Enables `jsdoc` to check existing JSDoc blocks. Does not require JSDoc on functions.                                                                                                                                                                                                                                                                                             |

## Defaults

- Categories: `correctness: "error"` and `perf: "error"`.
- Options: `reportUnusedDisableDirectives: "error"`, `typeAware: true`, and `typeCheck: true`.
- Base rules: `no-unused-vars` ignores `_`-prefixed names and rest siblings, `eqeqeq: "always"`, `no-param-reassign` (`props: false`), `no-shadow`, `preserve-caught-error`, `prefer-object-has-own`, `oxc/branches-sharing-code`, and `oxc/no-const-enum`.
- Ignores (`ignorePatterns`): `["**/dist/**", "**/generated/**"]`, merged with custom patterns without duplicates.
- Defaults: `iivanpopov/query-naming` and `iivanpopov/no-query-destructuring` (`@iivanpopov/oxlint/plugin`) are enabled by default. `query-naming` requires variables initialized with TanStack Query helpers to end with `Query`, `Queries`, or `Mutation`. `no-query-destructuring` disallows object and array destructuring of TanStack Query `create*` and `use*` helpers.
- Comments: no comment restriction rules are active.

## License

ISC
