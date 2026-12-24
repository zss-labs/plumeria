use std::cell::{OnceCell, RefCell};
use std::fs;
use std::process::ExitCode;

use oxc_allocator::Allocator;
use oxc_ast::ast::*;
use oxc_ast_visit::{walk, Visit};
use oxc_parser::Parser;
use oxc_semantic::{Scoping, SemanticBuilder, SymbolId};
use oxc_span::{GetSpan, SourceType, Span};
use rustc_hash::{FxHashMap, FxHashSet};

#[path = "../../compiler/src/engine/conditional.rs"]
#[allow(dead_code)]
mod conditional;

use conditional::implies_condition;

use crate::css;
use crate::stylesheet::{is_identifier, quote, to_property};
use crate::resolve::{basename, dirname, field, resolve, Paths};
use crate::stylex::{position, SUFFIXES};
use crate::tailwind::class_hash;
use crate::{apply, extension, walk as walk_files, Options, SOURCES};

pub struct Library {
    react: &'static str,
    styled: &'static str,
    scope: &'static str,
    pragma: Option<&'static str>,
    foreign: Option<&'static str>,
    configs: &'static [&'static str],
    missing: &'static str,
    leftover: &'static str,
    to_styled: bool,
}

pub const EMOTION: Library = Library {
    react: "@emotion/react",
    styled: "@emotion/styled",
    scope: "@emotion/",
    pragma: Some("@emotion/react"),
    foreign: None,
    configs: &["@emotion/"],
    missing: "No @emotion/react or @emotion/styled import found.",
    leftover: "These configs still name @emotion. Remove the jsxImportSource and the Emotion Babel plugin once nothing is left:",
    to_styled: false,
};

pub const STYLED_COMPONENTS: Library = Library {
    react: "styled-components",
    styled: "styled-components",
    scope: "styled-components/",
    pragma: None,
    foreign: Some("@emotion/"),
    configs: &["styled-components", "styledComponents"],
    missing: "No styled-components import found.",
    leftover: "These configs still name styled-components. Remove the styled-components compiler option or Babel plugin once nothing is left:",
    to_styled: true,
};

pub const STYLED_COMPONENTS_SX: Library = Library { to_styled: false, ..STYLED_COMPONENTS };

const AT_RULES: &[&str] = &["@media", "@container", "@supports"];
const PLACEHOLDER: &str = "__emotion_";
const DOM_PROPS: &[&str] = &[
    "accept", "action", "alt", "autoComplete", "autoFocus", "autoPlay", "checked", "children", "colSpan", "cols",
    "contentEditable", "controls", "cx", "cy", "d", "dangerouslySetInnerHTML", "decoding", "defaultChecked",
    "defaultValue", "dir", "disabled", "download", "draggable", "encType", "enterKeyHint", "fill", "form", "height",
    "hidden", "href", "htmlFor", "id", "inputMode", "itemProp", "key", "label", "lang", "loading", "loop", "max",
    "maxLength", "method", "min", "minLength", "multiple", "muted", "name", "noValidate", "open", "pattern",
    "placeholder", "playsInline", "points", "poster", "preload", "r", "readOnly", "ref", "rel", "required", "role",
    "rowSpan", "rows", "selected", "sizes", "slot", "spellCheck", "src", "srcSet", "step", "stroke", "strokeWidth",
    "style", "suppressHydrationWarning", "tabIndex", "target", "title", "transform", "translate", "type", "value",
    "viewBox", "width", "x", "xmlns", "y", "accessKey", "allow", "allowFullScreen", "autoCapitalize", "clipRule",
    "crossOrigin", "dateTime", "fetchPriority", "fillRule", "focusable", "inert", "integrity", "itemScope", "itemType",
    "nonce", "popover", "preserveAspectRatio", "referrerPolicy", "sandbox", "scrolling", "srcDoc", "strokeLinecap",
    "strokeLinejoin", "useMap",
];

fn dom_prop(name: &str) -> bool {
    name.starts_with("data-")
        || name.starts_with("aria-")
        || name.strip_prefix("on").is_some_and(|rest| rest.starts_with(|c: char| c.is_ascii_uppercase()))
        || DOM_PROPS.contains(&name)
}

#[derive(Debug)]
pub struct Hold {
    pub kind: &'static str,
    pub detail: String,
    pub at: u32,
}

#[derive(Default)]
pub struct Outcome {
    pub rewritten: Option<String>,
    pub renamed: Option<String>,
    pub holds: Vec<Hold>,
    moved: Vec<(u32, u32, String)>,
    components: Vec<String>,
    depends: Vec<(String, String)>,
    shared: FxHashMap<String, Shared>,
}

#[derive(Clone)]
pub struct Shared {
    tag: Option<String>,
    alias: String,
}

fn nothing_shared(_: &str, _: &str) -> Option<Shared> {
    None
}

pub struct Links<'l> {
    share: bool,
    linked: bool,
    shared: &'l dyn Fn(&str, &str) -> Option<Shared>,
}

impl Links<'_> {
    #[cfg(test)]
    pub fn none() -> Links<'static> {
        Links { share: false, linked: false, shared: &nothing_shared }
    }
}

#[derive(Clone, PartialEq)]
struct Path {
    at: Option<String>,
    pseudo: String,
}

struct Decl {
    path: Path,
    prop: String,
    key: String,
    value: String,
    at: u32,
}

#[derive(Default)]
struct Block {
    decls: Vec<(String, String)>,
    children: Vec<(String, Block)>,
}

impl Block {
    fn child(&mut self, key: String) -> &mut Block {
        let index = match self.children.iter().position(|(k, _)| *k == key) {
            Some(index) => index,
            None => {
                self.children.push((key, Block::default()));
                self.children.len() - 1
            }
        };
        &mut self.children[index].1
    }

    fn render(&self, depth: usize, out: &mut String) {
        let pad = "  ".repeat(depth + 1);
        out.push_str("{\n");
        for (key, value) in &self.decls {
            out.push_str(&format!("{pad}{key}: {value},\n"));
        }
        for (key, child) in &self.children {
            out.push_str(&format!("{pad}{key}: "));
            child.render(depth + 1, out);
            out.push_str(",\n");
        }
        out.push_str(&format!("{}}}", "  ".repeat(depth)));
    }
}

fn key_name(key: &PropertyKey) -> Option<String> {
    match key {
        PropertyKey::StaticIdentifier(name) => Some(name.name.to_string()),
        PropertyKey::StringLiteral(literal) => literal.value.as_str().map(str::to_string),
        _ => None,
    }
}

type Params = Vec<(String, String, String)>;

#[derive(Clone, PartialEq, Debug)]
pub enum Shape {
    Num,
    Str,
    Bool,
    Null,
    Object(FxHashMap<String, Shape>),
    Frames,
}

impl Shape {
    fn primitive(&self) -> bool {
        matches!(self, Shape::Num | Shape::Str | Shape::Bool)
    }
}

fn const_inits<'b, 'a>(program: &'b Program<'a>) -> FxHashMap<&'b str, &'b Expression<'a>> {
    program
        .body
        .iter()
        .filter_map(|statement| match statement {
            Statement::VariableDeclaration(declaration) => Some(&**declaration),
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::VariableDeclaration(declaration) => Some(&**declaration),
                _ => None,
            },
            _ => None,
        })
        .filter(|declaration| declaration.kind == VariableDeclarationKind::Const)
        .flat_map(|declaration| &declaration.declarations)
        .filter_map(|declarator| match (&declarator.id, &declarator.init) {
            (BindingPattern::BindingIdentifier(identifier), Some(init)) => Some((identifier.name.as_str(), init)),
            _ => None,
        })
        .collect()
}

fn evaluate(expression: &Expression, inits: &FxHashMap<&str, &Expression>, visiting: &mut Vec<String>) -> Option<Shape> {
    match expression.get_inner_expression() {
        Expression::StringLiteral(_) => Some(Shape::Str),
        Expression::NumericLiteral(_) => Some(Shape::Num),
        Expression::BooleanLiteral(_) => Some(Shape::Bool),
        Expression::NullLiteral(_) => Some(Shape::Null),
        Expression::UnaryExpression(unary) => {
            let argument = evaluate(&unary.argument, inits, visiting)?;
            match unary.operator {
                UnaryOperator::LogicalNot if argument.primitive() => Some(Shape::Bool),
                UnaryOperator::UnaryNegation | UnaryOperator::UnaryPlus | UnaryOperator::BitwiseNot
                    if argument == Shape::Num =>
                {
                    Some(Shape::Num)
                }
                _ => None,
            }
        }
        Expression::BinaryExpression(binary) => {
            let left = evaluate(&binary.left, inits, visiting)?;
            let right = evaluate(&binary.right, inits, visiting)?;
            let numeric = binary.operator.is_arithmetic() || binary.operator.is_bitwise();
            if numeric && left == Shape::Num && right == Shape::Num {
                return Some(Shape::Num);
            }
            let text = |shape: &Shape| matches!(shape, Shape::Num | Shape::Str);
            (binary.operator == BinaryOperator::Addition
                && text(&left)
                && text(&right)
                && (left == Shape::Str || right == Shape::Str))
                .then_some(Shape::Str)
        }
        Expression::TemplateLiteral(template) => {
            for expression in &template.expressions {
                evaluate(expression, inits, visiting).filter(Shape::primitive)?;
            }
            Some(Shape::Str)
        }
        Expression::ObjectExpression(object) => {
            let mut keys = FxHashMap::default();
            for property in &object.properties {
                let ObjectPropertyKind::ObjectProperty(property) = property else { return None };
                let key = key_name(&property.key).filter(|_| !property.computed && !property.method)?;
                keys.insert(key, evaluate(&property.value, inits, visiting)?);
            }
            Some(Shape::Object(keys))
        }
        Expression::Identifier(identifier) => constant(identifier.name.as_str(), inits, visiting),
        _ => None,
    }
}

fn constant(name: &str, inits: &FxHashMap<&str, &Expression>, visiting: &mut Vec<String>) -> Option<Shape> {
    if visiting.iter().any(|v| v == name) {
        return None;
    }
    let init = inits.get(name)?;
    visiting.push(name.to_string());
    let found = evaluate(init, inits, visiting);
    visiting.pop();
    found.filter(|shape| *shape != Shape::Null)
}

fn frames_of(init: &Expression, names: &FxHashSet<&str>) -> bool {
    let callee = match init.get_inner_expression() {
        Expression::CallExpression(call) => &call.callee,
        Expression::TaggedTemplateExpression(tagged) => &tagged.tag,
        _ => return false,
    };
    matches!(callee.get_inner_expression(), Expression::Identifier(identifier) if names.contains(identifier.name.as_str()))
}

struct DynamicImports(Vec<String>);

fn fixed_string(expression: &Expression) -> Option<String> {
    match expression.get_inner_expression() {
        Expression::StringLiteral(literal) => Some(literal.value.as_str().unwrap_or_default().to_string()),
        Expression::TemplateLiteral(template) if template.expressions.is_empty() => {
            template.quasis.first().and_then(|q| q.value.cooked.as_ref()).and_then(|c| c.as_str()).map(str::to_string)
        }
        _ => None,
    }
}

impl<'a> Visit<'a> for DynamicImports {
    fn visit_import_expression(&mut self, expression: &ImportExpression<'a>) {
        self.0.extend(fixed_string(&expression.source));
        walk::walk_import_expression(self, expression);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if matches!(&call.callee, Expression::Identifier(callee) if callee.name == "require")
            && let Some(expression) = call.arguments.first().and_then(Argument::as_expression)
        {
            self.0.extend(fixed_string(expression));
        }
        walk::walk_call_expression(self, call);
    }
}

#[derive(Default)]
pub struct Module {
    kinds: FxHashMap<String, Shape>,
    forwards: FxHashMap<String, (String, String)>,
    imports: Vec<(String, String)>,
    reexports: Vec<String>,
    locals: FxHashMap<String, String>,
    namespaces: FxHashMap<String, String>,
    stars: Vec<String>,
}

pub fn module(file: &str, text: &str) -> Module {
    let mut out = Module::default();
    let Ok(source_type) = SourceType::from_path(file) else { return out };
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    let program = &parsed.program;
    let inits = const_inits(program);
    let mut imports: FxHashMap<&str, (String, String)> = FxHashMap::default();
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else { continue };
        if declaration.import_kind.is_type() {
            continue;
        }
        let source = declaration.source.value.as_str().unwrap_or_default();
        for specifier in declaration.specifiers.iter().flatten() {
            match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(named) if named.import_kind.is_type() => {}
                ImportDeclarationSpecifier::ImportSpecifier(named) => {
                    imports.insert(named.local.name.as_str(), (source.to_string(), named.imported.name().to_string()));
                }
                ImportDeclarationSpecifier::ImportDefaultSpecifier(default) => {
                    imports.insert(default.local.name.as_str(), (source.to_string(), "default".to_string()));
                }
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(namespace) => {
                    imports.insert(namespace.local.name.as_str(), (source.to_string(), "*".to_string()));
                }
            }
        }
    }
    out.imports = imports.values().cloned().collect();
    let mut dynamic = DynamicImports(Vec::new());
    dynamic.visit_program(program);
    out.imports.extend(dynamic.0.into_iter().map(|source| (source, "*".to_string())));
    let frames: FxHashSet<&str> = imports
        .iter()
        .filter(|(_, (source, imported))| {
            (source == EMOTION.react || source == STYLED_COMPONENTS.react) && imported == "keyframes"
        })
        .map(|(local, _)| *local)
        .collect();
    let export = |exported: &str, local: &str, out: &mut Module| {
        if !imports.contains_key(local) {
            out.locals.insert(exported.to_string(), local.to_string());
        }
        let shape = match inits.get(local) {
            Some(init) if frames_of(init, &frames) => Some(Shape::Frames),
            Some(_) => constant(local, &inits, &mut Vec::new()),
            None => None,
        };
        if let Some(shape) = shape {
            out.kinds.insert(exported.to_string(), shape);
        } else if let Some(forward) = imports.get(local) {
            out.forwards.insert(exported.to_string(), forward.clone());
        }
    };
    for statement in &program.body {
        match statement {
            Statement::ExportDeclaration(declaration) => {
                if let Declaration::VariableDeclaration(declaration) = &declaration.declaration {
                    for declarator in &declaration.declarations {
                        if let BindingPattern::BindingIdentifier(identifier) = &declarator.id {
                            export(identifier.name.as_str(), identifier.name.as_str(), &mut out);
                        }
                    }
                }
            }
            Statement::ExportNamedDeclaration(declaration) => {
                for specifier in &declaration.specifiers {
                    export(&specifier.exported.name(), &specifier.local.name(), &mut out);
                    if let Some((source, _)) = imports.get(specifier.local.name().as_str()) {
                        out.reexports.push(source.clone());
                    }
                }
            }
            Statement::ExportDefaultDeclaration(declaration) => {
                if let ExportDefaultDeclarationKind::Identifier(identifier) = &declaration.declaration {
                    match imports.get(identifier.name.as_str()) {
                        Some(forward) => {
                            out.reexports.push(forward.0.clone());
                            out.forwards.insert("default".to_string(), forward.clone());
                        }
                        None => {
                            out.locals.insert("default".to_string(), identifier.name.to_string());
                        }
                    }
                }
            }
            Statement::ExportAllDeclaration(declaration) => {
                let source = declaration.source.value.as_str().unwrap_or_default().to_string();
                match &declaration.exported {
                    Some(exported) => {
                        out.namespaces.insert(exported.name().to_string(), source.clone());
                    }
                    None => out.stars.push(source.clone()),
                }
                out.reexports.push(source);
            }
            Statement::ExportFromDeclaration(declaration) => {
                let source = declaration.source.value.as_str().unwrap_or_default();
                out.reexports.push(source.to_string());
                for specifier in &declaration.specifiers {
                    let forward = (source.to_string(), specifier.local.name().to_string());
                    out.forwards.insert(specifier.exported.name().to_string(), forward);
                }
            }
            _ => {}
        }
    }
    out
}

pub fn resolve_kind(
    modules: &FxHashMap<String, Module>,
    paths: Option<&Paths>,
    importer: &str,
    specifier: &str,
    name: &str,
) -> Option<Shape> {
    resolve_site(modules, paths, importer, specifier, name).map(|(_, shape)| shape)
}

#[derive(Default)]
struct Specifiers(Vec<(Span, String)>, Vec<(Span, String)>);

impl Specifiers {
    fn push(&mut self, literal: &StringLiteral) {
        self.0.push((literal.span, literal.value.as_str().unwrap_or_default().to_string()));
    }
}

impl<'a> Visit<'a> for Specifiers {
    fn visit_import_declaration(&mut self, declaration: &ImportDeclaration<'a>) {
        self.push(&declaration.source);
    }

    fn visit_export_from_declaration(&mut self, declaration: &ExportFromDeclaration<'a>) {
        self.push(&declaration.source);
    }

    fn visit_export_all_declaration(&mut self, declaration: &ExportAllDeclaration<'a>) {
        self.push(&declaration.source);
    }

    fn visit_import_expression(&mut self, expression: &ImportExpression<'a>) {
        if let Expression::StringLiteral(literal) = &expression.source {
            self.push(literal);
        }
        walk::walk_import_expression(self, expression);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        let require = matches!(call.callee.get_inner_expression(), Expression::Identifier(callee) if callee.name == "require");
        match call.arguments.as_slice() {
            [argument] if require => {
                if let Some(Expression::StringLiteral(literal)) = argument.as_expression() {
                    self.push(literal);
                }
            }
            arguments => {
                for argument in arguments {
                    if let Some(Expression::StringLiteral(literal)) = argument.as_expression() {
                        self.1.push((literal.span, literal.value.as_str().unwrap_or_default().to_string()));
                    }
                }
            }
        }
        walk::walk_call_expression(self, call);
    }
}

enum Reach {
    Local(String),
    Import(String, String),
    Component(String, String),
    Module(String),
    Anywhere(Option<String>, String),
}

enum Used {
    Name(String),
    Member(String, usize, String),
    Module(String),
}

#[derive(Default)]
struct AsUses {
    imports: FxHashMap<String, (String, String)>,
    uses: Vec<(Used, u32, &'static str)>,
    required: FxHashSet<u32>,
}

fn required(call: &CallExpression) -> Option<String> {
    let Expression::Identifier(callee) = call.callee.get_inner_expression() else { return None };
    let [argument] = call.arguments.as_slice() else { return None };
    let Some(Expression::StringLiteral(literal)) = argument.as_expression() else { return None };
    (callee.name == "require").then(|| literal.value.as_str().unwrap_or_default().to_string())
}

fn member_root<'b>(member: &'b StaticMemberExpression) -> Option<(&'b str, usize)> {
    let mut object = member.object.get_inner_expression();
    let mut depth = 1;
    loop {
        match object {
            Expression::Identifier(identifier) => return Some((identifier.name.as_str(), depth)),
            Expression::StaticMemberExpression(inner) => {
                object = inner.object.get_inner_expression();
                depth += 1;
            }
            _ => return None,
        }
    }
}

fn jsx_member_root<'b>(member: &'b JSXMemberExpression) -> Option<(&'b str, usize)> {
    let mut object = &member.object;
    let mut depth = 1;
    loop {
        match object {
            JSXMemberExpressionObject::IdentifierReference(identifier) => return Some((identifier.name.as_str(), depth)),
            JSXMemberExpressionObject::MemberExpression(inner) => {
                object = &inner.object;
                depth += 1;
            }
            _ => return None,
        }
    }
}

fn prop_use(name: &str) -> Option<&'static str> {
    match name {
        "as" | "forwardedAs" => Some("styled-as"),
        "className" | "class" => Some("styled-classname"),
        "sx" | "children" | "dangerouslySetInnerHTML" => None,
        name => (!dom_prop(name)).then_some("styled-prop"),
    }
}

fn prop_rank(kind: Option<&str>) -> usize {
    kind.map_or(4, |kind| ["styled-as", "styled-classname", "styled-spread", "styled-prop"].iter().position(|k| *k == kind).unwrap_or(4))
}

fn object_use(object: &ObjectExpression) -> Option<&'static str> {
    object
        .properties
        .iter()
        .map(|property| match property {
            ObjectPropertyKind::ObjectProperty(property) => match key_name(&property.key).filter(|_| !property.computed) {
                Some(key) => prop_use(&key),
                None => Some("styled-spread"),
            },
            _ => Some("styled-spread"),
        })
        .min_by_key(|kind| prop_rank(*kind))
        .flatten()
}

impl<'a> Visit<'a> for AsUses {
    fn visit_import_declaration(&mut self, declaration: &ImportDeclaration<'a>) {
        let source = declaration.source.value.as_str().unwrap_or_default();
        for specifier in declaration.specifiers.iter().flatten() {
            let (local, imported) = match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(named) => (&named.local, named.imported.name().to_string()),
                ImportDeclarationSpecifier::ImportDefaultSpecifier(default) => (&default.local, "default".to_string()),
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(namespace) => (&namespace.local, "*".to_string()),
            };
            self.imports.insert(local.name.to_string(), (source.to_string(), imported));
        }
    }

    fn visit_jsx_opening_element(&mut self, opening: &JSXOpeningElement<'a>) {
        let kind = opening
            .attributes
            .iter()
            .map(|item| match item {
                JSXAttributeItem::Attribute(attribute) => match &attribute.name {
                    JSXAttributeName::Identifier(name) => prop_use(name.name.as_str()),
                    _ => None,
                },
                JSXAttributeItem::SpreadAttribute(spread) => match spread.argument.get_inner_expression() {
                    Expression::ObjectExpression(object) => object_use(object),
                    _ => Some("styled-spread"),
                },
            })
            .min_by_key(|kind| prop_rank(*kind))
            .flatten();
        if let Some(kind) = kind {
            let at = opening.span.start;
            match &opening.name {
                JSXElementName::IdentifierReference(name) => self.uses.push((Used::Name(name.name.to_string()), at, kind)),
                JSXElementName::MemberExpression(member) => {
                    if let Some((root, depth)) = jsx_member_root(member) {
                        self.uses.push((Used::Member(root.to_string(), depth, member.property.name.to_string()), at, kind));
                    }
                }
                _ => {}
            }
        }
        for item in &opening.attributes {
            self.visit_jsx_attribute_item(item);
        }
    }

    fn visit_jsx_closing_element(&mut self, _: &JSXClosingElement<'a>) {}

    fn visit_export_specifier(&mut self, _: &ExportSpecifier<'a>) {}

    fn visit_export_default_declaration(&mut self, declaration: &ExportDefaultDeclaration<'a>) {
        if !matches!(declaration.declaration, ExportDefaultDeclarationKind::Identifier(_)) {
            walk::walk_export_default_declaration(self, declaration);
        }
    }

    fn visit_ts_type_query(&mut self, _: &TSTypeQuery<'a>) {}

    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        self.uses.push((Used::Name(identifier.name.to_string()), identifier.span.start, "styled-value"));
    }

    fn visit_static_member_expression(&mut self, member: &StaticMemberExpression<'a>) {
        match member_root(member) {
            Some((root, depth)) => {
                self.uses.push((Used::Member(root.to_string(), depth, member.property.name.to_string()), member.span.start, "styled-value"));
            }
            None => walk::walk_static_member_expression(self, member),
        }
    }

    fn visit_import_expression(&mut self, expression: &ImportExpression<'a>) {
        if let Expression::StringLiteral(literal) = &expression.source {
            self.uses.push((Used::Module(literal.value.as_str().unwrap_or_default().to_string()), expression.span.start, "styled-value"));
        }
        walk::walk_import_expression(self, expression);
    }

    fn visit_variable_declarator(&mut self, declarator: &VariableDeclarator<'a>) {
        if let BindingPattern::ObjectPattern(pattern) = &declarator.id
            && let Some(Expression::CallExpression(call)) = declarator.init.as_ref().map(|init| init.get_inner_expression())
            && let Some(source) = required(call)
            && pattern.rest.is_none()
        {
            let names: Option<Vec<(String, String)>> = pattern
                .properties
                .iter()
                .map(|property| match (&property.value, key_name(&property.key).filter(|_| !property.computed)) {
                    (BindingPattern::BindingIdentifier(local), Some(key)) => Some((local.name.to_string(), key)),
                    _ => None,
                })
                .collect();
            if let Some(names) = names {
                self.required.insert(call.span.start);
                for (local, key) in names {
                    self.imports.insert(local, (source.clone(), key));
                }
            }
        }
        walk::walk_variable_declarator(self, declarator);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if !self.required.contains(&call.span.start)
            && let Some(source) = required(call)
        {
            self.uses.push((Used::Module(source), call.span.start, "styled-value"));
        }
        walk::walk_call_expression(self, call);
    }
}

fn as_uses(file: &str, text: &str) -> Vec<(Reach, u32, &'static str)> {
    let Ok(source_type) = SourceType::from_path(file) else { return Vec::new() };
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    let mut found = AsUses::default();
    found.visit_program(&parsed.program);
    let imports = std::mem::take(&mut found.imports);
    let name = |name: String| match imports.get(&name) {
        Some((source, imported)) if imported == "*" => Reach::Module(source.clone()),
        Some((source, imported)) => Reach::Import(source.clone(), imported.clone()),
        None => Reach::Local(name),
    };
    let mut reaches = Vec::new();
    for (used, at, kind) in std::mem::take(&mut found.uses) {
        match used {
            Used::Module(source) => reaches.push((Reach::Module(source), at, kind)),
            Used::Name(used) => reaches.push((name(used), at, kind)),
            Used::Member(root, depth, property) => match imports.get(&root) {
                Some((source, imported)) if imported == "*" && depth == 1 => {
                    reaches.push((Reach::Import(source.clone(), property), at, kind));
                }
                Some((source, imported)) => {
                    let root = (imported != "*").then(|| imported.clone());
                    reaches.push((Reach::Anywhere(root, property), at, kind));
                    if imported != "*" {
                        reaches.push((Reach::Component(source.clone(), imported.clone()), at, "styled-value"));
                    }
                }
                None => reaches.push((Reach::Local(root), at, "styled-value")),
            },
        }
    }
    reaches
}

struct ExplicitImport {
    span: Span,
    specifier: String,
    target: String,
}

#[derive(Default)]
struct ExplicitImports {
    rewrite: Vec<ExplicitImport>,
    pinned: Vec<ExplicitImport>,
}

fn explicit_imports(
    modules: &FxHashMap<String, Module>,
    paths: Option<&Paths>,
    importer: &str,
    text: &str,
) -> ExplicitImports {
    let Ok(source_type) = SourceType::from_path(importer) else { return Default::default() };
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    let mut specifiers = Specifiers::default();
    specifiers.visit_program(&parsed.program);
    let explicit = |(span, specifier): (Span, String)| {
        let (_, extension) = specifier.rsplit_once('.')?;
        if !SOURCES.contains(&extension) {
            return None;
        }
        let target = resolve_file(modules, paths, importer, &specifier)?;
        target.ends_with(&format!(".{extension}")).then_some(ExplicitImport { span, specifier, target })
    };
    ExplicitImports {
        rewrite: specifiers.0.into_iter().filter_map(explicit).collect(),
        pinned: specifiers.1.into_iter().filter_map(explicit).collect(),
    }
}

fn resolve_file(modules: &FxHashMap<String, Module>, paths: Option<&Paths>, importer: &str, specifier: &str) -> Option<String> {
    let find = |candidate: &str| {
        SUFFIXES.iter().map(|suffix| format!("{candidate}{suffix}")).find(|path| modules.contains_key(path))
    };
    resolve(specifier, importer, paths, |c| find(c).is_some()).and_then(|c| find(&c))
}

fn frame_sites(
    modules: &FxHashMap<String, Module>,
    paths: Option<&Paths>,
    importer: &str,
    specifier: &str,
    name: &str,
) -> Vec<String> {
    let names: Vec<String> = if name == "*" {
        let Some(file) = resolve_file(modules, paths, importer, specifier) else { return Vec::new() };
        let module = &modules[&file];
        module.kinds.keys().chain(module.forwards.keys()).cloned().collect()
    } else {
        vec![name.to_string()]
    };
    names
        .iter()
        .filter_map(|name| match resolve_site(modules, paths, importer, specifier, name)? {
            (site, Shape::Frames) => Some(site),
            _ => None,
        })
        .collect()
}

fn resolve_site(
    modules: &FxHashMap<String, Module>,
    paths: Option<&Paths>,
    importer: &str,
    specifier: &str,
    name: &str,
) -> Option<(String, Shape)> {
    let mut visited: Vec<(String, String)> = Vec::new();
    let (mut importer, mut specifier, mut name) = (importer.to_string(), specifier.to_string(), name.to_string());
    loop {
        let file = resolve_file(modules, paths, &importer, &specifier)?;
        if visited.contains(&(file.clone(), name.clone())) {
            return None;
        }
        visited.push((file.clone(), name.clone()));
        let module = &modules[&file];
        if let Some(kind) = module.kinds.get(&name) {
            return Some((file, kind.clone()));
        }
        let (next, imported) = module.forwards.get(&name)?.clone();
        importer = file;
        specifier = next;
        name = imported;
    }
}

fn single_object<'a, 'b>(call: &'b CallExpression<'a>) -> Option<&'b ObjectExpression<'a>> {
    let [argument] = call.arguments.as_slice() else { return None };
    match argument.as_expression() {
        Some(Expression::ObjectExpression(object)) => Some(object),
        _ => None,
    }
}

fn camel(name: &str) -> String {
    let mut out = String::with_capacity(name.len());
    let mut upper = false;
    for c in name.chars() {
        if c == '-' {
            upper = true;
        } else if upper {
            out.push(c.to_ascii_uppercase());
            upper = false;
        } else {
            out.push(c);
        }
    }
    out
}

fn split_top(text: &str, separator: char) -> Vec<String> {
    let mut parts = vec![String::new()];
    let mut depth = 0usize;
    for c in text.chars() {
        match c {
            '(' | '[' => depth += 1,
            ')' | ']' => depth = depth.saturating_sub(1),
            _ => {}
        }
        if c == separator && depth == 0 {
            parts.push(String::new());
        } else {
            parts.last_mut().unwrap().push(c);
        }
    }
    parts
}

fn selector(part: &str) -> Option<String> {
    let part = part.trim();
    let part = part.strip_prefix('&').unwrap_or(part);
    if !part.starts_with(':') && !part.starts_with('[') {
        return None;
    }
    let mut depth = 0usize;
    for c in part.chars() {
        match c {
            '(' | '[' => depth += 1,
            ')' | ']' => depth = depth.saturating_sub(1),
            '&' => return None,
            c if depth == 0 && (c.is_whitespace() || ">+~.#,".contains(c)) => return None,
            _ => {}
        }
    }
    Some(part.to_string())
}

fn states(pseudo: &str) -> (String, Vec<String>) {
    let (state, element) = match pseudo.find("::") {
        Some(i) => (&pseudo[..i], pseudo[i..].to_string()),
        None => (pseudo, String::new()),
    };
    let mut parts: Vec<String> = Vec::new();
    let mut depth = 0usize;
    for c in state.chars() {
        if depth == 0 && (c == ':' || c == '[') {
            parts.push(String::new());
        }
        match c {
            '(' | '[' => depth += 1,
            ')' | ']' => depth = depth.saturating_sub(1),
            _ => {}
        }
        if let Some(last) = parts.last_mut() {
            last.push(c);
        }
    }
    parts.sort();
    (element, parts)
}

fn read_text(expression: &Expression, texts: &dyn Fn(&str) -> Option<String>) -> Option<String> {
    match expression.get_inner_expression() {
        Expression::StringLiteral(literal) => literal.value.as_str().map(str::to_string),
        Expression::NumericLiteral(literal) => Some(literal.value.to_string()),
        Expression::TemplateLiteral(template) => {
            let mut out = String::new();
            for (index, quasi) in template.quasis.iter().enumerate() {
                out.push_str(quasi.value.cooked.as_ref().and_then(|cooked| cooked.as_str()).unwrap_or_default());
                if let Some(expression) = template.expressions.get(index) {
                    out.push_str(&read_text(expression, texts).unwrap_or_else(|| "0".to_string()));
                }
            }
            Some(out)
        }
        Expression::BinaryExpression(binary) if binary.operator == BinaryOperator::Addition => {
            Some(read_text(&binary.left, texts)? + &read_text(&binary.right, texts)?)
        }
        other => texts(&const_path(other)?),
    }
}

fn const_path(expression: &Expression) -> Option<String> {
    match expression.get_inner_expression() {
        Expression::Identifier(identifier) => Some(identifier.name.to_string()),
        Expression::StaticMemberExpression(member) => Some(format!("{}.{}", const_path(&member.object)?, member.property.name)),
        Expression::ComputedMemberExpression(member) => match member.expression.get_inner_expression() {
            Expression::StringLiteral(key) => Some(format!("{}.{}", const_path(&member.object)?, key.value.as_str()?)),
            _ => None,
        },
        _ => None,
    }
}

fn const_texts(program: &Program) -> FxHashMap<String, String> {
    fn add(path: String, expression: &Expression, out: &mut FxHashMap<String, String>) {
        if let Expression::ObjectExpression(object) = expression.get_inner_expression() {
            for property in &object.properties {
                if let ObjectPropertyKind::ObjectProperty(property) = property
                    && let Some(key) = key_name(&property.key).filter(|_| !property.computed)
                {
                    add(format!("{path}.{key}"), &property.value, out);
                }
            }
        } else if let Some(text) = read_text(expression, &|name| out.get(name).cloned()) {
            out.insert(path, text);
        }
    }
    let mut out = FxHashMap::default();
    let declarations = program.body.iter().filter_map(|statement| match statement {
        Statement::VariableDeclaration(declaration) => Some(declaration),
        Statement::ExportDeclaration(export) => match &export.declaration {
            Declaration::VariableDeclaration(declaration) => Some(declaration),
            _ => None,
        },
        _ => None,
    });
    for declarator in declarations.filter(|d| d.kind.is_const()).flat_map(|d| &d.declarations) {
        if let (BindingPattern::BindingIdentifier(identifier), Some(init)) = (&declarator.id, &declarator.init) {
            add(identifier.name.to_string(), init, &mut out);
        }
    }
    out
}

fn has_important(value: &str) -> bool {
    use cssparser::{Parser, ParserInput, Token};

    let mut input = ParserInput::new(value);
    let mut parser = Parser::new(&mut input);
    while let Ok(token) = parser.next() {
        if *token == Token::Delim('!') {
            return parser.expect_ident_matching("important").is_ok() && matches!(parser.next(), Err(_) | Ok(Token::Semicolon));
        }
    }
    false
}

fn declares_important(body: &str, texts: &FxHashMap<String, String>) -> bool {
    fn check(expression: &Expression, texts: &FxHashMap<String, String>) -> bool {
        match expression.get_inner_expression() {
            Expression::ObjectExpression(object) => object.properties.iter().any(|property| {
                matches!(property, ObjectPropertyKind::ObjectProperty(property) if check(&property.value, texts))
            }),
            other => read_text(other, &|name| texts.get(name).cloned()).is_some_and(|text| has_important(&text)),
        }
    }
    let allocator = Allocator::default();
    let source = format!("({body})");
    Parser::new(&allocator, &source, SourceType::ts()).parse_expression().is_ok_and(|expression| check(&expression, texts))
}

struct Scan<'s> {
    text: &'s str,
    style_prop: &'s str,
    scoping: &'s Scoping,
    css: FxHashSet<SymbolId>,
    styled: FxHashSet<SymbolId>,
    keyframes: FxHashSet<SymbolId>,
    jsx: FxHashSet<SymbolId>,
    animations: Vec<(u32, u32, String)>,
    reads: RefCell<FxHashSet<SymbolId>>,
    components: FxHashMap<SymbolId, (String, String, Vec<String>)>,
    aliases: FxHashMap<SymbolId, String>,
    handled: FxHashSet<u32>,
    taken: FxHashSet<String>,
    params: Option<Params>,
    props: Option<Params>,
    kinds: FxHashMap<SymbolId, Shape>,
    texts: FxHashMap<String, String>,
    imported: FxHashMap<SymbolId, (String, String)>,
    exports: &'s dyn Fn(&str, &str) -> Option<Shape>,
    styles: Vec<(String, String)>,
    edits: Vec<(u32, u32, String)>,
    holds: Vec<Hold>,
}

fn fresh(taken: &FxHashSet<String>, params: &Params) -> String {
    (0..)
        .map(|i: usize| {
            let letter = (b'a' + (i % 26) as u8) as char;
            if i < 26 { letter.to_string() } else { format!("{letter}{}", i / 26) }
        })
        .find(|n| !taken.contains(n) && !params.iter().any(|(_, _, p)| p == n))
        .unwrap()
}

fn simple(expression: &Expression) -> bool {
    match expression.get_inner_expression() {
        Expression::Identifier(_)
        | Expression::StringLiteral(_)
        | Expression::NumericLiteral(_)
        | Expression::BooleanLiteral(_)
        | Expression::NullLiteral(_) => true,
        Expression::StaticMemberExpression(member) => simple(&member.object),
        Expression::UnaryExpression(unary) => unary.operator != UnaryOperator::Delete && simple(&unary.argument),
        Expression::BinaryExpression(binary) => simple(&binary.left) && simple(&binary.right),
        Expression::LogicalExpression(logical) => simple(&logical.left) && simple(&logical.right),
        Expression::ConditionalExpression(conditional) => {
            simple(&conditional.test) && simple(&conditional.consequent) && simple(&conditional.alternate)
        }
        Expression::TemplateLiteral(template) => template.expressions.iter().all(simple),
        _ => false,
    }
}

struct PropRead<'s, 'scan> {
    scan: &'scan Scan<'s>,
    whole: Option<SymbolId>,
    names: FxHashMap<SymbolId, String>,
    uses: Vec<(Span, String)>,
    broken: bool,
}

impl PropRead<'_, '_> {
    fn use_prop(&mut self, span: Span, name: &str) {
        if name == "theme" {
            self.broken = true;
        }
        self.uses.push((span, name.to_string()));
    }
}

impl<'a> Visit<'a> for PropRead<'_, '_> {
    fn visit_static_member_expression(&mut self, member: &StaticMemberExpression<'a>) {
        if let Expression::Identifier(identifier) = &member.object
            && self.whole.is_some()
            && self.scan.reference(identifier) == self.whole
        {
            return self.use_prop(member.span, member.property.name.as_str());
        }
        walk::walk_static_member_expression(self, member);
    }

    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        let symbol = self.scan.reference(identifier);
        if let Some(name) = symbol.and_then(|s| self.names.get(&s)).cloned() {
            return self.use_prop(identifier.span, &name);
        }
        let known = match symbol {
            Some(symbol) => Some(symbol) != self.whole && self.scan.ident_shape(identifier).is_some_and(|s| s.primitive()),
            None => identifier.name == "undefined",
        };
        self.broken |= !known;
    }

    fn visit_object_expression(&mut self, _: &ObjectExpression<'a>) {
        self.broken = true;
    }

    fn visit_arrow_function_expression(&mut self, _: &ArrowFunctionExpression<'a>) {
        self.broken = true;
    }

    fn visit_function(&mut self, _: &Function<'a>, _: oxc_semantic::ScopeFlags) {
        self.broken = true;
    }

    fn visit_tagged_template_expression(&mut self, _: &TaggedTemplateExpression<'a>) {
        self.broken = true;
    }
}

struct FrameRead<'s, 'scan> {
    scan: &'scan Scan<'s>,
    found: bool,
}

impl<'a> Visit<'a> for FrameRead<'_, '_> {
    fn visit_expression(&mut self, expression: &Expression<'a>) {
        let member = match expression {
            Expression::StaticMemberExpression(member) => Some((&member.object, member.property.name.as_str())),
            Expression::ComputedMemberExpression(member) => match member.expression.get_inner_expression() {
                Expression::StringLiteral(key) => key.value.as_str().map(|name| (&member.object, name)),
                _ => None,
            },
            _ => None,
        };
        if let Some((object, name)) = member
            && let Expression::Identifier(identifier) = object.get_inner_expression()
            && let Some(symbol) = self.scan.reference(identifier)
            && let Some((source, imported)) = self.scan.imported.get(&symbol)
            && imported == "*"
            && (self.scan.exports)(source, name) == Some(Shape::Frames)
        {
            self.found = true;
        }
        if !self.found {
            walk::walk_expression(self, expression);
        }
    }
}

impl<'s> Scan<'s> {
    fn new(
        text: &'s str,
        style_prop: &'s str,
        program: &Program,
        scoping: &'s Scoping,
        exports: &'s dyn Fn(&str, &str) -> Option<Shape>,
    ) -> Self {
        Scan {
            text,
            style_prop,
            scoping,
            css: FxHashSet::default(),
            styled: FxHashSet::default(),
            keyframes: FxHashSet::default(),
            jsx: FxHashSet::default(),
            animations: Vec::new(),
            reads: RefCell::default(),
            components: FxHashMap::default(),
            aliases: FxHashMap::default(),
            handled: FxHashSet::default(),
            taken: scoping.symbol_ids().map(|s| scoping.symbol_name(s).to_string()).collect(),
            params: None,
            props: None,
            kinds: {
                let inits = const_inits(program);
                scoping
                    .symbol_ids()
                    .filter(|&s| scoping.symbol_scope_id(s) == scoping.root_scope_id())
                    .filter_map(|s| {
                        let name = scoping.symbol_name(s);
                        Some((s, constant(name, &inits, &mut Vec::new())?))
                    })
                    .collect()
            },
            texts: const_texts(program),
            imported: FxHashMap::default(),
            exports,
            styles: Vec::new(),
            edits: Vec::new(),
            holds: Vec::new(),
        }
    }

    fn bind_import(&mut self, declaration: &ImportDeclaration, source: &str) {
        for specifier in declaration.specifiers.iter().flatten() {
            let (local, imported) = match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(named) => (&named.local, named.imported.name().to_string()),
                ImportDeclarationSpecifier::ImportDefaultSpecifier(default) => (&default.local, "default".to_string()),
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(namespace) => (&namespace.local, "*".to_string()),
            };
            if let Some(symbol) = local.symbol_id.get() {
                self.imported.insert(symbol, (source.to_string(), imported));
            }
        }
    }

    fn hold(&mut self, kind: &'static str, detail: impl Into<String>, at: u32) {
        self.holds.push(Hold { kind, detail: detail.into(), at });
    }

    fn source(&self, span: Span) -> &'s str {
        &self.text[span.start as usize..span.end as usize]
    }

    fn reference(&self, identifier: &IdentifierReference) -> Option<SymbolId> {
        self.scoping.get_reference(identifier.reference_id.get()?).symbol_id()
    }

    fn is_css(&self, callee: &Expression) -> bool {
        matches!(callee.get_inner_expression(), Expression::Identifier(identifier)
            if self.reference(identifier).is_some_and(|s| self.css.contains(&s)))
    }

    fn is_styled(&self, expression: &Expression) -> bool {
        matches!(expression.get_inner_expression(), Expression::Identifier(identifier)
            if self.reference(identifier).is_some_and(|s| self.styled.contains(&s)))
    }

    fn styled_tag(&self, tag: &Expression) -> Option<Result<String, &'static str>> {
        match tag.get_inner_expression() {
            Expression::StaticMemberExpression(member) if self.is_styled(&member.object) => {
                Some(Ok(member.property.name.to_string()))
            }
            Expression::CallExpression(call) if self.is_styled(&call.callee) => Some(match call.arguments.as_slice() {
                [argument] => match argument.as_expression() {
                    Some(Expression::StringLiteral(literal)) => match literal.value.as_str() {
                        Some(tag) if tag.starts_with(|c: char| c.is_ascii_lowercase()) => Ok(tag.to_string()),
                        _ => Err("styled-component"),
                    },
                    _ => Err("styled-component"),
                },
                _ => Err("styled-options"),
            }),
            _ => None,
        }
    }

    fn styled_local(&self, tag: &Expression) -> String {
        let callee = match tag.get_inner_expression() {
            Expression::StaticMemberExpression(member) => &member.object,
            Expression::CallExpression(call) => &call.callee,
            other => return self.source(other.span()).to_string(),
        };
        self.source(callee.get_inner_expression().span()).to_string()
    }

    fn styled_component(
        &mut self,
        kind: VariableDeclarationKind,
        declarator: &VariableDeclarator,
        init: &Expression,
    ) -> Option<(String, String, String)> {
        let at = declarator.span.start;
        let BindingPattern::BindingIdentifier(identifier) = &declarator.id else {
            self.hold("destructured-style", "styled", at);
            return None;
        };
        let name = identifier.name.as_str();
        if !kind.is_const() {
            self.hold("styled-not-const", name, at);
            return None;
        }
        if declarator.type_annotation.is_some() {
            self.hold("styled-type-annotation", name, at);
            return None;
        }
        let (local, rule) = self.styled_rule(name, init, at)?;
        Some((name.to_string(), local, rule))
    }

    fn styled_rule(&mut self, name: &str, init: &Expression, at: u32) -> Option<(String, String)> {
        let (tag, local, items) = match init {
            Expression::TaggedTemplateExpression(tagged) => {
                (self.styled_tag(&tagged.tag), self.styled_local(&tagged.tag), None)
            }
            Expression::CallExpression(call) => {
                (self.styled_tag(&call.callee), self.styled_local(&call.callee), Some(call))
            }
            _ => return None,
        };
        let tag = match tag {
            Some(Ok(tag)) => tag,
            Some(Err(kind)) => {
                self.hold(kind, name, at);
                return None;
            }
            None => return None,
        };
        if !is_identifier(&tag) {
            self.hold("styled-tag", tag, at);
            return None;
        }
        let typed = match init {
            Expression::TaggedTemplateExpression(tagged) => tagged.type_arguments.is_some(),
            Expression::CallExpression(call) => call.type_arguments.is_some(),
            _ => false,
        };
        if typed {
            self.hold("styled-type-arguments", name, at);
            return None;
        }
        let items = match (init, items) {
            (Expression::TaggedTemplateExpression(tagged), _) => self.template(tagged, Some(name), true),
            (_, Some(call)) => self.arguments(call, Some(name)),
            _ => None,
        };
        let Some(items) = items else { return None };
        let key = format!("styles.{name}");
        let body = match items.as_slice() {
            [only] if *only == key => self.styles.iter().position(|(k, _)| k == name).map(|i| self.styles.remove(i).1),
            [only] if only.starts_with(&format!("{key}(")) => {
                self.hold("styled-props", name, at);
                return None;
            }
            _ => None,
        };
        let Some(body) = body else {
            self.hold("styled-mixin", name, at);
            return None;
        };
        let body = body.replace("\n  ", "\n");
        if declares_important(&body, &self.texts) {
            self.hold("important", name, at);
            return None;
        }
        Some((local, format!("{tag}({body})")))
    }

    fn styled_element(&mut self, element: &JSXElement, tag: &str, sx: &str, props: &[String]) {
        let opening = &element.opening_element;
        let at = opening.span.start;
        let mut tag = tag.to_string();
        let mut removed = Vec::new();
        let mut values: Vec<(&str, String)> = Vec::new();
        for item in &opening.attributes {
            let JSXAttributeItem::Attribute(attribute) = item else {
                return self.hold("spread-props", self.source(opening.name.span()), at);
            };
            let JSXAttributeName::Identifier(name) = &attribute.name else { continue };
            let name = name.name.as_str();
            if name == "as" {
                match &attribute.value {
                    Some(JSXAttributeValue::StringLiteral(literal))
                        if literal.value.as_str().is_some_and(|v| v.starts_with(|c: char| c.is_ascii_lowercase())) =>
                    {
                        tag = literal.value.as_str().unwrap_or_default().to_string();
                        removed.push(attribute.span);
                    }
                    _ => return self.hold("styled-as", self.source(attribute.span), at),
                }
            } else if name == "className" || name == "css" || name == self.style_prop {
                return self.hold("styled-beside-attribute", name, at);
            } else if props.iter().any(|p| p == name) {
                let value = match &attribute.value {
                    None => "true".to_string(),
                    Some(JSXAttributeValue::StringLiteral(literal)) => quote(literal.value.as_str().unwrap_or_default()),
                    Some(JSXAttributeValue::ExpressionContainer(container)) => match container.expression.as_expression() {
                        Some(expression) if simple(expression) => self.source(expression.span()).to_string(),
                        _ => return self.hold("prop-value", name, attribute.span.start),
                    },
                    _ => return self.hold("prop-value", name, attribute.span.start),
                };
                values.push((name, value));
                if !dom_prop(name) {
                    removed.push(attribute.span);
                }
            } else if !dom_prop(name) {
                return self.hold("custom-prop", name, attribute.span.start);
            }
        }
        let mut sx = sx.to_string();
        for prop in props {
            let Some((_, value)) = values.iter().find(|(name, _)| name == prop) else {
                return self.hold("missing-prop", prop.as_str(), at);
            };
            sx = sx.replace(&format!("\0{prop}\0"), value);
        }
        let name = opening.name.span();
        self.edits.push((name.start, name.end, format!("{tag} {}={{{sx}}}", self.style_prop)));
        for span in removed {
            let start = if self.text[..span.start as usize].ends_with(' ') { span.start - 1 } else { span.start };
            self.edits.push((start, span.end, String::new()));
        }
        if let Some(closing) = &element.closing_element {
            let name = closing.name.span();
            self.edits.push((name.start, name.end, tag));
        }
    }

    fn root_static(&self, expression: &Expression) -> bool {
        self.shape(expression).is_some_and(|shape| shape.primitive() || shape == Shape::Frames)
    }

    fn shape(&self, expression: &Expression) -> Option<Shape> {
        match expression.get_inner_expression() {
            Expression::StringLiteral(_) => Some(Shape::Str),
            Expression::NumericLiteral(_) => Some(Shape::Num),
            Expression::UnaryExpression(unary)
                if unary.operator == UnaryOperator::UnaryNegation
                    && matches!(unary.argument.get_inner_expression(), Expression::NumericLiteral(_)) =>
            {
                Some(Shape::Num)
            }
            Expression::TemplateLiteral(template) => {
                template.expressions.iter().all(|e| self.root_static(e)).then_some(Shape::Str)
            }
            Expression::StaticMemberExpression(member) if self.params.is_none() => match self.shape(&member.object)? {
                Shape::Object(keys) => keys.get(member.property.name.as_str()).cloned(),
                _ => None,
            },
            Expression::Identifier(identifier) => self.ident_shape(identifier),
            _ => None,
        }
    }

    fn ident_shape(&self, identifier: &IdentifierReference) -> Option<Shape> {
        let symbol = self.reference(identifier)?;
        if self.scoping.symbol_scope_id(symbol) != self.scoping.root_scope_id()
            || self.aliases.contains_key(&symbol)
            || self.css.contains(&symbol)
        {
            return None;
        }
        let shape = match (self.kinds.get(&symbol), self.imported.get(&symbol)) {
            (Some(shape), _) => Some(shape.clone()),
            (None, Some((source, name))) => (self.exports)(source, name),
            (None, None) => None,
        }?;
        if self.params.is_some() && !shape.primitive() && shape != Shape::Frames {
            return None;
        }
        self.reads.borrow_mut().insert(symbol);
        Some(shape)
    }

    fn prop_param(&mut self, expression: &Expression) -> Option<String> {
        let Expression::ArrowFunctionExpression(arrow) = expression.get_inner_expression() else { return None };
        let [param] = arrow.params.items.as_slice() else { return None };
        let body = arrow.get_expression().filter(|_| !arrow.r#async && arrow.params.rest.is_none())?;
        if param.initializer.is_some() || matches!(body.get_inner_expression(), Expression::SequenceExpression(_)) {
            return None;
        }
        let mut read = PropRead { scan: self, whole: None, names: FxHashMap::default(), uses: Vec::new(), broken: false };
        match &param.pattern {
            BindingPattern::BindingIdentifier(identifier) => read.whole = identifier.symbol_id.get(),
            BindingPattern::ObjectPattern(object) if object.rest.is_none() => {
                for property in &object.properties {
                    let name = key_name(&property.key).filter(|_| !property.computed)?;
                    let BindingPattern::BindingIdentifier(identifier) = &property.value else { return None };
                    read.names.insert(identifier.symbol_id.get()?, name);
                }
            }
            _ => return None,
        }
        read.visit_expression(body);
        if read.broken {
            return None;
        }
        let mut uses = read.uses;
        uses.sort_by_key(|(span, _)| span.start);
        let props = self.props.as_mut()?;
        let span = body.span();
        let mut out = String::new();
        let mut last = span.start;
        for (used, prop) in uses {
            let name = match props.iter().find(|(k, _, _)| *k == prop) {
                Some((_, _, name)) => name.clone(),
                None => {
                    let name = fresh(&self.taken, props);
                    props.push((prop.clone(), format!("\0{prop}\0"), name.clone()));
                    name
                }
            };
            out.push_str(&self.text[last as usize..used.start as usize]);
            out.push_str(&name);
            last = used.end;
        }
        out.push_str(&self.text[last as usize..span.end as usize]);
        Some(out)
    }

    fn nest(&mut self, path: &Path, name: &str, at: u32) -> Vec<Path> {
        if name.starts_with('@') {
            if !AT_RULES.iter().any(|rule| name.starts_with(rule)) {
                self.hold("unsupported-at-rule", name, at);
            } else if path.at.is_some() {
                self.hold("nested-at-rule", name, at);
            } else if !path.pseudo.is_empty() {
                self.hold("at-rule-in-pseudo", name, at);
            } else {
                return vec![Path { at: Some(name.to_string()), pseudo: String::new() }];
            }
            return Vec::new();
        }
        let parts: Option<Vec<String>> = split_top(name, ',').iter().map(|p| selector(p)).collect();
        let Some(parts) = parts else {
            self.hold("selector", name, at);
            return Vec::new();
        };
        parts.into_iter().map(|part| Path { at: path.at.clone(), pseudo: format!("{}{part}", path.pseudo) }).collect()
    }

    fn read_css(&mut self, nodes: &[css::Node], path: &Path, root: bool, exprs: &[Option<&Expression>], seen: &mut FxHashSet<usize>, at: u32, decls: &mut Vec<Decl>) {
        for node in nodes {
            match node {
                css::Node::Decl(decl) => {
                    let prop = to_property(&decl.prop);
                    if prop == "label" && root && path.at.is_none() && path.pseudo.is_empty() {
                        continue;
                    }
                    let Some(value) = self.interpolate(&decl.value, exprs, seen) else {
                        self.hold("dynamic-value", decl.prop.clone(), at);
                        continue;
                    };
                    let key = if is_identifier(&prop) { prop.clone() } else { quote(&prop) };
                    decls.push(Decl { path: path.clone(), prop, key, value, at });
                }
                css::Node::Rule(rule) => {
                    if rule.prelude.contains(PLACEHOLDER) {
                        self.hold("selector-interpolation", rule.prelude.clone(), at);
                        continue;
                    }
                    for next in self.nest(path, &rule.prelude, at) {
                        self.read_css(&rule.children, &next, false, exprs, seen, at, decls);
                    }
                }
                css::Node::At(rule) => {
                    let name = format!("@{} {}", rule.name, rule.params);
                    match &rule.block {
                        _ if name.contains(PLACEHOLDER) => self.hold("selector-interpolation", name, at),
                        None => self.hold("unsupported-at-rule", name, at),
                        Some(children) => {
                            for next in self.nest(path, &name, at) {
                                self.read_css(children, &next, false, exprs, seen, at, decls);
                            }
                        }
                    }
                }
            }
        }
    }

    fn interpolate(&mut self, value: &str, exprs: &[Option<&Expression>], seen: &mut FxHashSet<usize>) -> Option<String> {
        let mut pieces: Vec<Result<String, usize>> = Vec::new();
        let mut rest = value;
        while let Some(start) = rest.find(PLACEHOLDER) {
            let after = &rest[start + PLACEHOLDER.len()..];
            let digits = after.find('_')?;
            let index: usize = after[..digits].parse().ok()?;
            if start > 0 {
                pieces.push(Ok(rest[..start].to_string()));
            }
            pieces.push(Err(index));
            rest = after[digits..].strip_prefix("__")?;
        }
        if !rest.is_empty() {
            pieces.push(Ok(rest.to_string()));
        }
        let mut parts = Vec::new();
        for piece in &pieces {
            match piece {
                Ok(text) => parts.push(Ok(text.clone())),
                Err(index) => {
                    let expression = (*exprs.get(*index)?)?;
                    seen.insert(*index);
                    let text = if self.root_static(expression) {
                        self.source(expression.span()).to_string()
                    } else if self.props.is_some() {
                        self.prop_param(expression)?
                    } else {
                        self.param(expression)?
                    };
                    parts.push(Err(text));
                }
            }
        }
        Some(match parts.as_slice() {
            [Err(only)] => only.clone(),
            _ if parts.iter().all(Result::is_ok) => quote(value),
            _ => {
                let mut out = String::from("`");
                for part in parts {
                    match part {
                        Ok(text) => out.push_str(&text.replace('\\', "\\\\").replace('`', "\\`").replace("${", "\\${")),
                        Err(text) => out.push_str(&format!("${{{text}}}")),
                    }
                }
                out.push('`');
                out
            }
        })
    }

    fn template(&mut self, tagged: &TaggedTemplateExpression, name: Option<&str>, styled: bool) -> Option<Vec<String>> {
        let quasi = &tagged.quasi;
        let at = tagged.span.start;
        let mut items = Vec::new();
        let mut text = String::from("&{");
        let mut exprs: Vec<Option<&Expression>> = Vec::new();
        let mut leading = true;
        let mut skip = false;
        for (index, element) in quasi.quasis.iter().enumerate() {
            let mut raw = self.source(element.span);
            if skip {
                raw = raw.trim_start().strip_prefix(';').unwrap_or(raw);
            }
            skip = false;
            leading &= raw.trim().is_empty();
            text.push_str(raw);
            let Some(expression) = quasi.expressions.get(index) else { continue };
            let next = quasi.quasis.get(index + 1).map_or("", |q| self.source(q.span)).trim_start();
            if leading && (next.is_empty() || next.starts_with(';')) {
                items.push(self.item(expression)?);
                exprs.push(None);
                skip = true;
            } else {
                text.push_str(&format!("{PLACEHOLDER}{index}__"));
                exprs.push(Some(expression));
            }
        }
        text.push('}');
        let text: String = text.lines().filter(|line| !line.trim_start().starts_with("//")).collect::<Vec<_>>().join("\n");
        let (nodes, broken) = css::parse(&text);
        let [css::Node::Rule(rule)] = nodes.as_slice() else {
            self.hold("template-parse", broken.first().map_or(String::new(), |b| b.source.clone()), at);
            return None;
        };
        let before = self.holds.len();
        let saved = std::mem::replace(&mut self.params, name.is_none().then(Vec::new));
        self.props = styled.then(Vec::new);
        let mut decls = Vec::new();
        let mut seen = FxHashSet::default();
        self.read_css(&rule.children, &Path { at: None, pseudo: String::new() }, true, &exprs, &mut seen, at, &mut decls);
        let mut params = std::mem::replace(&mut self.params, saved).unwrap_or_default();
        params.extend(self.props.take().unwrap_or_default());
        if self.holds.len() == before && exprs.iter().enumerate().any(|(i, e)| e.is_some() && !seen.contains(&i)) {
            self.hold("interpolation-position", "${}", at);
        }
        if self.holds.len() > before {
            return None;
        }
        if !decls.is_empty() || items.is_empty() {
            items.push(self.finish(decls, params, name)?);
        }
        Some(items)
    }

    fn is_keyframes(&self, callee: &Expression) -> bool {
        matches!(callee.get_inner_expression(), Expression::Identifier(identifier)
            if self.reference(identifier).is_some_and(|s| self.keyframes.contains(&s)))
    }

    fn frames(&mut self, init: &Expression) -> Option<String> {
        let at = init.span().start;
        let mut frames: Vec<(String, Vec<(String, String)>)> = Vec::new();
        match init {
            Expression::TaggedTemplateExpression(tagged) => {
                if !tagged.quasi.expressions.is_empty() {
                    self.hold("keyframes-interpolation", "${}", at);
                    return None;
                }
                let (nodes, broken) = css::parse(self.source(tagged.quasi.span).trim_matches('`'));
                if let Some(broken) = broken.first() {
                    self.hold("template-parse", broken.source.clone(), at);
                    return None;
                }
                for node in &nodes {
                    let css::Node::Rule(rule) = node else {
                        self.hold("keyframes-rule", "@", at);
                        return None;
                    };
                    let mut decls = Vec::new();
                    for child in &rule.children {
                        let css::Node::Decl(decl) = child else {
                            self.hold("keyframes-nested", rule.prelude.clone(), at);
                            return None;
                        };
                        let prop = to_property(&decl.prop);
                        let key = if is_identifier(&prop) { prop } else { quote(&prop) };
                        decls.push((key, quote(&decl.value)));
                    }
                    frames.push((rule.prelude.clone(), decls));
                }
            }
            Expression::CallExpression(call) => {
                let Some(object) = single_object(call) else {
                    self.hold("keyframes-argument", "keyframes", at);
                    return None;
                };
                for property in &object.properties {
                    let ObjectPropertyKind::ObjectProperty(property) = property else {
                        self.hold("spread", "...", property.span().start);
                        return None;
                    };
                    let name = key_name(&property.key).filter(|_| !property.computed);
                    let (Some(name), Expression::ObjectExpression(inner)) = (name, property.value.get_inner_expression())
                    else {
                        self.hold("keyframes-argument", self.source(property.key.span()), property.span.start);
                        return None;
                    };
                    let mut decls = Vec::new();
                    for item in &inner.properties {
                        let ObjectPropertyKind::ObjectProperty(item) = item else {
                            self.hold("spread", "...", item.span().start);
                            return None;
                        };
                        let prop = key_name(&item.key).filter(|_| !item.computed);
                        let (Some(prop), true) = (prop, self.root_static(&item.value)) else {
                            self.hold("dynamic-value", self.source(item.key.span()), item.span.start);
                            return None;
                        };
                        let key = if prop.starts_with("--") || !prop.contains('-') {
                            self.source(item.key.span()).to_string()
                        } else {
                            camel(&prop)
                        };
                        decls.push((key, self.source(item.value.span()).to_string()));
                    }
                    frames.push((name, decls));
                }
            }
            _ => return None,
        }
        let mut block = Block::default();
        for (selector, decls) in frames {
            for part in split_top(&selector, ',') {
                let part = part.trim();
                let valid = part == "from"
                    || part == "to"
                    || part.strip_suffix('%').is_some_and(|n| !n.is_empty() && n.parse::<f64>().is_ok());
                if !valid {
                    self.hold("keyframes-selector", part, at);
                    return None;
                }
                let key = if part == "from" || part == "to" { part.to_string() } else { quote(part) };
                let frame = block.child(key);
                for (key, value) in &decls {
                    frame.decls.retain(|(k, _)| k != key);
                    frame.decls.push((key.clone(), value.clone()));
                }
            }
        }
        let mut out = String::from("css.keyframes(");
        block.render(0, &mut out);
        out.push(')');
        Some(out)
    }

    fn read(&mut self, object: &ObjectExpression, path: &Path, root: bool, decls: &mut Vec<Decl>) {
        for property in &object.properties {
            let ObjectPropertyKind::ObjectProperty(property) = property else {
                self.hold("spread", "...", property.span().start);
                continue;
            };
            let Some(name) = key_name(&property.key).filter(|_| !property.computed) else {
                self.hold("computed-key", self.source(property.key.span()), property.span.start);
                continue;
            };
            let at = property.span.start;
            if let Expression::ObjectExpression(inner) = property.value.get_inner_expression() {
                for next in self.nest(path, &name, at) {
                    self.read(inner, &next, false, decls);
                }
                continue;
            }
            if name == "label" && root && path.at.is_none() && path.pseudo.is_empty() {
                continue;
            }
            let value = &property.value;
            let value = match value.get_inner_expression() {
                Expression::ArrayExpression(_) => None,
                expression if self.root_static(expression) => Some(self.source(value.span()).to_string()),
                expression => self.param(expression),
            };
            let Some(value) = value else {
                let kind = if matches!(property.value.get_inner_expression(), Expression::ArrayExpression(_)) {
                    "fallback-value"
                } else {
                    "dynamic-value"
                };
                self.hold(kind, name, at);
                continue;
            };
            let (prop, key) = if name.starts_with("--") || !name.contains('-') {
                (name.clone(), self.source(property.key.span()).to_string())
            } else {
                let prop = camel(&name);
                (prop.clone(), prop)
            };
            decls.push(Decl { path: path.clone(), prop, key, value, at });
        }
    }

    fn param(&mut self, expression: &Expression) -> Option<String> {
        let mut frames = FrameRead { scan: self, found: false };
        frames.visit_expression(expression);
        if frames.found {
            return None;
        }
        let source = self.source(expression.span()).to_string();
        let key = expression.span().start.to_string();
        let taken = &self.taken;
        let params = self.params.as_mut()?;
        if let Some((_, _, name)) = params.iter().find(|(k, _, _)| *k == key) {
            return Some(name.clone());
        }
        let name = fresh(taken, params);
        params.push((key, source, name.clone()));
        Some(name)
    }

    fn settle(&mut self, decls: Vec<Decl>) -> Option<String> {
        let mut kept: Vec<Decl> = Vec::new();
        for decl in decls {
            kept.retain(|d| !(d.path == decl.path && d.prop == decl.prop));
            kept.push(decl);
        }
        let mut clean = true;
        for (i, a) in kept.iter().enumerate() {
            for b in &kept[i + 1..] {
                if a.prop != b.prop || a.value == b.value {
                    continue;
                }
                if a.path.at == b.path.at && a.path.pseudo != b.path.pseudo {
                    let (ea, sa) = states(&a.path.pseudo);
                    let (eb, sb) = states(&b.path.pseudo);
                    let nested = sa.iter().all(|s| sb.contains(s)) || sb.iter().all(|s| sa.contains(s));
                    if ea == eb && !nested {
                        self.hold("overlapping-states", format!("{} at {} and {}", a.prop, a.path.pseudo, b.path.pseudo), b.at);
                        clean = false;
                    }
                } else if a.path.pseudo == b.path.pseudo
                    && let (Some(first), Some(second)) = (&a.path.at, &b.path.at)
                    && first != second
                    && !implies_condition(second, first)
                {
                    self.hold("media-order", format!("{} at {first} and {second}", a.prop), b.at);
                    clean = false;
                }
            }
        }
        if !clean {
            return None;
        }
        let mut block = Block::default();
        for decl in kept {
            let mut target = &mut block;
            if let Some(at) = &decl.path.at {
                target = target.child(quote(at));
            }
            if !decl.path.pseudo.is_empty() {
                target = target.child(quote(&decl.path.pseudo));
            }
            target.decls.push((decl.key, decl.value));
        }
        let mut out = String::new();
        block.render(1, &mut out);
        Some(out)
    }

    fn hoist(&mut self, object: &ObjectExpression, name: Option<&str>) -> Option<String> {
        let before = self.holds.len();
        let saved = std::mem::replace(&mut self.params, name.is_none().then(Vec::new));
        let mut decls = Vec::new();
        self.read(object, &Path { at: None, pseudo: String::new() }, true, &mut decls);
        let params = std::mem::replace(&mut self.params, saved).unwrap_or_default();
        if self.holds.len() > before {
            return None;
        }
        self.finish(decls, params, name)
    }

    fn finish(&mut self, decls: Vec<Decl>, params: Params, name: Option<&str>) -> Option<String> {
        let mut body = self.settle(decls)?;
        if !params.is_empty() {
            let names: Vec<&str> = params.iter().map(|(_, _, n)| n.as_str()).collect();
            body = format!("({}) => ({body})", names.join(", "));
        }
        let key = match name {
            Some(name) => name.to_string(),
            None => format!("e{}", &class_hash(&[&body])[1..]),
        };
        if !self.styles.iter().any(|(k, _)| *k == key) {
            self.styles.push((key.clone(), body));
        }
        if params.is_empty() {
            Some(format!("styles.{key}"))
        } else {
            let arguments: Vec<&str> = params.iter().map(|(_, s, _)| s.as_str()).collect();
            Some(format!("styles.{key}({})", arguments.join(", ")))
        }
    }

    fn arguments(&mut self, call: &CallExpression, name: Option<&str>) -> Option<Vec<String>> {
        let objects = call.arguments.iter().filter(|a| matches!(a.as_expression(), Some(Expression::ObjectExpression(_)))).count();
        let mut items = Vec::new();
        for argument in &call.arguments {
            let Some(expression) = argument.as_expression() else {
                self.hold("spread-argument", "...", argument.span().start);
                return None;
            };
            match expression.get_inner_expression() {
                Expression::ObjectExpression(object) => items.push(self.hoist(object, name.filter(|_| objects == 1))?),
                other => items.push(self.item(other)?),
            }
        }
        Some(items)
    }

    fn item(&mut self, expression: &Expression) -> Option<String> {
        match expression.get_inner_expression() {
            Expression::ObjectExpression(object) => self.hoist(object, None),
            Expression::ArrayExpression(array) => {
                let mut items = Vec::new();
                for element in &array.elements {
                    match element.as_expression() {
                        Some(expression) => items.push(self.item(expression)?),
                        None => {
                            self.hold("spread", "...", element.span().start);
                            return None;
                        }
                    }
                }
                Some(format!("[{}]", items.join(", ")))
            }
            Expression::Identifier(identifier) => {
                if identifier.name.as_str() == "undefined" {
                    return Some("undefined".to_string());
                }
                match self.reference(identifier).and_then(|s| self.aliases.get(&s)) {
                    Some(alias) => Some(alias.clone()),
                    None => {
                        self.hold("unknown-style", identifier.name.to_string(), identifier.span.start);
                        None
                    }
                }
            }
            Expression::NullLiteral(_) => Some("null".to_string()),
            Expression::BooleanLiteral(literal) if !literal.value => Some("false".to_string()),
            Expression::LogicalExpression(logical) if logical.operator == LogicalOperator::And => {
                let right = self.item(&logical.right)?;
                Some(format!("{} && {right}", self.source(logical.left.span())))
            }
            Expression::ConditionalExpression(conditional) => {
                let consequent = self.item(&conditional.consequent)?;
                let alternate = self.item(&conditional.alternate)?;
                Some(format!("{} ? {consequent} : {alternate}", self.source(conditional.test.span())))
            }
            Expression::CallExpression(call) if self.is_css(&call.callee) => {
                let items = self.arguments(call, None)?;
                Some(if items.len() == 1 { items.into_iter().next().unwrap() } else { format!("[{}]", items.join(", ")) })
            }
            Expression::TaggedTemplateExpression(tagged) if self.is_css(&tagged.tag) => {
                let items = self.template(tagged, None, false)?;
                Some(if items.len() == 1 { items.into_iter().next().unwrap() } else { format!("[{}]", items.join(", ")) })
            }
            Expression::ArrowFunctionExpression(_) | Expression::FunctionExpression(_) => {
                self.hold("theme-function", "css", expression.span().start);
                None
            }
            other => {
                self.hold("unknown-style", self.source(other.span()).to_string(), other.span().start);
                None
            }
        }
    }
}

impl<'a> Visit<'a> for Scan<'_> {
    fn visit_jsx_element(&mut self, element: &JSXElement<'a>) {
        let opening = &element.opening_element;
        if let JSXElementName::IdentifierReference(name) = &opening.name
            && let Some((tag, sx, props)) = self.reference(name).and_then(|s| self.components.get(&s)).cloned()
        {
            if !tag.is_empty() {
                self.styled_element(element, &tag, &sx, &props);
            }
            for item in &opening.attributes {
                self.visit_jsx_attribute_item(item);
            }
            for child in &element.children {
                self.visit_jsx_child(child);
            }
            return;
        }
        walk::walk_jsx_element(self, element);
    }

    fn visit_jsx_opening_element(&mut self, opening: &JSXOpeningElement<'a>) {
        let mut css = None;
        let mut beside = None;
        let mut spread = false;
        for (index, item) in opening.attributes.iter().enumerate() {
            match item {
                JSXAttributeItem::SpreadAttribute(_) => spread = true,
                JSXAttributeItem::Attribute(attribute) => {
                    if let JSXAttributeName::Identifier(name) = &attribute.name {
                        let name = name.name.as_str();
                        if name == "css" {
                            css = Some((index, attribute));
                        } else if name == "className" || name == self.style_prop {
                            beside = Some(name.to_string());
                        }
                    }
                }
            }
        }
        let Some((index, attribute)) = css else {
            return walk::walk_jsx_opening_element(self, opening);
        };
        let at = attribute.span.start;
        let intrinsic = matches!(&opening.name, JSXElementName::Identifier(identifier)
            if identifier.name.starts_with(|c: char| c.is_ascii_lowercase()));
        let expression = match &attribute.value {
            Some(JSXAttributeValue::ExpressionContainer(container)) => container.expression.as_expression(),
            _ => None,
        };
        if !intrinsic {
            self.hold("component-css", self.source(opening.name.span()).to_string(), at);
        } else if spread {
            self.hold("spread-props", self.source(opening.name.span()).to_string(), at);
        } else if let Some(name) = beside {
            self.hold("css-beside-attribute", name, at);
        } else if let Some(expression) = expression {
            if let Some(value) = self.item(expression) {
                self.edits.push((attribute.span.start, attribute.span.end, format!("{}={{{value}}}", self.style_prop)));
            }
        } else {
            self.hold("unknown-style", "css", at);
        }
        self.visit_jsx_element_name(&opening.name);
        for (i, item) in opening.attributes.iter().enumerate() {
            if i != index {
                self.visit_jsx_attribute_item(item);
            }
        }
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if self.handled.contains(&call.span.start) {
            return;
        }
        if self.is_css(&call.callee) {
            return self.hold("css-not-top-level", "css", call.span.start);
        }
        walk::walk_call_expression(self, call);
    }

    fn visit_tagged_template_expression(&mut self, tagged: &TaggedTemplateExpression<'a>) {
        if self.handled.contains(&tagged.span.start) {
            return;
        }
        if self.is_css(&tagged.tag) {
            return self.hold("css-not-top-level", "css``", tagged.span.start);
        }
        walk::walk_tagged_template_expression(self, tagged);
    }

    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        let Some(symbol) = self.reference(identifier) else { return };
        if self.jsx.contains(&symbol) {
            self.hold("jsx-call", identifier.name.to_string(), identifier.span.start);
        } else if self.aliases.contains_key(&symbol) || self.components.contains_key(&symbol) {
            self.hold("style-used-elsewhere", identifier.name.to_string(), identifier.span.start);
        } else if self.css.contains(&symbol) || self.styled.contains(&symbol) || self.keyframes.contains(&symbol) {
            self.hold("unsupported-use", identifier.name.to_string(), identifier.span.start);
        }
    }
}

fn pragma<'t>(comment: &'t str, tag: &str) -> Option<&'t str> {
    let at = comment.find(&format!("{tag} ")).or_else(|| comment.find(&format!("{tag}\t")))?;
    comment[at + tag.len()..].split_whitespace().next().map(|value| value.trim_end_matches("*/"))
}

fn through_newline(text: &str, span: Span) -> (u32, u32) {
    let rest = &text[span.end as usize..];
    let newline = if rest.starts_with("\r\n") { 2 } else { u32::from(rest.starts_with('\n')) };
    (span.start, span.end + newline)
}

fn styled_file(file: &str, text: &str) -> Result<Option<String>, Hold> {
    let renamed = match file.rsplit_once('.') {
        Some((_, "tsx" | "jsx")) => None,
        Some((stem, "ts")) => Some(format!("{stem}.tsx")),
        Some((stem, "js")) => Some(format!("{stem}.jsx")),
        _ => return Err(Hold { kind: "styled-extension", detail: file.to_string(), at: 0 }),
    };
    let target = renamed.as_deref().unwrap_or(file);
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, SourceType::from_path(target).unwrap_or_default()).parse();
    if parsed.fatal_error || !parsed.diagnostics.is_empty() {
        let kind = if renamed.is_some() { "styled-extension" } else { "rewrite-parse" };
        return Err(Hold { kind, detail: target.to_string(), at: 0 });
    }
    Ok(renamed)
}

fn selected_tags(selector: &str, tags: &mut FxHashSet<String>) {
    let word = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '_';
    let mut rest = selector;
    let mut compound = false;
    let mut related = false;
    let mut depth = 0;
    while let Some(c) = rest.chars().next() {
        rest = &rest[c.len_utf8()..];
        let name = rest.trim_start_matches(':');
        let name = &name[..name.find(|c| !word(c)).unwrap_or(name.len())];
        match c {
            ',' => (compound, related) = (false, false),
            '(' => {
                (compound, related) = (false, false);
                depth += 1;
            }
            ')' => {
                compound = true;
                depth -= 1;
            }
            ' ' | '\n' | '\r' | '\t' | '>' | '+' | '~' => {
                related |= compound || !c.is_whitespace();
                compound = false;
            }
            '[' => {
                if (related || depth == 0) && !compound {
                    tags.insert("*".to_string());
                }
                rest = rest.find(']').map_or("", |end| &rest[end + 1..]);
                compound = true;
            }
            ':' => {
                if related && !compound {
                    tags.insert("*".to_string());
                }
                rest = &rest.trim_start_matches(':')[name.len()..];
                compound = true;
            }
            '.' | '#' | '&' => {
                rest = &rest[rest.find(|c| !word(c)).unwrap_or(rest.len())..];
                compound = true;
            }
            '*' => {
                tags.insert("*".to_string());
                compound = true;
            }
            c if c.is_ascii_alphabetic() => {
                let end = rest.find(|c| !word(c)).unwrap_or(rest.len());
                tags.insert(format!("{c}{}", &rest[..end]));
                rest = &rest[end..];
                compound = true;
            }
            _ => {}
        }
    }
}

struct SelectedTags<'s, 'scan> {
    scan: &'scan Scan<'s>,
    css: FxHashSet<SymbolId>,
    converted: FxHashSet<u32>,
    inside: bool,
    tags: FxHashSet<String>,
    reads: Vec<String>,
}

impl SelectedTags<'_, '_> {
    fn styles(&self, expression: &Expression) -> bool {
        match expression.get_inner_expression() {
            Expression::Identifier(identifier) => {
                self.scan.reference(identifier).is_some_and(|s| self.scan.styled.contains(&s) || self.css.contains(&s))
            }
            Expression::StaticMemberExpression(member) => self.styles(&member.object),
            Expression::CallExpression(call) => self.styles(&call.callee),
            _ => false,
        }
    }
}

impl<'a> Visit<'a> for SelectedTags<'_, '_> {
    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        self.reads.push(identifier.name.to_string());
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        if self.converted.contains(&call.span.start) {
            return;
        }
        let outer = self.inside;
        self.inside |= self.styles(&call.callee);
        walk::walk_call_expression(self, call);
        self.inside = outer;
    }

    fn visit_tagged_template_expression(&mut self, tagged: &TaggedTemplateExpression<'a>) {
        if self.converted.contains(&tagged.span.start) {
            return;
        }
        let outer = self.inside;
        self.inside |= self.styles(&tagged.tag);
        walk::walk_tagged_template_expression(self, tagged);
        self.inside = outer;
    }

    fn visit_object_property(&mut self, property: &ObjectProperty<'a>) {
        if self.inside
            && matches!(property.value.get_inner_expression(), Expression::ObjectExpression(_))
            && let Some(key) = key_name(&property.key).filter(|key| !property.computed && !key.starts_with('@'))
        {
            selected_tags(&key, &mut self.tags);
        }
        walk::walk_object_property(self, property);
    }

    fn visit_template_literal(&mut self, template: &TemplateLiteral<'a>) {
        if self.inside {
            let text: Vec<&str> = template.quasis.iter().map(|quasi| self.scan.source(quasi.span)).collect();
            let mut text = text.join("&");
            while let Some(start) = text.find("/*") {
                let end = text[start..].find("*/").map_or(text.len(), |end| start + end + 2);
                text.replace_range(start..end, "");
            }
            let text: Vec<&str> = text.lines().filter(|line| !line.trim_start().starts_with("//")).collect();
            for block in text.join("\n").split('{').rev().skip(1) {
                let selector = block.rsplit([';', '}']).next().unwrap_or_default().trim();
                if !selector.starts_with('@') {
                    selected_tags(selector, &mut self.tags);
                }
            }
        }
        walk::walk_template_literal(self, template);
    }
}

struct StyledSheet {
    tag: Option<String>,
    tags: FxHashSet<String>,
    reads: Vec<Reach>,
}

#[derive(Default)]
struct Nests {
    sheets: FxHashMap<String, StyledSheet>,
    elements: Vec<(Reach, Option<usize>, u32)>,
}

struct Elements<'i> {
    imports: &'i FxHashMap<String, (String, String)>,
    found: Vec<(Reach, Option<usize>, u32)>,
    parent: Option<usize>,
}

fn reach_of(imports: &FxHashMap<String, (String, String)>, name: &str) -> Reach {
    match imports.get(name) {
        Some((source, imported)) => Reach::Import(source.clone(), imported.clone()),
        None => Reach::Local(name.to_string()),
    }
}

impl<'a> Visit<'a> for Elements<'_> {
    fn visit_jsx_element(&mut self, element: &JSXElement<'a>) {
        let name = &element.opening_element.name;
        let reach = match name {
            JSXElementName::IdentifierReference(name) => Some(reach_of(self.imports, name.name.as_str())),
            JSXElementName::MemberExpression(member) => jsx_member_root(member).and_then(|(root, depth)| {
                let property = member.property.name.to_string();
                match self.imports.get(root)? {
                    (source, imported) if imported == "*" && depth == 1 => Some(Reach::Import(source.clone(), property)),
                    (_, imported) => Some(Reach::Anywhere(Some(imported.clone()), property)),
                }
            }),
            _ => None,
        };
        let outer = self.parent;
        if let Some(reach) = reach {
            self.found.push((reach, outer, name.span().start));
            self.parent = Some(self.found.len() - 1);
        }
        walk::walk_jsx_element(self, element);
        self.parent = outer;
    }
}

fn nests(file: &str, text: &str, lib: &Library) -> Nests {
    let mut out = Nests::default();
    let styled = text.contains(lib.styled);
    let Ok(source_type) = SourceType::from_path(file) else { return out };
    if !styled && !text.contains("</") {
        return out;
    }
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    let program = &parsed.program;
    let mut uses = AsUses::default();
    uses.visit_program(program);
    let mut elements = Elements { imports: &uses.imports, found: Vec::new(), parent: None };
    elements.visit_program(program);
    out.elements = elements.found;
    if !styled {
        return out;
    }
    let semantic = SemanticBuilder::new().build(program).semantic;
    let exports = |_: &str, _: &str| None;
    let mut scan = Scan::new(text, "sx", program, semantic.scoping(), &exports);
    let mut mixins = FxHashSet::default();
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else { continue };
        if declaration.source.value != lib.styled {
            continue;
        }
        for specifier in declaration.specifiers.iter().flatten() {
            match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(named) if named.imported.name() == "css" => {
                    mixins.extend(named.local.symbol_id.get());
                }
                ImportDeclarationSpecifier::ImportSpecifier(named) if !["styled", "default"].contains(&named.imported.name().as_str()) => {}
                other => scan.styled.extend(other.local().symbol_id.get()),
            }
        }
    }
    for statement in &program.body {
        let declaration = match statement {
            Statement::VariableDeclaration(declaration) => declaration,
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::VariableDeclaration(declaration) => declaration,
                _ => continue,
            },
            _ => continue,
        };
        for declarator in &declaration.declarations {
            let (BindingPattern::BindingIdentifier(identifier), Some(init)) = (&declarator.id, &declarator.init) else { continue };
            let mut selected = SelectedTags {
                scan: &scan,
                css: mixins.clone(),
                converted: FxHashSet::default(),
                inside: false,
                tags: FxHashSet::default(),
                reads: Vec::new(),
            };
            let (own, tag) = match init.get_inner_expression() {
                Expression::TaggedTemplateExpression(tagged) => (selected.styles(&tagged.tag), scan.styled_tag(&tagged.tag)),
                Expression::CallExpression(call) => (selected.styles(&call.callee), scan.styled_tag(&call.callee)),
                _ => continue,
            };
            if !own {
                continue;
            }
            selected.visit_expression(init);
            let reads = selected.reads.iter().map(|name| reach_of(&uses.imports, name)).collect();
            let sheet = StyledSheet { tag: tag.and_then(Result::ok), tags: selected.tags, reads };
            out.sheets.insert(identifier.name.to_string(), sheet);
        }
    }
    out
}

#[derive(Default)]
struct Partial {
    rewritten: Option<String>,
    renamed: Option<String>,
    components: Vec<String>,
    holds: Vec<Hold>,
    edits: Vec<(u32, u32, String)>,
    whole: bool,
}

fn scan_partial(
    file: &str,
    text: &str,
    lib: &Library,
    leave: &FxHashSet<String>,
) -> Option<Partial> {
    let source_type = SourceType::from_path(file).ok()?;
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    if parsed.fatal_error || !parsed.diagnostics.is_empty() {
        return None;
    }
    let program = &parsed.program;
    let semantic = SemanticBuilder::new().build(program).semantic;
    let scoping = semantic.scoping();
    let exports = |_: &str, _: &str| None;
    let mut scan = Scan::new(text, "sx", program, scoping, &exports);
    let mut imports = Vec::new();
    let mut present = None;
    let mut mixins = FxHashSet::default();
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else { continue };
        let source = declaration.source.value.as_str().unwrap_or_default();
        scan.bind_import(declaration, source);
        if declaration.import_kind.is_type() || (source != lib.styled && source != "@plumeria/react") {
            continue;
        }
        for specifier in declaration.specifiers.iter().flatten() {
            let (local, name) = match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(named) if !named.import_kind.is_type() => {
                    (&named.local, named.imported.name().to_string())
                }
                ImportDeclarationSpecifier::ImportDefaultSpecifier(default) => (&default.local, "default".to_string()),
                _ => continue,
            };
            if source == lib.styled && (name == "default" || name == "styled") {
                scan.styled.extend(local.symbol_id.get());
            } else if source == lib.styled && name == "css" {
                mixins.extend(local.symbol_id.get());
            } else if source != lib.styled && name == "styled" {
                present = Some(local.name.to_string());
            }
        }
        if source == lib.styled {
            imports.push(declaration);
        }
    }

    let mut components = Vec::new();
    let mut holds = Vec::new();
    let mut rules: Vec<(Span, String, String)> = Vec::new();
    for statement in &program.body {
        let declaration = match statement {
            Statement::VariableDeclaration(declaration) => declaration,
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::VariableDeclaration(declaration) => declaration,
                _ => continue,
            },
            _ => continue,
        };
        let styled = |declarator: &VariableDeclarator| match declarator.init.as_ref().map(|e| e.get_inner_expression()) {
            Some(Expression::TaggedTemplateExpression(tagged)) => scan.styled_tag(&tagged.tag).is_some(),
            Some(Expression::CallExpression(call)) => scan.styled_tag(&call.callee).is_some(),
            _ => false,
        };
        if !declaration.declarations.iter().all(styled) {
            continue;
        }
        for declarator in &declaration.declarations {
            let Some(init) = declarator.init.as_ref().map(|e| e.get_inner_expression()) else { continue };
            if matches!(&declarator.id, BindingPattern::BindingIdentifier(identifier) if leave.contains(identifier.name.as_str())) {
                continue;
            }
            let component = scan.styled_component(declaration.kind, declarator, init);
            let found = std::mem::take(&mut scan.holds);
            match component.filter(|_| found.is_empty()) {
                Some((name, local, rule)) => {
                    components.push(name);
                    rules.push((init.span(), local, rule));
                }
                None => holds.push((declarator.span, found)),
            }
        }
    }
    let mut selected = SelectedTags {
        scan: &scan,
        css: mixins,
        converted: rules.iter().map(|(span, _, _)| span.start).collect(),
        inside: false,
        tags: FxHashSet::default(),
        reads: Vec::new(),
    };
    selected.visit_program(program);
    let tags = selected.tags;
    let chosen = |rule: &str| tags.contains("*") || rule.split('(').next().is_some_and(|tag| tags.contains(tag));
    for (name, (span, _, rule)) in components.iter().zip(&rules) {
        if chosen(rule) {
            holds.push((*span, vec![Hold { kind: "styled-selected", detail: name.clone(), at: span.start }]));
        }
    }
    let mut kept = rules.iter().map(|(_, _, rule)| !chosen(rule)).collect::<Vec<_>>().into_iter();
    components.retain(|_| kept.next().unwrap_or(false));
    rules.retain(|(_, _, rule)| !chosen(rule));
    if components.is_empty() {
        return Some(Partial { holds: holds.into_iter().flat_map(|(_, found)| found).collect(), ..Partial::default() });
    }

    let converted: FxHashSet<SymbolId> = scan
        .styled
        .iter()
        .copied()
        .filter(|&s| {
            let used = rules.iter().filter(|(_, local, _)| local == scoping.symbol_name(s)).count();
            used > 0 && scoping.get_resolved_references(s).count() == used
        })
        .collect();
    let alias = (0..)
        .map(|i| if i == 0 { "plumeriaStyled".to_string() } else { format!("plumeriaStyled{i}") })
        .find(|name| !scan.taken.contains(name))
        .unwrap();
    let mut names: Vec<String> = Vec::new();
    let mut edits = Vec::new();
    for (span, local, rule) in rules {
        let own = converted.iter().any(|&s| scoping.symbol_name(s) == local);
        let target = match &present {
            Some(present) => present.clone(),
            None if own => local,
            None => alias.clone(),
        };
        edits.push((span.start, span.end, format!("{target}.{rule}")));
        if present.is_none() && !names.contains(&target) {
            names.push(target);
        }
    }
    let mut header = (!names.is_empty()).then(|| {
        let names: Vec<String> =
            names.iter().map(|name| if name == "styled" { name.clone() } else { format!("styled as {name}") }).collect();
        format!("import {{ {} }} from '@plumeria/react';", names.join(", "))
    });
    let mut whole = true;
    for declaration in imports {
        let mut default = None;
        let mut named = Vec::new();
        let mut dropped = false;
        for specifier in declaration.specifiers.iter().flatten() {
            if specifier.local().symbol_id.get().is_some_and(|s| converted.contains(&s)) {
                dropped = true;
                continue;
            }
            let source = scan.source(specifier.span()).to_string();
            match specifier {
                ImportDeclarationSpecifier::ImportSpecifier(_) => named.push(source),
                _ => default = Some(default.map_or(source.clone(), |first: String| format!("{first}, {source}"))),
            }
        }
        let span = declaration.span;
        if dropped && default.is_none() && named.is_empty() {
            match header.take() {
                Some(header) => edits.push((span.start, span.end, header)),
                None => {
                    let (start, end) = through_newline(text, span);
                    edits.push((start, end, String::new()));
                }
            }
            continue;
        }
        whole = false;
        if dropped {
            let named = (!named.is_empty()).then(|| format!("{{ {} }}", named.join(", ")));
            let list = default.into_iter().chain(named).collect::<Vec<_>>().join(", ");
            let tail = header.take().map_or(String::new(), |header| format!("\n{header}"));
            edits.push((span.start, span.end, format!("import {list} from {};{tail}", scan.source(declaration.source.span))));
        } else if let Some(header) = header.take() {
            edits.push((span.end, span.end, format!("\n{header}")));
        }
    }
    edits.sort_by_key(|(start, end, _)| (*start, *end));
    let rewritten = apply(text, &edits);
    let renamed = styled_file(file, &rewritten).ok()?;
    Some(Partial { rewritten: Some(rewritten), renamed, components, holds: holds.into_iter().flat_map(|(_, found)| found).collect(), edits, whole })
}

pub fn scan_file(
    file: &str,
    text: &str,
    style_prop: &str,
    lib: &Library,
    exports: &dyn Fn(&str, &str) -> Option<Shape>,
    links: &Links,
) -> Outcome {
    let mut out = Outcome::default();
    if !links.linked && ![lib.react, lib.styled, lib.scope, "css="].iter().any(|hint| text.contains(hint)) {
        return out;
    }
    let Ok(source_type) = SourceType::from_path(file) else { return out };
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, text, source_type).parse();
    if parsed.fatal_error || !parsed.diagnostics.is_empty() {
        out.holds.push(Hold { kind: "parse-error", detail: file.to_string(), at: 0 });
        return out;
    }
    let program = &parsed.program;
    let semantic = SemanticBuilder::new().build(program).semantic;
    let scoping = semantic.scoping();
    let readable = |source: &str, name: &str| exports(source, name).filter(|shape| !lib.to_styled || *shape == Shape::Frames);
    let mut scan = Scan::new(text, style_prop, program, scoping, &readable);

    let mut insert_at = program.directives.last().map_or(0, |d| d.span.end);
    let mut imports: Vec<Span> = Vec::new();
    let mut relinks: Vec<(Span, String, String, Vec<String>)> = Vec::new();
    let mut leading = true;
    for statement in &program.body {
        let Statement::ImportDeclaration(declaration) = statement else {
            leading = false;
            continue;
        };
        if leading {
            insert_at = declaration.span.end;
        }
        let source = declaration.source.value.as_str().unwrap_or_default();
        if !declaration.import_kind.is_type() {
            let mut kept = Vec::new();
            let mut found = false;
            let mut named_only = true;
            for specifier in declaration.specifiers.iter().flatten() {
                let ImportDeclarationSpecifier::ImportSpecifier(named) = specifier else {
                    named_only = false;
                    continue;
                };
                let shared = (!named.import_kind.is_type()).then(|| (links.shared)(source, named.imported.name().as_str()));
                let Some(shared) = shared.flatten() else {
                    kept.push(text[named.span.start as usize..named.span.end as usize].to_string());
                    continue;
                };
                found = true;
                let Some(symbol) = named.local.symbol_id.get() else { continue };
                match shared.tag {
                    Some(tag) => {
                        scan.components.insert(symbol, (tag, shared.alias, Vec::new()));
                    }
                    None => {
                        scan.aliases.insert(symbol, shared.alias);
                    }
                }
            }
            if found && named_only {
                let quoted = text[declaration.source.span.start as usize..declaration.source.span.end as usize].to_string();
                relinks.push((declaration.span, source.to_string(), quoted, kept));
            } else if found {
                scan.hold("import-shape", source, declaration.span.start);
            }
        }
        scan.bind_import(declaration, source);
        if lib.foreign.is_some_and(|foreign| source.starts_with(foreign)) {
            return Outcome::default();
        } else if source.starts_with("@plumeria/") {
            scan.hold("plumeria-import", source, declaration.span.start);
        } else if source == lib.styled || source == lib.react {
            if declaration.specifiers.is_some() {
                imports.push(declaration.span);
            }
            let (styled, react) = (source == lib.styled, source == lib.react);
            for specifier in declaration.specifiers.iter().flatten() {
                match specifier {
                    ImportDeclarationSpecifier::ImportDefaultSpecifier(default) if styled => {
                        scan.styled.extend(default.local.symbol_id.get())
                    }
                    ImportDeclarationSpecifier::ImportSpecifier(named) if react => match named.imported.name().as_str() {
                        "css" => scan.css.extend(named.local.symbol_id.get()),
                        "jsx" if lib.pragma.is_some() => scan.jsx.extend(named.local.symbol_id.get()),
                        "keyframes" => scan.keyframes.extend(named.local.symbol_id.get()),
                        "styled" if styled => scan.styled.extend(named.local.symbol_id.get()),
                        other => scan.hold("unsupported-api", other, named.span.start),
                    },
                    _ if react => scan.hold("namespace-import", source, specifier.span().start),
                    _ => scan.hold("unsupported-api", source, specifier.span().start),
                }
            }
        } else if source.starts_with(lib.scope) {
            scan.hold("unsupported-import", source, declaration.span.start);
        }
    }

    for comment in &program.comments {
        let body = &text[comment.span.start as usize..comment.span.end as usize];
        let foreign = pragma(body, "@jsxImportSource").is_some_and(|source| Some(source) != lib.pragma)
            || pragma(body, "@jsx").is_some_and(|factory| factory != "jsx" || scan.jsx.is_empty());
        if foreign {
            return Outcome::default();
        }
    }
    let mut removals: Vec<Span> = Vec::new();
    let mut styled_locals: Vec<String> = Vec::new();
    for statement in &program.body {
        let (declaration, exported) = match statement {
            Statement::VariableDeclaration(declaration) => (declaration, false),
            Statement::ExportDeclaration(export) => match &export.declaration {
                Declaration::VariableDeclaration(declaration) => (declaration, true),
                _ => continue,
            },
            _ => continue,
        };
        for declarator in &declaration.declarations {
            let Some(init) = declarator.init.as_ref().map(|e| e.get_inner_expression()) else { continue };
            let keyframes = match init {
                Expression::TaggedTemplateExpression(tagged) => scan.is_keyframes(&tagged.tag),
                Expression::CallExpression(call) => scan.is_keyframes(&call.callee),
                _ => false,
            };
            if !keyframes {
                continue;
            }
            scan.handled.insert(init.span().start);
            if let Some(text) = scan.frames(init) {
                scan.animations.push((init.span().start, init.span().end, text));
                if let BindingPattern::BindingIdentifier(identifier) = &declarator.id
                    && declaration.kind == VariableDeclarationKind::Const
                {
                    scan.kinds.extend(identifier.symbol_id.get().map(|s| (s, Shape::Frames)));
                }
            }
        }
        let calls: Vec<_> = declaration
            .declarations
            .iter()
            .filter_map(|d| match d.init.as_ref().map(|e| e.get_inner_expression()) {
                Some(init @ Expression::CallExpression(call)) if scan.is_css(&call.callee) => Some((d, init)),
                Some(init @ Expression::TaggedTemplateExpression(tagged)) if scan.is_css(&tagged.tag) => Some((d, init)),
                Some(init @ Expression::TaggedTemplateExpression(tagged)) if scan.styled_tag(&tagged.tag).is_some() => {
                    Some((d, init))
                }
                Some(init @ Expression::CallExpression(call)) if scan.styled_tag(&call.callee).is_some() => Some((d, init)),
                _ => None,
            })
            .collect();
        if calls.is_empty() {
            continue;
        }
        scan.handled.extend(calls.iter().map(|(_, init)| init.span().start));
        let styled_tag_of = |init: &Expression| match init {
            Expression::TaggedTemplateExpression(tagged) => scan.styled_tag(&tagged.tag),
            Expression::CallExpression(call) => scan.styled_tag(&call.callee),
            _ => None,
        };
        let styled_count = calls.iter().filter(|(_, init)| styled_tag_of(init).is_some()).count();
        if lib.to_styled && styled_count > 0 {
            if styled_count != declaration.declarations.len() {
                scan.hold("mixed-declaration", "styled", statement.span().start);
                continue;
            }
            for (declarator, init) in calls {
                let Some((name, local, rule)) = scan.styled_component(declaration.kind, declarator, init) else { continue };
                scan.edits.push((init.span().start, init.span().end, format!("{local}.{rule}")));
                out.components.push(name);
                if !styled_locals.contains(&local) {
                    styled_locals.push(local);
                }
            }
            continue;
        }
        if exported && !links.share {
            scan.hold("exported-style", "css", statement.span().start);
            continue;
        }
        if calls.len() != declaration.declarations.len() {
            scan.hold("mixed-declaration", "css", statement.span().start);
            continue;
        }
        for (declarator, init) in calls {
            let BindingPattern::BindingIdentifier(identifier) = &declarator.id else {
                scan.hold("destructured-style", "css", declarator.span.start);
                continue;
            };
            let name = Some(identifier.name.as_str());
            let tag = match init {
                Expression::TaggedTemplateExpression(tagged) => scan.styled_tag(&tagged.tag),
                Expression::CallExpression(call) => scan.styled_tag(&call.callee),
                _ => None,
            };
            let tag = match tag {
                Some(Err(kind)) => {
                    scan.hold(kind, identifier.name.as_str(), declarator.span.start);
                    if let Some(symbol) = identifier.symbol_id.get() {
                        scan.components.insert(symbol, (String::new(), String::new(), Vec::new()));
                    }
                    continue;
                }
                Some(Ok(tag)) => Some(tag),
                None => None,
            };
            let items = match init {
                Expression::TaggedTemplateExpression(tagged) => scan.template(tagged, name, tag.is_some()),
                Expression::CallExpression(call) => scan.arguments(call, name),
                _ => None,
            };
            let alias = match items {
                Some(items) if items.len() == 1 => items.into_iter().next().unwrap(),
                Some(items) => format!("[{}]", items.join(", ")),
                None => String::new(),
            };
            if exported {
                if alias.is_empty() || alias.contains('\0') || alias.contains('(') {
                    scan.hold("exported-style", identifier.name.as_str(), declarator.span.start);
                } else {
                    let shared = Shared { tag: tag.clone(), alias: alias.clone() };
                    out.shared.insert(identifier.name.to_string(), shared);
                }
            }
            let Some(symbol) = identifier.symbol_id.get() else { continue };
            match tag {
                Some(tag) => {
                    let props = alias.split('\0').skip(1).step_by(2).map(str::to_string).collect();
                    scan.components.insert(symbol, (tag, alias, props));
                }
                None => {
                    scan.aliases.insert(symbol, alias);
                }
            }
        }
        removals.push(statement.span());
    }

    scan.visit_program(program);
    if scan.styles.is_empty() && scan.edits.is_empty() && scan.holds.is_empty() && imports.is_empty() && relinks.is_empty() {
        return out;
    }
    let taken: Vec<&str> = ["css", "styles"]
        .into_iter()
        .filter(|name| {
            scoping.symbol_ids().any(|s| {
                scoping.symbol_name(s) == *name && !scan.css.contains(&s) && !scan.styled.contains(&s)
            })
        })
        .collect();
    for name in taken {
        scan.hold("binding-taken", name, 0);
    }
    let statement_of = |at: u32| program.body.iter().find(|s| s.span().start <= at && at < s.span().end);
    let after = scan
        .reads
        .borrow()
        .iter()
        .filter_map(|&symbol| statement_of(scoping.symbol_span(symbol).start))
        .filter(|s| !matches!(s, Statement::ImportDeclaration(_) | Statement::FunctionDeclaration(_)))
        .map(|s| s.span().end)
        .max();
    let first = removals.iter().map(|s| s.start).chain(scan.edits.iter().map(|e| e.0)).min();
    let mut anchor = first.and_then(statement_of).map(|s| s.span());
    let mut place_after = None;
    if let Some(after) = after
        && anchor.is_some_and(|a| a.start < after)
    {
        let early = scan.edits.iter().filter_map(|e| statement_of(e.0)).find(|s| s.span().start < after);
        match early {
            Some(statement) => scan.hold("hoist-order", "styles", statement.span().start),
            None => {
                anchor = None;
                place_after = Some(after);
            }
        }
    }
    out.depends = scan
        .reads
        .borrow()
        .iter()
        .filter_map(|symbol| scan.imported.get(symbol))
        .filter(|(source, name)| exports(source, name) == Some(Shape::Frames))
        .cloned()
        .collect();
    let sources: FxHashSet<&str> = relinks.iter().map(|(_, source, _, _)| source.as_str()).collect();
    if sources.len() > 1 || (!relinks.is_empty() && !scan.styles.is_empty()) {
        scan.hold("binding-taken", "styles", 0);
    }
    out.holds = scan.holds;
    if !out.holds.is_empty() {
        return out;
    }

    let export = if out.shared.is_empty() { "" } else { "export " };
    let mut create = format!("{export}const styles = css.create({{\n");
    for (key, body) in &scan.styles {
        create.push_str(&format!("  {key}: {body},\n"));
    }
    create.push_str("});");
    let core = (!scan.styles.is_empty() || !scan.animations.is_empty()).then(|| "import * as css from '@plumeria/core';".to_string());
    let react = (!styled_locals.is_empty()).then(|| {
        let names: Vec<String> = styled_locals
            .iter()
            .map(|local| if local == "styled" { local.clone() } else { format!("styled as {local}") })
            .collect();
        format!("import {{ {} }} from '@plumeria/react';", names.join(", "))
    });
    let header = core.into_iter().chain(react).collect::<Vec<_>>().join("\n");
    let uses = !header.is_empty();
    let mut edits = Vec::new();
    for (index, span) in imports.iter().enumerate() {
        if index == 0 && uses {
            edits.push((span.start, span.end, header.to_string()));
        } else {
            let (start, end) = through_newline(text, *span);
            edits.push((start, end, String::new()));
        }
    }
    if imports.is_empty() && uses {
        if insert_at == 0 {
            edits.push((0, 0, format!("{header}\n\n")));
        } else {
            edits.push((insert_at, insert_at, format!("\n{header}")));
        }
    }
    edits.extend(scan.edits);
    edits.extend(scan.animations);
    for (index, (span, _, quoted, kept)) in relinks.into_iter().enumerate() {
        let names = (index == 0).then(|| "styles".to_string()).into_iter().chain(kept).collect::<Vec<_>>();
        if names.is_empty() {
            let (start, end) = through_newline(text, span);
            edits.push((start, end, String::new()));
        } else {
            edits.push((span.start, span.end, format!("import {{ {} }} from {quoted};", names.join(", "))));
        }
    }
    for comment in program.comments.iter().filter(|_| lib.pragma.is_some()) {
        let body = &text[comment.span.start as usize..comment.span.end as usize];
        if body.contains("@jsxImportSource @emotion/react") || body.contains("@jsx jsx") || body.contains("@jsxRuntime classic") {
            let (start, end) = through_newline(text, comment.span);
            edits.push((start, end, String::new()));
        }
    }
    let mut last = 0;
    for span in &removals {
        let (start, end) = through_newline(text, *span);
        if Some(*span) == anchor {
            edits.push((start, end, format!("{create}\n")));
        } else {
            let blank = start > last && text[..start as usize].ends_with("\n\n");
            edits.push((if blank { start - 1 } else { start }, end, String::new()));
        }
        last = end;
    }
    if let Some(anchor) = anchor.filter(|a| !removals.contains(a) && !scan.styles.is_empty()) {
        edits.push((anchor.start, anchor.start, format!("{create}\n\n")));
    }
    if let Some(after) = place_after.filter(|_| !scan.styles.is_empty()) {
        edits.push((after, after, format!("\n{create}")));
    }
    edits.sort_by_key(|(start, end, _)| (*start, *end));
    let rewritten = apply(text, &edits);
    if !styled_locals.is_empty() {
        match styled_file(file, &rewritten) {
            Ok(renamed) => out.renamed = renamed,
            Err(hold) => {
                out.holds.push(hold);
                return out;
            }
        }
    }
    out.rewritten = Some(rewritten);
    out
}

fn configs(lib: &Library) -> Vec<String> {
    let Ok(read) = fs::read_dir(".") else { return Vec::new() };
    let mut names: Vec<String> = read
        .filter_map(|e| e.ok()?.file_name().into_string().ok())
        .filter(|name| {
            name == ".babelrc"
                || name.starts_with(".babelrc.")
                || name.starts_with("babel.config.")
                || (name.starts_with("tsconfig") && name.ends_with(".json"))
                || (name.starts_with("next.config.") || name.starts_with("vite.config."))
        })
        .filter(|name| fs::read_to_string(name).is_ok_and(|text| lib.configs.iter().any(|c| text.contains(c))))
        .collect();
    names.sort();
    names
}

#[cfg(test)]
pub fn plan(sources: &[(String, String)], paths: Option<&Paths>, style_prop: &str, lib: &Library) -> Vec<Outcome> {
    plan_with_packages(sources, paths, style_prop, lib, std::iter::empty())
}

fn package_name(text: &str) -> Option<String> {
    let allocator = Allocator::default();
    let source = format!("({text})");
    let expression = Parser::new(&allocator, &source, SourceType::mjs()).parse_expression().ok()?;
    let Expression::StringLiteral(name) = field(expression.get_inner_expression(), "name")? else { return None };
    Some(name.value.as_str()?.to_string())
}

pub fn plan_with_packages<'a>(
    sources: &[(String, String)],
    paths: Option<&Paths>,
    style_prop: &str,
    lib: &Library,
    manifests: impl Iterator<Item = (&'a str, String)>,
) -> Vec<Outcome> {
    let packages: FxHashMap<_, _> = manifests.map(|(file, text)| (dirname(file), package_name(&text))).collect();
    let modules: FxHashMap<String, Module> =
        sources.iter().map(|(file, text)| (file.clone(), module(file, text))).collect();
    let index: FxHashMap<&str, usize> = sources.iter().enumerate().map(|(i, (file, _))| (file.as_str(), i)).collect();
    let probe = Links { share: true, linked: false, shared: &nothing_shared };
    let tables: Vec<FxHashMap<String, Shared>> = sources
        .iter()
        .map(|(file, text)| {
            let exports = |specifier: &str, name: &str| resolve_kind(&modules, paths, file, specifier, name);
            scan_file(file, text, style_prop, lib, &exports, &probe).shared
        })
        .collect();
    let mut readers: Vec<Vec<usize>> = vec![Vec::new(); sources.len()];
    let mut closed: FxHashSet<usize> = FxHashSet::default();
    for (i, (file, _)) in sources.iter().enumerate() {
        for (specifier, name) in &modules[file].imports {
            let Some(sheet) = resolve_file(&modules, paths, file, specifier) else { continue };
            let j = index[sheet.as_str()];
            if tables[j].is_empty() {
                continue;
            }
            if name == "*" || name == "default" {
                closed.insert(j);
            } else if tables[j].contains_key(name) && !readers[j].contains(&i) {
                readers[j].push(i);
            }
        }
        for specifier in &modules[file].reexports {
            let Some(sheet) = resolve_file(&modules, paths, file, specifier) else { continue };
            let j = index[sheet.as_str()];
            if !tables[j].is_empty() {
                closed.insert(j);
            }
        }
    }
    let open: FxHashSet<usize> = (0..sources.len()).filter(|j| !readers[*j].is_empty() && !closed.contains(j)).collect();
    let mut outcomes: Vec<Outcome> = sources
        .iter()
        .enumerate()
        .map(|(i, (file, text))| {
            let exports = |specifier: &str, name: &str| resolve_kind(&modules, paths, file, specifier, name);
            let shared = |specifier: &str, name: &str| {
                let sheet = resolve_file(&modules, paths, file, specifier)?;
                let j = index[sheet.as_str()];
                if open.contains(&j) { tables[j].get(name).cloned() } else { None }
            };
            let linked = open.iter().any(|j| readers[*j].contains(&i));
            let links = Links { share: open.contains(&i), linked, shared: &shared };
            scan_file(file, text, style_prop, lib, &exports, &links)
        })
        .collect();
    let mut grouped: FxHashSet<&str> = modules.values().flat_map(|module| module.namespaces.keys().map(String::as_str)).collect();
    grouped.insert("*");
    loop {
        let known = grouped.len();
        for module in modules.values() {
            for (name, (_, imported)) in &module.forwards {
                if grouped.contains(imported.as_str()) {
                    grouped.insert(name);
                }
            }
        }
        if grouped.len() == known {
            break;
        }
    }
    let owner = |file: &str| {
        if packages.is_empty() {
            return None;
        }
        let mut dir = dirname(file);
        loop {
            if let Some(name) = packages.get(dir) {
                return name.as_deref();
            }
            if dir.is_empty() {
                return None;
            }
            dir = dirname(dir);
        }
    };
    let mut exports: FxHashMap<&str, FxHashMap<&str, Vec<usize>>> = FxHashMap::default();
    for (i, (file, _)) in sources.iter().enumerate() {
        let Some(package) = owner(file) else { continue };
        let module = &modules[file];
        let names = exports.entry(package).or_default();
        for name in module.locals.keys().chain(module.forwards.keys()) {
            names.entry(name).or_default().push(i);
        }
    }
    let candidates = |file: &str, source: &str, name: &str| {
        if let Some(target) = resolve_file(&modules, paths, file, source) {
            return vec![(index[target.as_str()], name.to_string())];
        }
        let slash = source.match_indices('/').nth(usize::from(source.starts_with('@')));
        let package = slash.map_or(source, |(end, _)| &source[..end]);
        exports.get(package).and_then(|names| names.get(name))
            .into_iter().flatten().map(|&i| (i, name.to_string())).collect()
    };
    let defined = |file: &str, specifier: &str, name: &str, known: &dyn Fn(usize, &str) -> bool| -> Vec<(usize, String)> {
        let mut queue = candidates(file, specifier, name);
        let mut seen = FxHashSet::default();
        let mut targets = Vec::new();
        while let Some((i, name)) = queue.pop() {
            if !seen.insert((i, name.clone())) {
                continue;
            }
            let file = &sources[i].0;
            let module = &modules[file];
            if let Some(local) = module.locals.get(&name) {
                let target = (i, local.clone());
                if known(i, local) && !targets.contains(&target) {
                    targets.push(target);
                }
            } else if let Some((source, imported)) = module.forwards.get(&name) {
                queue.extend(candidates(file, source, imported));
            } else if name != "default" {
                for source in &module.stars {
                    queue.extend(candidates(file, source, &name));
                }
            }
        }
        targets
    };
    let nested: OnceCell<Vec<Nests>> = OnceCell::new();
    let selected = |components: &[Vec<String>], moved: &[Vec<String>]| -> Vec<(usize, Option<String>, Hold)> {
        let nested = nested.get_or_init(|| sources.iter().map(|(file, text)| nests(file, text, lib)).collect());
        let places = |j: usize, reach: &Reach| -> Vec<(usize, String)> {
            let known = |i: usize, name: &str| nested[i].sheets.contains_key(name);
            match reach {
                Reach::Local(name) if known(j, name) => vec![(j, name.clone())],
                Reach::Import(source, name) => defined(&sources[j].0, source, name, &known),
                Reach::Anywhere(Some(root), name) if grouped.contains(root.as_str()) => {
                    (0..nested.len()).filter(|&i| known(i, name)).map(|i| (i, name.clone())).collect()
                }
                _ => Vec::new(),
            }
        };
        let holds = |i: usize, name: &str, tag: &str| {
            let mut queue = vec![(i, name.to_string())];
            let mut seen = FxHashSet::default();
            while let Some((i, name)) = queue.pop() {
                let sheet = &nested[i].sheets[&name];
                if sheet.tags.contains(tag) || sheet.tags.contains("*") {
                    return true;
                }
                if seen.insert((i, name)) {
                    queue.extend(sheet.reads.iter().flat_map(|reach| places(i, reach)));
                }
            }
            false
        };
        let mut found = Vec::new();
        for (j, nests) in nested.iter().enumerate() {
            let (file, text) = &sources[j];
            for (reach, parent, at) in &nests.elements {
                if parent.is_none() {
                    continue;
                }
                for (i, name) in places(j, reach) {
                    let Some(tag) = nested[i].sheets[&name].tag.as_deref().filter(|_| components[i].contains(&name)) else { continue };
                    let mut above = *parent;
                    while let Some(index) = above {
                        let (reach, next, _) = &nests.elements[index];
                        let caught = places(j, reach).into_iter().any(|(p, parent)| {
                            let tags = &nested[p].sheets[&parent].tags;
                            let beside = p == i && (tags.contains(tag) || tags.contains("*"));
                            !beside && !moved[p].contains(&parent) && holds(p, &parent, tag)
                        });
                        if caught {
                            let (line, column) = position(text, *at);
                            let detail = format!("{name} at {file}:{line}:{column}");
                            found.push((i, Some(name.clone()), Hold { kind: "styled-selected", detail, at: 0 }));
                            break;
                        }
                        above = *next;
                    }
                }
            }
        }
        found
    };
    let uses: OnceCell<Vec<Vec<(Reach, u32, &'static str)>>> = OnceCell::new();
    let reached = |components: &[Vec<String>], moved: &[Vec<String>]| -> Vec<(usize, Option<String>, Hold)> {
        let mut found = Vec::new();
        let defining = |file: &str, specifier: &str, name: &str| -> Vec<(usize, Option<String>)> {
            let known = |i: usize, name: &str| components[i].iter().any(|component| component == name);
            defined(file, specifier, name, &known).into_iter().map(|(i, local)| (i, Some(local))).collect()
        };
        let reachable = |file: &str, specifier: &str| -> Vec<usize> {
            let mut queue: Vec<String> = resolve_file(&modules, paths, file, specifier).into_iter().collect();
            let mut seen: FxHashSet<String> = FxHashSet::default();
            while let Some(file) = queue.pop() {
                if !seen.insert(file.clone()) {
                    continue;
                }
                let module = &modules[&file];
                for source in module.reexports.iter().chain(module.forwards.values().map(|(source, _)| source)) {
                    queue.extend(resolve_file(&modules, paths, &file, source));
                }
            }
            seen.iter().map(|file| index[file.as_str()]).filter(|&i| !components[i].is_empty()).collect()
        };
        let namespace = |file: &str, specifier: &str, name: &str| -> Option<(String, String)> {
            let target = resolve_file(&modules, paths, file, specifier)?;
            let source = modules[&target].namespaces.get(name)?.clone();
            Some((target, source))
        };
        for (j, (file, text)) in sources.iter().enumerate() {
            let uses = uses.get_or_init(|| sources.iter().map(|(file, text)| as_uses(file, text)).collect());
            for (reach, at, kind) in &uses[j] {
                let whole = |targets: Vec<usize>| targets.into_iter().map(|i| (i, None)).collect::<Vec<_>>();
                let (name, targets): (String, Vec<(usize, Option<String>)>) = match reach {
                    Reach::Local(name) => (name.clone(), components[j].contains(name).then(|| (j, Some(name.clone()))).into_iter().collect()),
                    Reach::Import(source, name) => {
                        let targets = defining(file, source, name);
                        if targets.is_empty() && let Some((from, inner)) = namespace(file, source, name) {
                            (name.clone(), whole(reachable(&from, &inner)))
                        } else {
                            (name.clone(), targets)
                        }
                    }
                    Reach::Component(source, name) => (name.clone(), defining(file, source, name)),
                    Reach::Module(source) => (source.clone(), whole(reachable(file, source))),
                    Reach::Anywhere(Some(root), _) if !grouped.contains(root.as_str()) => continue,
                    Reach::Anywhere(_, name) => {
                        let targets = (0..components.len()).filter(|&i| components[i].contains(name));
                        (name.clone(), targets.map(|i| (i, Some(name.clone()))).collect())
                    }
                };
                if targets.is_empty() {
                    continue;
                }
                let (line, column) = position(text, *at);
                for (i, local) in targets {
                    found.push((i, local, Hold { kind, detail: format!("{name} at {file}:{line}:{column}"), at: 0 }));
                }
            }
        }
        found.extend(selected(components, moved));
        found
    };
    if outcomes.iter().any(|outcome| !outcome.components.is_empty()) {
        let components: Vec<Vec<String>> = outcomes.iter().map(|outcome| outcome.components.clone()).collect();
        for (i, _, hold) in reached(&components, &components) {
            outcomes[i].rewritten = None;
            outcomes[i].renamed = None;
            outcomes[i].holds.push(hold);
        }
    }
    let explicit: Vec<ExplicitImports> = if outcomes.iter().any(|outcome| outcome.renamed.is_some()) {
        sources.iter().map(|(file, text)| explicit_imports(&modules, paths, file, text)).collect()
    } else {
        Vec::new()
    };
    for i in 0..outcomes.len() {
        if outcomes[i].renamed.is_none() {
            continue;
        }
        let pinned = sources.iter().enumerate().filter(|&(j, _)| j != i).find_map(|(j, (file, text))| {
            let import = explicit[j].pinned.iter().find(|import| import.target == sources[i].0)?;
            let (line, column) = position(text, import.span.start);
            Some(format!("{file}:{line}:{column}"))
        });
        if let Some(site) = pinned {
            outcomes[i].rewritten = None;
            outcomes[i].renamed = None;
            outcomes[i].holds.push(Hold { kind: "styled-extension", detail: format!("path named at {site}"), at: 0 });
        }
    }
    for outcome in &mut outcomes {
        if let Some(renamed) = outcome.renamed.as_deref().filter(|renamed| index.contains_key(renamed)) {
            let detail = format!("{renamed} exists");
            outcome.renamed = None;
            outcome.rewritten = None;
            outcome.holds.push(Hold { kind: "styled-extension", detail, at: 0 });
        }
    }
    loop {
        let mut fresh = false;
        for i in 0..outcomes.len() {
            if outcomes[i].rewritten.is_none() {
                continue;
            }
            let blocked = outcomes[i].depends.iter().find_map(|(specifier, name)| {
                let (site, _) = resolve_site(&modules, paths, &sources[i].0, specifier, name)?;
                outcomes[index[site.as_str()]].rewritten.is_none().then_some(site)
            });
            if let Some(site) = blocked {
                outcomes[i].rewritten = None;
                outcomes[i].holds.push(Hold { kind: "linked-to-held", detail: site, at: 0 });
                fresh = true;
            }
        }
        for &j in &open {
            for &i in &readers[j] {
                let (from, to) = match (outcomes[j].rewritten.is_some(), outcomes[i].rewritten.is_some()) {
                    (true, false) => (i, j),
                    (false, true) => (j, i),
                    _ => continue,
                };
                outcomes[to].rewritten = None;
                outcomes[to].holds.push(Hold { kind: "linked-to-held", detail: sources[from].0.clone(), at: 0 });
                fresh = true;
            }
        }
        for i in 0..outcomes.len() {
            if outcomes[i].rewritten.is_some() {
                continue;
            }
            for (specifier, name) in &modules[&sources[i].0].imports {
                for site in frame_sites(&modules, paths, &sources[i].0, specifier, name) {
                    let j = index[site.as_str()];
                    if outcomes[j].rewritten.is_some() {
                        outcomes[j].rewritten = None;
                        outcomes[j].holds.push(Hold { kind: "linked-to-held", detail: sources[i].0.clone(), at: 0 });
                        fresh = true;
                    }
                }
            }
        }
        for i in 0..outcomes.len() {
            if outcomes[i].rewritten.is_none() || outcomes[i].renamed.is_none() {
                continue;
            }
            let blocked = (0..sources.len()).find(|&j| {
                j != i
                    && outcomes[j].rewritten.is_none()
                    && !outcomes[j].holds.is_empty()
                    && explicit[j].rewrite.iter().any(|import| import.target == sources[i].0)
            });
            if let Some(j) = blocked {
                outcomes[i].rewritten = None;
                outcomes[i].holds.push(Hold { kind: "linked-to-held", detail: sources[j].0.clone(), at: 0 });
                fresh = true;
            }
        }
        if !fresh {
            break;
        }
    }
    for i in 0..outcomes.len() {
        let Some(renamed) = outcomes[i].renamed.clone().filter(|_| outcomes[i].rewritten.is_some()) else { continue };
        let (_, extension) = renamed.rsplit_once('.').unwrap_or_default();
        for j in 0..sources.len() {
            if j == i
                || (outcomes[j].rewritten.is_none() && !outcomes[j].holds.is_empty())
                || !explicit[j].rewrite.iter().any(|import| import.target == sources[i].0)
            {
                continue;
            }
            let text = outcomes[j].rewritten.clone().unwrap_or_else(|| sources[j].1.clone());
            let edits: Vec<(u32, u32, String)> = explicit_imports(&modules, paths, &sources[j].0, &text)
                .rewrite
                .into_iter()
                .filter(|import| import.target == sources[i].0)
                .map(|ExplicitImport { span, specifier, .. }| {
                    let (stem, _) = specifier.rsplit_once('.').unwrap_or_default();
                    let quote = &text[span.start as usize..span.start as usize + 1];
                    (span.start, span.end, format!("{quote}{stem}.{extension}{quote}"))
                })
                .collect();
            if !edits.is_empty() {
                outcomes[j].rewritten = Some(apply(&text, &edits));
            }
        }
    }
    if lib.to_styled {
        let part = |i: usize, leave: &FxHashSet<String>| {
            let (file, text) = &sources[i];
            scan_partial(file, text, lib, leave)
        };
        let nothing = FxHashSet::default();
        let mut partials: Vec<Option<Partial>> = outcomes
            .iter()
            .enumerate()
            .map(|(i, outcome)| if outcome.rewritten.is_none() && !outcome.holds.is_empty() { part(i, &nothing) } else { None })
            .collect();
        if partials.iter().all(Option::is_none) {
            return outcomes;
        }
        let components: Vec<Vec<String>> =
            partials.iter().map(|partial| partial.as_ref().map_or(Vec::new(), |partial| partial.components.clone())).collect();
        let mut leave: Vec<FxHashSet<String>> = vec![FxHashSet::default(); sources.len()];
        let moved: Vec<Vec<String>> = outcomes
            .iter()
            .zip(&components)
            .map(|(outcome, partial)| if outcome.rewritten.is_some() { outcome.components.clone() } else { partial.clone() })
            .collect();
        for (i, local, hold) in reached(&components, &moved) {
            match local {
                Some(local) => leave[i].extend([local]),
                None => leave[i].extend(components[i].iter().cloned()),
            }
            if !outcomes[i].holds.iter().any(|h| h.kind == hold.kind && h.detail == hold.detail) {
                outcomes[i].holds.push(hold);
            }
        }
        for (i, leave) in leave.iter().enumerate().filter(|(_, leave)| !leave.is_empty()) {
            partials[i] = part(i, leave);
        }
        let named: FxHashSet<String> = if partials.iter().flatten().any(|partial| partial.renamed.is_some()) {
            sources
                .iter()
                .flat_map(|(file, text)| {
                    let explicit = explicit_imports(&modules, paths, file, text);
                    explicit.pinned.into_iter().chain(explicit.rewrite).map(|import| import.target)
                })
                .collect()
        } else {
            FxHashSet::default()
        };
        for (i, partial) in partials.into_iter().enumerate() {
            let Some(partial) = partial else { continue };
            if let Some(renamed) = &partial.renamed
                && (index.contains_key(renamed.as_str()) || named.contains(&sources[i].0))
            {
                continue;
            }
            let outcome = &mut outcomes[i];
            if partial.rewritten.is_some() {
                outcome.holds.retain(|hold| !["binding-taken", "hoist-order", "linked-to-held", "plumeria-import"].contains(&hold.kind));
            }
            for hold in partial.holds {
                if !outcome.holds.iter().any(|h| h.at == hold.at && h.kind == hold.kind) {
                    outcome.holds.push(hold);
                }
            }
            if partial.rewritten.is_none() {
                outcome.holds.sort_by_key(|hold| hold.at);
                continue;
            }
            if !partial.whole && outcome.holds.is_empty() {
                outcome.holds.push(Hold { kind: "unsupported-use", detail: lib.styled.to_string(), at: 0 });
            }
            outcome.holds.sort_by_key(|hold| hold.at);
            outcome.rewritten = partial.rewritten;
            outcome.renamed = partial.renamed;
            outcome.moved = partial.edits;
        }
    }
    outcomes
}

fn moved_to(at: u32, edits: &[(u32, u32, String)]) -> u32 {
    edits.iter().filter(|(_, end, _)| *end <= at && at > 0).fold(at, |to, (start, end, text)| to + text.len() as u32 - (end - start))
}

pub fn run(options: &Options, lib: &Library) -> ExitCode {
    let mut project = Vec::new();
    walk_files("", &mut project);
    let sources: Vec<(String, String)> = project
        .iter()
        .filter(|p| SOURCES.contains(&extension(p)))
        .filter_map(|p| Some((p.clone(), fs::read_to_string(p).ok()?)))
        .collect();
    let configs = configs(lib);
    if configs.is_empty() && !sources.iter().any(|(_, text)| text.contains(lib.react) || text.contains(lib.styled)) {
        println!("{}", lib.missing);
        return ExitCode::SUCCESS;
    }

    let paths = Paths::load(|path| fs::read_to_string(path).ok());
    let mut converted = Vec::new();
    let mut held = Vec::new();
    let mut partly: Vec<(String, String, Vec<Hold>)> = Vec::new();
    let manifests = project.iter()
        .filter(|file| lib.to_styled && basename(file) == "package.json")
        .filter_map(|file| Some((file.as_str(), fs::read_to_string(file).ok()?)));
    let outcomes = plan_with_packages(&sources, paths.as_ref(), &options.style_prop, lib, manifests);
    for (i, outcome) in outcomes.into_iter().enumerate() {
        let (file, text) = &sources[i];
        if let Some(rewritten) = outcome.rewritten {
            if !outcome.holds.is_empty() {
                partly.push(if options.dry_run {
                    (file.clone(), text.clone(), outcome.holds)
                } else {
                    let holds = outcome.holds.into_iter().map(|hold| Hold { at: moved_to(hold.at, &outcome.moved), ..hold });
                    (outcome.renamed.clone().unwrap_or_else(|| file.clone()), rewritten.clone(), holds.collect())
                });
            }
            converted.push((file, rewritten, outcome.renamed));
        } else if !outcome.holds.is_empty() {
            held.push((file.clone(), text.clone(), outcome.holds));
        }
    }
    for (file, _, renamed) in &converted {
        match renamed {
            Some(renamed) => println!("  {file} → {renamed}"),
            None => println!("  {file}"),
        }
    }
    if options.dry_run {
        println!("\n{} file(s) would be converted.\nRun without --dry-run to apply.", converted.len());
    } else {
        let taken: Vec<&String> = converted.iter().filter_map(|(_, _, renamed)| renamed.as_ref()).filter(|r| fs::metadata(r).is_ok()).collect();
        if !taken.is_empty() {
            for renamed in taken {
                eprintln!("✖ {renamed} exists. Nothing was written.");
            }
            return ExitCode::FAILURE;
        }
        for (file, text, renamed) in &converted {
            let written = match renamed {
                Some(renamed) => fs::write(renamed, text).and_then(|_| fs::remove_file(file)),
                None => fs::write(file, text),
            };
            if let Err(error) = written {
                eprintln!("✖ {file}: {error}");
                return ExitCode::FAILURE;
            }
        }
        println!("\n✔ converted {} file(s).", converted.len());
    }
    if !configs.is_empty() {
        println!("\n{}", lib.leftover);
        for config in &configs {
            println!("  {config}");
        }
    }
    if held.is_empty() && partly.is_empty() {
        return ExitCode::SUCCESS;
    }
    for (title, files) in [
        ("Partly converted — these parts were left as written:", &partly),
        ("Left in place — nothing was written for these files:", &held),
    ] {
        if files.is_empty() {
            continue;
        }
        println!("\n{title}\n");
        for (file, text, holds) in files {
            println!("{file}");
            for hold in holds {
                let (line, column) = position(text, hold.at);
                println!("  {line}:{column}  {}  {}", hold.kind, hold.detail);
            }
        }
    }
    ExitCode::FAILURE
}
