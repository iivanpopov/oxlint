import type { RuleDefinition } from "../../utils/types"
import { isIdentifier } from "../../utils/ast"
import {
  createTanstackCallMatcher,
  getExpectedQuerySuffix,
  QUERY_NAMING_FACTORIES,
} from "../../utils/tanstack-query"

export const queryNamingRule: RuleDefinition = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require variables initialized with TanStack Query helpers to end with `Query`, `Queries`, or `Mutation`.",
    },
    messages: {
      requireSuffix:
        "TanStack Query variable '{{name}}' initialized with `{{factory}}()` must end with `{{suffix}}` (e.g., '{{suggested}}').",
    },
  },
  createOnce(context) {
    const matcher = createTanstackCallMatcher(QUERY_NAMING_FACTORIES)

    return {
      Program() {
        matcher.reset()
      },
      ImportDeclaration(node) {
        matcher.visitImport(node)
      },
      VariableDeclarator(node) {
        if (!isIdentifier(node.id)) return
        const factory = matcher.getMatchedCallName(node.init)
        if (!factory) return

        const suffix = getExpectedQuerySuffix(factory)
        if (!suffix) return

        const { name } = node.id
        if (name.endsWith(suffix)) return

        context.report({
          node: node.id,
          messageId: "requireSuffix",
          data: {
            name,
            factory,
            suffix,
            suggested: `${name}${suffix}`,
          },
        })
      },
    }
  },
}
