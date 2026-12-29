// Writes the grammar of cssdefs/check as data for src/parser/typeCheck.ts.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import ts from 'typescript';

// The part of check.d.ts that src/parser/typeCheck.ts repeats in JavaScript.
// When it changes, port the change and run the tests before updating the hash.
const ENGINE_HASH = 'd4de3d867e2a74d0';
const ENGINE_TYPES = [
  'HexDigit',
  'HexEnd',
  'HexRun',
  'HexValid',
  'Pad',
  'Split',
  'PadBrackets',
  'Tokens',
  'Rest',
  'Indexes',
  'AnyOf',
  'AllOf',
  'Repeat',
  'IsLiteral',
  'Global',
  'Multiple',
  'Accepts',
  'AcceptsFirst',
  'Fallback',
  'MixesGlobal',
  'Match',
  'LastWord',
  'FunctionsValid',
  'Digit',
  'Negative',
  'InRange',
  'Accepted',
  'Letter',
  'Ascii',
  'Spaced',
  'PlainNames',
  'Join',
  'IsValid',
];

const root = path.join(import.meta.dirname, '..');
const require = createRequire(path.join(root, '..', 'core', 'package.json'));
const input = path.join(
  path.dirname(require.resolve('cssdefs/package.json')),
  'check.d.ts',
);
const output = path.join(root, 'src', 'parser', 'data', 'typeGrammar.ts');
const text = fs.readFileSync(input, 'utf8');
const hash = (value: string) =>
  createHash('sha256').update(value).digest('hex').slice(0, 16);

const source = ts.createSourceFile(input, text, ts.ScriptTarget.Latest, true);
const aliases = new Map<string, ts.TypeNode>();
const interfaces = new Map<string, Map<string, ts.TypeNode>>();

const fail = (node: ts.Node, expected: string): never => {
  const { line } = source.getLineAndCharacterOfPosition(node.getStart());
  throw new Error(
    `check.d.ts:${line + 1}: expected ${expected}, found ${node.getText().slice(0, 80)}`,
  );
};

for (const statement of source.statements) {
  if (ts.isTypeAliasDeclaration(statement)) {
    aliases.set(statement.name.text, statement.type);
  } else if (ts.isInterfaceDeclaration(statement)) {
    const members = new Map<string, ts.TypeNode>();
    for (const member of statement.members) {
      if (
        !ts.isPropertySignature(member) ||
        !member.type ||
        !(ts.isIdentifier(member.name) || ts.isStringLiteral(member.name))
      ) {
        fail(member, 'a property');
        continue;
      }
      members.set(member.name.text, member.type);
    }
    interfaces.set(statement.name.text, members);
  }
}

const alias = (name: string): ts.TypeNode => {
  const type = aliases.get(name);
  if (!type) throw new Error(`check.d.ts has no type ${name}`);
  return type;
};
const members = (name: string): Map<string, ts.TypeNode> => {
  const found = interfaces.get(name);
  if (!found) throw new Error(`check.d.ts has no interface ${name}`);
  return found;
};

const printer = ts.createPrinter({ removeComments: true });
const engineHash = hash(
  ENGINE_TYPES.map((name) =>
    printer.printNode(
      ts.EmitHint.Unspecified,
      alias(name).parent as ts.TypeAliasDeclaration,
      source,
    ),
  ).join('\n'),
);
if (engineHash !== ENGINE_HASH) {
  throw new Error(
    `The matching types of check.d.ts changed (${engineHash}). Port the change to src/parser/typeCheck.ts, then update ENGINE_HASH.`,
  );
}

const literal = (node: ts.Node): string => {
  if (ts.isLiteralTypeNode(node)) {
    const { literal } = node;
    if (
      ts.isStringLiteral(literal) ||
      ts.isNumericLiteral(literal) ||
      ts.isNoSubstitutionTemplateLiteral(literal)
    ) {
      return literal.text;
    }
  }
  return fail(node, 'a literal');
};

const NUMBER = '${n}';
const STRING = '${s}';
const shared = new Map<string, string[]>();

const share = (name: string, type: () => ts.TypeNode): string => {
  if (!shared.has(name)) {
    shared.set(name, []);
    shared.set(name, wordsOf(type()));
  }
  return `&${name}`;
};

const expand = (word: string): string[] =>
  word.startsWith('&') ? shared.get(word.slice(1))!.flatMap(expand) : [word];

// Literals stay as they are, `${n}` and `${s}` stand for any number and any
// string, and `&name` refers to a shared list.
function wordsOf(node: ts.TypeNode): string[] {
  if (ts.isParenthesizedTypeNode(node)) return wordsOf(node.type);
  if (ts.isUnionTypeNode(node))
    return [...new Set(node.types.flatMap(wordsOf))];
  if (ts.isLiteralTypeNode(node)) {
    const word = literal(node);
    if (word.startsWith('&') || word.includes('${')) {
      fail(node, 'a word without & or ${');
    }
    return [word];
  }
  if (node.kind === ts.SyntaxKind.NumberKeyword) return [NUMBER];
  if (node.kind === ts.SyntaxKind.StringKeyword) return [STRING];
  if (node.kind === ts.SyntaxKind.NeverKeyword) return [];
  if (ts.isTemplateLiteralTypeNode(node)) {
    const words = node.templateSpans.reduce(
      (heads, span) => {
        const tails = wordsOf(span.type).flatMap(expand);
        return heads.flatMap((head) =>
          tails.map((tail) => `${head}${tail}${span.literal.text}`),
        );
      },
      [node.head.text],
    );
    if (words.some((word) => word.split('${').length > 2)) {
      fail(node, 'at most one placeholder');
    }
    return words;
  }
  if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
    const name = node.typeName.text;
    return wordsOf(alias(name));
  }
  if (ts.isIndexedAccessTypeNode(node)) {
    const { objectType, indexType } = node;
    if (ts.isTypeReferenceNode(objectType)) {
      const name = literal(indexType);
      if (objectType.typeName.getText() !== 'Basic') fail(node, 'Basic');
      return [share(name, () => members('Basic').get(name)!)];
    }
    if (
      ts.isIndexedAccessTypeNode(objectType) &&
      objectType.objectType.getText() === 'Grammar' &&
      literal(indexType) === '1'
    ) {
      const name = literal(objectType.indexType);
      return [
        share(name, () => {
          const type = members('Grammar').get(name);
          if (!type || !ts.isTupleTypeNode(type)) return fail(node, 'words');
          return type.elements[1];
        }),
      ];
    }
  }
  return fail(node, 'words');
}

type Node = (string | number | string[] | Node)[];

function nodeOf(node: ts.TypeNode): Node {
  if (!ts.isTupleTypeNode(node)) return fail(node, 'a tuple');
  const [head, ...rest] = node.elements;
  const kind = literal(head);
  const length = (type: ts.TypeNode) =>
    ts.isTupleTypeNode(type) ? type.elements.length : fail(type, 'a tuple');
  switch (kind) {
    case 't':
      return [kind, wordsOf(rest[0])];
    case 'r': {
      const name = literal(rest[0]);
      if (!members('Grammar').has(name)) fail(node, 'a known node');
      return [kind, name];
    }
    case '?':
    case '|':
    case '>':
      return [kind, ...rest.map(nodeOf)];
    case '||':
    case '&&':
      if (rest.length > 30) fail(node, 'at most 30 terms');
      return [kind, ...rest.map(nodeOf)];
    case '*': {
      const [term, min, max, comma] = rest;
      const most = ts.isTupleTypeNode(max) ? length(max) : 0;
      if (most === 0 && literal(max) !== '0') fail(max, '0');
      return [kind, nodeOf(term), length(min), most, Number(literal(comma))];
    }
  }
  return fail(node, 'a known kind of node');
}

const properties = [...members('Properties')].map(([key, type]) => {
  if (
    !ts.isIndexedAccessTypeNode(type) ||
    type.objectType.getText() !== 'Grammar'
  ) {
    return fail(type, 'a grammar node');
  }
  const name = literal(type.indexType);
  const alone = members('Words').get(key);
  if (!alone) throw new Error(`check.d.ts has no Words for ${key}`);
  return [key, [name, wordsOf(alone)]] as const;
});
const grammar = [...members('Grammar')]
  .filter(([name]) => !name.startsWith('u:'))
  .map(([name, type]) => [name, nodeOf(type)] as const);
const names = (name: string) => wordsOf(alias(name)).flatMap(expand);

const data = JSON.stringify({
  source: hash(text),
  shared: Object.fromEntries(shared),
  grammar: Object.fromEntries(grammar),
  properties: Object.fromEntries(properties),
  functions: names('FunctionName'),
  nonNegative: names('NonNegative'),
  integerOnly: names('IntegerOnly'),
});

fs.writeFileSync(
  output,
  `export const typeGrammar: string =\n  '${data.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}';\n`,
);

console.log(
  `${properties.length} properties and ${grammar.length} grammar nodes written to ${output}`,
);
