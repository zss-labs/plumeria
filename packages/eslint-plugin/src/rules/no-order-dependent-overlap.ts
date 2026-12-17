/**
 * @fileoverview Disallow two properties that overlap without either one outranking the other
 */

import {
  DIRECT_LONGHANDS,
  camelToKebabCase,
  canonicalProperty,
  impliesCondition,
  parseConditionalRange,
  getPseudoElement,
  getSpecificity,
} from 'zss-engine';
import {
  areExclusive,
  compoundOf,
  covers,
  isStateSelector,
} from '../parser/selector';
import type { ObjectExpression, Property, ImportSpecifier } from 'estree';
import type { Rule, Scope } from 'eslint';
import { resolveExport, resolveImportPath } from '@plumeria/compiler';
import { styleObjectFromValue } from '../util/styleObject';
import { staticValueResolver } from '../util/staticValue';
import { scanTables } from '../util/scan';
import { resolveStyleProp, stylePropSchema } from '../util/style-prop';
import {
  components,
  keyName,
  realPathOf,
  unwrapDefault,
} from '../util/components';
import * as path from 'path';

type ConditionalRange = NonNullable<ReturnType<typeof parseConditionalRange>>;

function overlapRange(
  first: ConditionalRange,
  second: ConditionalRange,
): boolean {
  if (first.kind !== second.kind || first.name !== second.name) return false;
  const axes = new Set([...first.axes.keys(), ...second.axes.keys()]);
  for (const axis of axes) {
    const a = first.axes.get(axis);
    const b = second.axes.get(axis);
    if (!a || !b) continue;
    if (a.unit !== b.unit) return false;
    if (Math.max(a.lower, b.lower) >= Math.min(a.upper, b.upper)) return false;
  }
  return true;
}

function crossesCondition(first: string, second: string): boolean {
  const a = parseConditionalRange(first);
  const b = parseConditionalRange(second);
  if (!a || !b || !overlapRange(a, b)) return false;
  return !impliesCondition(first, second) && !impliesCondition(second, first);
}

const DIRECT_SHORTHANDS: Record<string, string[]> = {};
for (const [shorthand, longhands] of Object.entries(DIRECT_LONGHANDS)) {
  for (const longhand of longhands) {
    if (!DIRECT_SHORTHANDS[longhand]) DIRECT_SHORTHANDS[longhand] = [];
    DIRECT_SHORTHANDS[longhand].push(shorthand);
  }
}

const depths = new Map<string, number>();
const depthOf = (property: string): number => {
  const cached = depths.get(property);
  if (cached !== undefined) return cached;
  depths.set(property, 0);

  let depth = 0;
  for (const shorthand of DIRECT_SHORTHANDS[property] || []) {
    depth = Math.max(depth, depthOf(shorthand) + 1);
  }

  depths.set(property, depth);
  return depth;
};

const coverages = new Map<string, Set<string>>();
const coverageOf = (property: string): Set<string> => {
  const cached = coverages.get(property);
  if (cached) return cached;

  const longhands = DIRECT_LONGHANDS[property];
  const coverage = longhands
    ? new Set(longhands.flatMap((longhand) => [...coverageOf(longhand)]))
    : new Set([canonicalProperty(property)]);

  coverages.set(property, coverage);
  return coverage;
};

type Overlap = 'alias' | 'crossing' | null;

const overlapOf = (first: string, second: string): Overlap => {
  if (canonicalProperty(first) === canonicalProperty(second)) return 'alias';

  const left = coverageOf(first);
  const right = coverageOf(second);
  if (![...left].some((leaf) => right.has(leaf))) return null;

  const contains = (a: Set<string>, b: Set<string>) =>
    [...b].every((leaf) => a.has(leaf));
  if (contains(left, right) || contains(right, left)) return null;

  return depthOf(first) === depthOf(second) ? 'crossing' : null;
};

type StyleValue = { [key: string]: unknown };

interface Declaration {
  context: string[];
  property: string;
}

const isCondition = (key: string) =>
  key.startsWith('@media') || key.startsWith('@container');

const declarationsOf = (
  style: StyleValue,
  context: string[] = [],
  found: Declaration[] = [],
): Declaration[] => {
  for (const [key, value] of Object.entries(style)) {
    if (value !== null && typeof value === 'object') {
      declarationsOf(value as StyleValue, [...context, key], found);
    } else if (!key.startsWith('--')) {
      found.push({ context, property: camelToKebabCase(key) });
    }
  }
  return found;
};

const sameContext = (a: string[], b: string[], skip = -1) =>
  a.length === b.length &&
  a.every((key, index) => index === skip || key === b[index]);

type ComposedOverlap =
  | { kind: 'property'; first: string; second: string }
  | { kind: 'condition'; first: string; second: string; property: string };

const composedOverlap = (
  left: Declaration[],
  right: Declaration[],
): ComposedOverlap | null => {
  for (const a of left) {
    for (const b of right) {
      if (sameContext(a.context, b.context)) {
        if (a.property !== b.property && overlapOf(a.property, b.property)) {
          return { kind: 'property', first: a.property, second: b.property };
        }
        continue;
      }
      const split = a.context.findIndex(
        (key, index) => key !== b.context[index],
      );
      const [first, second] = [a.context[split], b.context[split]];
      if (
        first === undefined ||
        second === undefined ||
        !isCondition(first) ||
        !isCondition(second) ||
        !sameContext(a.context, b.context, split) ||
        !crossesCondition(first, second)
      ) {
        continue;
      }
      if (a.property === b.property || overlapOf(a.property, b.property)) {
        return { kind: 'condition', first, second, property: b.property };
      }
    }
  }
  return null;
};

export const noOrderDependentOverlap: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow two properties that overlap without either one outranking the other',
    },
    hasSuggestions: true,
    messages: {
      alias:
        "'{{ first }}' and '{{ second }}' are the same property under two names, so neither outranks the other. The one written last wins.",
      crossing:
        "'{{ first }}' and '{{ second }}' overlap, but neither property outranks the other. The result depends on the order they are written.",
      crossingCondition:
        "'{{ first }}' and '{{ second }}' can match at the same time, but neither contains the other, so the order they are written decides which one sets '{{ property }}' where both match. Split them into ranges that do not overlap, or give the overlap a condition of its own.",
      condition:
        "'{{ narrow }}' matches only where '{{ broad }}' also matches, so it is the more specific of the two, and both set '{{ property }}'. Written first, it reads as though the broader one wins, which is the opposite of what the stylesheet does.",
      state:
        "'{{ first }}' and '{{ second }}' can match at the same time and both set '{{ property }}', but neither outranks the other, so the result depends on the order they are written. Declare '{{ compound }}' if the intersection has a value of its own, or split them into separate styles and compose them in the order that should win.",
      composedProperty:
        "'{{ first }}' in '{{ left }}' and '{{ second }}' in '{{ right }}' overlap, but neither property outranks the other. Composed here, the order the bundler emits them decides, not the written order. Use the same property on both sides, or one that contains the other.",
      composedCondition:
        "'{{ first }}' in '{{ left }}' and '{{ second }}' in '{{ right }}' can match at the same time, and neither contains the other. Composed here, the order the bundler emits them decides which one sets '{{ property }}' where both match, not the written order. Split them into ranges that do not overlap, or give the overlap a condition of its own.",
      keep: "Keep '{{ keep }}'",
      swap: "Write '{{ narrow }}' after '{{ broad }}'",
    },
    schema: stylePropSchema,
  },

  create(context) {
    const plumeriaAliases: Record<string, string> = {};
    const sourceCode = context.sourceCode;
    const staticValue = staticValueResolver(context);
    const styleProp = resolveStyleProp(context);
    const filename = context.filename;

    const findVariable = (scope: Scope.Scope | null, name: string) => {
      for (let current = scope; current; current = current.upper) {
        const variable = current.set.get(name);
        if (variable) return variable;
      }
      return undefined;
    };

    const isCreateCall = (node: any): boolean => {
      if (node?.type !== 'CallExpression') return false;
      const callee = node.callee;
      if (callee.type === 'Identifier') {
        return plumeriaAliases[callee.name] === 'create';
      }
      return (
        callee.type === 'MemberExpression' &&
        callee.object.type === 'Identifier' &&
        plumeriaAliases[callee.object.name] === 'NAMESPACE' &&
        !callee.computed &&
        callee.property.type === 'Identifier' &&
        callee.property.name === 'create'
      );
    };

    const createKeyOf = (node: any, member?: string): string | null => {
      const variable = findVariable(sourceCode.getScope(node), node.name);
      const definition = variable?.defs[0];
      if (!definition) return null;
      if (definition.type === 'Variable') {
        return variable.scope.type === 'module' &&
          definition.node.id.type === 'Identifier' &&
          isCreateCall(definition.node.init)
          ? `${filename}-${definition.node.id.name}`
          : null;
      }
      if (definition.type !== 'ImportBinding') return null;
      const specifier = definition.node as any;
      const exportName =
        specifier.type === 'ImportNamespaceSpecifier'
          ? member
          : specifier.type === 'ImportDefaultSpecifier'
            ? 'default'
            : specifier.imported.type === 'Identifier'
              ? specifier.imported.name
              : String(specifier.imported.value);
      if (!exportName) return null;
      const actualPath = resolveImportPath(
        String((definition.parent as any).source.value),
        filename,
      );
      if (!actualPath) return null;
      const resolved = resolveExport(actualPath, exportName);
      return resolved ? `${resolved.filePath}-${resolved.localName}` : null;
    };

    const memberName = (node: any): string | null | undefined => {
      if (!node.computed) {
        return node.property.type === 'Identifier' ? node.property.name : null;
      }
      const value = staticValue(node.property);
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : undefined;
    };

    type Guard = { test: string | null; negated: boolean };
    type Choice = { key: string; value: string };
    type Composed = {
      label: string;
      style: StyleValue;
      guards: Guard[];
      choices: Choice[];
      site?: string;
    };

    const apart = (left: Composed, right: Composed) =>
      exclusive(left.guards, right.guards) ||
      left.choices.some((a) =>
        right.choices.some((b) => a.key === b.key && a.value !== b.value),
      );

    const isStable = (node: any): boolean => {
      if (node.type !== 'Identifier') return false;
      const variable = findVariable(sourceCode.getScope(node), node.name);
      return (
        variable !== undefined &&
        variable.defs.length > 0 &&
        variable.defs.every(
          (definition) => definition.type !== 'ImportBinding',
        ) &&
        variable.references.every(
          (reference) => !reference.isWrite() || reference.init === true,
        )
      );
    };

    const guardOf = (test: any, negated: boolean): Guard =>
      test.type === 'UnaryExpression' && test.operator === '!'
        ? guardOf(test.argument, !negated)
        : { test: isStable(test) ? sourceCode.getText(test) : null, negated };

    const exclusive = (left: Guard[], right: Guard[]) =>
      left.some((a) =>
        right.some(
          (b) =>
            a.test !== null && a.test === b.test && a.negated !== b.negated,
        ),
      );

    const componentNames = new Map<unknown, string>();

    const receivedProp = (
      node: any,
    ): { component: string; prop: string } | null => {
      const root = node.type === 'MemberExpression' ? node.object : node;
      const variable = findVariable(sourceCode.getScope(root), root.name);
      const definition = variable?.defs[0];
      if (definition?.type !== 'Parameter') return null;
      const component = componentNames.get(definition.node);
      if (component === undefined) return null;
      const param = unwrapDefault((definition.node as any).params[0]);
      if (node.type === 'MemberExpression') {
        return !node.computed &&
          node.property.type === 'Identifier' &&
          param?.type === 'Identifier' &&
          param.name === root.name
          ? { component, prop: node.property.name }
          : null;
      }
      if (param?.type !== 'ObjectPattern') return null;
      for (const property of param.properties) {
        if (property.type !== 'Property') continue;
        const local = unwrapDefault(property.value as any);
        if (local?.type !== 'Identifier' || local.name !== root.name) continue;
        const prop = keyName(property.key as any);
        return prop === null ? null : { component, prop };
      }
      return null;
    };

    const passedStyles = (node: any, guards: Guard[]): Composed[] => {
      const received = receivedProp(node);
      if (!received) return [];
      const table = scanTables(context.cwd, styleProp).componentPropsTable;
      const entries =
        table[`${realPathOf(filename)}-${received.component}`]?.[
          received.prop
        ] ?? [];
      return entries.flatMap((entry) => {
        if (entry.styleObj === null || typeof entry.styleObj !== 'object')
          return [];
        const site = `${entry.filePath}:${entry.site}`;
        return [
          {
            label: `${received.prop} from ${path.relative(context.cwd, entry.filePath ?? '')}`,
            style: entry.styleObj as StyleValue,
            guards: [
              ...guards,
              ...(entry.guards ?? []).map((guard) => ({
                test: `${site}:${guard.name}`,
                negated: guard.negated,
              })),
            ],
            choices: (entry.choices ?? []).map((choice) => ({
              key: `${site}:${choice.name}`,
              value: choice.value,
            })),
            site,
          },
        ];
      });
    };

    const stylesOf = (node: any, guards: Guard[] = []): Composed[] => {
      if (node.type === 'LogicalExpression') {
        return node.operator === '&&'
          ? stylesOf(node.right, [...guards, guardOf(node.left, false)])
          : [...stylesOf(node.left, guards), ...stylesOf(node.right, guards)];
      }
      if (node.type === 'ConditionalExpression') {
        return [
          ...stylesOf(node.consequent, [...guards, guardOf(node.test, false)]),
          ...stylesOf(node.alternate, [...guards, guardOf(node.test, true)]),
        ];
      }
      if (node.type === 'Identifier') return passedStyles(node, guards);
      if (node.type !== 'MemberExpression') return [];
      if (node.object.type === 'Identifier') {
        const passed = passedStyles(node, guards);
        if (passed.length > 0) return passed;
      }

      let root = node.object;
      let namespaceMember: string | undefined;
      if (
        root.type === 'MemberExpression' &&
        root.object.type === 'Identifier'
      ) {
        const name = memberName(root);
        if (!name) return [];
        namespaceMember = name;
        root = root.object;
      }
      if (root.type !== 'Identifier') return [];

      const key = createKeyOf(root, namespaceMember);
      if (!key) return [];
      const tables = scanTables(context.cwd, styleProp);
      const hash = tables.createHashTable[key];
      const created = hash
        ? (tables.createObjectTable[hash] as StyleValue | undefined)
        : undefined;
      if (!created) return [];

      const name = memberName(node);
      if (name === null) return [];
      const names = name === undefined ? Object.keys(created) : [name];
      const choiceKey =
        name === undefined && isStable(node.property)
          ? sourceCode.getText(node.property)
          : null;
      return names.flatMap((option) => {
        const style = created[option];
        return style !== null && typeof style === 'object'
          ? [
              {
                label: sourceCode.getText(node),
                style: style as StyleValue,
                guards,
                choices:
                  choiceKey === null ? [] : [{ key: choiceKey, value: option }],
              },
            ]
          : [];
      });
    };

    function checkComposition(elements: any[]) {
      const composed = elements.map((element) =>
        stylesOf(element).map((entry) => ({
          ...entry,
          declarations: declarationsOf(entry.style),
        })),
      );
      for (let i = 0; i < composed.length; i++) {
        for (let j = i + 1; j < composed.length; j++) {
          for (const left of composed[i]) {
            for (const right of composed[j]) {
              if (left.site && right.site && left.site !== right.site) continue;
              if (apart(left, right)) continue;
              const overlap = composedOverlap(
                left.declarations,
                right.declarations,
              );
              if (!overlap) continue;
              context.report({
                node: elements[j],
                messageId:
                  overlap.kind === 'property'
                    ? 'composedProperty'
                    : 'composedCondition',
                data: { ...overlap, left: left.label, right: right.label },
              });
              return;
            }
          }
        }
      }
    }

    return {
      Program(program) {
        for (const { name, fn } of components(program as any)) {
          componentNames.set(fn, name);
        }
      },
      JSXAttribute(node: any) {
        if (node.name.type !== 'JSXIdentifier' || node.name.name !== styleProp)
          return;
        const expression = node.value?.expression;
        if (expression?.type !== 'ArrayExpression') return;
        const elements = expression.elements.filter(
          (element: any) => element && element.type !== 'SpreadElement',
        );
        if (elements.length < 2) return;
        checkComposition(elements);
      },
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
        const callee = node.callee;
        const imported = (identifier: any) =>
          findVariable(sourceCode.getScope(identifier), identifier.name)
            ?.defs[0]?.type === 'ImportBinding';
        const isUse =
          callee.type === 'MemberExpression'
            ? callee.object.type === 'Identifier' &&
              plumeriaAliases[callee.object.name] === 'NAMESPACE' &&
              imported(callee.object) &&
              !callee.computed &&
              callee.property.type === 'Identifier' &&
              callee.property.name === 'use'
            : callee.type === 'Identifier' &&
              plumeriaAliases[callee.name] === 'use' &&
              imported(callee);
        if (isUse) {
          const elements = node.arguments.filter(
            (argument) => argument.type !== 'SpreadElement',
          );
          if (elements.length >= 2) checkComposition(elements);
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
          const aliasName = plumeriaAliases[node.callee.name];
          if (
            aliasName === 'create' ||
            aliasName === 'keyframes' ||
            aliasName === 'viewTransitionClass' ||
            aliasName === 'positionTry'
          ) {
            isCssProperties = true;
            isPositionTry = aliasName === 'positionTry';
          }
        }

        if (isCssProperties) {
          node.arguments.forEach((arg) => {
            if (arg.type === 'ObjectExpression') {
              if (isPositionTry) {
                checkStyleObject(arg);
                return;
              }
              arg.properties.forEach((prop) => {
                if (prop.type !== 'Property') return;
                const style = styleObjectFromValue(prop.value);
                if (style) checkStyleObject(style);
              });
            }
          });
        }
      },
    };

    function keyNameOf(prop: Property): string {
      if (!prop.computed) {
        return prop.key.type === 'Identifier'
          ? prop.key.name
          : String((prop.key as { value: unknown }).value);
      }
      if (prop.key.type === 'Literal' && typeof prop.key.value === 'string')
        return prop.key.value;
      const value = staticValue(prop.key);
      return typeof value === 'string' ? value : '';
    }

    function declaredNames(
      node: ObjectExpression,
      withCustomProperties = false,
    ): Set<string> {
      const names = new Set<string>();
      node.properties.forEach((prop) => {
        if (prop.type !== 'Property' || prop.value.type === 'ObjectExpression')
          return;
        const name = keyNameOf(prop);
        if (!name) return;
        if (name.startsWith('--')) {
          if (withCustomProperties) names.add(name);
          return;
        }
        names.add(name);
      });
      return names;
    }

    function overlapsProperty(first: string, second: string): boolean {
      if (first.startsWith('--') || second.startsWith('--')) {
        return first === second;
      }
      return (
        canonicalProperty(camelToKebabCase(first)) ===
          canonicalProperty(camelToKebabCase(second)) ||
        overlapOf(camelToKebabCase(first), camelToKebabCase(second)) ===
          'crossing'
      );
    }

    function swapProperties(
      fixer: Rule.RuleFixer,
      first: Property,
      second: Property,
    ) {
      return [
        fixer.replaceText(first, sourceCode.getText(second)),
        fixer.replaceText(second, sourceCode.getText(first)),
      ];
    }

    function removeProperty(fixer: Rule.RuleFixer, prop: Property) {
      const after = sourceCode.getTokenAfter(prop);
      if (after && after.value === ',') {
        const next = sourceCode.getTokenAfter(after);
        const end = next && next.value !== '}' ? next.range[0] : after.range[1];
        return fixer.removeRange([prop.range![0], end]);
      }

      // An alias report always involves two properties in the same object, so
      // a property without a following comma necessarily has a preceding one.
      const before = sourceCode.getTokenBefore(prop);
      return fixer.removeRange([before!.range![0], prop.range![1]]);
    }

    function checkStyleObject(node: ObjectExpression) {
      const declarations: { prop: Property; name: string; kebab: string }[] =
        [];
      const conditions: { prop: Property; name: string; sets: Set<string> }[] =
        [];
      const states: { prop: Property; name: string; sets: Set<string> }[] = [];

      node.properties.forEach((prop) => {
        if (prop.type !== 'Property') return;

        if (prop.value.type === 'ObjectExpression') {
          const condition = keyNameOf(prop);
          if (
            condition.startsWith('@media') ||
            condition.startsWith('@container')
          ) {
            conditions.push({
              prop,
              name: condition,
              sets: declaredNames(prop.value),
            });
          } else if (isStateSelector(condition)) {
            states.push({
              prop,
              name: condition,
              sets: declaredNames(prop.value, true),
            });
          }
          checkStyleObject(prop.value);
          return;
        }

        const name = keyNameOf(prop);

        if (
          !name ||
          name.startsWith(':') ||
          name.startsWith('[') ||
          name.startsWith('@') ||
          name.startsWith('--')
        ) {
          return;
        }

        declarations.push({ prop, name, kebab: camelToKebabCase(name) });
      });

      for (let i = 0; i < conditions.length; i++) {
        for (let j = i + 1; j < conditions.length; j++) {
          const first = conditions[i];
          const second = conditions[j];
          const shared = [...first.sets].filter((name) =>
            second.sets.has(name),
          );
          if (shared.length === 0) continue;

          if (crossesCondition(first.name, second.name)) {
            context.report({
              node: second.prop.key,
              messageId: 'crossingCondition',
              data: {
                first: first.name,
                second: second.name,
                property: shared[0],
              },
            });
            continue;
          }
          if (!impliesCondition(first.name, second.name)) continue;

          context.report({
            node: first.prop.key,
            messageId: 'condition',
            data: {
              narrow: first.name,
              broad: second.name,
              property: shared[0],
            },
            suggest: [
              {
                messageId: 'swap',
                data: { narrow: first.name, broad: second.name },
                fix: (fixer) => swapProperties(fixer, first.prop, second.prop),
              },
            ],
          });
        }
      }

      for (let i = 0; i < states.length; i++) {
        for (let j = i + 1; j < states.length; j++) {
          const first = states[i];
          const second = states[j];

          if (getPseudoElement(first.name) !== getPseudoElement(second.name)) {
            continue;
          }
          if (
            getSpecificity(first.name).join() !==
            getSpecificity(second.name).join()
          ) {
            continue;
          }
          if (areExclusive(first.name, second.name)) continue;

          const shared = [...first.sets].find((name) =>
            [...second.sets].some((other) => overlapsProperty(name, other)),
          );
          if (!shared) continue;

          if (
            states.some(
              (state) =>
                state !== first &&
                state !== second &&
                covers(state.name, first.name, second.name) &&
                [...state.sets].some((name) => overlapsProperty(name, shared)),
            )
          ) {
            continue;
          }

          context.report({
            node: second.prop.key,
            messageId: 'state',
            data: {
              first: first.name,
              second: second.name,
              property: shared,
              compound: compoundOf(first.name, second.name),
            },
          });
        }
      }

      for (let i = 0; i < declarations.length; i++) {
        for (let j = i + 1; j < declarations.length; j++) {
          const first = declarations[i];
          const second = declarations[j];
          const overlap = overlapOf(first.kebab, second.kebab);
          if (!overlap) continue;

          context.report({
            node: second.prop.key,
            messageId: overlap,
            data: { first: first.name, second: second.name },
            suggest:
              overlap === 'alias'
                ? [
                    {
                      messageId: 'keep',
                      data: { keep: second.name },
                      fix: (fixer) => removeProperty(fixer, first.prop),
                    },
                    {
                      messageId: 'keep',
                      data: { keep: first.name },
                      fix: (fixer) => removeProperty(fixer, second.prop),
                    },
                  ]
                : null,
          });
        }
      }
    }
  },
};
