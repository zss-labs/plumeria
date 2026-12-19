/**
 * @fileoverview Validate CSS property values
 */

import { Rule, Scope } from 'eslint';
import type {
  ImportSpecifier,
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
import { parseValue, TokenType } from '../parser';
import {
  allowsNumberSet,
  integerGroupProperties,
  nonNegativeProperties,
  positiveIntegerProperties,
} from '../parser/properties/groups';
import { checkInitialValue } from '../parser/syntax';
import {
  hasValidator,
  isValidValue,
  matchesValidator,
} from '../parser/validate';

const literalValue = (node: Node): Literal['value'] | undefined => {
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
    schema: [],
  },
  create(context) {
    const plumeriaAliases: Record<string, string> = {};

    const aliasOf = (node: Node): string | undefined => {
      if (
        node.type !== 'Identifier' ||
        !Object.hasOwn(plumeriaAliases, node.name)
      )
        return undefined;
      let scope: Scope.Scope | null = context.sourceCode.getScope(
        node as Rule.Node,
      );
      while (scope) {
        const variable = scope.set.get(node.name);
        if (variable)
          return variable.defs.some((def) => def.type === 'ImportBinding')
            ? plumeriaAliases[node.name]
            : undefined;
        scope = scope.upper;
      }
      return undefined;
    };

    const staticKey = (property: Property): string | null => {
      const { key } = property;
      if (property.computed) return null;
      if (key.type === 'Identifier') return key.name;
      if (key.type === 'Literal' && typeof key.value === 'string')
        return key.value;
      return null;
    };

    function checkStyleObject(node: Rule.Node) {
      const obj = node as ObjectExpression;
      obj.properties.forEach((prop: Property | SpreadElement) => {
        const property = prop as Property;
        if (property.type !== 'Property' || !property.key || !property.value) {
          return;
        }

        // 1. Nested Object (Recursion first)
        if (property.value.type === 'ObjectExpression') {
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
          checkStyleObject(property.value as Rule.Node);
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

        // Number check (O(1) using precomputed Set)
        if (typeof rawValue === 'number') {
          if (!allowsNumberSet.has(key)) {
            context.report({
              node: property.value,
              messageId: 'invalidNumber',
              data: { key },
            });
          } else if (
            !Number.isFinite(rawValue) ||
            (numberValidatedProperties.has(key) &&
              !matchesValidator(key, String(rawValue))) ||
            (nonNegativeProperties.has(key) && rawValue < 0)
          ) {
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
        if (isValidValue(key, value)) return;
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
      ImportDeclaration(node) {
        if (node.source.value === '@plumeria/core') {
          node.specifiers.forEach((specifier) => {
            if (
              specifier.type === 'ImportNamespaceSpecifier' ||
              specifier.type === 'ImportDefaultSpecifier'
            ) {
              plumeriaAliases[specifier.local.name] = 'NAMESPACE';
            } else {
              const spec = specifier as ImportSpecifier;
              const importedName =
                spec.imported.type === 'Identifier'
                  ? spec.imported.name
                  : String(spec.imported.value);
              plumeriaAliases[specifier.local.name] = importedName;
            }
          });
        }
      },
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

        node.arguments.forEach((arg) => {
          if (arg.type === 'ObjectExpression') {
            if (isPositionTry) {
              checkStyleObject(arg as Rule.Node);
              return;
            }
            arg.properties.forEach((prop) => {
              if (prop.type !== 'Property') return;
              const style = styleObjectFromValue(prop.value);
              if (style) checkStyleObject(style as Rule.Node);
            });
          }
        });
      },
    };
  },
};
