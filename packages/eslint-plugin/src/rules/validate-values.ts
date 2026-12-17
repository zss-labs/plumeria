/**
 * @fileoverview Validate CSS property values
 */

import { Rule } from 'eslint';
import type {
  ImportSpecifier,
  Literal,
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

    function checkStyleObject(node: Rule.Node) {
      const obj = node as ObjectExpression;
      obj.properties.forEach((prop: Property | SpreadElement) => {
        const property = prop as Property;
        if (property.type !== 'Property' || !property.key || !property.value) {
          return;
        }

        // 1. Nested Object (Recursion first)
        if (property.value.type === 'ObjectExpression') {
          if (!property.computed && property.key.type === 'Identifier') {
            const keyName = property.key.name;
            if (validData[keyName]) {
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
        if (
          property.computed ||
          property.key.type !== 'Identifier' ||
          typeof property.key.name !== 'string'
        ) {
          return;
        }

        const key = property.key.name;
        if (!validData[key]) return;

        const valueNode = property.value;
        let rawValue: Literal['value'];
        if (valueNode.type === 'Literal') {
          rawValue = valueNode.value;
        } else if (
          valueNode.type === 'UnaryExpression' &&
          (valueNode.operator === '-' || valueNode.operator === '+') &&
          valueNode.argument.type === 'Literal' &&
          typeof valueNode.argument.value === 'number'
        ) {
          rawValue =
            valueNode.operator === '-'
              ? -valueNode.argument.value
              : valueNode.argument.value;
        } else {
          return;
        }

        // Boolean and null primitives
        if (typeof rawValue === 'boolean' || rawValue === null) {
          context.report({
            node: property.value,
            messageId: 'invalidPrimitive',
            data: {
              key,
              type: rawValue === null ? 'null' : 'boolean',
              value: String(rawValue),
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
            (integerGroupProperties.includes(key) &&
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
        if (
          prop.type !== 'Property' ||
          prop.computed ||
          prop.key.type !== 'Identifier'
        ) {
          continue;
        }
        if (prop.key.name === 'syntax') {
          if (prop.value.type !== 'Literal') return;
          if (typeof prop.value.value !== 'string') return;
          syntax = prop.value.value;
        } else if (prop.key.name === 'initialValue') {
          initialValue = prop.value;
        }
      }
      if (!initialValue || initialValue.type !== 'Literal') return;
      const raw = initialValue.value;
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
            ? node.callee.object.type === 'Identifier' &&
              plumeriaAliases[node.callee.object.name] === 'NAMESPACE' &&
              node.callee.property.type === 'Identifier'
              ? node.callee.property.name
              : null
            : node.callee.type === 'Identifier'
              ? plumeriaAliases[node.callee.name]
              : null;
        if (calleeName === 'varType') {
          checkVarType(node.arguments[0] as Rule.Node | undefined);
          return;
        }

        let isCssProperties = false;

        let isPositionTry = false;
        if (node.callee.type === 'MemberExpression') {
          if (
            node.callee.object.type === 'Identifier' &&
            plumeriaAliases[node.callee.object.name] === 'NAMESPACE'
          ) {
            const propertyName =
              node.callee.property.type === 'Identifier'
                ? node.callee.property.name
                : null;
            if (
              propertyName === 'create' ||
              propertyName === 'keyframes' ||
              propertyName === 'viewTransitionClass' ||
              propertyName === 'positionTry'
            ) {
              isCssProperties = true;
              isPositionTry = propertyName === 'positionTry';
            }
          }
        } else if (node.callee.type === 'Identifier') {
          const alias = plumeriaAliases[node.callee.name];
          if (
            alias === 'create' ||
            alias === 'keyframes' ||
            alias === 'viewTransitionClass' ||
            alias === 'positionTry'
          ) {
            isCssProperties = true;
            isPositionTry = alias === 'positionTry';
          }
        }

        if (!isCssProperties) return;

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
