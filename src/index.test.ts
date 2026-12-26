import { execFile } from "node:child_process"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

import { expect, it } from "vite-plus/test"

import defaultConfig, {
  config,
  DEFAULT_CONFIG_FILES,
  DEFAULT_IGNORE_PATTERNS,
  DEFAULT_TEST_FILES,
  IIVANPOPOV_PLUGIN,
  oxlint,
  SVELTE_DEFAULT_EXPORT_FILES,
  TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES,
  TANSTACK_ROUTER_ROUTE_FILES,
  VITE_PLUS_PLUGIN,
} from "./index"

const execFileAsync = promisify(execFile)
const PLUGIN_PATH = path.resolve(process.cwd(), "dist/plugin.js")

interface OxlintDiagnostic {
  code: string
  filename: string
  message: string
  severity: string
}

interface OxlintJsonOutput {
  diagnostics: OxlintDiagnostic[]
}

const runOxlint = async (
  files: Record<string, string>,
  lintConfig: ReturnType<typeof oxlint>,
): Promise<OxlintJsonOutput> => {
  const dir = await mkdtemp(path.join(tmpdir(), "iivanpopov-oxlint-"))
  try {
    await writeFile(path.join(dir, ".oxlintrc.json"), JSON.stringify(lintConfig, null, 2))
    const entries = Object.entries(files)
    const filePaths = await Promise.all(
      entries.map(async ([relPath, content]) => {
        const fullPath = path.join(dir, relPath)
        await mkdir(path.dirname(fullPath), { recursive: true })
        await writeFile(fullPath, content)
        return fullPath
      }),
    )

    const bin = path.resolve(process.cwd(), "node_modules/.bin/oxlint")
    try {
      const { stdout } = await execFileAsync(
        bin,
        ["--format", "json", "-c", path.join(dir, ".oxlintrc.json"), ...filePaths],
        { cwd: dir },
      )
      return JSON.parse(stdout) as OxlintJsonOutput
    } catch (error) {
      const stdout =
        typeof error === "object" &&
        error !== null &&
        "stdout" in error &&
        typeof error.stdout === "string"
          ? error.stdout
          : ""
      if (stdout.trim().length > 0) {
        return JSON.parse(stdout) as OxlintJsonOutput
      }
      throw error
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

const getDiagnosticCodes = (result: OxlintJsonOutput, basename: string): string[] =>
  result.diagnostics.filter((d) => path.basename(d.filename) === basename).map((d) => d.code)

it("exports default config equal to named config with sensible defaults", () => {
  expect(defaultConfig).toBe(config)
  expect(config.plugins).toEqual(["oxc", "typescript", "import", "unicorn", "promise"])
  expect(config.jsPlugins).toEqual([IIVANPOPOV_PLUGIN])
  expect(config.rules?.["iivanpopov/query-naming"]).toBe("error")
  expect(config.rules?.["iivanpopov/no-query-destructuring"]).toBe("error")
  expect(config.ignorePatterns).toEqual([...DEFAULT_IGNORE_PATTERNS])
  expect(config.categories).toEqual({ correctness: "error", perf: "error" })
  expect(config.options).toEqual({
    reportUnusedDisableDirectives: "error",
    typeAware: true,
    typeCheck: true,
  })
  expect(config.rules?.["typescript/no-empty-object-type"]).toBe("off")
  expect(config.rules?.["typescript/no-explicit-any"]).toBe("error")
  expect(config.rules?.["typescript/no-non-null-assertion"]).toBe("error")
  expect(config.rules?.["typescript/only-throw-error"]).toBe("error")
  expect(config.rules?.["typescript/prefer-nullish-coalescing"]).toEqual([
    "error",
    { ignorePrimitives: { boolean: true }, ignoreBooleanCoercion: true },
  ])
  expect(config.rules?.["unicorn/number-literal-case"]).toBeUndefined()
  expect(config.rules?.["unicorn/text-encoding-identifier-case"]).toBeUndefined()
  expect(config.rules?.["typescript/array-type"]).toEqual(["error", { default: "array-simple" }])
  expect(config.rules?.["typescript/method-signature-style"]).toEqual(["error", "property"])
  expect(config.rules?.["unicorn/explicit-length-check"]).toEqual([
    "error",
    { "non-zero": "greater-than" },
  ])
  expect(config.rules?.["unicorn/filename-case"]).toEqual(["error", { case: "kebabCase" }])
  expect(config.rules?.["unicorn/catch-error-name"]).toEqual(["error", { name: "error" }])
  expect(config.rules?.["import/no-default-export"]).toBe("error")
  expect(config.rules?.["promise/prefer-await-to-then"]).toBe("error")
  expect(config.rules?.["vite-plus/prefer-vite-plus-imports"]).toBeUndefined()
})

it("enables vite-plus plugin only when vitePlus option is enabled", () => {
  const withoutVp = oxlint()
  expect(withoutVp.jsPlugins).toEqual([IIVANPOPOV_PLUGIN])

  const withVp = oxlint({ vitePlus: true })
  expect(withVp.jsPlugins).toEqual([IIVANPOPOV_PLUGIN, VITE_PLUS_PLUGIN])
  expect(withVp.rules?.["vite-plus/prefer-vite-plus-imports"]).toBe("error")
})

it("allows toggling built-in presets off and overriding rules per preset", () => {
  const minimal = oxlint({
    typescript: false,
    imports: false,
    unicorn: false,
    promise: false,
    stylistic: false,
    perf: false,
  })

  expect(minimal.plugins).toEqual(["oxc"])
  expect(minimal.categories).toEqual({ correctness: "error" })
  expect(minimal.options).toEqual({ reportUnusedDisableDirectives: "error" })
  expect(minimal.rules?.["func-style"]).toBeUndefined()
  expect(minimal.rules?.["typescript/no-explicit-any"]).toBeUndefined()
  expect(minimal.rules?.["unicorn/explicit-length-check"]).toBeUndefined()
  expect(minimal.rules?.["unicorn/filename-case"]).toBeUndefined()
  expect(minimal.rules?.["import/no-default-export"]).toBeUndefined()
  expect(minimal.rules?.["no-throw-literal"]).toBe("error")
  expect(minimal.overrides).toBeUndefined()

  const customFilenameCase = oxlint({
    unicorn: { rules: { "unicorn/filename-case": "off" } },
  })
  expect(customFilenameCase.rules?.["unicorn/filename-case"]).toBe("off")
  expect(customFilenameCase.rules?.["unicorn/explicit-length-check"]).toEqual([
    "error",
    { "non-zero": "greater-than" },
  ])
})

it("configures svelte preset without typeAware by default and allows explicit override", () => {
  const svelteDefault = oxlint({ svelte: true })
  expect(svelteDefault.options).toEqual({ reportUnusedDisableDirectives: "error" })
  expect(svelteDefault.ignorePatterns).toContain("**/.svelte-kit/**")
  expect(svelteDefault.ignorePatterns).toContain("**/.svelte-check/**")
  expect(svelteDefault.rules?.["typescript/only-throw-error"]).toBeUndefined()
  expect(svelteDefault.rules?.["no-throw-literal"]).toBe("error")
  expect(svelteDefault.overrides).toEqual([
    {
      files: [...DEFAULT_CONFIG_FILES, ...SVELTE_DEFAULT_EXPORT_FILES],
      rules: {
        "import/no-default-export": "off",
        "import/no-anonymous-default-export": "off",
      },
    },
  ])

  const svelteWithTypeAware = oxlint({
    svelte: true,
    typescript: { typeAware: true, typeCheck: false },
  })
  expect(svelteWithTypeAware.options).toEqual({
    reportUnusedDisableDirectives: "error",
    typeAware: true,
  })
  expect(svelteWithTypeAware.rules?.["typescript/only-throw-error"]).toBe("error")
})

it("configures react, a11y, tanstackRouter, and vitest cleanly", () => {
  const full = oxlint({
    vitePlus: true,
    react: { a11y: true },
    tanstackRouter: true,
    vitest: true,
    ignorePatterns: ["**/.agents/**", "**/dist/**"],
    overrides: [{ files: ["src/index.ts"], rules: { "import/no-default-export": "off" } }],
  })

  expect(full.plugins).toEqual([
    "oxc",
    "typescript",
    "import",
    "unicorn",
    "promise",
    "react",
    "jsx-a11y",
  ])
  expect(full.ignorePatterns).toEqual([
    "**/dist/**",
    "**/generated/**",
    "**/routeTree.gen.ts",
    "**/route-tree.gen.ts",
    "**/.agents/**",
  ])
  expect(full.rules?.["typescript/only-throw-error"]).toBe("off")
  expect(full.rules?.["react/exhaustive-deps"]).toBe("error")
  expect(full.rules?.["react/refs"]).toBe("error")
  expect(full.rules?.["react/no-multi-comp"]).toBeUndefined()
  expect(full.rules?.["react/only-export-components"]).toEqual([
    "error",
    {
      allowCompoundComponents: true,
      allowConstantExport: true,
      allowExportNames: ["Route"],
    },
  ])
  expect(full.overrides).toEqual([
    {
      files: [...TANSTACK_ROUTER_ROUTE_FILES],
      excludeFiles: [...TANSTACK_ROUTER_ROUTE_EXCLUDE_FILES],
      rules: { "react/only-export-components": "off" },
    },
    {
      files: [...DEFAULT_CONFIG_FILES],
      rules: {
        "import/no-default-export": "off",
        "import/no-anonymous-default-export": "off",
      },
    },
    {
      files: [...DEFAULT_TEST_FILES],
      plugins: ["vitest"],
      rules: expect.objectContaining({
        "vitest/no-focused-tests": "error",
        "typescript/no-non-null-assertion": "off",
        "typescript/unbound-method": "off",
        "react/only-export-components": "off",
      }),
    },
    {
      files: ["src/index.ts"],
      rules: { "import/no-default-export": "off" },
    },
  ])
})

it("merges variadic extra configs in order", () => {
  const resolved = oxlint(
    { vitePlus: true },
    {
      jsPlugins: [{ name: "rofd", specifier: "@rofd/lint" }],
      rules: { "rofd/layer-boundaries": "error", "typescript/no-explicit-any": "off" },
      ignorePatterns: ["examples/*/gen/**"],
    },
    {
      overrides: [{ files: ["docs/**"], rules: { "vite-plus/prefer-vite-plus-imports": "off" } }],
    },
  )

  expect(resolved.jsPlugins).toEqual([
    IIVANPOPOV_PLUGIN,
    VITE_PLUS_PLUGIN,
    { name: "rofd", specifier: "@rofd/lint" },
  ])
  expect(resolved.rules?.["rofd/layer-boundaries"]).toBe("error")
  expect(resolved.rules?.["typescript/no-explicit-any"]).toBe("off")
  expect(resolved.ignorePatterns).toContain("examples/*/gen/**")
  expect(resolved.overrides?.at(-1)).toEqual({
    files: ["docs/**"],
    rules: { "vite-plus/prefer-vite-plus-imports": "off" },
  })
})

it("executes real oxlint checks across core, filename-case, react compounds, and vitest", async () => {
  const result = await runOxlint(
    {
      "good.ts": [
        `export interface EmptyProps {}`,
        `export interface HandlerContract {`,
        `  onRun: (items: string[]) => boolean`,
        `}`,
        `export const MASK = 0xff_ff`,
        `export const CHARSET = "utf-8"`,
        `export const hasItems = (items: string[], _unused: number): boolean => items.length > 0`,
        ``,
      ].join("\n"),
      "src/routes/about/index.tsx": [
        `const AboutPage = () => <div />`,
        `export const Route = { component: AboutPage }`,
        ``,
      ].join("\n"),
      "src/routes/about/-components/card.tsx": [
        `export const helper = () => 1`,
        `export const Card = () => <div />`,
        ``,
      ].join("\n"),
      "learning-card.module.css.d.ts": `export declare const root: string\n`,
      "$.tsx": [
        `export const Route = { path: "/$" }`,
        `export const CatchAll = () => <div />`,
        ``,
      ].join("\n"),
      "sample.config.ts": `export default { ok: true }\n`,
      "compound-dialog.tsx": [
        `const DialogRoot = ({ label }: { label: string }) => <div>{label}</div>`,
        `const DialogTrigger = ({ onClick, text }: { onClick: () => void; text: string }) => (`,
        `  <button type="button" onClick={onClick}>`,
        `    {text}`,
        `  </button>`,
        `)`,
        `export const Dialog = { Root: DialogRoot, Trigger: DialogTrigger }`,
        ``,
      ].join("\n"),
      "BadCase.ts": [
        `export interface BadContract {`,
        `  onRun(items: Array<string>): boolean`,
        `}`,
        `export function bad(items: any[]): boolean {`,
        `  const sorted = items.sort()`,
        `  const first = sorted[0]!`,
        `  try {`,
        `    if (items.length) return Boolean(first)`,
        `  } catch (err) {`,
        `    return Boolean(err)`,
        `  }`,
        `  return false`,
        `}`,
        `export default bad`,
        ``,
      ].join("\n"),
      "bad-react.tsx": [
        `import React, { useContext } from "react"`,
        `const actions = { press: () => {} }`,
        `export const Bad = () => (`,
        `  <button type="button" onClick={actions.press}>`,
        `    {String(Boolean(React) && Boolean(useContext))}`,
        `  </button>`,
        `)`,
        ``,
      ].join("\n"),
      "sample.test.ts": [
        `import { expect, it } from "vite-plus/test"`,
        `it.only("flags focused test and explicit any, allows non-null assertion", () => {`,
        `  const list: string[] = ["a"]`,
        `  const first = list[0]!`,
        `  const value: any = first`,
        `  expect(value).toEqual("a")`,
        `})`,
        ``,
      ].join("\n"),
    },
    {
      ...oxlint({
        typescript: { typeAware: false },
        react: true,
        tanstackRouter: true,
        vitest: true,
      }),
      jsPlugins: [{ name: "iivanpopov", specifier: PLUGIN_PATH }],
    },
  )

  const diagnosticsFor = (basename: string) =>
    result.diagnostics.filter((d) => path.basename(d.filename) === basename)

  expect(diagnosticsFor("good.ts")).toEqual([])
  expect(diagnosticsFor("learning-card.module.css.d.ts")).toEqual([])
  expect(diagnosticsFor("$.tsx")).toEqual([])
  expect(diagnosticsFor("index.tsx")).toEqual([])
  expect(diagnosticsFor("sample.config.ts")).toEqual([])
  expect(diagnosticsFor("compound-dialog.tsx")).toEqual([])
  expect(diagnosticsFor("card.tsx").map((d) => d.code)).toContain("react(only-export-components)")

  const badCodes = diagnosticsFor("BadCase.ts").map((d) => d.code)
  expect(badCodes).toContain("unicorn(filename-case)")
  expect(badCodes).toContain("typescript(method-signature-style)")
  expect(badCodes).toContain("typescript(array-type)")
  expect(badCodes).toContain("eslint(func-style)")
  expect(badCodes).toContain("typescript(no-explicit-any)")
  expect(badCodes).toContain("unicorn(no-array-sort)")
  expect(badCodes).toContain("typescript(no-non-null-assertion)")
  expect(badCodes).toContain("unicorn(explicit-length-check)")
  expect(badCodes).toContain("unicorn(catch-error-name)")
  expect(badCodes).toContain("import(no-default-export)")

  const badReactCodes = diagnosticsFor("bad-react.tsx").map((d) => d.code)
  expect(badReactCodes).toContain("eslint(no-restricted-imports)")
  expect(badReactCodes).toContain("react(jsx-handler-names)")

  const testCodes = diagnosticsFor("sample.test.ts").map((d) => d.code)
  expect(testCodes).toContain("vitest(no-focused-tests)")
  expect(testCodes).toContain("typescript(no-explicit-any)")
  expect(testCodes).toContain("vitest(prefer-to-be)")
  expect(testCodes).not.toContain("typescript(no-non-null-assertion)")
})

it("supports scoping react preset to specific files via react.files", () => {
  const scoped = oxlint({
    react: { files: ["docs/**/*.{ts,tsx}"], a11y: true },
  })

  expect(scoped.plugins).not.toContain("react")
  expect(scoped.plugins).not.toContain("jsx-a11y")
  expect(scoped.overrides).toContainEqual(
    expect.objectContaining({
      files: ["docs/**/*.{ts,tsx}"],
      plugins: ["react", "jsx-a11y"],
      rules: expect.objectContaining({
        "react/exhaustive-deps": "error",
        "react/refs": "error",
      }),
    }),
  )
})

it("Should enforce Query, Queries, and Mutation suffixes for TanStack Query helpers", async () => {
  const base = oxlint({ typescript: { typeAware: false }, svelte: true })
  const result = await runOxlint(
    {
      "valid-names.ts": [
        `import { createQueries, createQuery, createMutation } from "@tanstack/svelte-query"`,
        `import { useInfiniteQuery, useMutation } from "@tanstack/react-query"`,
        `import { createMutation as localCreateMutation, createQuery as localCreateQuery } from "./local"`,
        ``,
        `export const workspacesQuery = createQuery(() => ({}))`,
        `export const feedQuery = useInfiniteQuery(() => ({}))`,
        `export const detailsQueries = createQueries(() => ({ queries: [] }))`,
        `export const createGroupMutation = createMutation(() => ({}))`,
        `export const deleteUserMutation = useMutation(() => ({}))`,
        `export const custom = localCreateMutation(() => ({}))`,
        `export const customData = localCreateQuery(() => ({}))`,
        ``,
      ].join("\n"),
      "shadowed-names.ts": [
        `import { createMutation, createQuery } from "./local"`,
        ``,
        `export const custom = createMutation(() => ({}))`,
        `export const items = createQuery(() => ({}))`,
        ``,
      ].join("\n"),
      "invalid-names.ts": [
        `import { createMutation, createQueries, createQuery, useMutation as useMut } from "@tanstack/svelte-query"`,
        ``,
        `export const workspaces = createQuery(() => ({}))`,
        `export const details = createQueries(() => ({ queries: [] }))`,
        `export const createGroup = createMutation(() => ({}))`,
        `export const deleteGroup = useMut(() => ({}))`,
        `export const save = (createMutation(() => ({}))) as unknown`,
        ``,
      ].join("\n"),
      "invalid-component.svelte": [
        `<script lang="ts">`,
        `  import { createMutation, createQuery } from "@tanstack/svelte-query"`,
        ``,
        `  const groups = createQuery(() => ({}))`,
        `  const createApiKey = createMutation(() => ({}))`,
        `  const deleteApiKeyMutation = createMutation(() => ({}))`,
        `  void groups`,
        `  void createApiKey`,
        `  void deleteApiKeyMutation`,
        `</script>`,
        ``,
      ].join("\n"),
    },
    {
      ...base,
      jsPlugins: [{ name: "iivanpopov", specifier: PLUGIN_PATH }],
    },
  )

  expect(getDiagnosticCodes(result, "valid-names.ts")).toStrictEqual([])
  expect(getDiagnosticCodes(result, "shadowed-names.ts")).toStrictEqual([])
  expect(getDiagnosticCodes(result, "invalid-names.ts")).toStrictEqual([
    "iivanpopov(query-naming)",
    "iivanpopov(query-naming)",
    "iivanpopov(query-naming)",
    "iivanpopov(query-naming)",
    "iivanpopov(query-naming)",
  ])
  expect(getDiagnosticCodes(result, "invalid-component.svelte")).toStrictEqual([
    "iivanpopov(query-naming)",
    "iivanpopov(query-naming)",
  ])
})

it("Should disallow destructuring TanStack Query helper results", async () => {
  const base = oxlint({ typescript: { typeAware: false }, svelte: true })
  const result = await runOxlint(
    {
      "shadowed-query.ts": [
        `import { createQuery } from "./local"`,
        ``,
        `export const { data } = createQuery(() => ({}))`,
        ``,
      ].join("\n"),
      "invalid-destructuring.ts": [
        `import { createMutation, createQueries, createQuery as cq } from "@tanstack/svelte-query"`,
        ``,
        `export const { mutateAsync } = createMutation(() => ({}))`,
        `export const { data } = cq(() => ({}))`,
        `export const [first] = createQueries(() => ({ queries: [] }))`,
        ``,
      ].join("\n"),
    },
    {
      ...base,
      jsPlugins: [{ name: "iivanpopov", specifier: PLUGIN_PATH }],
    },
  )

  expect(getDiagnosticCodes(result, "shadowed-query.ts")).toStrictEqual([])
  expect(getDiagnosticCodes(result, "invalid-destructuring.ts")).toStrictEqual([
    "iivanpopov(no-query-destructuring)",
    "iivanpopov(no-query-destructuring)",
    "iivanpopov(no-query-destructuring)",
  ])
})
