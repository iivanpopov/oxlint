import type {
  DummyRuleMap,
  ExternalPluginEntry,
  FeatureOption,
  LintPlugin,
  OxlintConfig,
  OxlintOverride,
  OxlintPresetOptions,
} from "./types"
import {
  BASE_RULES,
  DEFAULT_CONFIG_FILES,
  DEFAULT_IGNORE_PATTERNS,
  DEFAULT_TEST_FILES,
  IMPORTS_RULES,
  JSDOC_RULES,
  NEXTJS_ALLOWED_EXPORT_NAMES,
  NEXTJS_DEFAULT_EXPORT_FILES,
  NEXTJS_IGNORE_PATTERNS,
  NODE_RULES,
  PROMISE_RULES,
  REACT_19_RULES,
  REACT_CORE_RULES,
  REACT_STYLISTIC_RULES,
  STYLISTIC_RULES,
  SVELTE_DEFAULT_EXPORT_FILES,
  SVELTE_IGNORE_PATTERNS,
  TANSTACK_ROUTER_ALLOWED_EXPORT_NAMES,
  TANSTACK_ROUTER_IGNORE_PATTERNS,
  TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES,
  TANSTACK_ROUTER_ROUTE_FILES,
  TYPESCRIPT_RULES,
  TYPESCRIPT_TYPE_AWARE_RULES,
  UNICORN_RULES,
  VITE_PLUS_PLUGIN,
  VITE_PLUS_RULES,
  VITEST_RULES,
  VUE_DEFAULT_EXPORT_FILES,
} from "./presets"

export {
  BASE_RULES,
  DEFAULT_CONFIG_FILES,
  DEFAULT_IGNORE_PATTERNS,
  DEFAULT_TEST_FILES,
  IMPORTS_RULES,
  JSDOC_RULES,
  NEXTJS_ALLOWED_EXPORT_NAMES,
  NEXTJS_DEFAULT_EXPORT_FILES,
  NEXTJS_IGNORE_PATTERNS,
  NODE_RULES,
  PROMISE_RULES,
  REACT_19_RULES,
  REACT_CORE_RULES,
  REACT_STYLISTIC_RULES,
  STYLISTIC_RULES,
  SVELTE_DEFAULT_EXPORT_FILES,
  SVELTE_IGNORE_PATTERNS,
  TANSTACK_ROUTER_ALLOWED_EXPORT_NAMES,
  TANSTACK_ROUTER_IGNORE_PATTERNS,
  TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES,
  TANSTACK_ROUTER_ROUTE_FILES,
  TYPESCRIPT_RULES,
  TYPESCRIPT_TYPE_AWARE_RULES,
  UNICORN_RULES,
  VITE_PLUS_PLUGIN,
  VITE_PLUS_RULES,
  VITEST_RULES,
  VUE_DEFAULT_EXPORT_FILES,
} from "./presets"

export type {
  AllowWarnDeny,
  DummyRule,
  DummyRuleMap,
  ExternalPluginEntry,
  ExternalPluginsConfig,
  FeatureOption,
  LintPlugin,
  OxlintConfig,
  OxlintEnv,
  OxlintGlobals,
  OxlintOverride,
  OxlintPresetOptions,
  PresetRuleOptions,
  ReactPresetOptions,
  RuleCategories,
  TypeScriptPresetOptions,
  VitestPresetOptions,
} from "./types"

const resolveFeature = <T extends object>(
  option: FeatureOption<T> | undefined,
  defaultEnabled: boolean,
): { enabled: boolean; config: Partial<T> } => {
  if (option === undefined) return { enabled: defaultEnabled, config: {} }
  if (typeof option === "boolean") return { enabled: option, config: {} }
  return { enabled: true, config: option }
}

const uniqueStrings = <T extends string>(lists: Array<readonly T[] | undefined>): T[] => {
  const result = new Set<T>()
  for (const list of lists) {
    if (!list) continue
    for (const item of list) {
      result.add(item)
    }
  }
  return [...result]
}

const getJsPluginKey = (entry: ExternalPluginEntry): string =>
  typeof entry === "string" ? entry : `${entry.name}:${entry.specifier}`

const mergeJsPlugins = (
  lists: Array<readonly ExternalPluginEntry[] | null | undefined>,
): ExternalPluginEntry[] => {
  const seen = new Set<string>()
  const result: ExternalPluginEntry[] = []

  for (const list of lists) {
    if (!list) continue
    for (const entry of list) {
      const key = getJsPluginKey(entry)
      if (seen.has(key)) continue
      seen.add(key)
      result.push(entry)
    }
  }

  return result
}

const mergeSettings = (
  base?: OxlintConfig["settings"],
  override?: OxlintConfig["settings"],
): OxlintConfig["settings"] => {
  if (!base && !override) return
  const merged: NonNullable<OxlintConfig["settings"]> = { ...base }
  if (!override) return merged

  for (const [key, value] of Object.entries(override)) {
    const existing = merged[key as keyof typeof merged]
    if (
      existing &&
      value &&
      typeof existing === "object" &&
      typeof value === "object" &&
      !Array.isArray(existing) &&
      !Array.isArray(value)
    ) {
      ;(merged as Record<string, unknown>)[key] = { ...existing, ...value }
    } else if (value !== undefined) {
      ;(merged as Record<string, unknown>)[key] = value
    }
  }

  return merged
}

const mergeOxlintConfigs = (base: OxlintConfig, extra: OxlintConfig): OxlintConfig => {
  const plugins = uniqueStrings<LintPlugin>([base.plugins, extra.plugins])
  const jsPlugins = mergeJsPlugins([base.jsPlugins, extra.jsPlugins])
  const ignorePatterns = uniqueStrings([base.ignorePatterns, extra.ignorePatterns])
  const overrides = [...(base.overrides ?? []), ...(extra.overrides ?? [])]
  const settings = mergeSettings(base.settings, extra.settings)
  const extendsList = [...(base.extends ?? []), ...(extra.extends ?? [])]

  return {
    ...base,
    ...extra,
    plugins,
    ...(jsPlugins.length > 0 ? { jsPlugins } : {}),
    ignorePatterns,
    ...(base.categories || extra.categories
      ? { categories: { ...base.categories, ...extra.categories } }
      : {}),
    ...(base.options || extra.options ? { options: { ...base.options, ...extra.options } } : {}),
    ...(base.env || extra.env ? { env: { ...base.env, ...extra.env } } : {}),
    ...(base.globals || extra.globals ? { globals: { ...base.globals, ...extra.globals } } : {}),
    ...(settings ? { settings } : {}),
    ...(base.rules || extra.rules ? { rules: { ...base.rules, ...extra.rules } } : {}),
    ...(overrides.length > 0 ? { overrides } : {}),
    ...(extendsList.length > 0 ? { extends: extendsList } : {}),
  }
}

export const oxlint = (
  presetOptions: OxlintPresetOptions = {},
  ...extraConfigs: OxlintConfig[]
): OxlintConfig => {
  const {
    typescript,
    imports,
    unicorn,
    promise,
    stylistic,
    perf = true,
    vitePlus,
    react,
    a11y,
    tanstackRouter = false,
    svelte,
    nextjs,
    vue,
    vitest,
    node,
    jsdoc,
    plugins: userPlugins,
    jsPlugins: userJsPlugins,
    ignorePatterns: userIgnorePatterns,
    categories: userCategories,
    options: userOptions,
    env: userEnv,
    globals: userGlobals,
    settings: userSettings,
    rules: userRules,
    overrides: userOverrides,
    extends: userExtends,
  } = presetOptions

  const tsFeature = resolveFeature(typescript, true)
  const importsFeature = resolveFeature(imports, true)
  const unicornFeature = resolveFeature(unicorn, true)
  const promiseFeature = resolveFeature(promise, true)
  const stylisticFeature = resolveFeature(stylistic, true)
  const vitePlusFeature = resolveFeature(vitePlus, false)
  const reactFeature = resolveFeature(react, false)
  const a11yFeature = resolveFeature(a11y, false)
  const svelteFeature = resolveFeature(svelte, false)
  const nextjsFeature = resolveFeature(nextjs, false)
  const vueFeature = resolveFeature(vue, false)
  const vitestFeature = resolveFeature(vitest, false)
  const nodeFeature = resolveFeature(node, false)
  const jsdocFeature = resolveFeature(jsdoc, false)

  const resolvedTypeAware =
    userOptions?.typeAware ??
    tsFeature.config.typeAware ??
    (tsFeature.enabled && !svelteFeature.enabled)
  const resolvedTypeCheck =
    userOptions?.typeCheck ?? tsFeature.config.typeCheck ?? resolvedTypeAware

  const plugins: LintPlugin[] = ["oxc"]
  const jsPlugins: ExternalPluginEntry[] = []
  const ignorePatterns: string[] = [...DEFAULT_IGNORE_PATTERNS]
  const rules: DummyRuleMap = { ...BASE_RULES }
  const overrides: OxlintOverride[] = []
  const allowDefaultExportFiles: string[] = [...DEFAULT_CONFIG_FILES]
  const env: NonNullable<OxlintConfig["env"]> = { builtin: true }
  let settings: OxlintConfig["settings"]

  if (stylisticFeature.enabled) {
    Object.assign(rules, STYLISTIC_RULES, stylisticFeature.config.rules)
  }

  if (tsFeature.enabled) {
    plugins.push("typescript")
    Object.assign(rules, TYPESCRIPT_RULES)
    if (resolvedTypeAware) {
      Object.assign(rules, TYPESCRIPT_TYPE_AWARE_RULES)
    } else if (!tanstackRouter) {
      rules["no-throw-literal"] = "error"
    }
    if (tsFeature.config.rules) {
      Object.assign(rules, tsFeature.config.rules)
    }
  } else if (!tanstackRouter) {
    rules["no-throw-literal"] = "error"
  }

  if (importsFeature.enabled) {
    plugins.push("import")
    Object.assign(rules, IMPORTS_RULES, importsFeature.config.rules)
  }

  if (unicornFeature.enabled) {
    plugins.push("unicorn")
    Object.assign(rules, UNICORN_RULES, unicornFeature.config.rules)
  }

  if (promiseFeature.enabled) {
    plugins.push("promise")
    Object.assign(rules, PROMISE_RULES, promiseFeature.config.rules)
  }

  if (vitePlusFeature.enabled) {
    jsPlugins.push(VITE_PLUS_PLUGIN)
    Object.assign(rules, VITE_PLUS_RULES, vitePlusFeature.config.rules)
  }

  const enableA11y = a11yFeature.enabled || reactFeature.config.a11y === true

  if (reactFeature.enabled) {
    const allowExportNames = uniqueStrings([
      tanstackRouter ? TANSTACK_ROUTER_ALLOWED_EXPORT_NAMES : undefined,
      nextjsFeature.enabled ? NEXTJS_ALLOWED_EXPORT_NAMES : undefined,
    ])
    const reactRules: DummyRuleMap = {
      ...REACT_CORE_RULES,
      "react/only-export-components": [
        "error",
        {
          allowCompoundComponents: true,
          allowConstantExport: true,
          ...(allowExportNames.length > 0 ? { allowExportNames } : {}),
        },
      ],
      ...(stylisticFeature.enabled ? REACT_STYLISTIC_RULES : {}),
      ...REACT_19_RULES,
      ...reactFeature.config.rules,
    }

    if (reactFeature.config.files && reactFeature.config.files.length > 0) {
      overrides.push({
        files: reactFeature.config.files,
        plugins: reactFeature.config.a11y ? ["react", "jsx-a11y"] : ["react"],
        rules: reactRules,
      })
    } else {
      plugins.push("react")
      Object.assign(rules, reactRules)
    }

    if (tanstackRouter) {
      overrides.push({
        files: [...TANSTACK_ROUTER_ROUTE_FILES],
        excludeFiles: [...TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES],
        rules: {
          "react/only-export-components": "off",
        },
      })
    }
  }

  if (enableA11y && !(reactFeature.enabled && reactFeature.config.files && !a11yFeature.enabled)) {
    plugins.push("jsx-a11y")
    if (a11yFeature.config.rules) {
      Object.assign(rules, a11yFeature.config.rules)
    }
  }

  if (tanstackRouter) {
    ignorePatterns.push(...TANSTACK_ROUTER_IGNORE_PATTERNS)
    if (resolvedTypeAware) {
      rules["typescript/only-throw-error"] = "off"
    }
  }

  if (svelteFeature.enabled) {
    ignorePatterns.push(...SVELTE_IGNORE_PATTERNS)
    allowDefaultExportFiles.push(...SVELTE_DEFAULT_EXPORT_FILES)
    if (unicornFeature.enabled) {
      overrides.push({
        files: [...SVELTE_DEFAULT_EXPORT_FILES],
        rules: {
          "unicorn/filename-case": "off",
        },
      })
    }
    if (svelteFeature.config.rules) {
      Object.assign(rules, svelteFeature.config.rules)
    }
  }

  if (nextjsFeature.enabled) {
    plugins.push("nextjs")
    ignorePatterns.push(...NEXTJS_IGNORE_PATTERNS)
    allowDefaultExportFiles.push(...NEXTJS_DEFAULT_EXPORT_FILES)
    if (nextjsFeature.config.rules) {
      Object.assign(rules, nextjsFeature.config.rules)
    }
  }

  if (vueFeature.enabled) {
    plugins.push("vue")
    allowDefaultExportFiles.push(...VUE_DEFAULT_EXPORT_FILES)
    if (vueFeature.config.rules) {
      Object.assign(rules, vueFeature.config.rules)
    }
  }

  if (nodeFeature.enabled) {
    plugins.push("node")
    env.node = true
    Object.assign(rules, NODE_RULES, nodeFeature.config.rules)
  }

  if (jsdocFeature.enabled) {
    plugins.push("jsdoc")
    Object.assign(rules, JSDOC_RULES, jsdocFeature.config.rules)
  }

  if (importsFeature.enabled) {
    overrides.push({
      files: uniqueStrings([allowDefaultExportFiles]),
      rules: {
        "import/no-default-export": "off",
        "import/no-anonymous-default-export": "off",
      },
    })
  }

  if (vitestFeature.enabled) {
    const testFiles = vitestFeature.config.files ?? [...DEFAULT_TEST_FILES]
    const vitestRules: DummyRuleMap = {
      ...VITEST_RULES,
      ...vitestFeature.config.rules,
    }

    if (!tsFeature.enabled) {
      delete vitestRules["typescript/no-non-null-assertion"]
      delete vitestRules["typescript/unbound-method"]
    }

    if (reactFeature.enabled) {
      vitestRules["react/only-export-components"] = "off"
    }

    overrides.push({
      files: testFiles,
      plugins: ["vitest"],
      rules: vitestRules,
    })

    if (vitestFeature.config.typecheck) {
      settings = mergeSettings(settings, { vitest: { typecheck: true } })
    }
  }

  const baseOptions: NonNullable<OxlintConfig["options"]> = {
    reportUnusedDisableDirectives: "error",
    ...(resolvedTypeAware ? { typeAware: true } : {}),
    ...(resolvedTypeAware && resolvedTypeCheck ? { typeCheck: true } : {}),
    ...userOptions,
  }

  const categories: NonNullable<OxlintConfig["categories"]> = {
    correctness: "error",
    ...(perf ? { perf: "error" } : {}),
    ...userCategories,
  }

  let resolved: OxlintConfig = {
    plugins: uniqueStrings<LintPlugin>([plugins, userPlugins]),
    ...(mergeJsPlugins([jsPlugins, userJsPlugins]).length > 0
      ? { jsPlugins: mergeJsPlugins([jsPlugins, userJsPlugins]) }
      : {}),
    ignorePatterns: uniqueStrings([ignorePatterns, userIgnorePatterns]),
    options: baseOptions,
    categories,
    env: { ...env, ...userEnv },
    ...(userGlobals ? { globals: userGlobals } : {}),
    ...(mergeSettings(settings, userSettings)
      ? { settings: mergeSettings(settings, userSettings) }
      : {}),
    rules: { ...rules, ...userRules },
    ...(overrides.length > 0 || (userOverrides && userOverrides.length > 0)
      ? { overrides: [...overrides, ...(userOverrides ?? [])] }
      : {}),
    ...(userExtends && userExtends.length > 0 ? { extends: userExtends } : {}),
  }

  for (const extra of extraConfigs) {
    resolved = mergeOxlintConfigs(resolved, extra)
  }

  return resolved
}

export const config: OxlintConfig = oxlint()

export default config
