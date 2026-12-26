import type { PluginDefinition } from "./plugin/utils/types"
import { noQueryDestructuringRule } from "./plugin/rules/tanstack-query/no-query-destructuring"
import { queryNamingRule } from "./plugin/rules/tanstack-query/query-naming"

export type { PluginDefinition, RuleDefinition } from "./plugin/utils/types"
export { noQueryDestructuringRule } from "./plugin/rules/tanstack-query/no-query-destructuring"
export { queryNamingRule } from "./plugin/rules/tanstack-query/query-naming"

export const rules = {
  "query-naming": queryNamingRule,
  "no-query-destructuring": noQueryDestructuringRule,
}

export const plugin: PluginDefinition = {
  meta: {
    name: "iivanpopov",
  },
  rules,
}

export default plugin
