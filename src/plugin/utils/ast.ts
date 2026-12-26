import type {
  AstNode,
  CallExpressionNode,
  IdentifierNode,
  ImportSpecifierNode,
  MemberExpressionNode,
} from "./types"

const WRAPPER_EXPRESSION_TYPES = new Set([
  "ParenthesizedExpression",
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
])

export const unwrapExpression = (node: AstNode | null | undefined): AstNode | null => {
  let current: AstNode | null | undefined = node
  while (current && WRAPPER_EXPRESSION_TYPES.has(current.type)) {
    current = current.expression as AstNode | null | undefined
  }
  return current ?? null
}

export const isIdentifier = (node: AstNode | null | undefined): node is IdentifierNode =>
  node?.type === "Identifier" && typeof node.name === "string"

export const isMemberExpression = (
  node: AstNode | null | undefined,
): node is MemberExpressionNode => node?.type === "MemberExpression"

export const isCallExpression = (node: AstNode | null | undefined): node is CallExpressionNode =>
  node?.type === "CallExpression"

export const getImportedName = (specifier: ImportSpecifierNode): string | null => {
  if (isIdentifier(specifier.imported)) return specifier.imported.name
  if (specifier.imported.type === "Literal" && typeof specifier.imported.value === "string") {
    return specifier.imported.value
  }
  return null
}
