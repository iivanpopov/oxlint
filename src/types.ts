import type { DummyRuleMap, OxlintConfig } from "oxlint"

export type {
  AllowWarnDeny,
  DummyRule,
  DummyRuleMap,
  ExternalPluginEntry,
  ExternalPluginsConfig,
  OxlintConfig,
  OxlintEnv,
  OxlintGlobals,
  OxlintOverride,
  RuleCategories,
} from "oxlint"

export type LintPlugin = NonNullable<OxlintConfig["plugins"]>[number]

export interface PresetRuleOptions {
  rules?: DummyRuleMap
}

export interface TypeScriptPresetOptions extends PresetRuleOptions {
  /**
   * Enable type-aware linting rules (`options.typeAware`). Defaults to `true` (or `false` when
   * `svelte` is enabled).
   */
  typeAware?: boolean
  /**
   * Report TypeScript compiler diagnostics alongside lint results (`options.typeCheck`). Defaults
   * to the resolved value of `typeAware`.
   */
  typeCheck?: boolean
}

export interface ReactPresetOptions extends PresetRuleOptions {
  /** Enable the native `jsx-a11y` plugin alongside React rules. Defaults to `false`. */
  a11y?: boolean
  /** Scope React rules and plugin to specific file globs via an override. */
  files?: string[]
}

export interface VitestPresetOptions extends PresetRuleOptions {
  /** File globs treated as test files. Defaults to `DEFAULT_TEST_FILES`. */
  files?: string[]
  /** Enable `settings.vitest.typecheck`. Defaults to `false`. */
  typecheck?: boolean
}

export type FeatureOption<T extends object = PresetRuleOptions> = boolean | T

export interface OxlintPresetOptions extends OxlintConfig {
  /** TypeScript rules and type-aware linting. Enabled by default. */
  typescript?: FeatureOption<TypeScriptPresetOptions>
  /** Import hygiene, cycle detection, and named-export enforcement. Enabled by default. */
  imports?: FeatureOption
  /**
   * Modern JS/TS idioms, filename casing, and AI-safe guardrails via native `unicorn` plugin.
   * Enabled by default.
   */
  unicorn?: FeatureOption
  /** Async / Promise correctness via native `promise` plugin. Enabled by default. */
  promise?: FeatureOption
  /**
   * Opinionated single-idiom style rules (`func-style`, `prefer-arrow-callback`, `curly`, etc.).
   * Enabled by default.
   */
  stylistic?: FeatureOption
  /** Enable Oxlint's `perf` category as errors. Enabled by default. */
  perf?: boolean
  /**
   * Enable the `vite-plus/oxlint-plugin` JS plugin and `vite-plus/prefer-vite-plus-imports`. Opt-in
   * (`false` by default).
   */
  vitePlus?: FeatureOption
  /** React & React Hooks rules (compound-component friendly). Opt-in (`false` by default). */
  react?: FeatureOption<ReactPresetOptions>
  /** Accessibility rules via native `jsx-a11y` plugin. Opt-in (`false` by default). */
  a11y?: FeatureOption
  /**
   * TanStack Router compatibility (`only-throw-error: off` for `redirect()`/`notFound()`, `Route`
   * export allowed for Fast Refresh, generated route tree ignores). Opt-in (`false` by default).
   */
  tanstackRouter?: boolean
  /**
   * Svelte / SvelteKit compatibility (ignores `.svelte-kit`/`.svelte-check`, defaults
   * `typeAware`/`typeCheck` to `false`). Opt-in (`false` by default).
   */
  svelte?: FeatureOption
  /**
   * Next.js rules via native `nextjs` plugin and route default-export exceptions. Opt-in (`false`
   * by default).
   */
  nextjs?: FeatureOption
  /** Vue rules via native `vue` plugin. Opt-in (`false` by default). */
  vue?: FeatureOption
  /** Vitest test rules scoped to test files. Opt-in (`false` by default). */
  vitest?: FeatureOption<VitestPresetOptions>
  /** Node.js rules via native `node` plugin and `env.node`. Opt-in (`false` by default). */
  node?: FeatureOption
  /**
   * Validate existing JSDoc blocks via native `jsdoc` plugin (does not require JSDoc everywhere).
   * Opt-in (`false` by default).
   */
  jsdoc?: FeatureOption
}
