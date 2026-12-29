/**
 * @fileoverview Validate CSS property values
 */

import { Rule } from 'eslint';
import type {
  Literal,
  MemberExpression,
  Node,
  ObjectExpression,
  Property,
  SpreadElement,
} from 'estree';
import { validData } from '../util/validData';
import { suggestKeyword } from '../util/keywordSuggestion';
import { styleObjectFromValue } from '../util/styleObject';
import { styledRule } from '../util/styledCall';
import { variableOf } from '../util/coreImport';
import { hasTypedKeys, isTypeScript, withoutConst } from '../util/typeReported';
import { typesAccept } from '../parser/typeCheck';
import { parseValue, TokenType } from '../parser';
import {
  allowsNumberSet,
  gridItemProperties,
  integerGroupProperties,
  nonNegativeNumberProperties,
  nonNegativeProperties,
  positiveIntegerProperties,
} from '../parser/properties/groups';
import { checkInitialValue } from '../parser/syntax';
import {
  hasValidator,
  isValidValue,
  matchesValidator,
} from '../parser/validate';

const TYPE_ONLY_WRAPPERS = new Set(['TSAsExpression', 'TSSatisfiesExpression']);

const unwrapType = (node: Node): Node => {
  let current = node as Node & { expression?: Node };
  while (TYPE_ONLY_WRAPPERS.has(current.type) && current.expression)
    current = current.expression as Node & { expression?: Node };
  return current;
};

const literalValue = (input: Node): Literal['value'] | undefined => {
  const node = unwrapType(input);
  if (node.type === 'Literal') return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0)
    return node.quasis[0].value.cooked ?? undefined;
  if (
    node.type === 'UnaryExpression' &&
    (node.operator === '-' || node.operator === '+') &&
    node.argument.type === 'Literal' &&
    typeof node.argument.value === 'number'
  )
    return node.operator === '-' ? -node.argument.value : node.argument.value;
  return undefined;
};

const invalidPrimitiveType = (
  node: Node,
  value: Literal['value'],
): string | null => {
  if (node.type === 'Literal' && 'regex' in node) return 'RegExp';
  if (node.type === 'Literal' && 'bigint' in node) return 'bigint';
  if (value === null) return 'null';
  if (typeof value === 'boolean') return 'boolean';
  return null;
};

const memberName = (callee: MemberExpression): string | null => {
  if (!callee.computed)
    return callee.property.type === 'Identifier' ? callee.property.name : null;
  const raw = literalValue(callee.property);
  return typeof raw === 'string' ? raw : null;
};

const numberValidatedProperties = new Set([
  ...integerGroupProperties,
  'animationIterationCount',
  'borderImageSlice',
  'maskBorderSlice',
  'columns',
  'fontWeight',
  'strokeDasharray',
  'strokeMiterlimit',
  'hyphenateLimitChars',
  'initialLetter',
  'mathDepth',
  'textAutospaceSize',
]);

const isNumberLiteral = (value: string): boolean => {
  const { nodes } = parseValue(value.trim());
  return (
    nodes.length === 1 &&
    nodes[0].kind === 'token' &&
    nodes[0].token[0] === TokenType.Number
  );
};

function valueHint(key: string, value: string): string {
  if (integerGroupProperties.includes(key) && isNumberLiteral(value)) {
    return positiveIntegerProperties.includes(key)
      ? ' Use a positive integer.'
      : ' Use an integer.';
  }
  const suggestion = suggestKeyword(key, value);
  if (suggestion) return ` Did you mean '${suggestion}'?`;
  const keywords = [...new Set(validData[key])];
  if (keywords.length === 0) return '';
  if (!hasValidator(key)) return ` Property keywords: ${keywords.join(', ')}.`;
  return ` Keyword examples include ${keywords
    .slice(0, 3)
    .map((keyword) => `'${keyword}'`)
    .join(', ')}.`;
}

// --- Rule Export ---
export const validateValues: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Validate camelCase CSS property values in JS objects or JSX',
    },
    messages: {
      validateValue: "'{{key}}' has an invalid value '{{value}}'.{{hint}}",
      invalidPrimitive:
        "'{{key}}' cannot be assigned a {{type}} value ({{value}}). CSS properties require string or number values.",
      invalidNumber:
        "'{{key}}' does not accept numeric values. Expected a string value.",
      varTypeMismatch:
        "css.varType initialValue '{{value}}' does not match the syntax '{{syntax}}'.",
      varTypeDependent:
        "css.varType initialValue '{{value}}' depends on the font, a container or var(), so the browser drops the @property. Use a value that does not depend on where it is used.",
    },
    schema: [
      {
        type: 'object',
        properties: { mode: { enum: ['normal', 'strict'] } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const sharesWithTypes =
      context.options[0]?.mode !== 'strict' && isTypeScript(context);

    const aliasOf = (node: Node): string | undefined => {
      if (node.type !== 'Identifier') return undefined;
      for (const def of variableOf(context, node)?.defs ?? []) {
        if (
          def.type !== 'ImportBinding' ||
          def.parent.source.value !== '@plumeria/core'
        )
          continue;
        const specifier = def.node;
        if (specifier.type !== 'ImportSpecifier') return 'NAMESPACE';
        return specifier.imported.type === 'Identifier'
          ? specifier.imported.name
          : String(specifier.imported.value);
      }
      return undefined;
    };

    const staticKey = (property: Property): string | null => {
      const { key } = property;
      if (!property.computed && key.type === 'Identifier') return key.name;
      const raw = key.type === 'Identifier' ? undefined : literalValue(key);
      return typeof raw === 'string' ? raw : null;
    };

    function checkStyleObject(node: Rule.Node, inTypedStyle = false) {
      const obj = node as ObjectExpression;
      const typed = inTypedStyle && hasTypedKeys(context, obj);
      obj.properties.forEach((prop: Property | SpreadElement) => {
        if (prop.type === 'SpreadElement') {
          if (prop.argument.type === 'ObjectExpression')
            checkStyleObject(prop.argument as Rule.Node, typed);
          return;
        }
        const property = prop as Property;
        if (property.type !== 'Property' || !property.key || !property.value) {
          return;
        }

        const inner = unwrapType(property.value);
        if (inner.type === 'ArrayExpression') {
          const keyName = staticKey(property);
          if (keyName !== null && Object.hasOwn(validData, keyName)) {
            context.report({
              node: property.value,
              messageId: 'invalidPrimitive',
              data: { key: keyName, type: 'array', value: 'array' },
            });
          }
          return;
        }

        // 1. Nested Object (Recursion first)
        if (inner.type === 'ObjectExpression') {
          const keyName = staticKey(property);
          if (keyName !== null) {
            if (Object.hasOwn(validData, keyName)) {
              context.report({
                node: property.value,
                messageId: 'invalidPrimitive',
                data: { key: keyName, type: 'object', value: 'object' },
              });
            }
          }
          checkStyleObject(
            inner as Rule.Node,
            typed && inner === withoutConst(property.value),
          );
          return;
        }

        // 2. Computed prop or non-identifier key check
        const key = staticKey(property);
        if (key === null || !Object.hasOwn(validData, key)) return;

        const rawValue = literalValue(property.value);
        if (rawValue === undefined) return;

        const primitiveType = invalidPrimitiveType(property.value, rawValue);
        if (primitiveType) {
          context.report({
            node: property.value,
            messageId: 'invalidPrimitive',
            data: {
              key,
              type: primitiveType,
              value: context.sourceCode.getText(property.value),
            },
          });
          return;
        }

        const reportedByTypes = () =>
          typed &&
          inner === withoutConst(property.value) &&
          (typeof rawValue === 'string' || typeof rawValue === 'number') &&
          !typesAccept(key, rawValue);

        // Number check (O(1) using precomputed Set)
        if (typeof rawValue === 'number') {
          if (!allowsNumberSet.has(key)) {
            if (reportedByTypes()) return;
            context.report({
              node: property.value,
              messageId: 'invalidNumber',
              data: { key },
            });
          } else if (
            !Number.isFinite(rawValue) ||
            (gridItemProperties.includes(key) &&
              (!Number.isInteger(rawValue) || rawValue === 0)) ||
            (numberValidatedProperties.has(key) &&
              !matchesValidator(key, String(rawValue))) ||
            ((nonNegativeProperties.has(key) ||
              nonNegativeNumberProperties.includes(key)) &&
              rawValue < 0)
          ) {
            if (reportedByTypes()) return;
            context.report({
              node: property.value,
              messageId: 'validateValue',
              data: {
                key,
                value: String(rawValue),
                hint: valueHint(key, String(rawValue)),
              },
            });
          }
          return;
        }

        if (typeof rawValue !== 'string') return;
        const value = rawValue;
        if (isValidValue(key, value) || reportedByTypes()) return;
        context.report({
          node: property.value,
          messageId: 'validateValue',
          data: { key, value, hint: valueHint(key, value) },
        });
      });
    }

    function checkVarType(arg: Rule.Node | undefined) {
      if (!arg || arg.type !== 'ObjectExpression') return;
      let syntax = '*';
      let initialValue: Property['value'] | null = null;
      for (const prop of arg.properties) {
        if (prop.type !== 'Property') continue;
        const key = staticKey(prop);
        if (key === 'syntax') {
          const raw = literalValue(prop.value);
          if (typeof raw !== 'string') return;
          syntax = raw;
        } else if (key === 'initialValue') {
          initialValue = prop.value;
        }
      }
      if (!initialValue) return;
      const raw = literalValue(initialValue);
      if (typeof raw !== 'string' && typeof raw !== 'number') return;
      const value = String(raw);
      const messageId = checkInitialValue(syntax, value);
      if (messageId) {
        context.report({
          node: initialValue,
          messageId,
          data: { value, syntax },
        });
      }
    }

    return {
      CallExpression(node) {
        const styled = styledRule(context, node);
        if (styled) {
          checkStyleObject(styled as Rule.Node);
          return;
        }
        const calleeName =
          node.callee.type === 'MemberExpression'
            ? aliasOf(node.callee.object) === 'NAMESPACE'
              ? memberName(node.callee)
              : null
            : aliasOf(node.callee);
        if (calleeName === 'varType') {
          checkVarType(node.arguments[0] as Rule.Node | undefined);
          return;
        }

        const isPositionTry = calleeName === 'positionTry';
        if (
          calleeName !== 'create' &&
          calleeName !== 'keyframes' &&
          calleeName !== 'viewTransitionClass' &&
          !isPositionTry
        )
          return;

        node.arguments.forEach((input) => {
          const arg = unwrapType(input);
          if (arg.type === 'ObjectExpression') {
            if (isPositionTry) {
              checkStyleObject(arg as Rule.Node);
              return;
            }
            const checkStyles = (
              styles: ObjectExpression,
              inTypedStyles: boolean,
            ) => {
              const typed = inTypedStyles && hasTypedKeys(context, styles);
              styles.properties.forEach((prop) => {
                if (prop.type === 'SpreadElement') {
                  if (prop.argument.type === 'ObjectExpression')
                    checkStyles(prop.argument, typed);
                  return;
                }
                const style = styleObjectFromValue(prop.value);
                if (style)
                  checkStyleObject(
                    style as Rule.Node,
                    typed && style === withoutConst(prop.value),
                  );
              });
            };
            checkStyles(
              arg,
              sharesWithTypes &&
                calleeName === 'create' &&
                !(node as { typeArguments?: unknown }).typeArguments &&
                arg === withoutConst(input),
            );
          }
        });
      },
    };
  },
};
