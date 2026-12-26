export interface AstNode {
  type: string
  [key: string]: unknown
}

export interface IdentifierNode extends AstNode {
  type: "Identifier"
  name: string
}

export interface MemberExpressionNode extends AstNode {
  type: "MemberExpression"
  computed: boolean
  property: AstNode
}

export interface CallExpressionNode extends AstNode {
  type: "CallExpression"
  callee: AstNode
}

export interface ImportSpecifierNode extends AstNode {
  type: "ImportSpecifier"
  imported: AstNode
  local: IdentifierNode
}

export interface ImportNamedSpecifierNode extends AstNode {
  type: "ImportDefaultSpecifier" | "ImportNamespaceSpecifier"
  local: IdentifierNode
}

export interface ImportDeclarationNode extends AstNode {
  type: "ImportDeclaration"
  source: { type: "Literal"; value: unknown }
  specifiers: Array<ImportSpecifierNode | ImportNamedSpecifierNode>
}

export interface VariableDeclaratorNode extends AstNode {
  type: "VariableDeclarator"
  id: AstNode
  init: AstNode | null | undefined
}

export interface RuleContext {
  report: (descriptor: { node: AstNode; messageId: string; data?: Record<string, string> }) => void
}

export interface RuleVisitor {
  Program?: () => void
  ImportDeclaration?: (node: ImportDeclarationNode) => void
  VariableDeclarator?: (node: VariableDeclaratorNode) => void
}

export interface RuleDefinition {
  meta: {
    type: "problem" | "suggestion" | "layout"
    docs: {
      description: string
    }
    messages: Record<string, string>
  }
  createOnce: (context: RuleContext) => RuleVisitor
}

export interface PluginDefinition {
  meta: {
    name: string
  }
  rules: Record<string, RuleDefinition>
}
