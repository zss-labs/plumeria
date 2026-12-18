/**
 * @fileoverview Validate at-rules inside css.create.
 */

import type { TSESTree } from '@typescript-eslint/utils';
import { Rule } from 'eslint';
import { styleObjectFromValue } from '../util/styleObject';
import { styledRule } from '../util/styledCall';
import { staticValueResolver } from '../util/staticValue';
import {
  atRuleName,
  isWhitespace,
  parseValue,
  someNode,
  TokenType,
  type ValueNode,
} from '../parser';

const VALID_AT_RULES = ['@media', '@container', '@supports'];

const conditionExamples: { [name: string]: string } = {
  '@media': '@media (width >= 40rem)',
  '@container': '@container (inline-size >= 40rem)',
  '@supports': '@supports (display: grid)',
};

const isPreludeContent = (node: ValueNode): boolean =>
  node.kind === 'function' ||
  (node.kind === 'token' &&
    node.token[0] !== TokenType.Whitespace &&
    node.token[0] !== TokenType.CloseParen);

export function isValidAtRule(rule: string): boolean {
  if (rule === '@starting-style') return true;
  const { nodes, balanced } = parseValue(rule);
  if (!balanced) return false;
  const keyword = atRuleName(rule, nodes);
  if (keyword === null || !VALID_AT_RULES.includes(keyword)) return false;
  const next = nodes[1];
  const separated =
    next !== undefined &&
    ((isWhitespace(next) && rule[next.start] === ' ') ||
      (next.kind === 'block' && next.open === '('));
  return separated && someNode(nodes.slice(1), isPreludeContent);
}

export const validateAtRules: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Validate at-rules inside css.create.',
    },
    messages: {
      missingCondition:
        "'{{ name }}' needs a condition, for example '{{ example }}'.",
      unbalancedCondition:
        "'{{ name }}' has unbalanced parentheses in its condition.",
      unexpectedCondition:
        "'@starting-style' takes no condition. Use '@starting-style' alone.",
      unsupportedAtRule:
        "'{{ name }}' is not supported here. Use @media, @container, @supports or @starting-style.",
    },
    schema: [],
  },
  create(context) {
    const plumeriaAliases: Record<string, string> = {};
    const staticValue = staticValueResolver(context);

    function getKeyString(node: TSESTree.Node): string | null {
      if (node.type === 'Literal' && typeof node.value === 'string') {
        return node.value;
      }
      const value = staticValue(node);
      return typeof value === 'string' ? value : null;
    }

    function checkProperties(node: TSESTree.ObjectExpression): void {
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;
        const key = getKeyString(prop.key);
        if (key?.startsWith('@') && !isValidAtRule(key)) {
          const name = atRuleName(key) ?? '@';
          if (!parseValue(key).balanced) {
            context.report({
              node: prop.key,
              messageId: 'unbalancedCondition',
              data: { name },
            });
          } else if (name in conditionExamples) {
            context.report({
              node: prop.key,
              messageId: 'missingCondition',
              data: { name, example: conditionExamples[name] },
            });
          } else if (name === '@starting-style') {
            context.report({
              node: prop.key,
              messageId: 'unexpectedCondition',
            });
          } else {
            context.report({
              node: prop.key,
              messageId: 'unsupportedAtRule',
              data: { name },
            });
          }
        }
        if (prop.value.type === 'ObjectExpression') {
          checkProperties(prop.value);
        }
      }
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== '@plumeria/core') return;
        node.specifiers.forEach((specifier) => {
          if (
            specifier.type === 'ImportNamespaceSpecifier' ||
            specifier.type === 'ImportDefaultSpecifier'
          ) {
            plumeriaAliases[specifier.local.name] = 'NAMESPACE';
          } else {
            const importedName =
              specifier.imported.type === 'Identifier'
                ? specifier.imported.name
                : String(specifier.imported.value);
            plumeriaAliases[specifier.local.name] = importedName;
          }
        });
      },
      CallExpression(node) {
        const styled = styledRule(context, node);
        if (styled) {
          checkProperties(styled as unknown as TSESTree.ObjectExpression);
          return;
        }
        let isCssCreate = false;
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'Identifier' &&
          plumeriaAliases[node.callee.object.name] === 'NAMESPACE' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'create'
        ) {
          isCssCreate = true;
        } else if (
          node.callee.type === 'Identifier' &&
          plumeriaAliases[node.callee.name] === 'create'
        ) {
          isCssCreate = true;
        }
        if (!isCssCreate || node.arguments[0]?.type !== 'ObjectExpression') {
          return;
        }
        for (const prop of node.arguments[0].properties) {
          if (prop.type !== 'Property') continue;
          const style = styleObjectFromValue(prop.value);
          if (style) checkProperties(style as TSESTree.ObjectExpression);
        }
      },
    };
  },
};
