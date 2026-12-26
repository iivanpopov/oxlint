import type { RuleDefinition } from "../../utils/types"
import { createTanstackCallMatcher, QUERY_FACTORIES } from "../../utils/tanstack-query"

export const noQueryDestructuringRule: RuleDefinition = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow destructuring return values of TanStack Query `create*` and `use*` helpers.",
    },
    messages: {
      noQueryDestructuring:
        "Do not destructure the result of `{{name}}()`. Assign it to a variable to preserve reactivity and identity.",
    },
  },
  createOnce(context) {
    const matcher = createTanstackCallMatcher(QUERY_FACTORIES)

    return {
      Program() {
        matcher.reset()
      },
      ImportDeclaration(node) {
        matcher.visitImport(node)
      },
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern" && node.id.type !== "ArrayPattern") return
        const matchedName = matcher.getMatchedCallName(node.init)
        if (!matchedName) return

        context.report({
          node: node.id,
          messageId: "noQueryDestructuring",
          data: {
            name: matchedName,
          },
        })
      },
    }
  },
}
