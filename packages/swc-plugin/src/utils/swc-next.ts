import { parseSync as parseNext } from '@swc-next/core';
import type { Module } from '@swc/types';

type Node = any;
type BindingOf = (node: Node) => Node | null;

const UNRESOLVED = 1;
const TOP_LEVEL = 2;

const KEYWORDS: Record<string, string> = {
  TSAnyKeyword: 'any',
  TSUnknownKeyword: 'unknown',
  TSNumberKeyword: 'number',
  TSObjectKeyword: 'object',
  TSBooleanKeyword: 'boolean',
  TSBigIntKeyword: 'bigint',
  TSStringKeyword: 'string',
  TSSymbolKeyword: 'symbol',
  TSVoidKeyword: 'void',
  TSUndefinedKeyword: 'undefined',
  TSNullKeyword: 'null',
  TSNeverKeyword: 'never',
  TSIntrinsicKeyword: 'intrinsic',
};

const byteOffsets = (source: string): ((index: number) => number) => {
  if (Buffer.byteLength(source, 'utf-8') === source.length)
    return (index) => index + 1;
  const offsets = new Uint32Array(source.length + 1);
  let bytes = 1;
  for (let index = 0; index < source.length; index++) {
    offsets[index] = bytes;
    const code = source.charCodeAt(index);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdfff) bytes += 2;
    else bytes += 3;
  }
  offsets[source.length] = bytes;
  return (index) => offsets[index];
};

const converter = (source: string, bindingOf: BindingOf) => {
  const at = byteOffsets(source);
  const scopes = new Map<unknown, number>();

  const span = (start: number, end: number) => ({
    start: at(start),
    end: at(end),
  });
  const spanOf = (node: Node) => span(node.start, node.end);
  const list = (nodes: Node[] | null | undefined): Node[] =>
    (nodes ?? []).map(convert);
  const maybe = (node: Node): Node => (node ? convert(node) : null);

  const context = (node: Node): number => {
    const scope = bindingOf(node)?.scope;
    if (!scope) return UNRESOLVED;
    if (scope.kind === 'module' || scope.kind === 'global') return TOP_LEVEL;
    let id = scopes.get(scope);
    if (id === undefined) {
      id = TOP_LEVEL + 1 + scopes.size;
      scopes.set(scope, id);
    }
    return id;
  };

  const name = (node: Node) => ({
    type: 'Identifier',
    span: spanOf(node),
    value: node.name,
  });

  const identifier = (node: Node, ctxt = context(node)): Node => {
    const end = node.typeAnnotation ? node.start + node.name.length : node.end;
    const result: Node = {
      type: 'Identifier',
      span: span(node.start, end),
      ctxt,
      value: node.name,
      optional: node.optional ?? false,
    };
    if (node.typeAnnotation)
      result.typeAnnotation = convert(node.typeAnnotation);
    return result;
  };

  const literal = (node: Node): Node => {
    const base = spanOf(node);
    if (node.regex)
      return {
        type: 'RegExpLiteral',
        span: base,
        pattern: node.regex.pattern,
        flags: node.regex.flags,
      };
    if (node.bigint != null)
      return {
        type: 'BigIntLiteral',
        span: base,
        value: BigInt(node.bigint),
        raw: node.raw,
      };
    if (node.value === null) return { type: 'NullLiteral', span: base };
    if (typeof node.value === 'boolean')
      return { type: 'BooleanLiteral', span: base, value: node.value };
    return {
      type: typeof node.value === 'number' ? 'NumericLiteral' : 'StringLiteral',
      span: base,
      value: node.value,
      raw: node.raw,
    };
  };

  const key = (node: Node, computed: boolean): Node => {
    if (computed) {
      const open = source.lastIndexOf('[', node.start);
      let close = node.end;
      while (source[close] !== ']') {
        if (source.startsWith('/*', close))
          close = source.indexOf('*/', close) + 2;
        else if (source.startsWith('//', close))
          close = source.indexOf('\n', close) + 1;
        else close += 1;
      }
      return {
        type: 'Computed',
        span: span(open, close + 1),
        expression: convert(node),
      };
    }
    if (node.type === 'PrivateIdentifier') return convert(node);
    return node.type === 'Identifier' ? name(node) : literal(node);
  };

  const argumentsOf = (nodes: Node[]): Node[] =>
    nodes.map((node) =>
      node?.type === 'SpreadElement'
        ? {
            spread: span(node.start, node.start + 3),
            expression: convert(node.argument),
          }
        : { spread: null, expression: convert(node) },
    );

  const spread = (node: Node, start: number): Node => ({
    type: 'SpreadElement',
    spread: span(start, start + 3),
    arguments: convert(node.argument),
  });

  const parameter = (node: Node): Node =>
    node.type === 'TSParameterProperty'
      ? {
          type: 'TsParameterProperty',
          span: spanOf(node),
          decorators: list(node.decorators),
          accessibility: node.accessibility,
          override: node.override,
          readonly: node.readonly,
          param: convert(node.parameter),
        }
      : {
          type: 'Parameter',
          span: spanOf(node),
          decorators: list(node.decorators),
          pat: convert(node),
        };

  const arrowParameter = (node: Node): Node => {
    if (node.type === 'Identifier')
      return { ...identifier(node), span: spanOf(node) };
    if (node.type === 'AssignmentPattern')
      return {
        type: node.type,
        span: spanOf(node),
        left: arrowParameter(node.left),
        right: convert(node.right),
      };
    if (node.type === 'RestElement' && !node.typeAnnotation)
      return {
        ...convert(node),
        span: span(node.argument.start, node.end),
      };
    return convert(node);
  };

  const callable = (node: Node, owner = node): Node => ({
    params: node.params.map(parameter),
    decorators: list(owner === node ? [] : owner.decorators),
    span: spanOf(owner),
    ctxt: 0,
    body: maybe(node.body),
    generator: node.generator,
    async: node.async,
    typeParameters: maybe(node.typeParameters),
    returnType: maybe(node.returnType),
  });

  const functionOf = (node: Node, type: string): Node => ({
    type,
    identifier: maybe(node.id),
    ...(type === 'FunctionDeclaration' && { declare: node.declare }),
    ...callable(node),
  });

  const heritage = (node: Node): Node => ({
    type: 'TsExpressionWithTypeArguments',
    span: spanOf(node),
    expression: convert(node.expression),
    typeArguments: maybe(node.typeArguments),
  });

  const classOf = (node: Node, type: string): Node => ({
    type,
    identifier: maybe(node.id),
    ...(type === 'ClassDeclaration' && { declare: node.declare }),
    span: spanOf(node),
    ctxt: 0,
    decorators: list(node.decorators),
    body: list(node.body.body),
    superClass: maybe(node.superClass),
    isAbstract: node.abstract,
    typeParams: maybe(node.typeParameters),
    superTypeParams: maybe(node.superTypeArguments),
    implements: (node.implements ?? []).map(heritage),
  });

  const method = (node: Node): Node => {
    const shared = {
      isStatic: node.static,
      accessibility: node.accessibility,
      isAbstract: node.type === 'TSAbstractMethodDefinition',
      isOptional: node.optional,
      isOverride: node.override,
    };
    if (node.kind === 'constructor')
      return {
        type: 'Constructor',
        span: spanOf(node),
        ctxt: 0,
        key: key(node.key, node.computed),
        params: node.value.params.map(parameter),
        body: maybe(node.value.body),
        accessibility: node.accessibility,
        isOptional: node.optional,
      };
    return {
      type:
        node.key.type === 'PrivateIdentifier' ? 'PrivateMethod' : 'ClassMethod',
      span: spanOf(node),
      key: key(node.key, node.computed),
      function: callable(node.value, node),
      kind:
        node.kind === 'get'
          ? 'getter'
          : node.kind === 'set'
            ? 'setter'
            : 'method',
      ...shared,
    };
  };

  const field = (node: Node): Node => {
    const isPrivate = node.key.type === 'PrivateIdentifier';
    return {
      type: isPrivate ? 'PrivateProperty' : 'ClassProperty',
      span: spanOf(node),
      ...(isPrivate && { ctxt: 0 }),
      key: key(node.key, node.computed),
      value: maybe(node.value),
      typeAnnotation: maybe(node.typeAnnotation),
      isStatic: node.static,
      decorators: list(node.decorators),
      accessibility: node.accessibility,
      ...(!isPrivate && {
        isAbstract: node.type === 'TSAbstractPropertyDefinition',
      }),
      isOptional: node.optional,
      isOverride: node.override,
      readonly: node.readonly,
      ...(!isPrivate && { declare: node.declare }),
      definite: node.definite,
    };
  };

  const property = (node: Node): Node => {
    if (node.type === 'SpreadElement') return spread(node, node.start);
    if (node.shorthand) {
      if (node.value.type === 'AssignmentPattern')
        return {
          type: 'AssignmentProperty',
          span: spanOf(node),
          key: identifier(node.value.left),
          value: convert(node.value.right),
        };
      return identifier(node.value);
    }
    const propertyKey = key(node.key, node.computed);
    if (node.kind === 'get')
      return {
        type: 'GetterProperty',
        span: spanOf(node),
        key: propertyKey,
        typeAnnotation: maybe(node.value.returnType),
        body: maybe(node.value.body),
      };
    if (node.kind === 'set')
      return {
        type: 'SetterProperty',
        span: spanOf(node),
        key: propertyKey,
        thisParam: null,
        param: maybe(node.value.params.at(-1)),
        body: maybe(node.value.body),
      };
    if (node.method)
      return {
        type: 'MethodProperty',
        key: propertyKey,
        ...callable(node.value, node),
      };
    return {
      type: 'KeyValueProperty',
      key: propertyKey,
      value: convert(node.value),
    };
  };

  const patternProperty = (node: Node): Node => {
    if (node.type === 'RestElement') return convert(node);
    if (node.shorthand) {
      const defaulted = node.value.type === 'AssignmentPattern';
      return {
        type: 'AssignmentPatternProperty',
        span: spanOf(node),
        key: identifier(defaulted ? node.value.left : node.value),
        value: defaulted ? convert(node.value.right) : null,
      };
    }
    return {
      type: 'KeyValuePatternProperty',
      key: key(node.key, node.computed),
      value: convert(node.value),
    };
  };

  const isChain = (node: Node): boolean =>
    node?.type === 'OptionalChainingExpression' ||
    (node?.type === 'TsNonNullExpression' && isChain(node.expression));

  const chained = (node: Node, base: Node, inner: Node): Node =>
    node.optional || isChain(inner)
      ? {
          type: 'OptionalChainingExpression',
          span: spanOf(node),
          optional: node.optional,
          base,
        }
      : base;

  const member = (node: Node): Node => {
    const isSuper = node.object.type === 'Super';
    const object = convert(node.object);
    const base = {
      type: isSuper ? 'SuperPropExpression' : 'MemberExpression',
      span: spanOf(node),
      ...(isSuper ? { obj: object } : { object }),
      property: node.computed ? bracketed(node) : key(node.property, false),
    };
    return chained(
      node,
      base,
      node.object.type === 'ChainExpression' ? null : object,
    );
  };

  const bracketed = (node: Node): Node => ({
    type: 'Computed',
    span: span(source.lastIndexOf('[', node.property.start - 1), node.end),
    expression: convert(node.property),
  });

  const call = (node: Node): Node => {
    const callee = convert(node.callee);
    const base = {
      type: 'CallExpression',
      span: spanOf(node),
      ctxt: 0,
      callee,
      arguments: argumentsOf(node.arguments),
      typeArguments: maybe(node.typeArguments),
    };
    return chained(
      node,
      base,
      node.callee.type === 'ChainExpression' ? null : callee,
    );
  };

  const quasi = (node: Node): Node => ({
    type: 'TemplateElement',
    span: span(node.start + 1, node.end - (node.tail ? 1 : 2)),
    tail: node.tail,
    cooked: node.value.cooked,
    raw: node.value.raw,
  });

  const attributesOf = (node: Node): Node => {
    if (!node.attributes?.length) return null;
    const open = source.indexOf('{', node.source.end);
    return {
      type: 'ObjectExpression',
      span: span(open, source.indexOf('}', node.attributes.at(-1).end) + 1),
      properties: node.attributes.map((attribute: Node) => ({
        type: 'KeyValueProperty',
        key: key(attribute.key, false),
        value: convert(attribute.value),
      })),
    };
  };

  const moduleName = (node: Node): Node =>
    node.type === 'Literal' ? literal(node) : identifier(node, 0);

  const sameName = (left: Node, right: Node) =>
    left.start === right.start && left.end === right.end;

  const importSpecifier = (node: Node): Node => {
    if (node.type !== 'ImportSpecifier')
      return {
        type: node.type,
        span: spanOf(node),
        local: identifier(node.local),
      };
    return {
      type: 'ImportSpecifier',
      span: spanOf(node),
      local: identifier(node.local),
      imported: sameName(node.imported, node.local)
        ? null
        : moduleName(node.imported),
      isTypeOnly: node.importKind === 'type',
    };
  };

  const exportSpecifier = (node: Node): Node => ({
    type: 'ExportSpecifier',
    span: spanOf(node),
    orig:
      node.local.type === 'Literal'
        ? literal(node.local)
        : identifier(node.local),
    exported: sameName(node.local, node.exported)
      ? null
      : moduleName(node.exported),
    isTypeOnly: node.exportKind === 'type',
  });

  const exportDefault = (node: Node): Node => {
    const { declaration } = node;
    if (
      declaration.type === 'FunctionDeclaration' ||
      declaration.type === 'TSDeclareFunction'
    )
      return {
        type: 'ExportDefaultDeclaration',
        span: spanOf(node),
        decl: functionOf(declaration, 'FunctionExpression'),
      };
    if (declaration.type === 'ClassDeclaration')
      return {
        type: 'ExportDefaultDeclaration',
        span: spanOf(node),
        decl: classOf(declaration, 'ClassExpression'),
      };
    if (declaration.type === 'TSInterfaceDeclaration')
      return {
        type: 'ExportDefaultDeclaration',
        span: spanOf(node),
        decl: convert(declaration),
      };
    return {
      type: 'ExportDefaultExpression',
      span: spanOf(node),
      expression: convert(declaration),
    };
  };

  const signature = (node: Node): Node => ({
    span: spanOf(node),
    ...(node.type !== 'TSMethodSignature' && {
      readonly: node.readonly ?? false,
    }),
    key:
      node.computed || node.key.type !== 'Identifier'
        ? convert(node.key)
        : identifier(node.key, 0),
    computed: node.computed,
    optional: node.optional ?? false,
  });

  const typeMember = (node: Node): Node => {
    switch (node.type) {
      case 'TSPropertySignature':
        return {
          type: 'TsPropertySignature',
          ...signature(node),
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'TSMethodSignature':
        return {
          type:
            node.kind === 'get'
              ? 'TsGetterSignature'
              : node.kind === 'set'
                ? 'TsSetterSignature'
                : 'TsMethodSignature',
          ...signature(node),
          ...(node.kind === 'set'
            ? { param: maybe(node.params[0]) }
            : node.kind === 'get'
              ? { typeAnnotation: maybe(node.returnType) }
              : {
                  params: list(node.params),
                  typeAnn: maybe(node.returnType),
                  typeParams: maybe(node.typeParameters),
                }),
        };
      case 'TSIndexSignature':
        return {
          type: 'TsIndexSignature',
          params: list(node.parameters),
          typeAnnotation: maybe(node.typeAnnotation),
          readonly: node.readonly,
          static: node.static ?? false,
          span: spanOf(node),
        };
      default:
        return {
          type: node.type.replace(/^TS/, 'Ts'),
          span: spanOf(node),
          params: list(node.params),
          typeAnnotation: maybe(node.returnType),
          typeParams: maybe(node.typeParameters),
        };
    }
  };

  const tupleElement = (node: Node): Node =>
    node.type === 'TSNamedTupleMember'
      ? {
          type: 'TsTupleElement',
          span: spanOf(node),
          label: identifier(node.label, 0),
          ty: convert(node.elementType),
        }
      : {
          type: 'TsTupleElement',
          span: spanOf(node),
          label: null,
          ty: convert(node),
        };

  const typeNode = (node: Node): Node => {
    const base = {
      type: node.type.replace(/^TS/, 'Ts'),
      span: spanOf(node),
    };
    if (KEYWORDS[node.type])
      return {
        type: 'TsKeywordType',
        span: base.span,
        kind: KEYWORDS[node.type],
      };
    switch (node.type) {
      case 'TSTypeAnnotation':
      case 'TSParenthesizedType':
      case 'TSOptionalType':
      case 'TSRestType':
        return { ...base, typeAnnotation: convert(node.typeAnnotation) };
      case 'TSTypeParameterDeclaration':
        return { ...base, parameters: list(node.params) };
      case 'TSTypeParameterInstantiation':
        return { ...base, params: list(node.params) };
      case 'TSTypeParameter':
        return {
          ...base,
          name: convert(node.name),
          in: node.in,
          out: node.out,
          const: node.const,
          constraint: maybe(node.constraint),
          default: maybe(node.default),
        };
      case 'TSTypeReference':
        return {
          ...base,
          typeName: convert(node.typeName),
          typeParams: maybe(node.typeArguments),
        };
      case 'TSQualifiedName':
        return {
          ...base,
          left: convert(node.left),
          right: name(node.right),
        };
      case 'TSTypeQuery':
        return {
          ...base,
          exprName: convert(node.exprName),
          typeArguments: maybe(node.typeArguments),
        };
      case 'TSTypeLiteral':
        return { ...base, members: node.members.map(typeMember) };
      case 'TSInterfaceBody':
        return { ...base, body: node.body.map(typeMember) };
      case 'TSArrayType':
        return { ...base, elemType: convert(node.elementType) };
      case 'TSTupleType':
        return { ...base, elemTypes: node.elementTypes.map(tupleElement) };
      case 'TSUnionType':
      case 'TSIntersectionType':
        return { ...base, types: list(node.types) };
      case 'TSConditionalType':
        return {
          ...base,
          checkType: convert(node.checkType),
          extendsType: convert(node.extendsType),
          trueType: convert(node.trueType),
          falseType: convert(node.falseType),
        };
      case 'TSInferType':
        return { ...base, typeParam: convert(node.typeParameter) };
      case 'TSTypeOperator':
        return {
          ...base,
          op: node.operator,
          typeAnnotation: convert(node.typeAnnotation),
        };
      case 'TSIndexedAccessType':
        return {
          ...base,
          readonly: false,
          objectType: convert(node.objectType),
          indexType: convert(node.indexType),
        };
      case 'TSMappedType':
        return {
          ...base,
          readonly: node.readonly || null,
          typeParam: {
            type: 'TsTypeParameter',
            span: span(node.key.start, node.constraint.end),
            name: convert(node.key),
            in: false,
            out: false,
            const: false,
            constraint: convert(node.constraint),
            default: null,
          },
          nameType: maybe(node.nameType),
          optional: node.optional || null,
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'TSLiteralType':
        return { ...base, literal: convert(node.literal) };
      case 'TSTemplateLiteralType':
        return {
          type: 'TsLiteralType',
          span: base.span,
          literal: {
            type: 'TemplateLiteral',
            span: base.span,
            types: list(node.types),
            quasis: node.quasis.map(quasi),
          },
        };
      case 'TSFunctionType':
      case 'TSConstructorType':
        return {
          ...base,
          params: list(node.params),
          typeParams: maybe(node.typeParameters),
          typeAnnotation: maybe(node.returnType),
          ...(node.type === 'TSConstructorType' && {
            isAbstract: node.abstract,
          }),
        };
      case 'TSTypePredicate':
        return {
          ...base,
          asserts: node.asserts,
          paramName: convert(node.parameterName),
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'TSImportType':
        return {
          ...base,
          argument: convert(node.source ?? node.argument),
          qualifier: maybe(node.qualifier),
          typeArguments: maybe(node.typeArguments),
        };
      case 'TSInterfaceDeclaration':
        return {
          ...base,
          id: convert(node.id),
          declare: node.declare,
          typeParams: maybe(node.typeParameters),
          extends: (node.extends ?? []).map(heritage),
          body: convert(node.body),
        };
      case 'TSTypeAliasDeclaration':
        return {
          ...base,
          declare: node.declare,
          id: convert(node.id),
          typeParams: maybe(node.typeParameters),
          typeAnnotation: convert(node.typeAnnotation),
        };
      case 'TSEnumDeclaration':
        return {
          ...base,
          declare: node.declare,
          isConst: node.const,
          id: convert(node.id),
          members: list(node.body?.members ?? node.members),
        };
      case 'TSEnumMember':
        return {
          ...base,
          id: convert(node.id),
          init: maybe(node.initializer),
        };
      case 'TSModuleDeclaration':
        return {
          ...base,
          declare: node.declare,
          global: node.kind === 'global',
          namespace: node.kind === 'namespace',
          id: convert(node.id),
          body: maybe(node.body),
        };
      case 'TSModuleBlock':
        return { ...base, body: list(node.body) };
      case 'TSImportEqualsDeclaration':
        return {
          ...base,
          isExport: false,
          isTypeOnly: node.importKind === 'type',
          id: convert(node.id),
          moduleRef: convert(node.moduleReference),
        };
      case 'TSExternalModuleReference':
      case 'TSExportAssignment':
      case 'TSNonNullExpression':
        return { ...base, expression: convert(node.expression) };
      case 'TSNamespaceExportDeclaration':
        return { ...base, id: convert(node.id) };
      case 'TSInstantiationExpression':
        return {
          type: 'TsInstantiation',
          span: base.span,
          expression: convert(node.expression),
          typeArguments: convert(node.typeArguments),
        };
      case 'TSAsExpression':
      case 'TSTypeAssertion':
        if (
          node.typeAnnotation.type === 'TSTypeReference' &&
          node.typeAnnotation.typeName.name === 'const' &&
          !node.typeAnnotation.typeArguments
        )
          return {
            type: 'TsConstAssertion',
            span: base.span,
            expression: convert(node.expression),
          };
        return {
          ...base,
          expression: convert(node.expression),
          typeAnnotation: convert(node.typeAnnotation),
        };
      case 'TSSatisfiesExpression':
        return {
          ...base,
          expression: convert(node.expression),
          typeAnnotation: convert(node.typeAnnotation),
        };
      case 'TSDeclareFunction':
        return functionOf(node, 'FunctionDeclaration');
      case 'TSAbstractMethodDefinition':
        return method(node);
      case 'TSAbstractPropertyDefinition':
        return field(node);
      case 'TSIndexSignature':
        return typeMember(node);
      case 'TSThisType':
        return base;
      default:
        throw new Error(`Unsupported syntax: ${node.type}`);
    }
  };

  function convert(node: Node): Node {
    if (node === null || node === undefined) return null;
    if (node.type.startsWith('TS')) return typeNode(node);
    const base = { type: node.type, span: spanOf(node) };
    switch (node.type) {
      case 'Identifier':
        return identifier(node);
      case 'JSXIdentifier':
        return identifier(node);
      case 'Literal':
        return literal(node);
      case 'PrivateIdentifier':
        return { type: 'PrivateName', span: base.span, value: node.name };
      case 'ImportDeclaration':
        return {
          ...base,
          specifiers: node.specifiers.map(importSpecifier),
          source: literal(node.source),
          typeOnly: node.importKind === 'type',
          with: attributesOf(node),
          phase: node.phase ?? 'evaluation',
        };
      case 'ExportNamedDeclaration':
        if (node.declaration)
          return node.declaration.type === 'TSImportEqualsDeclaration'
            ? { ...convert(node.declaration), span: base.span, isExport: true }
            : {
                type: 'ExportDeclaration',
                span: base.span,
                declaration: convert(node.declaration),
              };
        return {
          ...base,
          specifiers: node.specifiers.map(exportSpecifier),
          source: node.source ? literal(node.source) : null,
          typeOnly: node.exportKind === 'type',
          with: attributesOf(node),
        };
      case 'ExportAllDeclaration':
        return node.exported
          ? {
              type: 'ExportNamedDeclaration',
              span: base.span,
              specifiers: [
                {
                  type: 'ExportNamespaceSpecifier',
                  span: span(
                    source.indexOf('*', node.start),
                    node.exported.end,
                  ),
                  name: moduleName(node.exported),
                },
              ],
              source: literal(node.source),
              typeOnly: node.exportKind === 'type',
              with: attributesOf(node),
            }
          : {
              ...base,
              source: literal(node.source),
              typeOnly: node.exportKind === 'type',
              with: attributesOf(node),
            };
      case 'ExportDefaultDeclaration':
        return exportDefault(node);
      case 'VariableDeclaration':
        return {
          ...base,
          ctxt: 0,
          kind: node.kind,
          declare: node.declare ?? false,
          declarations: list(node.declarations),
        };
      case 'VariableDeclarator':
        return {
          ...base,
          id: convert(node.id),
          init: maybe(node.init),
          definite: node.definite ?? false,
        };
      case 'FunctionDeclaration':
      case 'FunctionExpression':
        return functionOf(node, node.type);
      case 'ClassDeclaration':
      case 'ClassExpression':
        return classOf(node, node.type);
      case 'MethodDefinition':
        return method(node);
      case 'PropertyDefinition':
        return field(node);
      case 'StaticBlock':
        return {
          ...base,
          body: {
            type: 'BlockStatement',
            span: span(source.indexOf('{', node.start), node.end),
            ctxt: 0,
            stmts: list(node.body),
          },
        };
      case 'Decorator':
        return { ...base, expression: convert(node.expression) };
      case 'ArrowFunctionExpression':
        return {
          ...base,
          ctxt: 0,
          params: node.params.map(arrowParameter),
          body: convert(node.body),
          async: node.async,
          generator: node.generator ?? false,
          typeParameters: maybe(node.typeParameters),
          returnType: maybe(node.returnType),
        };
      case 'BlockStatement':
        return { ...base, ctxt: 0, stmts: list(node.body) };
      case 'ParenthesizedExpression':
        return {
          type: 'ParenthesisExpression',
          span: base.span,
          expression: convert(node.expression),
        };
      case 'ExpressionStatement':
        return { ...base, expression: convert(node.expression) };
      case 'ChainExpression':
        return convert(node.expression);
      case 'MemberExpression':
        return member(node);
      case 'CallExpression':
        return call(node);
      case 'NewExpression':
        return {
          ...base,
          ctxt: 0,
          callee: convert(node.callee),
          arguments: argumentsOf(node.arguments),
          typeArguments: maybe(node.typeArguments),
        };
      case 'ImportExpression':
        return {
          type: 'CallExpression',
          span: base.span,
          ctxt: 0,
          callee: {
            type: 'Import',
            span: span(node.start, node.start + 6),
            phase: node.phase ?? 'evaluation',
          },
          arguments: argumentsOf(
            node.options ? [node.source, node.options] : [node.source],
          ),
          typeArguments: null,
        };
      case 'MetaProperty':
        return {
          ...base,
          kind: node.meta.name === 'new' ? 'new.target' : 'import.meta',
        };
      case 'ObjectExpression':
        return { ...base, properties: node.properties.map(property) };
      case 'ArrayExpression':
        return {
          ...base,
          elements: node.elements.map((element: Node) =>
            element ? argumentsOf([element])[0] : null,
          ),
        };
      case 'ObjectPattern':
        return {
          ...base,
          properties: node.properties.map(patternProperty),
          optional: node.optional ?? false,
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'ArrayPattern':
        return {
          ...base,
          elements: node.elements.map(maybe),
          optional: node.optional ?? false,
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'AssignmentPattern':
      case 'AssignmentExpression':
      case 'BinaryExpression':
      case 'LogicalExpression': {
        const operands = {
          left: convert(node.left),
          right: convert(node.right),
        };
        return node.type === 'AssignmentPattern'
          ? { ...base, ...operands }
          : {
              type:
                node.type === 'AssignmentExpression'
                  ? node.type
                  : 'BinaryExpression',
              span: base.span,
              operator: node.operator,
              ...operands,
            };
      }
      case 'RestElement':
        return {
          ...base,
          rest: span(node.start, node.start + 3),
          argument: convert(node.argument),
          typeAnnotation: maybe(node.typeAnnotation),
        };
      case 'SpreadElement':
        return spread(node, node.start);
      case 'UnaryExpression':
        return {
          ...base,
          operator: node.operator,
          argument: convert(node.argument),
        };
      case 'UpdateExpression':
        return {
          ...base,
          operator: node.operator,
          prefix: node.prefix,
          argument: convert(node.argument),
        };
      case 'AwaitExpression':
        return { ...base, argument: convert(node.argument) };
      case 'YieldExpression':
        return {
          ...base,
          argument: maybe(node.argument),
          delegate: node.delegate,
        };
      case 'ConditionalExpression':
      case 'IfStatement':
        return {
          ...base,
          test: convert(node.test),
          consequent: convert(node.consequent),
          alternate: maybe(node.alternate),
        };
      case 'SequenceExpression':
        return { ...base, expressions: list(node.expressions) };
      case 'TemplateLiteral':
        return {
          ...base,
          expressions: list(node.expressions),
          quasis: node.quasis.map(quasi),
        };
      case 'TaggedTemplateExpression':
        return {
          ...base,
          ctxt: 0,
          tag: convert(node.tag),
          typeParameters: maybe(node.typeArguments),
          template: convert(node.quasi),
        };
      case 'ReturnStatement':
      case 'ThrowStatement':
        return { ...base, argument: maybe(node.argument) };
      case 'LabeledStatement':
        return {
          ...base,
          label: identifier(node.label, 0),
          body: convert(node.body),
        };
      case 'BreakStatement':
      case 'ContinueStatement':
        return {
          ...base,
          label: node.label ? identifier(node.label, 0) : null,
        };
      case 'SwitchStatement':
        return {
          ...base,
          discriminant: convert(node.discriminant),
          cases: list(node.cases),
        };
      case 'SwitchCase':
        return {
          ...base,
          test: maybe(node.test),
          consequent: list(node.consequent),
        };
      case 'TryStatement':
        return {
          ...base,
          block: convert(node.block),
          handler: maybe(node.handler),
          finalizer: maybe(node.finalizer),
        };
      case 'CatchClause':
        return {
          ...base,
          param: maybe(node.param),
          body: convert(node.body),
        };
      case 'WhileStatement':
      case 'DoWhileStatement':
        return {
          ...base,
          test: convert(node.test),
          body: convert(node.body),
        };
      case 'ForStatement':
        return {
          ...base,
          init: maybe(node.init),
          test: maybe(node.test),
          update: maybe(node.update),
          body: convert(node.body),
        };
      case 'ForInStatement':
      case 'ForOfStatement':
        return {
          ...base,
          ...(node.type === 'ForOfStatement' && { await: node.await }),
          left: convert(node.left),
          right: convert(node.right),
          body: convert(node.body),
        };
      case 'WithStatement':
        return {
          ...base,
          object: convert(node.object),
          body: convert(node.body),
        };
      case 'JSXElement':
        return {
          ...base,
          opening: convert(node.openingElement),
          children: list(node.children),
          closing: maybe(node.closingElement),
        };
      case 'JSXFragment':
        return {
          ...base,
          opening: convert(node.openingFragment),
          children: list(node.children),
          closing: convert(node.closingFragment),
        };
      case 'JSXOpeningElement':
        return {
          type: node.type,
          name: convert(node.name),
          span: base.span,
          attributes: list(node.attributes),
          selfClosing: node.selfClosing,
          typeArguments: maybe(node.typeArguments),
        };
      case 'JSXClosingElement':
        return { ...base, name: convert(node.name) };
      case 'JSXAttribute':
        return {
          ...base,
          name:
            node.name.type === 'JSXIdentifier'
              ? name(node.name)
              : convert(node.name),
          value: maybe(node.value),
        };
      case 'JSXSpreadAttribute':
        return spread(node, source.indexOf('...', node.start));
      case 'JSXMemberExpression':
        return {
          ...base,
          object: convert(node.object),
          property: name(node.property),
        };
      case 'JSXNamespacedName':
        return {
          ...base,
          namespace: name(node.namespace),
          name: name(node.name),
        };
      case 'JSXExpressionContainer':
        return {
          ...base,
          expression:
            node.expression.type === 'JSXEmptyExpression'
              ? {
                  type: 'JSXEmptyExpression',
                  span: span(node.end - 1, node.end - 1),
                }
              : convert(node.expression),
        };
      case 'JSXSpreadChild':
        return { ...base, expression: convert(node.expression) };
      case 'JSXText':
        return { ...base, value: node.value, raw: node.raw };
      case 'JSXOpeningFragment':
      case 'JSXClosingFragment':
      case 'EmptyStatement':
      case 'DebuggerStatement':
      case 'ThisExpression':
      case 'Super':
        return base;
      default:
        throw new Error(`Unsupported syntax: ${node.type}`);
    }
  }

  return { convert, span };
};

export function toModule(
  program: Node,
  source: string,
  bindingOf: BindingOf,
): Module {
  const { convert, span } = converter(source, bindingOf);
  const { body } = program;
  const interpreter = /^#!([^\r\n]*)/.exec(source)?.[1] ?? null;
  return {
    type: 'Module',
    span: body.length
      ? span(
          interpreter === null ? body[0].start : 0,
          body[body.length - 1].end,
        )
      : span(source.length, source.length),
    body: body.map(convert),
    interpreter,
  } as unknown as Module;
}

export function parseProgram(source: string, lang: 'ts' | 'tsx' = 'tsx') {
  const result = parseNext(source, { lang, semantic: true });
  const failure = result.diagnostics.find(
    (diagnostic) => diagnostic.severity === 'error',
  );
  if (failure) throw new SyntaxError(failure.message);
  return result;
}

export function parseSync(
  source: string,
  options: { tsx?: boolean } & Record<string, unknown> = { tsx: true },
): Module {
  const { program, semantic } = parseProgram(
    source,
    options.tsx ? 'tsx' : 'ts',
  );
  return toModule(program, source, (node) => semantic.bindingOf(node));
}
