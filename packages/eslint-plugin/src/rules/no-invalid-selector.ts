/**
 * @fileoverview Disallow invalid selector nesting (e.g. Pseudo -> Query, Query -> Query) based on Plumeria rules.
 */

import type { TSESTree } from '@typescript-eslint/utils';
import { Rule } from 'eslint';
import {
  MAX_SELECTOR_NESTING,
  findInvalidSelector,
  stripSelectorComments,
} from 'zss-engine';
import { styleObjectFromValue } from '../util/styleObject';
import { staticValueResolver } from '../util/staticValue';
import {
  atRuleName,
  isComma,
  parseValue,
  TokenType,
  type ValueNode,
} from '../parser';

type SelectorType =
  | 'QUERY'
  | 'PSEUDO'
  | 'CLASS'
  | 'PROPERTY'
  | 'SKIP'
  | 'UNKNOWN';

type PseudoCall = {
  prefix: string;
  name: string;
  start: number;
  end: number;
  args: string;
};

const flattenablePseudos = new Set([
  'is',
  'where',
  'matches',
  '-webkit-any',
  '-moz-any',
  'current',
  'past',
  'future',
  'has',
  'host',
  'host-context',
  'lang',
  'dir',
  'state',
  'part',
  'slotted',
  'nth-child',
  'nth-last-child',
  'nth-of-type',
  'nth-last-of-type',
  'nth-col',
  'nth-last-col',
  'heading',
  'active-view-transition-type',
  'highlight',
  'view-transition-group',
  'view-transition-image-pair',
  'view-transition-old',
  'view-transition-new',
  'cue',
  'cue-region',
  'picker',
  'scroll-button',
]);

const isColon = (node: ValueNode | undefined): boolean =>
  node?.kind === 'token' && node.token[0] === TokenType.Colon;

function findPseudoCalls(text: string): PseudoCall[] {
  const { nodes } = parseValue(text);
  const calls: PseudoCall[] = [];
  for (let i = 0; i < nodes.length; i++) {
    if (!isColon(nodes[i])) continue;
    const double = isColon(nodes[i + 1]);
    const target = nodes[i + (double ? 2 : 1)];
    if (target?.kind !== 'function' || !target.closed) continue;
    calls.push({
      prefix: double ? '::' : ':',
      name: target.name,
      start: nodes[i].start,
      end: target.end,
      args: text.slice(target.token[3] + 1, target.end - 1),
    });
    i += double ? 2 : 1;
  }
  return calls;
}

function isKeyframeOffset(key: string): boolean {
  const { nodes } = parseValue(key);
  const node = nodes[0];
  if (nodes.length !== 1 || node.kind !== 'token') return false;
  if (node.token[0] !== TokenType.Percentage) return false;
  const value = node.token[4].value;
  return value >= 0 && value <= 100;
}

function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let last = 0;
  for (const node of parseValue(text).nodes) {
    if (!isComma(node)) continue;
    parts.push(text.slice(last, node.start));
    last = node.end;
  }
  parts.push(text.slice(last));
  return parts;
}

function findSameNameNesting(
  text: string,
  ancestors: string[],
): PseudoCall | null {
  const calls = findPseudoCalls(text);
  for (const call of calls) {
    const key = call.prefix + call.name;
    if (key !== ':not' && ancestors.includes(key)) return call;
    const nested = findSameNameNesting(call.args, [...ancestors, key]);
    if (nested) return nested;
  }
  return null;
}

function flattenSelector(text: string): string {
  const calls = findPseudoCalls(text);
  let result = '';
  let last = 0;
  for (const call of calls) {
    const args = flattenArgs(call);
    result += text.slice(last, call.start);
    result +=
      args === call.args
        ? text.slice(call.start, call.end)
        : `${call.prefix}${call.name}(${args})`;
    last = call.end;
  }
  return result + text.slice(last);
}

function flattenArgs(call: PseudoCall): string {
  let changed = false;
  const items: string[] = [];
  for (const part of splitTopLevel(call.args)) {
    const flattened = flattenSelector(part);
    if (flattened !== part) changed = true;
    const item = flattened.trim();
    const inner = flattenablePseudos.has(call.name)
      ? findPseudoCalls(item)
      : null;
    if (
      inner?.length === 1 &&
      inner[0].start === 0 &&
      inner[0].end === item.length &&
      inner[0].prefix === call.prefix &&
      inner[0].name === call.name
    ) {
      items.push(...splitTopLevel(inner[0].args).map((s) => s.trim()));
      changed = true;
    } else {
      items.push(item);
    }
  }
  return changed ? items.join(', ') : call.args;
}

export const noInvalidSelector: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow invalid selector nesting (e.g. Pseudo -> Query, Query -> Query) based on Plumeria rules.',
    },
    messages: {
      invalidKeySelector: 'Invalid key selector.',
      noQueryInsidePseudo:
        "Move the {{query}} query outside '{{pseudo}}', then nest '{{pseudo}}' inside the query.",
      noQueryInsideQuery:
        'Media/Container queries cannot be nested inside other queries.',
      noPseudoInsidePseudo:
        'Pseudo-selectors cannot be nested inside other pseudo-selectors.',
      flattenSameNamePseudo:
        'Flatten nested "{{name}}()" into a single "{{name}}()".',
      noSameNamePseudoNesting:
        '"{{name}}()" cannot be nested inside another "{{name}}()"; rewrite it without nesting.',
      tooDeepSelector:
        'A selector key cannot nest parentheses deeper than {{max}} levels.',
      strayQuote:
        'A quote must open and close a string inside brackets or parentheses.',
      invalidKeyframesKey:
        'Keyframes keys must be "from", "to", or a percentage value (e.g. "0%", "50%", "100%").',
      invalidViewTransitionKey:
        'ViewTransition keys must be one of: "group", "imagePair", "new", "old".',
    },
    fixable: 'code',
    schema: [],
  },
  create(context) {
    const plumeriaAliases: Record<string, string> = {};
    const staticValue = staticValueResolver(context);

    function getSelectorType(node: TSESTree.Node): SelectorType {
      if (node.type === 'Literal' && typeof node.value === 'string') {
        if (node.value.startsWith('@')) return 'QUERY';
        if (node.value.startsWith(':')) return 'PSEUDO';
        return 'PROPERTY';
      }

      if (
        node.type === 'Identifier' &&
        !(node.parent?.type === 'Property' && node.parent.computed)
      ) {
        return 'PROPERTY';
      }

      const value = staticValue(node);
      if (typeof value === 'string') {
        if (value.startsWith('@')) return 'QUERY';
        if (value.startsWith(':')) return 'PSEUDO';
        return 'PROPERTY';
      }
      if (value !== undefined) return 'UNKNOWN';

      return 'SKIP';
    }

    function checkPseudoNesting(node: TSESTree.Node): void {
      const selector =
        node.type === 'Literal' && typeof node.value === 'string'
          ? node.value
          : staticValue(node);
      if (
        typeof selector !== 'string' ||
        !(selector.startsWith(':') || selector.startsWith('['))
      )
        return;
      const invalid = findInvalidSelector(stripSelectorComments(selector));
      if (invalid?.kind === 'too-deep') {
        context.report({
          node,
          messageId: 'tooDeepSelector',
          data: { max: String(MAX_SELECTOR_NESTING) },
        });
        return;
      }
      if (invalid?.kind === 'stray-quote') {
        context.report({ node, messageId: 'strayQuote' });
        return;
      }
      const nested = findSameNameNesting(selector, []);
      if (!nested) return;
      const flattened = flattenSelector(selector);
      const raw = node.type === 'Literal' ? node.raw : '';
      const quote = raw[0];
      const fixable =
        flattened !== selector &&
        (quote === '"' || quote === "'") &&
        raw.slice(1, -1) === selector &&
        !flattened.includes(quote) &&
        !flattened.includes('\\');
      context.report({
        node,
        messageId:
          fixable && !findSameNameNesting(flattened, [])
            ? 'flattenSameNamePseudo'
            : 'noSameNamePseudoNesting',
        data: { name: nested.prefix + nested.name },
        fix: fixable
          ? (fixer) =>
              fixer.replaceText(
                node as Rule.Node,
                `${quote}${flattened}${quote}`,
              )
          : null,
      });
    }

    function checkNesting(
      node: TSESTree.ObjectExpression,
      parentType: SelectorType,
      parentKey = '',
    ) {
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;

        const currentType = getSelectorType(prop.key);
        const keyValue =
          prop.key.type === 'Literal' ? prop.key.value : staticValue(prop.key);
        const currentKey = typeof keyValue === 'string' ? keyValue : '';

        if (currentType === 'SKIP') continue;

        if (
          currentType === 'PSEUDO' ||
          (currentType === 'PROPERTY' &&
            (prop.computed || prop.key.type !== 'Identifier'))
        )
          checkPseudoNesting(prop.key);

        if (currentType === 'UNKNOWN') {
          context.report({
            node: prop.key,
            messageId: 'invalidKeySelector',
          });
        }

        if (parentType === 'PSEUDO' && currentType === 'QUERY') {
          context.report({
            node: prop.key,
            messageId: 'noQueryInsidePseudo',
            data: {
              query: atRuleName(currentKey) ?? '@',
              pseudo: parentKey,
            },
          });
        } else if (parentType === 'QUERY' && currentType === 'QUERY') {
          context.report({ node: prop.key, messageId: 'noQueryInsideQuery' });
        } else if (parentType === 'PSEUDO' && currentType === 'PSEUDO') {
          context.report({
            node: prop.key,
            messageId: 'noPseudoInsidePseudo',
          });
        }

        if (prop.value.type === 'ObjectExpression') {
          checkNesting(
            prop.value,
            currentType === 'PROPERTY' ? parentType : currentType,
            currentType === 'PROPERTY' ? parentKey : currentKey,
          );
        }
      }
    }

    function checkOnlyProperties(node: TSESTree.ObjectExpression): void {
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;
        const currentType = getSelectorType(prop.key);

        if (currentType !== 'PROPERTY' && currentType !== 'SKIP') {
          context.report({
            node: prop.key,
            messageId: 'invalidKeySelector',
          });
        }

        if (prop.value.type === 'ObjectExpression') {
          checkOnlyProperties(prop.value);
        }
      }
    }

    function getKeyString(node: TSESTree.Node): string | null {
      if (node.type === 'Literal' && typeof node.value === 'string') {
        return node.value;
      }
      if (node.type === 'Identifier') {
        return node.name;
      }
      return null;
    }

    function checkKeyframesKeys(node: TSESTree.ObjectExpression): void {
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;
        const key = getKeyString(prop.key);
        if (key == null) {
          context.report({
            node: prop.key,
            messageId: 'invalidKeyframesKey',
          });
        }

        if (prop.value.type === 'ObjectExpression') {
          checkOnlyProperties(prop.value as TSESTree.ObjectExpression);
        }

        if (
          key !== null &&
          !splitTopLevel(key).every((part) => {
            const selector = part.trim();
            return (
              selector === 'from' ||
              selector === 'to' ||
              isKeyframeOffset(selector)
            );
          })
        ) {
          context.report({ node: prop.key, messageId: 'invalidKeyframesKey' });
        }
      }
    }

    function checkViewTransitionKeys(node: TSESTree.ObjectExpression): void {
      const allowed = new Set(['group', 'imagePair', 'new', 'old']);
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;
        const key = getKeyString(prop.key);
        if (key == null) {
          context.report({
            node: prop.key,
            messageId: 'invalidViewTransitionKey',
          });
        }

        if (prop.value.type === 'ObjectExpression') {
          checkOnlyProperties(prop.value as TSESTree.ObjectExpression);
        }

        if (key !== null && !allowed.has(key)) {
          context.report({
            node: prop.key,
            messageId: 'invalidViewTransitionKey',
          });
        }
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
              const importedName =
                specifier.imported.type === 'Identifier'
                  ? specifier.imported.name
                  : String(specifier.imported.value);
              plumeriaAliases[specifier.local.name] = importedName;
            }
          });
        }
      },

      CallExpression(node) {
        let isCssCreate = false;
        let isCssKeyframes = false;
        let isCssViewTransition = false;

        if (node.callee.type === 'MemberExpression') {
          if (
            node.callee.object.type === 'Identifier' &&
            plumeriaAliases[node.callee.object.name] === 'NAMESPACE'
          ) {
            const propertyName =
              node.callee.property.type === 'Identifier'
                ? node.callee.property.name
                : null;
            if (propertyName === 'create') isCssCreate = true;
            if (propertyName === 'keyframes') isCssKeyframes = true;
            if (propertyName === 'viewTransitionClass')
              isCssViewTransition = true;
          }
        } else if (node.callee.type === 'Identifier') {
          const alias = plumeriaAliases[node.callee.name];
          if (alias === 'create') isCssCreate = true;
          if (alias === 'keyframes') isCssKeyframes = true;
          if (alias === 'viewTransitionClass') isCssViewTransition = true;
        }

        if (isCssCreate && node.arguments[0]?.type === 'ObjectExpression') {
          const styleObj = node.arguments[0];
          styleObj.properties.forEach((prop) => {
            if (prop.type === 'Property') {
              const currentType = getSelectorType(prop.key as TSESTree.Node);
              if (currentType !== 'SKIP' && currentType === 'UNKNOWN') {
                context.report({
                  node: prop.key,
                  messageId: 'invalidKeySelector',
                });
              }
            }
            if (prop.type !== 'Property') return;
            const style = styleObjectFromValue(prop.value);
            if (style)
              checkNesting(style as TSESTree.ObjectExpression, 'CLASS');
          });
        }

        if (isCssKeyframes && node.arguments[0]?.type === 'ObjectExpression') {
          checkKeyframesKeys(node.arguments[0] as TSESTree.ObjectExpression);
        }

        if (
          isCssViewTransition &&
          node.arguments[0]?.type === 'ObjectExpression'
        ) {
          checkViewTransitionKeys(
            node.arguments[0] as TSESTree.ObjectExpression,
          );
        }
      },
    };
  },
};
