import type { AstNode, ImportDeclarationNode } from "./types"
import {
  getImportedName,
  isCallExpression,
  isIdentifier,
  isMemberExpression,
  unwrapExpression,
} from "./ast"

export const MUTATION_FACTORIES = new Set(["createMutation", "useMutation"])

export const SINGLE_QUERY_FACTORIES = new Set([
  "createQuery",
  "useQuery",
  "createInfiniteQuery",
  "useInfiniteQuery",
  "createSuspenseQuery",
  "useSuspenseQuery",
  "createSuspenseInfiniteQuery",
  "useSuspenseInfiniteQuery",
])

export const MULTI_QUERY_FACTORIES = new Set([
  "createQueries",
  "useQueries",
  "createSuspenseQueries",
  "useSuspenseQueries",
])

export const QUERY_NAMING_FACTORIES = new Set([
  ...MUTATION_FACTORIES,
  ...SINGLE_QUERY_FACTORIES,
  ...MULTI_QUERY_FACTORIES,
])

export const QUERY_FACTORIES = new Set([
  ...QUERY_NAMING_FACTORIES,
  "createMutationState",
  "useMutationState",
])

export const getExpectedQuerySuffix = (
  factoryName: string,
): "Mutation" | "Query" | "Queries" | null => {
  if (MUTATION_FACTORIES.has(factoryName)) return "Mutation"
  if (SINGLE_QUERY_FACTORIES.has(factoryName)) return "Query"
  if (MULTI_QUERY_FACTORIES.has(factoryName)) return "Queries"
  return null
}

export interface TanstackCallMatcher {
  reset: () => void
  visitImport: (node: ImportDeclarationNode) => void
  getMatchedCallName: (init: AstNode | null | undefined) => string | null
}

export const createTanstackCallMatcher = (
  factoryNames: ReadonlySet<string>,
): TanstackCallMatcher => {
  const aliases = new Map<string, string>()
  const shadows = new Set<string>()

  return {
    reset() {
      aliases.clear()
      shadows.clear()
    },
    visitImport(node) {
      const source = node.source?.value
      if (typeof source !== "string") return

      const isTanstack = source.startsWith("@tanstack/")
      for (const specifier of node.specifiers) {
        if (specifier.type === "ImportSpecifier") {
          const importedName = getImportedName(specifier)
          if (isTanstack && importedName && factoryNames.has(importedName)) {
            aliases.set(specifier.local.name, importedName)
          } else if (!isTanstack && factoryNames.has(specifier.local.name)) {
            shadows.add(specifier.local.name)
          }
        } else if (!isTanstack && factoryNames.has(specifier.local.name)) {
          shadows.add(specifier.local.name)
        }
      }
    },
    getMatchedCallName(init) {
      const unwrapped = unwrapExpression(init)
      if (!isCallExpression(unwrapped)) return null

      const { callee } = unwrapped
      if (isIdentifier(callee)) {
        const aliased = aliases.get(callee.name)
        if (aliased) return aliased
        if (factoryNames.has(callee.name) && !shadows.has(callee.name)) return callee.name
        return null
      }

      if (isMemberExpression(callee) && !callee.computed && isIdentifier(callee.property)) {
        return factoryNames.has(callee.property.name) ? callee.property.name : null
      }

      return null
    },
  }
}
