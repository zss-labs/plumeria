import * as path from 'path';
import type { JsPlugin } from '@swc-next/core';
import type { Module } from '@swc/types';
import {
  compileCSS,
  DEFAULT_STYLE_PROP,
  needsCompile,
  resolvePropertyPolicy,
  transformSource as transform,
} from './utils';
import type { PropertyPolicyOptions } from './utils';
import { restorePositions } from './positions';
import { parseProgram, toModule } from './utils/swc-next';
import type { SourceEdit } from './utils/transform';

export * from './utils';

export interface TransformOptions extends PropertyPolicyOptions {
  source: string;
  filePath: string;
  moduleId?: string;
  root?: string;
  styleProp?: string;
  classProp?: string;
  isDev?: boolean;
}

export interface TransformResult {
  code: string;
  css: string;
  dependencies: string[];
}

export interface PluginOptions extends TransformOptions {
  onResult: (result: Omit<TransformResult, 'code'>) => void;
}

const run = (
  options: TransformOptions,
  ast?: Module,
): TransformResult & { edits?: SourceEdit[] } => {
  const { source, withoutLogicalProperties, withoutPhysicalProperties } =
    options;
  const filePath = path.resolve(options.filePath);
  const root = options.root ?? process.cwd();
  const styleProp = options.styleProp ?? DEFAULT_STYLE_PROP;
  const dependencies: string[] = [];
  const { code, edits } = transform({
    source,
    moduleId: options.moduleId ?? filePath,
    filePath,
    root,
    styleProp,
    classProp: options.classProp,
    propertyPolicy: resolvePropertyPolicy(options),
    isDev: options.isDev ?? process.env.NODE_ENV !== 'production',
    ast,
    addDependency: (dependency) => dependencies.push(dependency),
  });
  const css = compileCSS({
    include: [],
    exclude: [],
    files: [filePath],
    cwd: root,
    styleProp,
    withoutLogicalProperties,
    withoutPhysicalProperties,
    sources: { [filePath]: source },
    reuseScan: true,
  });
  return { code, css, dependencies, edits };
};

const applies = ({ source, filePath, styleProp }: TransformOptions) =>
  needsCompile(source, styleProp ?? DEFAULT_STYLE_PROP, filePath);

export const compile = (options: TransformOptions): TransformResult => {
  if (!applies(options))
    return { code: options.source, css: '', dependencies: [] };
  const { code, css, dependencies } = run(options);
  return { code, css, dependencies };
};

export const plumeria = ({
  onResult,
  ...options
}: PluginOptions): JsPlugin => ({
  name: 'plumeria',
  semantic: true,
  visitor: {
    Program(program, context) {
      if (!applies(options)) return;
      const ast = toModule(program, options.source, (node) =>
        context.bindingOf(node),
      );
      const { code, css, dependencies, edits } = run(options, ast);
      onResult({ css, dependencies });
      if (code !== options.source) {
        const { body } = parseProgram(code).program;
        if (edits) restorePositions(body, options.source, edits);
        program.body = body;
      }
      context.skip();
    },
  },
});

export default plumeria;
