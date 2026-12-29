import type { Rule } from 'eslint';
import type { Node, ObjectExpression, Property } from 'estree';
import { callsCore } from './coreImport';

const TYPESCRIPT_FILE = /\.[cm]?tsx?$/i;

type ConstAssertion = {
  type: string;
  expression: Node;
  typeAnnotation?: { typeName?: { name?: string } };
};

export const isTypeScript = (context: Rule.RuleContext): boolean =>
  TYPESCRIPT_FILE.test(context.filename);

export const withoutConst = (node: Node): Node => {
  const { type, expression, typeAnnotation } =
    node as unknown as ConstAssertion;
  return type === 'TSAsExpression' && typeAnnotation?.typeName?.name === 'const'
    ? expression
    : node;
};

const hasLiteralType = (context: Rule.RuleContext, key: Node): boolean => {
  if (key.type === 'Literal') return true;
  if (key.type === 'TemplateLiteral') return key.expressions.length === 0;
  return (
    callsCore(context, key, 'marker') || callsCore(context, key, 'extended')
  );
};

export const hasTypedKeys = (
  context: Rule.RuleContext,
  object: ObjectExpression,
): boolean =>
  object.properties.every(
    (property) =>
      property.type !== 'Property' ||
      !(property as Property).computed ||
      hasLiteralType(context, property.key as Node),
  );
