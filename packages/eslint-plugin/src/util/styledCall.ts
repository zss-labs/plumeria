import type { Rule } from 'eslint';
import type { MemberExpression, Node, ObjectExpression } from 'estree';
import { variableOf } from './coreImport';

const REACT = '@plumeria/react';

function namespaceStyled(context: Rule.RuleContext, node: Node): boolean {
  if (
    node.type !== 'MemberExpression' ||
    node.object.type !== 'Identifier' ||
    !isStaticMember(node) ||
    memberKey(node) !== 'styled'
  )
    return false;
  const variable = variableOf(context, node.object);
  return (
    variable?.defs.some(
      (def) =>
        def.type === 'ImportBinding' &&
        def.parent.source.value === REACT &&
        def.node.type === 'ImportNamespaceSpecifier',
    ) ?? false
  );
}

const memberKey = (node: MemberExpression): string | null => {
  const { property } = node;
  if (!node.computed && property.type === 'Identifier') return property.name;
  if (property.type === 'Literal' && typeof property.value === 'string')
    return property.value;
  if (property.type === 'TemplateLiteral' && property.expressions.length === 0)
    return property.quasis[0].value.cooked ?? null;
  return null;
};

function importedStyled(context: Rule.RuleContext, node: Node): boolean {
  if (namespaceStyled(context, node)) return true;
  if (node.type !== 'Identifier') return false;
  const variable = variableOf(context, node);
  if (!variable) return false;
  return variable.defs.some((def) => {
    if (def.type !== 'ImportBinding' || def.parent.source.value !== REACT)
      return false;
    const specifier = def.node;
    return (
      specifier.type === 'ImportSpecifier' &&
      (specifier.imported.type === 'Identifier'
        ? specifier.imported.name
        : specifier.imported.value) === 'styled'
    );
  });
}

const isStaticMember = (callee: MemberExpression): boolean =>
  !callee.computed ||
  (callee.property.type === 'Literal' &&
    typeof callee.property.value === 'string') ||
  (callee.property.type === 'TemplateLiteral' &&
    callee.property.expressions.length === 0);

export function styledRule(
  context: Rule.RuleContext,
  node: Node,
): ObjectExpression | null {
  if (node.type !== 'CallExpression') return null;
  const callee = node.callee;
  const styled =
    callee.type === 'MemberExpression'
      ? isStaticMember(callee) && importedStyled(context, callee.object)
      : callee.type === 'CallExpression' &&
        importedStyled(context, callee.callee);
  if (!styled) return null;
  const rule = node.arguments[0];
  return rule?.type === 'ObjectExpression' ? rule : null;
}
