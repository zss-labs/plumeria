/**
 * @fileoverview Disallow !important in Plumeria style values
 */

import type { Rule } from 'eslint';
import type { Node, ObjectExpression } from 'estree';
import { importedFromCore, variableOf } from '../util/coreImport';
import { staticValueResolver } from '../util/staticValue';
import { styleObjectFromValue } from '../util/styleObject';

const isSpace = (c: number): boolean =>
  c === 32 || c === 9 || c === 10 || c === 12 || c === 13;

const stripComments = (value: string): string => {
  let out = '';
  let index = 0;
  while (index < value.length) {
    const c = value.charCodeAt(index);
    if (c === 34 || c === 39) {
      let end = index + 1;
      while (end < value.length && value.charCodeAt(end) !== c) {
        if (value.charCodeAt(end) === 92) end++;
        end++;
      }
      out += value.slice(index, end + 1);
      index = end + 1;
    } else if (c === 47 && value.charCodeAt(index + 1) === 42) {
      const end = value.indexOf('*/', index + 2);
      if (end < 0) break;
      out += ' ';
      index = end + 2;
    } else {
      out += value[index];
      index++;
    }
  }
  return out;
};

const hasImportant = (source: string): boolean => {
  if (!source.includes('!')) return false;
  const value = stripComments(source);
  let end = value.length;
  while (end > 0 && isSpace(value.charCodeAt(end - 1))) end--;
  const start = end - 9;
  if (start < 0 || value.slice(start, end).toLowerCase() !== 'important')
    return false;
  let index = start;
  while (index > 0 && isSpace(value.charCodeAt(index - 1))) index--;
  return index > 0 && value.charCodeAt(index - 1) === 33;
};

export const noUseImportant: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow !important in Plumeria style values.',
    },
    messages: {
      noUseImportant: '!important is not supported in Plumeria. Remove it.',
    },
    schema: [],
  },

  create(context) {
    const staticValue = staticValueResolver(context);

    const check = (node: ObjectExpression) => {
      for (const prop of node.properties) {
        if (prop.type === 'SpreadElement') {
          if (prop.argument.type === 'ObjectExpression') check(prop.argument);
          continue;
        }
        const style = styleObjectFromValue(prop.value);
        if (style) {
          check(style);
          continue;
        }
        const value = staticValue(prop.value);
        if (typeof value === 'string' && hasImportant(value)) {
          context.report({ node: prop.value, messageId: 'noUseImportant' });
        }
      }
    };

    const fromCore = (callee: Node): boolean => {
      if (callee.type === 'MemberExpression')
        return importedFromCore(context, callee.object, '*');
      if (callee.type !== 'Identifier') return false;
      return (
        variableOf(context, callee)?.defs.some(
          (def) =>
            def.type === 'ImportBinding' &&
            def.parent.source.value === '@plumeria/core',
        ) ?? false
      );
    };

    return {
      CallExpression(node) {
        if (!fromCore(node.callee)) return;
        for (const arg of node.arguments) {
          if (arg.type === 'ObjectExpression') check(arg);
        }
      },
    };
  },
};
