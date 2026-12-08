/**
 * @fileoverview Disallow !important in Plumeria style values
 */

import type { Rule } from 'eslint';
import type { Node, ObjectExpression } from 'estree';
import { importedFromCore, variableOf } from '../util/coreImport';
import { staticValueResolver } from '../util/staticValue';
import { resolveStyleProp } from '../util/style-prop';
import { styleObjectFromValue } from '../util/styleObject';

const isSpace = (c: number): boolean =>
  c === 32 || c === 9 || c === 10 || c === 12 || c === 13;

const isHex = (c: number): boolean =>
  (c >= 48 && c <= 57) || (c >= 65 && c <= 70) || (c >= 97 && c <= 102);

const isNameChar = (c: number): boolean =>
  isHex(c) ||
  (c >= 71 && c <= 90) ||
  (c >= 103 && c <= 122) ||
  c === 45 ||
  c === 95 ||
  c >= 128;

const hasImportant = (value: string): boolean => {
  if (!value.includes('!')) return false;
  let bang = false;
  let important = false;
  let index = 0;
  while (index < value.length) {
    const c = value.charCodeAt(index);
    if (isSpace(c)) {
      index++;
    } else if (c === 47 && value.charCodeAt(index + 1) === 42) {
      const end = value.indexOf('*/', index + 2);
      if (end < 0) break;
      index = end + 2;
    } else if (c === 33) {
      bang = true;
      important = false;
      index++;
    } else if (isNameChar(c) || c === 92) {
      let name = '';
      while (index < value.length) {
        const d = value.charCodeAt(index);
        if (isNameChar(d)) {
          name += value[index++];
        } else if (d === 92 && index + 1 < value.length) {
          let end = index + 1;
          while (end <= index + 6 && isHex(value.charCodeAt(end))) end++;
          if (end === index + 1) {
            name += value[end];
            index = end + 1;
            continue;
          }
          const code = parseInt(value.slice(index + 1, end), 16);
          name +=
            code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
              ? String.fromCharCode(0xfffd)
              : String.fromCodePoint(code);
          index = value.startsWith('\r\n', end)
            ? end + 2
            : isSpace(value.charCodeAt(end))
              ? end + 1
              : end;
        } else {
          break;
        }
      }
      if (!name) index++;
      important = bang && name.toLowerCase() === 'important';
      bang = false;
    } else {
      if (c === 34 || c === 39) {
        index++;
        while (index < value.length && value.charCodeAt(index) !== c) {
          if (value.charCodeAt(index) === 92) index++;
          index++;
        }
      }
      bang = false;
      important = false;
      index++;
    }
  }
  return important;
};

export const noImportant: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow !important in Plumeria style values.',
    },
    messages: {
      noImportant:
        '!important is not supported in Plumeria. Remove it. To override a style, compose the overriding one to its right in {{ styleProp }} or css.use(): the right-most style wins.',
    },
    schema: [],
  },

  create(context) {
    const staticValue = staticValueResolver(context);
    const styleProp = resolveStyleProp(context);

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
          context.report({
            node: prop.value,
            messageId: 'noImportant',
            data: { styleProp },
          });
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
