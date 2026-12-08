use oxc_ast::ast::*;
use oxc_ast_visit::{Visit, walk};
use oxc_span::GetSpan;

pub struct AnyIdentifier<'f> {
    pub test: &'f dyn Fn(&str) -> bool,
    pub found: bool,
}

impl<'a> Visit<'a> for AnyIdentifier<'_> {
    fn visit_identifier_reference(&mut self, it: &IdentifierReference<'a>) {
        if !self.found && (self.test)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_identifier_name(&mut self, it: &IdentifierName<'a>) {
        if !self.found && (self.test)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_binding_identifier(&mut self, it: &BindingIdentifier<'a>) {
        if !self.found && (self.test)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_label_identifier(&mut self, it: &LabelIdentifier<'a>) {
        if !self.found && (self.test)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_jsx_identifier(&mut self, it: &JSXIdentifier<'a>) {
        if !self.found && (self.test)(it.name.as_str()) {
            self.found = true;
        }
    }
}

pub fn expression_has_identifier(expr: &Expression, test: &dyn Fn(&str) -> bool) -> bool {
    let mut visitor = AnyIdentifier { test, found: false };
    visitor.visit_expression(expr);
    visitor.found
}

pub struct ReadsNames<'f> {
    pub names: &'f dyn Fn(&str) -> bool,
    pub found: bool,
}

impl<'a> Visit<'a> for ReadsNames<'_> {
    fn visit_identifier_reference(&mut self, it: &IdentifierReference<'a>) {
        if (self.names)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_binding_identifier(&mut self, it: &BindingIdentifier<'a>) {
        if (self.names)(it.name.as_str()) {
            self.found = true;
        }
    }

    fn visit_object_property(&mut self, it: &ObjectProperty<'a>) {
        if it.shorthand {
            if (self.names)(match &it.key {
                PropertyKey::StaticIdentifier(ident) => ident.name.as_str(),
                _ => "",
            }) {
                self.found = true;
            }
            return;
        }
        self.visit_expression(&it.value);
    }

    fn visit_static_member_expression(&mut self, it: &StaticMemberExpression<'a>) {
        self.visit_expression(&it.object);
    }

    fn visit_ts_type_annotation(&mut self, _it: &TSTypeAnnotation<'a>) {}

    fn visit_ts_type_parameter_instantiation(&mut self, _it: &TSTypeParameterInstantiation<'a>) {}

    fn visit_ts_type_parameter_declaration(&mut self, _it: &TSTypeParameterDeclaration<'a>) {}
}

pub fn reads_names_expr(expr: &Expression, names: &dyn Fn(&str) -> bool) -> bool {
    let mut visitor = ReadsNames {
        names,
        found: false,
    };
    visitor.visit_expression(expr);
    visitor.found
}

pub fn reads_names_property(prop: &ObjectPropertyKind, names: &dyn Fn(&str) -> bool) -> bool {
    let mut visitor = ReadsNames {
        names,
        found: false,
    };
    match prop {
        ObjectPropertyKind::ObjectProperty(prop) => visitor.visit_object_property(prop),
        ObjectPropertyKind::SpreadProperty(spread) => visitor.visit_expression(&spread.argument),
    }
    visitor.found
}

pub fn jsx_openings<'b, 'a>(program: &'b Program<'a>) -> Vec<&'b JSXOpeningElement<'a>> {
    struct Collect<'b, 'a> {
        found: Vec<*const JSXOpeningElement<'a>>,
        _marker: std::marker::PhantomData<&'b ()>,
    }
    impl<'b, 'a> Visit<'a> for Collect<'b, 'a> {
        fn visit_jsx_opening_element(&mut self, it: &JSXOpeningElement<'a>) {
            self.found.push(it as *const _);
            walk::walk_jsx_opening_element(self, it);
        }
    }
    let mut collect = Collect {
        found: Vec::new(),
        _marker: std::marker::PhantomData,
    };
    collect.visit_program(program);
    collect
        .found
        .into_iter()
        .map(|ptr| unsafe { &*ptr })
        .collect()
}

pub fn renders_style(function: &Expression) -> bool {
    struct Renders {
        found: bool,
    }
    impl<'a> Visit<'a> for Renders {
        fn visit_jsx_element(&mut self, _: &JSXElement<'a>) {
            self.found = true;
        }
        fn visit_jsx_fragment(&mut self, _: &JSXFragment<'a>) {
            self.found = true;
        }
        fn visit_call_expression(&mut self, it: &CallExpression<'a>) {
            let applies = match &it.callee {
                Expression::Identifier(ident) => ident.name == "use",
                Expression::StaticMemberExpression(member) => member.property.name == "use",
                _ => false,
            };
            if applies {
                self.found = true;
            } else {
                walk::walk_call_expression(self, it);
            }
        }
    }
    let mut renders = Renders { found: false };
    renders.visit_expression(function);
    renders.found
}

pub fn stable_guards(
    program: &Program,
    spans: &rustc_hash::FxHashSet<(u32, u32)>,
) -> rustc_hash::FxHashMap<(u32, u32), (String, bool)> {
    struct Scan<'s> {
        spans: &'s rustc_hash::FxHashSet<(u32, u32)>,
        scoping: &'s oxc_semantic::Scoping,
        guards: rustc_hash::FxHashMap<(u32, u32), (String, bool)>,
    }
    impl Scan<'_> {
        fn guard_of(&self, expr: &Expression) -> Option<(String, bool)> {
            match expr {
                Expression::Identifier(ident) => {
                    let symbol = self
                        .scoping
                        .get_reference(ident.reference_id.get()?)
                        .symbol_id()?;
                    let stable = !self.scoping.symbol_flags(symbol).is_import()
                        && !self.scoping.symbol_is_mutated(symbol);
                    stable.then(|| (ident.name.to_string(), false))
                }
                Expression::ParenthesizedExpression(paren) => self.guard_of(&paren.expression),
                Expression::UnaryExpression(unary)
                    if unary.operator == UnaryOperator::LogicalNot =>
                {
                    self.guard_of(&unary.argument)
                        .map(|(name, negated)| (name, !negated))
                }
                _ => None,
            }
        }
    }
    impl<'a> Visit<'a> for Scan<'_> {
        fn visit_expression(&mut self, it: &Expression<'a>) {
            let span = (it.span().start, it.span().end);
            if self.spans.contains(&span)
                && let Some(guard) = self.guard_of(it)
            {
                self.guards.insert(span, guard);
            }
            walk::walk_expression(self, it);
        }
    }
    let semantic = oxc_semantic::SemanticBuilder::new().build(program).semantic;
    let mut scan = Scan {
        spans,
        scoping: semantic.scoping(),
        guards: rustc_hash::FxHashMap::default(),
    };
    scan.visit_program(program);
    scan.guards
}

pub fn const_aliases<'b, 'a>(
    program: &'b Program<'a>,
) -> rustc_hash::FxHashMap<&'b str, (&'b BindingIdentifier<'a>, &'b Expression<'a>)> {
    crate::eval::consts::top_level_variable_declarations(program)
        .filter(|declaration| declaration.kind == VariableDeclarationKind::Const)
        .flat_map(|declaration| &declaration.declarations)
        .filter_map(|declarator| {
            let BindingPattern::BindingIdentifier(id) = &declarator.id else {
                return None;
            };
            Some((id.name.as_str(), (&**id, declarator.init.as_ref()?)))
        })
        .collect()
}

pub fn any_identifier_reference(
    expr: &Expression,
    test: &dyn Fn(&IdentifierReference) -> bool,
) -> bool {
    struct Any<'f> {
        test: &'f dyn Fn(&IdentifierReference) -> bool,
        found: bool,
    }
    impl<'a> Visit<'a> for Any<'_> {
        fn visit_identifier_reference(&mut self, it: &IdentifierReference<'a>) {
            if !self.found && (self.test)(it) {
                self.found = true;
            }
        }
    }
    let mut any = Any { test, found: false };
    any.visit_expression(expr);
    any.found
}
