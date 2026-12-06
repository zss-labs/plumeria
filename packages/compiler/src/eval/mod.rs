pub mod consts;
pub mod env;
pub mod functions;

use std::borrow::Cow;

use oxc_ast::ast::*;
use oxc_syntax::operator::{BinaryOperator, LogicalOperator, UnaryOperator};

pub use env::{Env, Layer, Lookup, NOTHING, Single};

use crate::engine::hash::hash_object;
use crate::engine::specificity::{
    InvalidSelector, MAX_SELECTOR_NESTING, find_invalid_selector, strip_selector_comments,
};
use crate::js::number::{number_to_string, to_int32, to_uint32};
use crate::js::{Object, Value};
use crate::style::theme::theme_var_reference;
use crate::syntax::expr::{
    BinOp, E, K, Member, Prop, expression_label, member_prop, root_identifier, unwrap,
};
use crate::syntax::module::plumeria_method;

pub type EvalResult<T> = Result<T, String>;

fn lone_surrogate(text: impl std::fmt::Display) -> String {
    format!(
        "[plumeria] The string \"{text}\" contains a lone surrogate, which CSS cannot represent. Write the complete character instead."
    )
}

pub type ResolveVariable<'r> = &'r dyn Fn(&str) -> Option<Value>;

pub type Replacements = rustc_hash::FxHashMap<(u32, u32), Value>;

fn to_ident(value: &str) -> String {
    value
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .collect()
}

pub fn marker_var(id: &str, pseudo: &str) -> String {
    let mut source = Object::new();
    source.insert(id, Value::str(pseudo));
    let hash = hash_object(&source);
    let head = pseudo.split('(').next().unwrap_or("");
    format!("--{hash}-{id}-{}", to_ident(head))
}

fn is_marker_entry(name: &str, value: &Value, pseudo: &str) -> bool {
    if *value != Value::Num(1.0) {
        return false;
    }
    let Some((_, rest)) = name
        .strip_prefix("--")
        .and_then(|rest| rest.split_once('-'))
    else {
        return false;
    };
    let head = to_ident(pseudo.split('(').next().unwrap_or(""));
    let Some(id) = rest
        .strip_suffix(head.as_str())
        .and_then(|rest| rest.strip_suffix('-'))
    else {
        return false;
    };
    marker_var(id, pseudo) == name
}

pub fn has_important(value: &str) -> bool {
    let is_space = |c: char| matches!(c, ' ' | '\t' | '\n' | '\x0c' | '\r');
    let trimmed = value.trim_end_matches(is_space);
    let Some(split) = trimmed.len().checked_sub("important".len()) else {
        return false;
    };
    trimmed.is_char_boundary(split)
        && trimmed[split..].eq_ignore_ascii_case("important")
        && trimmed[..split].trim_end_matches(is_space).ends_with('!')
}

fn reject_important(key: &str, value: &Value) -> EvalResult<()> {
    match value {
        Value::Str(text) if has_important(text) => Err(format!(
            "[plumeria] !important is not supported: \"{key}: {text}\". Remove it."
        )),
        _ => Ok(()),
    }
}

fn insert_keeping_markers(obj: &mut Object, key: String, value: Value) {
    let merged = match (obj.get(&key), &value) {
        (Some(Value::Obj(existing)), Value::Obj(incoming)) if key.starts_with(':') => {
            let only_markers = !incoming.is_empty()
                && incoming
                    .iter()
                    .all(|(name, value)| is_marker_entry(name, value, &key));
            let mut merged = Object::new();
            for (name, value) in existing.iter() {
                if !incoming.contains_key(name)
                    && (only_markers || is_marker_entry(name, value, &key))
                {
                    merged.insert(name, value.clone());
                }
            }
            if merged.is_empty() {
                None
            } else {
                merged.assign(incoming);
                Some(Value::obj(merged))
            }
        }
        _ => None,
    };
    obj.insert(key, merged.unwrap_or(value));
}

pub fn argument_expr<'b, 'a>(argument: &'b Argument<'a>) -> E<'b, 'a> {
    match argument {
        Argument::SpreadElement(spread) => E::new(&spread.argument),
        other => E::new(other.to_expression()),
    }
}

pub fn property_is_plain(prop: &ObjectProperty) -> bool {
    !prop.method && prop.kind == PropertyKind::Init
}

#[derive(Clone, Copy)]
pub struct Evaluator<'e, 'r> {
    pub env: Env<'e>,
    pub resolve_variable: Option<ResolveVariable<'r>>,
    pub replacements: Option<&'r Replacements>,
}

impl<'e, 'r> Evaluator<'e, 'r> {
    pub fn new(env: Env<'e>) -> Self {
        Evaluator {
            env,
            resolve_variable: None,
            replacements: None,
        }
    }

    pub fn with_resolver(env: Env<'e>, resolve_variable: ResolveVariable<'r>) -> Self {
        Evaluator {
            env,
            resolve_variable: Some(resolve_variable),
            replacements: None,
        }
    }

    pub fn with_replacements(env: Env<'e>, replacements: &'r Replacements) -> Self {
        Evaluator {
            env,
            resolve_variable: None,
            replacements: Some(replacements),
        }
    }

    fn plain(&self) -> Evaluator<'e, 'r> {
        Evaluator {
            env: self.env,
            resolve_variable: None,
            replacements: self.replacements,
        }
    }

    pub fn plain_property_into(
        &self,
        prop: &ObjectPropertyKind,
        obj: &mut Object,
    ) -> EvalResult<()> {
        self.plain().property_into(prop, obj)
    }

    pub fn plain_property_value(&self, value: E) -> EvalResult<Option<Value>> {
        self.plain().property_value(value)
    }

    pub fn object(&self, node: &ObjectExpression) -> EvalResult<Object> {
        self.properties(node.properties.iter())
    }

    pub fn properties<'b, 'a: 'b>(
        &self,
        properties: impl Iterator<Item = &'b ObjectPropertyKind<'a>>,
    ) -> EvalResult<Object> {
        let mut obj = Object::new();
        for prop in properties {
            self.property_into(prop, &mut obj)?;
        }
        Ok(obj)
    }

    pub fn property_into(&self, prop: &ObjectPropertyKind, obj: &mut Object) -> EvalResult<()> {
        match prop {
            ObjectPropertyKind::SpreadProperty(spread) => {
                let argument = E::new(&spread.argument);
                match self.plain().expression(argument)? {
                    Value::Obj(spread_obj) => {
                        for (key, value) in spread_obj.iter() {
                            insert_keeping_markers(obj, key.to_string(), value.clone());
                        }
                    }
                    Value::Null if !matches!(unwrap(argument).kind(), K::Null) => {
                        return Err(format!(
                            "[plumeria] Cannot spread {} at build time. Spread a const object, or pass a runtime value through the function form, css.create({{ name: (value) => ({{ ... }}) }}).",
                            expression_label(argument)
                        ));
                    }
                    _ => {}
                }
                Ok(())
            }
            ObjectPropertyKind::ObjectProperty(prop) => {
                if prop.shorthand {
                    let Expression::Identifier(ident) = &prop.value else {
                        return Ok(());
                    };
                    let key = ident.name.as_str();
                    if let Some(resolve) = self.resolve_variable
                        && let Some(resolved) = resolve(key)
                    {
                        reject_important(key, &resolved)?;
                        obj.insert(key, resolved);
                        return Ok(());
                    }
                    if let Ok(value) = self.expression(E::new(&prop.value)) {
                        reject_important(key, &value)?;
                        obj.insert(key, value);
                    }
                    return Ok(());
                }
                if !property_is_plain(prop) {
                    return Err(format!(
                        "[plumeria] Cannot read the method or accessor \"{}\" at build time. Write it as a plain property.",
                        prop.key
                            .static_name()
                            .map(|name| name.display().to_string())
                            .unwrap_or_default()
                    ));
                }
                let key = self.property_key(&prop.key, prop.computed)?;
                if !key.truthy() {
                    return Ok(());
                }
                let key = key.to_js_string();
                let key = if key.contains("/*") {
                    strip_selector_comments(&key).into_owned()
                } else {
                    key
                };
                if key.starts_with(':') || key.starts_with('[') {
                    match find_invalid_selector(&key) {
                        Some(InvalidSelector::SameName(name)) => {
                            return Err(format!(
                                "[plumeria] \"{name}()\" cannot be nested inside another \"{name}()\": \"{key}\". Rewrite the selector without nesting."
                            ));
                        }
                        Some(InvalidSelector::TooDeep) => {
                            return Err(format!(
                                "[plumeria] Selector nests deeper than {MAX_SELECTOR_NESTING} levels: \"{key}\". Rewrite the selector with fewer levels."
                            ));
                        }
                        Some(InvalidSelector::StrayQuote) => {
                            return Err(format!(
                                "[plumeria] Unexpected quote in selector: \"{key}\". Close the string inside brackets or parentheses, or remove the quote."
                            ));
                        }
                        None => {}
                    }
                }
                if let Some(value) = self.property_value(E::new(&prop.value))? {
                    reject_important(&key, &value)?;
                    insert_keeping_markers(obj, key, value);
                }
                Ok(())
            }
        }
    }

    pub fn property_value(&self, value: E) -> EvalResult<Option<Value>> {
        let val = unwrap(value);
        let statics = self.env.statics;
        match val.kind() {
            K::Ident(_) | K::Member(_) => {
                if let (Some(resolve), true) = (self.resolve_variable, val.is_member())
                    && let Some(root) = root_identifier(val)
                    && let Some(resolved) = resolve(root)
                {
                    let layered = Single {
                        key: root,
                        value: resolved,
                        parent: statics,
                    };
                    return match resolve_static_member(val, &layered) {
                        Some(member) => Ok(Some(member)),
                        None => Err(format!(
                            "[plumeria] Unknown style member: {} does not exist.",
                            expression_label(val)
                        )),
                    };
                }
                if let Some(hash) = self.keyframes_member(val) {
                    return Ok(Some(Value::Str(format!("kf-{hash}"))));
                }
                if let Some(hash) = self.view_transition_member(val) {
                    return Ok(Some(Value::Str(format!("vt-{hash}"))));
                }
                if let Some(hash) = self.position_try_member(val) {
                    return Ok(Some(Value::Str(format!("--pt-{hash}"))));
                }
                if let Some(hash) = self.var_type_member(val) {
                    return Ok(Some(Value::Str(format!("--pr-{hash}"))));
                }
                if let Some(name) = val.ident_name()
                    && let Some(hash) = self.env.create_hashes.lookup(name)
                {
                    return Ok(Some(Value::Str(format!("cr-{hash}"))));
                }
                if let Some(theme) = self.theme_member(val) {
                    return Ok(Some(theme));
                }
                if let Some(value) = self.static_object_member(val) {
                    return Ok(Some(value));
                }
            }
            _ => {}
        }

        match val.kind() {
            K::Str(value) => value
                .value
                .as_str()
                .map(|text| Some(Value::str(text)))
                .ok_or_else(|| lone_surrogate(value.value.display())),
            K::Num(value) => Ok(Some(Value::Num(value.value))),
            K::Bool(value) => Ok(Some(Value::Bool(value))),
            K::Unary(_) => self.plain().expression(val).map(Some),
            K::Object(object) => Ok(Some(Value::obj(self.object(object)?))),
            K::Binary(..) | K::Template(_) => self.plain().expression(val).map(Some),
            K::Member(_) => Ok(resolve_static_member(val, statics)),
            K::Ident(ident) => {
                if let Some(resolve) = self.resolve_variable
                    && let Some(resolved) = resolve(ident.name.as_str())
                {
                    return Ok(Some(resolved));
                }
                Ok(statics.lookup(ident.name.as_str()))
            }
            _ => Ok(None),
        }
    }

    pub fn property_key(&self, key: &PropertyKey, computed: bool) -> EvalResult<Value> {
        if !computed {
            return match key {
                PropertyKey::StaticIdentifier(ident) => Ok(Value::str(ident.name.as_str())),
                PropertyKey::StringLiteral(value) => value
                    .value
                    .as_str()
                    .map(Value::str)
                    .ok_or_else(|| lone_surrogate(value.value.display())),
                PropertyKey::NumericLiteral(value) => {
                    let text = number_to_string(value.value);
                    Err(format!(
                        "[plumeria] The style key {text} is a number. Style keys have to be names — quote it as '{text}' or rename it."
                    ))
                }
                PropertyKey::TemplateLiteral(template) => {
                    self.plain().template(template).map(Value::Str)
                }
                _ => Ok(Value::str("")),
            };
        }
        let Some(expr) = key.as_expression() else {
            return Ok(Value::str(""));
        };
        let expr = E::new(expr);
        match expr.kind() {
            K::Str(value) => {
                return value
                    .value
                    .as_str()
                    .map(Value::str)
                    .ok_or_else(|| lone_surrogate(value.value.display()));
            }
            K::Ident(ident) => {
                if let Some(Value::Str(text)) = self.env.statics.lookup(ident.name.as_str())
                    && !text.is_empty()
                {
                    return Ok(Value::Str(text));
                }
                if let Some(hash) = self.env.var_types.lookup(ident.name.as_str()) {
                    return Ok(Value::Str(format!("--pr-{hash}")));
                }
            }
            _ => {}
        }
        if let K::Call(_) = expr.kind()
            && let Value::Str(text) = self.plain().expression(expr)?
        {
            return Ok(Value::Str(text));
        }
        if let K::Member(_) = expr.kind() {
            if let Some(Value::Str(text)) = resolve_static_member(expr, self.env.statics) {
                return Ok(Value::Str(text));
            }
            if let Some(Value::Str(text)) = self.static_object_member(expr) {
                return Ok(Value::Str(text));
            }
            if let Some(Value::Str(text)) = self.theme_member(expr) {
                return Ok(Value::Str(text));
            }
        }
        match expr.kind() {
            K::Template(template) => self.plain().template(template).map(Value::Str),
            K::Binary(left, op, right) => self.plain().binary(left, op, right),
            _ => Err(format!(
                "[plumeria] Cannot inline the computed key [{}] at build time. Declare it with css.createStatic, such as const breakpoints = css.createStatic({{ sm: '...' }}), and read it as [breakpoints.sm]. A definition in a package needs a plumeria export condition.",
                expression_label(expr)
            )),
        }
    }

    pub fn template(&self, node: &TemplateLiteral) -> EvalResult<String> {
        let mut result = String::new();
        for (index, quasi) in node.quasis.iter().enumerate() {
            match &quasi.value.cooked {
                Some(cooked) if !cooked.is_empty() => result.push_str(
                    cooked
                        .as_str()
                        .ok_or_else(|| lone_surrogate(cooked.display()))?,
                ),
                _ => result.push_str(quasi.value.raw.as_str()),
            }
            if let Some(expr) = node.expressions.get(index) {
                let value = self.expression(E::new(expr))?;
                if matches!(value, Value::Null | Value::Obj(_)) {
                    return Err(format!(
                        "[plumeria] Template value cannot be resolved to a primitive: {} inside ${{}} must resolve to a string or number at build time.",
                        expression_label(E::new(expr))
                    ));
                }
                result.push_str(&value.to_js_string());
            }
        }
        Ok(result)
    }

    pub fn binary(&self, left: E, op: BinOp, right: E) -> EvalResult<Value> {
        let left_value = self.expression(left)?;
        match op {
            BinOp::Logical(LogicalOperator::And) if !left_value.truthy() => return Ok(left_value),
            BinOp::Logical(LogicalOperator::Or) if left_value.truthy() => return Ok(left_value),
            BinOp::Logical(LogicalOperator::Coalesce) if left_value != Value::Null => {
                return Ok(left_value);
            }
            _ => {}
        }
        let right_value = self.expression(right)?;
        if let BinOp::Logical(_) = op {
            return Ok(right_value);
        }
        let BinOp::Binary(operator) = op else {
            unreachable!()
        };
        if let (Value::Num(l), Value::Num(r)) = (&left_value, &right_value) {
            let (l, r) = (*l, *r);
            let result = match operator {
                BinaryOperator::Addition => Some(l + r),
                BinaryOperator::Subtraction => Some(l - r),
                BinaryOperator::Multiplication => Some(l * r),
                BinaryOperator::Division => Some(l / r),
                BinaryOperator::Remainder => Some(l % r),
                BinaryOperator::Exponential => Some(js_pow(l, r)),
                BinaryOperator::BitwiseAnd => Some((to_int32(l) & to_int32(r)) as f64),
                BinaryOperator::ShiftLeft => {
                    Some(to_int32(l).wrapping_shl(to_uint32(r) & 31) as f64)
                }
                BinaryOperator::ShiftRight => {
                    Some(to_int32(l).wrapping_shr(to_uint32(r) & 31) as f64)
                }
                BinaryOperator::ShiftRightZeroFill => {
                    Some(to_uint32(l).wrapping_shr(to_uint32(r) & 31) as f64)
                }
                BinaryOperator::BitwiseXOR => Some((to_int32(l) ^ to_int32(r)) as f64),
                BinaryOperator::BitwiseOR => Some((to_int32(l) | to_int32(r)) as f64),
                _ => None,
            };
            if let Some(result) = result {
                return Ok(Value::Num(result));
            }
        }
        if operator == BinaryOperator::Addition
            && !matches!(left_value, Value::Null | Value::Obj(_))
            && !matches!(right_value, Value::Null | Value::Obj(_))
        {
            return Ok(Value::Str(format!(
                "{}{}",
                left_value.to_js_string(),
                right_value.to_js_string()
            )));
        }
        let arithmetic = matches!(
            operator,
            BinaryOperator::Addition
                | BinaryOperator::Subtraction
                | BinaryOperator::Multiplication
                | BinaryOperator::Division
                | BinaryOperator::Remainder
                | BinaryOperator::Exponential
                | BinaryOperator::BitwiseAnd
                | BinaryOperator::ShiftLeft
                | BinaryOperator::ShiftRight
                | BinaryOperator::ShiftRightZeroFill
                | BinaryOperator::BitwiseXOR
                | BinaryOperator::BitwiseOR
        );
        if arithmetic {
            let expected = if operator == BinaryOperator::Addition {
                "non-null primitive"
            } else {
                "numeric"
            };
            let type_of = |value: &Value| {
                if *value == Value::Null {
                    "null"
                } else {
                    value.type_of()
                }
            };
            return Err(format!(
                "[plumeria] Binary operator {} requires {expected} operands; received {} and {}.",
                operator.as_str(),
                type_of(&left_value),
                type_of(&right_value)
            ));
        }
        Err(format!(
            "[plumeria] Unsupported binary operator: {}. Use arithmetic, bitwise, &&, ||, or ?? operators, which can be resolved at build time.",
            operator.as_str()
        ))
    }

    fn call(&self, call: &CallExpression) -> EvalResult<Value> {
        let method = self
            .env
            .aliases
            .and_then(|aliases| plumeria_method(&call.callee, aliases));
        let Some(method) = method else {
            return Ok(Value::Null);
        };
        if (method == "marker" || method == "extended") && call.arguments.len() >= 2 {
            let statics_only = Evaluator::new(Env::statics_only(self.env.statics));
            let id = statics_only.expression(argument_expr(&call.arguments[0]))?;
            let pseudo = statics_only.expression(argument_expr(&call.arguments[1]))?;
            if let (Value::Str(id), Value::Str(pseudo)) = (&id, &pseudo) {
                if !id
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'-' | b'_'))
                {
                    return Err(format!(
                        "[plumeria] css.{method}() id {id:?} can only contain letters, digits, \"-\" and \"_\"."
                    ));
                }
                let var_name = marker_var(id, pseudo);
                if method == "marker" {
                    let mut inner = Object::new();
                    inner.insert(var_name, Value::Num(1.0));
                    let mut outer = Object::new();
                    outer.insert(pseudo.clone(), Value::obj(inner));
                    return Ok(Value::obj(outer));
                }
                return Ok(Value::Str(format!("@container style({var_name}: 1)")));
            }
        }
        Ok(Value::Null)
    }

    pub fn expression(&self, node: E) -> EvalResult<Value> {
        let node = unwrap(node);
        if let Some(replacements) = self.replacements {
            let span = node.span();
            if let Some(value) = replacements.get(&(span.start, span.end)) {
                return Ok(value.clone());
            }
        }
        match node.kind() {
            K::Call(call) => self.call(call),
            K::Str(value) => value
                .value
                .as_str()
                .map(Value::str)
                .ok_or_else(|| lone_surrogate(value.value.display())),
            K::Num(value) => Ok(Value::Num(value.value)),
            K::Bool(value) => Ok(Value::Bool(value)),
            K::Null => Ok(Value::Null),
            K::Ident(ident) => {
                let name = ident.name.as_str();
                if let Some(value) = self.env.statics.lookup(name) {
                    return Ok(value);
                }
                if let Some(hash) = self.env.keyframes.lookup(name) {
                    return Ok(Value::Str(format!("kf-{hash}")));
                }
                if let Some(hash) = self.env.view_transitions.lookup(name) {
                    return Ok(Value::Str(format!("vt-{hash}")));
                }
                if let Some(hash) = self.env.position_tries.lookup(name) {
                    return Ok(Value::Str(format!("--pt-{hash}")));
                }
                if let Some(hash) = self.env.var_types.lookup(name) {
                    return Ok(Value::Str(format!("--pr-{hash}")));
                }
                if let Some(hash) = self.env.static_hashes.lookup(name)
                    && let Some(object) = self.env.static_objects.lookup(&hash)
                {
                    return Ok(object);
                }
                Err(format!(
                    "[plumeria] Cannot resolve static value: {name}. It must be a const holding a string or number, declared in this file or imported from a module plumeria can read."
                ))
            }
            K::Member(_) => {
                if let Some(value) = resolve_static_member(node, self.env.statics) {
                    return Ok(value);
                }
                if let Some(value) = self.theme_member(node) {
                    return Ok(value);
                }
                if let Some(value) = self.static_object_member(node) {
                    return Ok(value);
                }
                Err(format!(
                    "[plumeria] Cannot resolve static member expression: {}. Its object must be a const or a value created by css.createStatic or css.createTheme.",
                    expression_label(node)
                ))
            }
            K::Binary(left, op, right) => self.binary(left, op, right),
            K::Template(template) => self.template(template).map(Value::Str),
            K::Unary(unary) => {
                let value = self.expression(E::new(&unary.argument))?;
                if unary.operator == UnaryOperator::LogicalNot {
                    return Ok(Value::Bool(!value.truthy()));
                }
                if let Value::Num(number) = value {
                    match unary.operator {
                        UnaryOperator::UnaryNegation => return Ok(Value::Num(-number)),
                        UnaryOperator::UnaryPlus => return Ok(Value::Num(number)),
                        UnaryOperator::BitwiseNot => {
                            return Ok(Value::Num(!to_int32(number) as f64));
                        }
                        _ => {}
                    }
                }
                Err(format!(
                    "[plumeria] Unsupported unary operand for {}: {} must resolve to a number at build time.",
                    unary.operator.as_str(),
                    expression_label(E::new(&unary.argument))
                ))
            }
            K::Paren(paren) => self.expression(E::new(&paren.expression)),
            _ => Err(format!(
                "[plumeria] Unsupported expression type: {}. Style values must be literals, consts, or arithmetic and template expressions of them.",
                expression_label(node)
            )),
        }
    }

    fn keyframes_member(&self, node: E) -> Option<String> {
        match node.kind() {
            K::Ident(ident) => self.env.keyframes.lookup(ident.name.as_str()),
            K::Member(_) => node
                .object()?
                .ident_name()
                .and_then(|name| self.env.keyframes.lookup(name)),
            _ => None,
        }
    }

    fn position_try_member(&self, node: E) -> Option<String> {
        self.env.position_tries.lookup(node.ident_name()?)
    }

    fn var_type_member(&self, node: E) -> Option<String> {
        self.env.var_types.lookup(node.ident_name()?)
    }

    fn view_transition_member(&self, node: E) -> Option<String> {
        match node.kind() {
            K::Ident(ident) => self.env.view_transitions.lookup(ident.name.as_str()),
            K::Member(_) => node
                .object()?
                .ident_name()
                .and_then(|name| self.env.view_transitions.lookup(name)),
            _ => None,
        }
    }

    pub fn theme_member(&self, node: E) -> Option<Value> {
        let object_name = node.object()?.ident_name()?;
        let hash = self.env.theme_hashes.lookup(object_name)?;
        if hash.is_empty() {
            return None;
        }
        let theme = self.env.theme_objects.lookup(&hash)?;
        let theme = theme.as_obj()?;
        let key = member_key(node.member()?, self.env.statics)?;
        let value = theme.get(key.as_ref())?;
        Some(Value::Str(theme_var_reference(&hash, &key, value)))
    }

    pub fn static_object_member(&self, node: E) -> Option<Value> {
        let object_name = node.object()?.ident_name()?;
        let hash = self.env.static_hashes.lookup(object_name)?;
        if hash.is_empty() {
            return None;
        }
        let object = self.env.static_objects.lookup(&hash)?;
        let object = object.as_obj()?;
        let key = member_key(node.member()?, self.env.statics)?;
        object.get(key.as_ref()).cloned()
    }
}

fn member_key<'b>(member: Member<'b, '_>, statics: &dyn Lookup<Value>) -> Option<Cow<'b, str>> {
    match member_prop(member) {
        Prop::Name(name) => Some(Cow::Borrowed(name)),
        Prop::Computed(expr) => match unwrap(expr).kind() {
            K::Str(value) => value.value.as_str().map(Cow::Borrowed),
            K::Num(value) => Some(Cow::Owned(number_to_string(value.value))),
            K::Ident(ident) => match statics.lookup(ident.name.as_str()) {
                Some(Value::Str(text)) => Some(Cow::Owned(text)),
                Some(Value::Num(number)) => Some(Cow::Owned(number_to_string(number))),
                _ => None,
            },
            _ => None,
        },
        Prop::Private => None,
    }
}

fn js_pow(base: f64, exponent: f64) -> f64 {
    if exponent.is_nan() || ((base == 1.0 || base == -1.0) && exponent.is_infinite()) {
        return f64::NAN;
    }
    base.powf(exponent)
}

pub fn resolve_static_member(node: E, statics: &dyn Lookup<Value>) -> Option<Value> {
    let mut keys: Vec<Cow<'_, str>> = Vec::new();
    let mut current = node;
    while let K::Member(member) = current.kind() {
        keys.push(member_key(member, statics)?);
        current = unwrap(current.member_object(member));
    }
    let root = current.ident_name()?;
    let mut value = statics.lookup(root)?;
    for key in keys.iter().rev() {
        let next = match &value {
            Value::Obj(object) => object.get(key.as_ref()).cloned(),
            _ => None,
        };
        value = next?;
    }
    Some(value)
}

pub fn resolve_theme_selector(node: E, env: Env) -> String {
    let limited = Env {
        aliases: env.aliases,
        statics: env.statics,
        keyframes: &NOTHING,
        view_transitions: &NOTHING,
        position_tries: &NOTHING,
        var_types: &NOTHING,
        theme_hashes: &NOTHING,
        theme_objects: &NOTHING,
        create_hashes: &NOTHING,
        static_hashes: env.static_hashes,
        static_objects: env.static_objects,
    };
    match Evaluator::new(limited).expression(node) {
        Ok(Value::Str(text)) => text,
        _ => String::new(),
    }
}
