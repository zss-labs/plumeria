use rustc_hash::FxHashMap;

use crate::consumer::{mentions, scan, Sheet};
use crate::resolve::Paths;
use crate::stylesheet::{convert, Converted};
use crate::{apply, target_of};

fn kinds(converted: &Converted) -> Vec<&'static str> {
    converted.reports.iter().map(|r| r.kind).collect()
}

fn sheet(path: &str, css: &str) -> Sheet {
    Sheet { path: path.to_string(), target: target_of(path), converted: convert(css) }
}

struct Run {
    output: String,
    holds: Vec<&'static str>,
}

fn run_with(code: &str, sheets: &[Sheet], paths: Option<&Paths>) -> Run {
    let exists = |p: &str| sheets.iter().any(|s| s.path == p);
    let outcome = scan("src/App.tsx", code, sheets, paths, &exists, "sx");
    Run {
        output: apply(code, &outcome.edits),
        holds: outcome.holds.iter().filter(|h| h.blocking).map(|h| h.kind).collect(),
    }
}

fn run(code: &str, css: &str) -> Run {
    run_with(code, &[sheet("src/Card.module.css", css)], None)
}

fn converted(code: &str, css: &str) -> String {
    let result = run(code, css);
    assert!(result.holds.is_empty(), "unexpected holds {:?}", result.holds);
    result.output
}

const IMPORT: &str = "import s from './Card.module.css';\n";
const HEAD: &str = "import { styles } from './Card.styles';\n";

#[test]
fn converts_a_flat_class() {
    let out = convert(".card { padding: 16px; color: red }");
    assert!(out.code.contains("card: {"));
    assert!(out.code.contains("padding: 16,"));
    assert!(out.code.contains("color: 'red',"));
    assert_eq!(out.names.get("card").map(String::as_str), Some("card"));
    assert!(out.reports.is_empty());
}

#[test]
fn writes_keyframes_as_a_binding() {
    let out = convert(
        "@keyframes pulse-soft { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }
         .badge { animation-name: pulse-soft; animation-duration: 2s }",
    );
    assert!(out.code.contains("const pulseSoft = css.keyframes({"));
    assert!(out.code.contains("'0%, 100%': {"));
    assert!(out.code.contains("animationName: pulseSoft,"));
    assert!(out.code.contains("animationDuration: '2s',"));
    assert!(out.reports.is_empty());
}

#[test]
fn splits_an_animation_shorthand() {
    let out = convert(
        "@keyframes spin { from { rotate: 0deg } to { rotate: 360deg } }
         .icon { animation: spin 1s 200ms linear infinite both }",
    );
    for expected in [
        "animationName: spin,",
        "animationDuration: '1s',",
        "animationDelay: '200ms',",
        "animationTimingFunction: 'linear',",
        "animationIterationCount: 'infinite',",
        "animationFillMode: 'both',",
    ] {
        assert!(out.code.contains(expected), "{expected}\n{}", out.code);
    }
}

#[test]
fn leaves_an_animation_naming_nothing_local() {
    let out = convert(".icon { animation: fade-in 1s; animation-name: fade-out }");
    assert!(out.code.contains("animation: 'fade-in 1s',"));
    assert!(out.code.contains("animationName: 'fade-out',"));
    assert!(out.reports.is_empty());
}

#[test]
fn reports_an_animation_list_it_cannot_split() {
    let out = convert("@keyframes spin { from { rotate: 0deg } } .icon { animation: spin 1s, fade-in 2s }");
    assert!(kinds(&out).contains(&"unsupported-animation"));
    assert!(out.blocked());
}

#[test]
fn notes_unused_keyframes_without_holding() {
    let out = convert("@keyframes spin { from { rotate: 0deg } } .icon { color: red }");
    assert!(!out.code.contains("css.keyframes"));
    assert_eq!(kinds(&out), ["unused-keyframes"]);
    assert!(!out.blocked());
}

#[test]
fn normalises_names_and_values() {
    let out = convert(".card-title { font-size: 12px; --card-gap: 2px; -webkit-line-clamp: 2; margin: -1.5px; opacity: .5 }");
    for expected in ["cardTitle: {", "fontSize: 12,", "'--card-gap': 2,", "WebkitLineClamp: 2,", "margin: -1.5,", "opacity: 0.5,"] {
        assert!(out.code.contains(expected), "{expected}\n{}", out.code);
    }
    assert_eq!(out.names.get("card-title").map(String::as_str), Some("cardTitle"));
}

#[test]
fn escapes_quotes_in_values() {
    let out = convert(".a::before { content: 'it\\'s' }");
    assert!(out.code.contains(r"content: '\'it\\\'s\'',"), "{}", out.code);
}

#[test]
fn nests_pseudo_classes_and_at_rules() {
    let out = convert(".card:hover { color: teal } .card:hover { padding: 2px } @media (min-width: 600px) { .card { padding: 24px } }");
    assert_eq!(out.code.matches("':hover': {").count(), 1);
    assert!(out.code.contains("'@media (min-width: 600px)': {"));
}

#[test]
fn pairs_descendants_into_marker_and_extended() {
    let out = convert(".card .a { color: red } .card .b { color: blue }");
    assert_eq!(out.code.matches("...css.marker('card', ':defined'),").count(), 1);
    assert!(out.code.contains("[css.extended('card', ':defined')]: {"));
    let hover = convert(".card:hover .title { color: red }");
    assert!(hover.code.contains("...css.marker('card', ':hover'),"));
}

#[test]
fn gates_a_marker_chain() {
    let out = convert(".card .body .note { color: red }");
    assert!(out.reports.is_empty());
    assert!(out.code.contains("...css.marker('body', ':defined'),"));
    assert!(out.code.contains("[css.extended('body', ':defined')]: {"));
}

#[test]
fn gives_tags_their_own_keys() {
    let out = convert(".card h2 { color: red } .card > h2 { font-weight: bold }");
    let keys: Vec<_> = out.tags.iter().map(|t| (t.key.as_str(), t.direct)).collect();
    assert_eq!(keys, [("cardH2", false), ("cardChildH2", true)]);
    assert!(out.reports.is_empty());
}

#[test]
fn refuses_what_it_cannot_carry() {
    for (css, kind) in [
        (".item + .item { margin: 1px }", "sibling-combinator"),
        (".card ~ h2 { margin: 1px }", "sibling-combinator"),
        ("h2 { color: red }", "unsupported-selector"),
        ("#card { color: red }", "unsupported-selector"),
        (":hover { color: red }", "unsupported-selector"),
        ("div.card { color: red }", "unsupported-selector"),
        (":global() .card { color: red }", "global"),
        (".card { color: red; @media (width > 1px) { color: blue } }", "nested-rule"),
        (".card { color: red; &:hover { color: blue } }", "nested-rule"),
        (".card { composes: base from './shared.css' }", "composes-external"),
        ("@font-face { font-family: X }", "unsupported-at-rule"),
        (".card-title { color: red } .cardTitle { color: blue }", "key-collision"),
        (".card h2 { color: red } .card-h2 { color: blue }", "key-collision"),
        (".a { color: red } .b { color: blue } .a { padding: 1px }", "split-order"),
        ("@media print { .a { color: black } } .a { color: blue }", "rank-order"),
        (".a { padding-top: 1px; padding: 2px }", "rank-order"),
    ] {
        let out = convert(css);
        assert!(kinds(&out).contains(&kind), "{css}: {:?}", kinds(&out));
        assert!(out.blocked(), "{css}");
    }
}

#[test]
fn accepts_what_settles() {
    for css in [
        ".a { color: red } .b { margin: 1px } .a { padding: 1px }",
        ".a { color: red } @media print { .b { color: blue } } .a { padding: 1px }",
        ".a { color: blue } @media print { .a { color: black } }",
        "@media print { .a { color: black } } .b { color: blue }",
        ".card { padding: 1px } .card.active { color: red }",
    ] {
        let out = convert(css);
        assert!(out.reports.is_empty(), "{css}: {:?}", kinds(&out));
    }
}

#[test]
fn keeps_a_compound_class_off_names_without_its_own_rule() {
    let out = convert(".card.active { color: red }");
    assert!(out.names.contains_key("active"));
    assert!(!out.names.contains_key("card"));
}

#[test]
fn wraps_attributes_and_global_ancestors() {
    let out = convert(".card[data-open='true'] { display: block } :global(.dark) .card { background: black }");
    assert!(out.reports.is_empty(), "{:?}", kinds(&out));
    assert!(out.code.contains("':is([data-open=\"true\"])': {"), "{}", out.code);
    assert!(out.code.contains("':is(.dark *)': {"), "{}", out.code);
}

#[test]
fn reads_undeclared_custom_properties_as_a_function_style() {
    let out = convert(".size { width: var(--styles-size-width); color: var(--styles-size-tone) }");
    assert_eq!(out.functions.get("size").unwrap(), &["--styles-size-width", "--styles-size-tone"]);
    assert!(out.code.contains("size: (width: string | number, tone: string | number) => ({"), "{}", out.code);
    assert!(out.code.contains("    width,\n"));
    assert!(out.code.contains("color: tone,"));
    let declared = convert(".root { --styles-root-gap: 4px } .size { gap: var(--styles-root-gap); color: var(--x5w827vw-size-tone) }");
    assert!(declared.functions.is_empty());
}

#[test]
fn records_order_and_writes() {
    let out = convert(".a { color: red } .b { color: blue } .c { color: teal }");
    let order: FxHashMap<&str, usize> = out.order.iter().map(|(k, v)| (k.as_str(), *v)).collect();
    assert_eq!((order["a"], order["b"], order["c"]), (0, 1, 2));
    let writes = convert("@media print { .a { color: black } } .b:hover { padding: 1px }");
    let a = &writes.writes["a"][0];
    let b = &writes.writes["b"][0];
    assert_eq!((a.property.as_str(), a.suffix.as_str(), a.place), ("color", "", 0));
    assert_eq!((b.property.as_str(), b.suffix.as_str(), b.place), ("padding", ":hover", 1));
    assert!(a.rank > crate::cascade::rank("color", false));
}

#[test]
fn rewrites_a_single_class() {
    let out = converted(&format!("{IMPORT}<div className={{s.card}} />;"), ".card { color: red }");
    assert_eq!(out, format!("{HEAD}<div sx={{styles.card}} />;"));
}

#[test]
fn reads_a_string_key_through_its_camel_key() {
    let out = converted(&format!("{IMPORT}<div className={{s['card-title']}} />;"), ".card-title { color: red }");
    assert!(out.ends_with("<div sx={styles.cardTitle} />;"), "{out}");
}

#[test]
fn keeps_an_existing_core_import() {
    let code = format!("import '@plumeria/core';\n{IMPORT}<div className={{s.card}} />;");
    let out = converted(&code, ".card { color: red }");
    assert_eq!(out, format!("import '@plumeria/core';\nimport {{ styles }} from './Card.styles';\n<div sx={{styles.card}} />;"));
}

#[test]
fn expands_composes_in_stylesheet_order() {
    let css = ".base { font-size: 12px } .card { composes: base; padding: 1px }";
    let out = converted(&format!("{IMPORT}<div className={{s.card}} />;"), css);
    assert!(out.ends_with("<div sx={[styles.base, styles.card]} />;"), "{out}");
}

#[test]
fn writes_class_lists_in_stylesheet_order() {
    let css = ".a { color: red } .b { color: blue }";
    for code in [
        "<div className={[s.b, s.a].join(' ')} />;",
        "<div className={`${s.b} ${s.a}`} />;",
    ] {
        let out = converted(&format!("{IMPORT}{code}"), css);
        assert!(out.ends_with("<div sx={[styles.a, styles.b]} />;"), "{out}");
    }
}

#[test]
fn keeps_conditions_in_place() {
    let css = ".a { color: red } .b { margin: 1px }";
    let out = converted(&format!("{IMPORT}<div className={{[s.a, on && s.b].filter(Boolean).join(' ')}} />;"), css);
    assert!(out.ends_with("<div sx={[styles.a, on && styles.b]} />;"), "{out}");
    let lone = converted(&format!("{IMPORT}<div className={{(on && s.b) || undefined}} />;"), css);
    assert!(lone.ends_with("<div sx={on && styles.b} />;"), "{lone}");
    let ternary = converted(&format!("{IMPORT}<div className={{on ? s.a : s.b}} />;"), css);
    assert!(ternary.ends_with("<div sx={on ? styles.a : styles.b} />;"), "{ternary}");
}

#[test]
fn holds_other_class_names_beside_a_style() {
    let css = ".base { color: red }";
    for code in [
        "<div className={[props.className, s.base].filter(Boolean).join(' ')} />;",
        "<div className={`${s.base} active`} />;",
    ] {
        let result = run(&format!("{IMPORT}{code}"), css);
        assert_eq!(result.holds, ["class-name-mixed"], "{code}");
    }
}

#[test]
fn puts_a_component_class_on_the_style_prop() {
    let out = converted(&format!("{IMPORT}<Chevron className={{s.card}} />;"), ".card { color: red }");
    assert!(out.ends_with("<Chevron sx={styles.card} />;"), "{out}");
}

#[test]
fn reads_a_value_back_through_css_use() {
    let out = converted(&format!("{IMPORT}const c = s.card;"), ".card { color: red }");
    assert_eq!(out, "import * as css from '@plumeria/core';\nimport { styles } from './Card.styles';\nconst c = css.use(styles.card);");
}

#[test]
fn leaves_a_shadowing_binding_alone() {
    let code = format!("{IMPORT}function F() {{ const s = {{ card: 1 }}; return s.card; }}\n<div className={{s.card}} />;");
    let out = converted(&code, ".card { color: red }");
    assert!(out.contains("const s = { card: 1 }; return s.card;"), "{out}");
    assert!(out.ends_with("<div sx={styles.card} />;"), "{out}");
}

#[test]
fn keeps_names_when_two_stylesheets_meet() {
    let sheets = [sheet("src/A.module.css", ".x { color: red }"), sheet("src/B.module.css", ".y { margin: 1px }")];
    let code = "import a from './A.module.css';\nimport b from './B.module.css';\n<div className={`${a.x} ${b.y}`} />;";
    let result = run_with(code, &sheets, None);
    assert!(result.holds.is_empty(), "{:?}", result.holds);
    assert_eq!(
        result.output,
        "import { styles as a } from './A.styles';\nimport { styles as b } from './B.styles';\n<div sx={[a.x, b.y]} />;"
    );
}

#[test]
fn calls_a_function_style_with_the_inline_variables() {
    let css = ".size { width: var(--styles-size-width) }";
    let code = format!("{IMPORT}<div className={{s.size}} style={{{{ ['--styles-size-width' as string]: typeof w === 'number' ? `${{w}}px` : w }}}} />;");
    let out = converted(&code, css);
    assert!(out.ends_with("<div sx={styles.size(w)} />;"), "{out}");
    let kept = converted(&format!("{IMPORT}<div className={{s.size}} style={{{{ '--styles-size-width': w, color }}}} />;"), css);
    assert!(kept.ends_with("<div sx={styles.size(w)} style={{ color }} />;"), "{kept}");
}

#[test]
fn carries_tag_rules_onto_visible_markup() {
    let css = ".card { padding: 1px } .card h2 { font-size: 20px } .card > p { margin: 0 }";
    let code = format!("{IMPORT}<div className={{s.card}}><h2>a</h2><section><h2>b</h2><p>c</p></section><p>d</p></div>;");
    let out = converted(&code, css);
    assert!(out.contains("<h2 sx={styles.cardH2}>a</h2>"), "{out}");
    assert!(out.contains("<h2 sx={styles.cardH2}>b</h2><p>c</p>"), "{out}");
    assert!(out.contains("<p sx={styles.cardChildP}>d</p>"), "{out}");
}

#[test]
fn writes_a_tag_rule_into_an_existing_style_prop() {
    let css = ".card { padding: 1px } .card h2 { font-size: 20px }";
    for (held, expected) in [
        ("{[]}", "{[styles.cardH2]}"),
        ("{own}", "{[styles.cardH2, own]}"),
        ("{[variants[i]]}", "{[styles.cardH2, variants[i]]}"),
    ] {
        let out = converted(&format!("{IMPORT}<div className={{s.card}}><h2 sx={held}>t</h2></div>;"), css);
        assert!(out.contains(&format!("<h2 sx={expected}>t</h2>")), "{out}");
    }
}

#[test]
fn holds_what_it_cannot_answer_for() {
    let css = ".card { color: red } .card h2 { margin: 0 }";
    for (code, kind) in [
        ("<div className={s[key]} />;", "dynamic-access"),
        ("const all = s;", "dynamic-access"),
        ("<div className={s.unknown} />;", "missing"),
        ("<div className={on && s.card}><h2 /></div>;", "conditional-tag"),
        ("<div className={s.card} sx={base} />;", "style-prop-present"),
    ] {
        let result = run(&format!("{IMPORT}{code}"), css);
        assert!(result.holds.contains(&kind), "{code}: {:?}", result.holds);
    }
}

#[test]
fn holds_imports_it_cannot_rewrite() {
    let css = ".card { color: red }";
    for code in [
        "import raw from './Card.module.css?raw';",
        "import { card } from './Card.module.css';",
        "import './Card.module.css';",
        "export { default } from './Card.module.css';",
        "const s = require('./Card.module.css');",
        "const s = import('./Card.module.css');",
    ] {
        let result = run(code, css);
        assert!(!result.holds.is_empty(), "{code}");
    }
    let twice = converted("import s from '../src/Card.module.css';\nimport t from './Card.module.css';\n<><a className={s.card} /><b className={t.card} /></>;", css);
    assert!(twice.contains("import { styles as s } from './Card.styles';\nimport { styles as t } from './Card.styles';"), "{twice}");
    assert!(twice.ends_with("<><a sx={s.card} /><b sx={t.card} /></>;"), "{twice}");
}

#[test]
fn holds_an_unsettled_pair() {
    let css = "@media print { .a { color: black } } .b { color: blue }";
    let result = run(&format!("{IMPORT}<div className={{[s.a, s.b].join(' ')}} />;"), css);
    assert!(result.holds.contains(&"cascade"), "{:?}", result.holds);
    let settled = run(&format!("{IMPORT}<div className={{s.a}} />;"), css);
    assert!(settled.holds.is_empty());
}

fn tsconfig(files: &[(&str, &str)]) -> Paths {
    let files: FxHashMap<String, String> = files.iter().map(|(k, v)| (k.to_string(), v.to_string())).collect();
    Paths::load(|path| files.get(path).cloned()).unwrap()
}

#[test]
fn resolves_an_alias_through_extends() {
    let paths = tsconfig(&[
        ("tsconfig.json", r#"{ "extends": "./tsconfig.base.json", "compilerOptions": { "paths": { "@theme": ["Card.module.css"] } } }"#),
        ("tsconfig.base.json", r#"{ // base
            "compilerOptions": { "baseUrl": "./src", } }"#),
    ]);
    let sheets = [sheet("src/Card.module.css", ".card { color: red }")];
    assert!(mentions(&sheets[0], Some(&paths), "import s from '@theme';"));
    let result = run_with("import s from '@theme';\n<div className={s.card} />;", &sheets, Some(&paths));
    assert!(result.holds.is_empty(), "{:?}", result.holds);
    assert!(result.output.contains("import { styles } from './Card.styles';"), "{}", result.output);
}

#[test]
fn resolves_paths_defined_in_a_parent() {
    let paths = tsconfig(&[
        ("tsconfig.json", r#"{ "extends": "./config/base" }"#),
        ("config/base.json", r#"{ "compilerOptions": { "paths": { "@/*": ["../src/*"] } } }"#),
    ]);
    let sheets = [sheet("src/ui/Card.module.css", ".card { color: red }")];
    let exists = |p: &str| p == "src/ui/Card.module.css";
    let outcome = scan("src/App.tsx", "import s from '@/ui/Card.module.css';\n<div className={s.card} />;", &sheets, Some(&paths), &exists, "sx");
    assert!(outcome.holds.is_empty());
    let out = apply("import s from '@/ui/Card.module.css';\n<div className={s.card} />;", &outcome.edits);
    assert!(out.contains("from './ui/Card.styles';"), "{out}");
}

type StylexRun = (Vec<(String, String)>, Vec<(String, Vec<&'static str>)>);

fn stylex(files: &[(&str, &str)]) -> StylexRun {
    let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
    let plan = crate::stylex::plan(&sources, None, "sx");
    let rewrites = plan.rewrites.iter().map(|(i, t)| (sources[*i].0.clone(), t.clone())).collect();
    let held = plan.held.iter().map(|(i, h)| (sources[*i].0.clone(), h.iter().map(|h| h.kind).collect())).collect();
    (rewrites, held)
}

fn stylex_one(code: &str) -> String {
    let (rewrites, held) = stylex(&[("src/Card.tsx", code)]);
    assert!(held.is_empty(), "{held:?}");
    rewrites[0].1.clone()
}

fn stylex_holds(code: &str) -> Vec<&'static str> {
    let (_, held) = stylex(&[("src/Card.tsx", code)]);
    held.into_iter().flat_map(|(_, kinds)| kinds).collect()
}

const STYLEX: &str = "import * as stylex from '@stylexjs/stylex';\n";

#[test]
fn stylex_omits_the_core_import_when_props_becomes_sx() {
    let component = "import { styles } from './Card.styles';\nexport const Card = () => <div";
    let code = format!("{STYLEX}{component} {{...stylex.props(styles.card)}} />;");
    assert_eq!(stylex_one(&code), format!("{component} sx={{styles.card}} />;"));
}

#[test]
fn stylex_moves_conditions_out_of_values() {
    let code = format!(
        "{STYLEX}
const styles = stylex.create({{
  base: {{
    color: {{ default: 'black', ':hover': 'blue', '@media (max-width: 600px)': 'red' }},
    padding: 8,
  }},
}});

export const Card = () => <div {{...stylex.props(styles.base)}} />;
"
    );
    let expected = "import * as css from '@plumeria/core';

const styles = css.create({
  base: {
    color: 'black',
    padding: 8,
    ':hover': {
      color: 'blue',
    },
    '@media (max-width: 600px)': {
      color: 'red',
    },
  },
});

export const Card = () => <div sx={styles.base} />;
";
    assert_eq!(stylex_one(&code), expected);
}

#[test]
fn stylex_puts_a_pseudo_under_its_at_rule() {
    let code = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', ':hover': {{ default: 'b', '@media (x)': 'c' }} }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&code);
    assert!(out.contains("':hover': {\n      color: 'b',\n    },\n    '@media (x)': {\n      ':hover': {\n        color: 'c',\n      },\n    },"), "{out}");
}

#[test]
fn stylex_fills_the_states_a_later_style_replaces() {
    let code = format!(
        "{STYLEX}const s = stylex.create({{\n  a: {{ color: {{ default: 'black', ':hover': 'blue' }} }},\n  b: {{ color: 'red' }},\n}});\n<div {{...stylex.props(s.a, s.b)}} />;"
    );
    let out = stylex_one(&code);
    assert!(out.contains("  b: {\n    color: 'red',\n    ':hover': {\n      color: 'red',\n    },\n  },"), "{out}");
    assert!(out.ends_with("<div sx={[s.a, s.b]} />;"), "{out}");
}

#[test]
fn stylex_leaves_a_style_that_never_follows_as_written() {
    let code = format!(
        "{STYLEX}const s = stylex.create({{\n  a: {{ color: {{ default: 'black', ':hover': 'blue' }} }},\n  b: {{ color: 'red' }},\n}});\n<div {{...stylex.props(s.b)}} />;\n<p {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&code);
    assert!(out.contains("  b: {\n    color: 'red',\n  },"), "{out}");
}

#[test]
fn stylex_holds_what_plumeria_cannot_state() {
    let null = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: 'black' }}, b: {{ color: {{ default: null, ':hover': 'green' }} }} }});\n<div {{...stylex.props(s.a, s.b)}} />;"
    );
    assert_eq!(stylex_holds(&null), ["null-value"]);
    let overlap = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', ':hover': 'b', ':focus': 'c' }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    assert_eq!(stylex_holds(&overlap), ["overlapping-states"]);
    let beside = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: 'a' }} }});\n<div className=\"x\" {{...stylex.props(s.a)}} />;"
    );
    assert_eq!(stylex_holds(&beside), ["props-beside-attribute"]);
    let theme = format!("{STYLEX}export const dark = stylex.createTheme(vars, {{ color: 'white' }});");
    assert_eq!(stylex_holds(&theme), ["unsupported-api"]);
    let crossed = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', '@media (min-width: 600px)': 'b', '@media (orientation: landscape)': 'c' }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    assert_eq!(stylex_holds(&crossed), ["media-order", "media-order"]);
}

#[test]
fn stylex_keeps_media_queries_in_written_order() {
    let narrow_first = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', '@media (min-width: 900px)': 'c', '@media (min-width: 600px)': 'b' }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&narrow_first);
    assert!(out.contains("'@media (min-width: 900px)': {\n      color: 'b',\n    },"), "{out}");
    let broad_first = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', '@media (min-width: 600px)': 'b', '@media (min-width: 900px)': 'c' }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&broad_first);
    assert!(out.contains("'@media (min-width: 900px)': {\n      color: 'c',\n    },"), "{out}");
}

#[test]
fn stylex_reports_the_requires_stylex_compiles() {
    for code in [
        "const stylex = require('@stylexjs/stylex');\nconst s = stylex.create({ a: { color: 'a' } });\n",
        "const { create, props } = require('@stylexjs/stylex');\nconst s = create({ a: { color: 'a' } });\n",
    ] {
        assert_eq!(stylex_holds(code), ["require"], "{code}");
    }
    let tokens = "const stylex = require('@stylexjs/stylex');\nmodule.exports = stylex.create({ a: { color: 'a' } });\n";
    let card = format!("{STYLEX}import t from './tokens';\n<div {{...stylex.props(t.a)}} />;");
    let (rewrites, held) = stylex(&[("src/tokens.js", tokens), ("src/Card.tsx", &card)]);
    assert!(rewrites.is_empty(), "{rewrites:?}");
    assert_eq!(
        held,
        [
            ("src/tokens.js".to_string(), vec!["require"]),
            ("src/Card.tsx".to_string(), vec!["linked-to-held"]),
        ]
    );
}

#[test]
fn stylex_turns_flat_constants_into_create_static() {
    let tokens = "import * as stylex from '@stylexjs/stylex';\nexport const space = stylex.defineConsts({ gap: 8, brand: 'red' });\n";
    let card = "import * as stylex from '@stylexjs/stylex';\nimport { space } from './tokens.stylex';\nconst s = stylex.create({ a: { gap: space.gap, color: space.brand } });\nexport const Card = () => <div {...stylex.props(s.a)} />;\n";
    let (rewrites, held) = stylex(&[("src/tokens.stylex.ts", tokens), ("src/Card.tsx", card)]);
    assert!(held.is_empty(), "{held:?}");
    let out = |file: &str| rewrites.iter().find(|(f, _)| f == file).unwrap().1.clone();
    assert_eq!(
        out("src/tokens.stylex.ts"),
        "import * as css from '@plumeria/core';\nexport const space = css.createStatic({ gap: 8, brand: 'red' });\n"
    );
    let card = out("src/Card.tsx");
    assert!(card.contains("import { space } from './tokens.stylex';"), "{card}");
    assert!(card.contains("const s = css.create({\n  a: {\n    gap: space.gap,\n    color: space.brand,\n  },\n});"), "{card}");
}

#[test]
fn stylex_reports_constants_that_are_not_flat_literals() {
    for code in [
        "export const c = stylex.defineConsts({ gap: { default: 8 } });",
        "export const c = stylex.defineConsts({ gap: -8 });",
        "export const c = stylex.defineConsts({ ...base });",
        "export function f() { return stylex.defineConsts({ gap: 8 }); }",
    ] {
        assert_eq!(stylex_holds(&format!("{STYLEX}{code}")), ["unsupported-consts"], "{code}");
    }
}

#[test]
fn stylex_renames_view_transition_classes_and_position_tries() {
    let code = format!(
        "{STYLEX}const fadeIn = stylex.keyframes({{ from: {{ opacity: 0 }}, to: {{ opacity: 1 }} }});
export const cross = stylex.viewTransitionClass({{ old: {{ animationName: fadeIn, animationDuration: '1.2s' }} }});
const above = stylex.positionTry({{ positionArea: 'top', marginBottom: 8 }});
const s = stylex.create({{ tip: {{ positionTryFallbacks: `${{above}}, flip-inline` }} }});
export const Tip = () => <div {{...stylex.props(s.tip)}} />;
"
    );
    let out = stylex_one(&code);
    assert!(out.starts_with("import * as css from '@plumeria/core';\nconst fadeIn = css.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });\nexport const cross = css.viewTransitionClass({ old: { animationName: fadeIn, animationDuration: '1.2s' } });\nconst above = css.positionTry({ positionArea: 'top', marginBottom: 8 });\n"), "{out}");
    assert!(out.contains("positionTryFallbacks: `${above}, flip-inline`,"), "{out}");
}

#[test]
fn stylex_reports_view_transitions_and_position_tries_it_cannot_rename() {
    for (code, kind) in [
        ("export const v = stylex.viewTransitionClass({ wrapper: { opacity: 0 } });", "unsupported-view-transition"),
        ("export const v = stylex.viewTransitionClass({ old: { opacity: { default: 0, '@media (x)': 1 } } });", "unsupported-view-transition"),
        ("const p = stylex.positionTry({ top: { default: 0, ':hover': 4 } });", "unsupported-position-try"),
        ("function f() { return stylex.positionTry({ top: 0 }); }", "unsupported-position-try"),
        ("const p = stylex.positionTry({ top: getGap() + 1 });", "unsupported-position-try"),
        ("const p = stylex.positionTry({ top: `${getGap()}px` });", "unsupported-position-try"),
        ("const p = stylex.positionTry({ top: gap?.small });", "unsupported-position-try"),
    ] {
        assert_eq!(stylex_holds(&format!("{STYLEX}{code}")), [kind], "{code}");
    }
}

#[test]
fn stylex_converts_only_values_it_can_read_statically() {
    let code = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ marginTop: -4, gap: space.gap, width: `${{size}}px`, color: c }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&code);
    assert!(out.contains("    marginTop: -4,\n    gap: space.gap,\n    width: `${size}px`,\n    color: c,\n"), "{out}");
    for value in ["pick() + ''", "`${pick()}px`", "dark ? 'a' : 'b'", "theme?.color", "a + b"] {
        let code = format!("{STYLEX}const s = stylex.create({{ a: {{ color: {value} }} }});\n<div {{...stylex.props(s.a)}} />;");
        assert_eq!(stylex_holds(&code), ["dynamic-value"], "{value}");
    }
}

#[test]
fn stylex_declares_the_compound_of_equal_states() {
    let code = format!(
        "{STYLEX}const s = stylex.create({{ a: {{ color: {{ default: 'a', ':hover': 'b', ':focus': 'b' }} }} }});\n<div {{...stylex.props(s.a)}} />;"
    );
    let out = stylex_one(&code);
    assert!(out.contains("':focus:hover': {\n      color: 'b',\n    },"), "{out}");
}

#[test]
fn stylex_turns_a_style_prop_type_into_css_style() {
    let code = "import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
const styles = stylex.create({ base: { color: 'black' } });
export const Button = ({ xstyle }: { xstyle?: StyleXStyles }) => <button {...stylex.props(styles.base, xstyle)} />;
";
    let expected = "import * as css from '@plumeria/core';
const styles = css.create({
  base: {
    color: 'black',
  },
});
export const Button = ({ xstyle }: { xstyle?: css.Style }) => <button sx={[styles.base, xstyle]} />;
";
    assert_eq!(stylex_one(code), expected);
}

#[test]
fn stylex_holds_the_files_linked_to_a_held_one() {
    let tokens = "import * as stylex from '@stylexjs/stylex';\nexport const colors = stylex.defineVars({ primary: 'blue' });\n";
    let button = "import * as stylex from '@stylexjs/stylex';\nimport { colors } from './tokens.stylex';\nconst s = stylex.create({ a: { color: colors.primary } });\nexport const B = () => <div {...stylex.props(s.a)} />;\n";
    let (rewrites, held) = stylex(&[("src/tokens.stylex.ts", tokens), ("src/Button.tsx", button)]);
    assert!(rewrites.is_empty(), "{rewrites:?}");
    assert_eq!(
        held,
        [
            ("src/tokens.stylex.ts".to_string(), vec!["unsupported-api"]),
            ("src/Button.tsx".to_string(), vec!["linked-to-held"]),
        ]
    );
}

#[test]
fn stylex_gives_a_file_that_carries_styles_the_core_import() {
    let button = "import * as stylex from '@stylexjs/stylex';\nexport const styles = stylex.create({ base: { color: 'black' } });\n";
    let app = "'use client';\nimport { styles } from './Button';\nexport const App = () => <Button xstyle={styles.base} />;\n";
    let (rewrites, held) = stylex(&[("src/Button.tsx", button), ("src/App.tsx", app)]);
    assert!(held.is_empty(), "{held:?}");
    let app = &rewrites.iter().find(|(f, _)| f == "src/App.tsx").unwrap().1;
    assert!(app.starts_with("'use client';\nimport '@plumeria/core';\nimport { styles }"), "{app}");
}

#[test]
fn stylex_leaves_a_file_that_already_writes_sx_without_the_core_import() {
    let sheet = "import * as stylex from '@stylexjs/stylex';\nexport const styles = stylex.create({ card: { padding: 24 } });\n";
    let card = "import { styles } from './Card.styles';\nexport const Card = () => <article sx={styles.card} />;\n";
    let (rewrites, held) = stylex(&[("src/Card.styles.ts", sheet), ("src/Card.tsx", card)]);
    assert!(held.is_empty(), "{held:?}");
    assert!(rewrites.iter().any(|(f, _)| f == "src/Card.styles.ts"));
    assert!(!rewrites.iter().any(|(f, t)| f == "src/Card.tsx" && t.contains("@plumeria/core")), "{rewrites:?}");
}

fn tailwind_with(code: &str, css: &str) -> crate::tailwind::Outcome {
    let mut theme = crate::tailwind::Theme::default();
    theme.read(css);
    crate::tailwind::scan_file("src/App.tsx", code, "sx", &theme)
}

fn tailwind_one(code: &str) -> String {
    let outcome = tailwind_with(code, "");
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    outcome.rewritten.unwrap()
}

fn tailwind_holds(code: &str, css: &str) -> Vec<&'static str> {
    tailwind_with(code, css).holds.iter().map(|h| h.kind).collect()
}

#[test]
fn tailwind_names_the_key_by_the_class_hash() {
    let code = "export const A = () => <div className=\"flex p-4 md:p-8 hover:bg-blue-500\" />;\n";
    let key = crate::tailwind::class_hash(&["flex", "p-4", "md:p-8", "hover:bg-blue-500"]);
    let expected = format!(
        "import * as css from '@plumeria/core';
import * as t from '@plumeria/wind';

const styles = css.create({{
  {key}: {{
    display: 'flex',
    padding: t.spacing[4],
    ':hover': {{
      backgroundColor: t.blue[500],
    }},
    [`@media (width >= ${{t.breakpoint.md}})`]: {{
      padding: t.spacing[8],
    }},
  }},
}});

export const A = () => <div sx={{styles.{key}}} />;
"
    );
    assert_eq!(tailwind_one(code), expected);
    assert_eq!(key, crate::tailwind::class_hash(&["hover:bg-blue-500", "md:p-8", "flex", "p-4", "flex"]));
    assert!(key.starts_with("t_") && key.len() == 9, "{key}");
}

#[test]
fn tailwind_turns_cn_into_a_right_wins_array() {
    let code = "import { cn } from 'cn';\n\nexport const A = ({ active }) => <p className={cn('text-sm', active && 'text-white')} />;\n";
    let out = tailwind_one(code);
    let sm = crate::tailwind::class_hash(&["text-sm"]);
    let white = crate::tailwind::class_hash(&["text-white"]);
    assert!(!out.contains("from 'cn'"), "{out}");
    assert!(out.contains(&format!("sx={{[styles.{sm}, active && styles.{white}]}}")), "{out}");
    assert!(out.contains("fontSize: t.text.sm,\n    lineHeight: t.textLineHeight.sm,"), "{out}");
    assert!(out.contains("color: t.color.white,"), "{out}");
}

#[test]
fn tailwind_keeps_a_nested_condition_grouped() {
    let out = tailwind_one("import { cn } from 'cn';\n<p className={cn(a && (b ? 'flex' : 'grid'))} />;\n");
    let flex = crate::tailwind::class_hash(&["flex"]);
    let grid = crate::tailwind::class_hash(&["grid"]);
    assert!(out.contains(&format!("sx={{a && (b ? styles.{flex} : styles.{grid})}}")), "{out}");
}

#[test]
fn tailwind_declares_the_styles_before_a_later_import() {
    let out = tailwind_one("import a from 'a';\nexport const view = <div className=\"flex\" />;\nimport b from 'b';\n");
    assert!(out.find("const styles").unwrap() < out.find("export const view").unwrap(), "{out}");
}

#[test]
fn tailwind_declares_the_compound_state() {
    let out = tailwind_one("<a className=\"hover:bg-red-500 focus:bg-blue-500\" />;\n");
    assert!(out.contains("':hover:focus': {\n      backgroundColor: t.blue[500],\n    },"), "{out}");
}

#[test]
fn tailwind_resolves_border_and_transition_defaults() {
    let out = tailwind_one("<a className=\"border-t-2 border-dashed transition duration-200\" />;\n");
    assert!(out.contains("borderTopStyle: 'dashed',"), "{out}");
    assert!(out.contains("transitionDuration: '200ms',"), "{out}");
    assert!(!out.contains("t.transition.duration"), "{out}");
    let out = tailwind_one("<a className=\"-translate-x-1/2 bg-black/50\" />;\n");
    assert!(out.contains("translate: '-50% 0',"), "{out}");
    assert!(out.contains("backgroundColor: `color-mix(in oklab, ${t.color.black} 50%, transparent)`,"), "{out}");
}

#[test]
fn tailwind_holds_what_it_cannot_settle() {
    let one = |code: &str| tailwind_holds(code, "");
    assert_eq!(one("<div className=\"prose\" />"), ["unknown-class"]);
    assert_eq!(one("<div className=\"p-2 p-4\" />"), ["conflicting-classes"]);
    assert_eq!(one("<div className=\"group-hover:flex\" />"), ["unknown-variant"]);
    assert_eq!(one("<Button className=\"flex\" />"), ["component-class"]);
    assert_eq!(one("<div className={`flex ${x}`} />"), ["dynamic-class"]);
    assert_eq!(one("import clsx from 'clsx';\n<div className={clsx('flex')} />"), ["clsx"]);
    assert_eq!(one("import { cn } from 'cn';\n<div className={cn('flex', className)} />"), ["dynamic-class"]);
    assert_eq!(one("import { cn } from '@/lib/utils';\n<div className={cn('flex')} />"), ["use-cn"]);
    assert_eq!(one("import { twMerge } from 'tailwind-merge';\n<div className={twMerge('flex')} />"), ["use-cn"]);
    assert_eq!(tailwind_holds("<div className=\"p-4\" />", "@theme { --spacing: 0.3rem; }"), ["theme-override"]);
    assert_eq!(tailwind_holds("<div className=\"dark:flex\" />", "@custom-variant dark (&:where(.dark, .dark *));"), ["custom-variant"]);
}

fn emotion_scan(code: &str) -> crate::emotion::Outcome {
    library_scan(code, &crate::emotion::EMOTION)
}

fn library_scan(code: &str, lib: &crate::emotion::Library) -> crate::emotion::Outcome {
    let files = [
        (
            "src/tokens.ts",
            "export const gap = 8;\nexport const theme = { gap, spacing: { small: 4 } };\nexport const live = readFromWindow();
export const flag = +(2 > 1);\nexport const none = null;\nexport const label = 'x' + true;\nexport const anim = player.keyframes();\n",
        ),
        ("src/anim.ts", "import { keyframes } from '@emotion/react';\nexport const fade = keyframes`from { opacity: 0; }`;\n"),
        ("src/index.ts", "export { gap as space, live } from './tokens';\n"),
    ];
    let modules: FxHashMap<String, crate::emotion::Module> =
        files.iter().map(|(file, text)| (file.to_string(), crate::emotion::module(file, text))).collect();
    let exports = |specifier: &str, name: &str| crate::emotion::resolve_kind(&modules, None, "src/App.tsx", specifier, name);
    crate::emotion::scan_file("src/App.tsx", code, "sx", lib, &exports, &crate::emotion::Links::none())
}

fn emotion_one(code: &str) -> String {
    let outcome = emotion_scan(code);
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    outcome.rewritten.unwrap()
}

fn emotion_holds(code: &str) -> Vec<&'static str> {
    emotion_scan(code).holds.iter().map(|h| h.kind).collect()
}

#[test]
fn emotion_moves_named_styles_into_create() {
    let code = "/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';

const base = css({
  label: 'base',
  color: 'red',
  'font-size': 14,
  '&:hover, &:focus-visible': { color: 'blue' },
  '&::before': { content: '\"\"' },
  '@media (min-width: 640px)': { color: 'green', '&:hover': { color: 'black' } },
});
const loud = css(base, { fontWeight: 700 });

export const A = ({ on }) => <div css={[base, on && loud]} />;
";
    let expected = "import * as css from '@plumeria/core';

const styles = css.create({
  base: {
    color: 'red',
    fontSize: 14,
    ':hover': {
      color: 'blue',
    },
    ':focus-visible': {
      color: 'blue',
    },
    '::before': {
      content: '\"\"',
    },
    '@media (min-width: 640px)': {
      color: 'green',
      ':hover': {
        color: 'black',
      },
    },
  },
  loud: {
    fontWeight: 700,
  },
});

export const A = ({ on }) => <div sx={[styles.base, on && [styles.base, styles.loud]]} />;
";
    assert_eq!(emotion_one(code), expected);
}

#[test]
fn emotion_hoists_inline_objects_by_hash() {
    let code = "import { css } from '@emotion/react';
export const A = () => <><p css={{ padding: 8 }} /><p css={{ padding: 8 }} /></>;
";
    let out = emotion_one(code);
    let key = out.split("sx={styles.").nth(1).unwrap().split('}').next().unwrap();
    assert!(key.starts_with("e_") && key.len() == 9, "{key}");
    assert_eq!(out.matches(&format!("{key}: {{")).count(), 1, "{out}");
    assert_eq!(out.matches(&format!("sx={{styles.{key}}}")).count(), 2, "{out}");
}

#[test]
fn emotion_turns_local_values_into_function_keys() {
    let code = "const gap = 4;
export const A = ({ color, open }) => <div css={{ color, margin: gap, padding: open ? 16 : 8, ':hover': { color } }} />;
";
    let out = emotion_one(code);
    assert!(out.starts_with("import * as css from '@plumeria/core';\n\nconst gap = 4;\nconst styles = css.create({"), "{out}");
    assert!(out.contains(": (a, b, c) => ({\n    color: a,\n    margin: gap,\n    padding: b,\n    ':hover': {\n      color: c,\n    },\n  }),"), "{out}");
    assert!(out.contains("(color, open ? 16 : 8, color)} />"), "{out}");
}

#[test]
fn emotion_reads_template_literals() {
    let code = "import { css } from '@emotion/react';
const gap = 4;
const base = css`
  label: base;
  color: red;
  margin: ${gap}px;
  &:hover, &:focus { color: blue; }
  @media (min-width: 640px) {
    padding: 16px;
  }
`;
const loud = css`
  ${base};
  font-weight: 700;
`;
export const A = () => <div css={loud} />;
";
    let expected = "import * as css from '@plumeria/core';
const gap = 4;
const styles = css.create({
  base: {
    color: 'red',
    margin: `${gap}px`,
    ':hover': {
      color: 'blue',
    },
    ':focus': {
      color: 'blue',
    },
    '@media (min-width: 640px)': {
      padding: '16px',
    },
  },
  loud: {
    fontWeight: '700',
  },
});
export const A = () => <div sx={[styles.base, styles.loud]} />;
";
    assert_eq!(emotion_one(code), expected);
}

#[test]
fn emotion_passes_local_interpolations_as_arguments() {
    let code = "export const A = ({ size, tone }) => <div css={css`width: ${size}px; color: ${tone};`} />;\n";
    let out = emotion_one(&format!("import {{ css }} from '@emotion/react';\n{code}"));
    assert!(out.contains(": (a, b) => ({\n    width: `${a}px`,\n    color: b,\n  }),"), "{out}");
    assert!(out.contains("(size, tone)} />"), "{out}");
}

#[test]
fn emotion_rewrites_styled_elements() {
    let code = "import { css } from '@emotion/react';
import styled from '@emotion/styled';

const base = css({ color: 'red' });
const Button = styled.button`
  ${base};
  padding: 8px;
`;
const Box = styled('section')({ display: 'grid' });

export const A = () => (
  <Box>
    <Button type=\"submit\">go</Button>
    <Button as=\"a\" href=\"/\" />
  </Box>
);
";
    let expected = "import * as css from '@plumeria/core';

const styles = css.create({
  base: {
    color: 'red',
  },
  Button: {
    padding: '8px',
  },
  Box: {
    display: 'grid',
  },
});

export const A = () => (
  <section sx={styles.Box}>
    <button sx={[styles.base, styles.Button]} type=\"submit\">go</button>
    <a sx={[styles.base, styles.Button]} href=\"/\" />
  </section>
);
";
    assert_eq!(emotion_one(code), expected);
}

#[test]
fn emotion_converts_keyframes_in_place() {
    let code = "import { css, keyframes } from '@emotion/react';
export const bounce = keyframes`
  from, 50% { transform: translateY(0); opacity: 0; }
  50% { opacity: 1; }
  to { transform: translateY(-8px); }
`;
const fade = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });
export const A = () => <div css={css`animation: ${bounce} 1s ease infinite;`}><p css={{ animationName: fade }} /></div>;
";
    let out = emotion_one(code);
    let expected_head = "import * as css from '@plumeria/core';
export const bounce = css.keyframes({
  from: {
    transform: 'translateY(0)',
    opacity: '0',
  },
  '50%': {
    transform: 'translateY(0)',
    opacity: '1',
  },
  to: {
    transform: 'translateY(-8px)',
  },
});
const fade = css.keyframes({
  from: {
    opacity: 0,
  },
  to: {
    opacity: 1,
  },
});
const styles = css.create({
";
    assert!(out.starts_with(expected_head), "{out}");
    assert!(out.contains("    animation: `${bounce} 1s ease infinite`,\n"), "{out}");
    assert!(out.contains("    animationName: fade,\n"), "{out}");
}

#[test]
fn emotion_places_create_after_what_it_reads() {
    let code = "import { css } from '@emotion/react';
const base = css({ color: 'red' });
const gap = 8;
export const A = () => <div css={[base, { margin: gap }]} />;
";
    let out = emotion_one(code);
    assert!(out.starts_with("import * as css from '@plumeria/core';\nconst gap = 8;\nconst styles = css.create({\n  base: {"), "{out}");
    let early = "import { css } from '@emotion/react';
export const A = () => <div css={{ margin: gap }} />;
const gap = 8;
";
    assert_eq!(emotion_holds(early), ["hoist-order"]);
    let live = "let gap = 8;\nexport const A = () => <div css={{ margin: gap }} />;\n";
    assert!(emotion_one(live).contains("(gap)} />"), "{}", emotion_one(live));
    let member = "const theme = { gap: 8 };\nexport const A = () => <div css={{ margin: theme.gap, padding: theme.gap }} />;\n";
    let out = emotion_one(member);
    assert!(out.contains("margin: a,\n    padding: b,") && out.contains("(theme.gap, theme.gap)} />"), "{out}");
    let calls = "export const A = () => <div css={{ marginTop: next(), marginBottom: next() }} />;\n";
    let out = emotion_one(calls);
    assert!(out.contains("marginTop: a,\n    marginBottom: b,") && out.contains("(next(), next())} />"), "{out}");
    let comma = "export const A = () => <div css={{ '&:hover, &:focus': { color: next() } }} />;\n";
    assert!(emotion_one(comma).contains("(next())} />"), "{}", emotion_one(comma));
}

#[test]
fn emotion_holds_users_of_held_keyframes() {
    let user = "import { css } from '@emotion/react';
import { bounce } from './animations';
export const A = () => <div css={{ animationName: bounce }} />;
";
    let plan = |animations: &str, user: &str| {
        let sources = vec![
            ("src/animations.ts".to_string(), animations.to_string()),
            ("src/App.tsx".to_string(), user.to_string()),
        ];
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::EMOTION)
    };
    let clean = "import { keyframes } from '@emotion/react';\nexport const bounce = keyframes`from { opacity: 0; }`;\n";
    let both = plan(clean, user);
    assert!(both[0].rewritten.is_some() && both[1].rewritten.is_some());
    let held = plan(
        "import { keyframes, Global } from '@emotion/react';\nexport const bounce = keyframes`from { opacity: 0; }`;\nexport const G = Global;\n",
        user,
    );
    assert!(held[0].rewritten.is_none() && held[1].rewritten.is_none());
    assert_eq!(held[1].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["linked-to-held"]);
    assert_eq!(held[1].holds[0].detail, "src/animations.ts");
    let held_user = format!("{user}export const B = () => <div css={{{{ color: 'red' }}}} className=\"x\" />;\n");
    let reverse = plan(clean, &held_user);
    assert!(reverse[0].rewritten.is_none() && reverse[1].rewritten.is_none());
    assert_eq!(reverse[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["linked-to-held"]);
    assert_eq!(reverse[0].holds[0].detail, "src/App.tsx");
    let held_tail = "export const B = () => <div css={{ color: 'red' }} className=\"x\" />;\n";
    let namespace = format!("import {{ css }} from '@emotion/react';\nimport * as animations from './animations';\nexport const C = animations.bounce;\n{held_tail}");
    let reverse = plan(clean, &namespace);
    assert!(reverse[0].rewritten.is_none(), "{:?}", reverse[0].holds);
    for value in ["animations.bounce", "animations['bounce']", "active ? animations.bounce : 'none'"] {
        let code = format!("import * as animations from './animations';\nexport const A = () => <div css={{{{ animationName: {value} }}}} />;");
        let held = plan(clean, &code);
        assert!(held.iter().all(|file| file.rewritten.is_none()), "{value}");
        assert!(held[1].holds.iter().any(|hold| hold.kind == "dynamic-value"), "{value}");
    }
    for types in ["import type { bounce } from './animations';", "import { type bounce } from './animations';"] {
        let code = format!("import {{ css }} from '@emotion/react';\n{types}\nexport type T = typeof bounce;\n{held_tail}");
        let typed = plan(clean, &code);
        assert!(typed[0].rewritten.is_some() && typed[1].rewritten.is_none(), "{types}");
    }
}

#[test]
fn emotion_shares_styles_exported_from_another_file() {
    let plan = |lib: &crate::emotion::Library, sheet: &str, user: &str| {
        let sources = vec![("src/Card.styles.ts".to_string(), sheet.to_string()), ("src/Card.tsx".to_string(), user.to_string())];
        crate::emotion::plan(&sources, None, "sx", lib)
    };
    let sheet = "import { css } from '@emotion/react';\n\nexport const card = css`\n  padding: 24px;\n`;\n\nexport const title = css`\n  font-weight: 600;\n`;\n";
    let user = "/** @jsxImportSource @emotion/react */\nimport { card, title } from './Card.styles';\n\nexport const Card = () => <article css={card}><h2 css={title}>Card</h2></article>;\n";
    let out = plan(&crate::emotion::EMOTION, sheet, user);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?} {:?}", out[0].holds, out[1].holds);
    let sheet_out = out[0].rewritten.as_deref().unwrap();
    assert!(sheet_out.starts_with("import * as css from '@plumeria/core';\n\nexport const styles = css.create({\n  card: {"), "{sheet_out}");
    assert_eq!(
        out[1].rewritten.as_deref().unwrap(),
        "import { styles } from './Card.styles';\n\nexport const Card = () => <article sx={styles.card}><h2 sx={styles.title}>Card</h2></article>;\n"
    );

    let styled_sheet = "import styled from 'styled-components';\n\nexport const Article = styled.article`\n  padding: 24px;\n`;\n";
    let styled_user = "import { Article } from './Card.styles';\n\nexport const Card = () => <Article>Card</Article>;\n";
    let out = plan(&crate::emotion::STYLED_COMPONENTS_SX, styled_sheet, styled_user);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?} {:?}", out[0].holds, out[1].holds);
    assert!(out[0].rewritten.as_deref().unwrap().contains("export const styles = css.create({"));
    assert_eq!(
        out[1].rewritten.as_deref().unwrap(),
        "import { styles } from './Card.styles';\n\nexport const Card = () => <article sx={styles.Article}>Card</article>;\n"
    );

    let held_user = format!("{user}export const B = () => <div css={{{{ color: 'red' }}}} className=\"x\" />;\n");
    let out = plan(&crate::emotion::EMOTION, sheet, &held_user);
    assert!(out.iter().all(|file| file.rewritten.is_none()));
    assert_eq!(out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["linked-to-held"]);

    let namespace = "/** @jsxImportSource @emotion/react */\nimport * as s from './Card.styles';\n\nexport const Card = () => <article css={s.card} />;\n";
    let out = plan(&crate::emotion::EMOTION, sheet, namespace);
    assert!(out[0].holds.iter().any(|h| h.kind == "exported-style"), "{:?}", out[0].holds);

    let lonely = plan(&crate::emotion::EMOTION, sheet, "export const Card = () => null;\n");
    assert!(lonely[0].holds.iter().any(|h| h.kind == "exported-style"), "{:?}", lonely[0].holds);

    let split = "/** @jsxImportSource @emotion/react */\nimport { card } from './Card.styles';\nimport { title } from './Card.styles';\n\nexport const Card = () => <article css={card}><h2 css={title}>Card</h2></article>;\n";
    let out = plan(&crate::emotion::EMOTION, sheet, split);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?} {:?}", out[0].holds, out[1].holds);
    assert_eq!(
        out[1].rewritten.as_deref().unwrap(),
        "import { styles } from './Card.styles';\n\nexport const Card = () => <article sx={styles.card}><h2 sx={styles.title}>Card</h2></article>;\n"
    );

    let out = plan(&crate::emotion::EMOTION, &sheet.replace('\n', "\r\n"), &split.replace('\n', "\r\n"));
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?} {:?}", out[0].holds, out[1].holds);
    assert_eq!(
        out[1].rewritten.as_deref().unwrap(),
        "import { styles } from './Card.styles';\r\n\r\nexport const Card = () => <article sx={styles.card}><h2 sx={styles.title}>Card</h2></article>;\r\n"
    );

    for barrel in [
        "export { card } from './Card.styles';\n",
        "export * from './Card.styles';\n",
        "import { card } from './Card.styles';\nexport { card };\n",
        "import { card } from './Card.styles';\nexport default card;\n",
        "export const load = async () => (await import('./Card.styles')).card;\n",
        "export const load = async () => (await import(`./Card.styles`)).card;\n",
        "export const card = require('./Card.styles').card;\n",
    ] {
        let sources = vec![
            ("src/Card.styles.ts".to_string(), sheet.to_string()),
            ("src/Card.tsx".to_string(), user.to_string()),
            ("src/index.ts".to_string(), barrel.to_string()),
        ];
        let out = crate::emotion::plan(&sources, None, "sx", &crate::emotion::EMOTION);
        assert!(out[0].rewritten.is_none(), "{barrel}");
        assert!(out[0].holds.iter().any(|h| h.kind == "exported-style"), "{barrel} {:?}", out[0].holds);
        assert!(out[1].rewritten.is_none(), "{barrel}");
    }
}

#[test]
fn emotion_holds_what_it_cannot_carry() {
    let one = |code: &str| emotion_holds(&format!("import {{ css }} from '@emotion/react';\n{code}"));
    assert_eq!(one("<div css={{ '& > span': { color: 'red' } }} />"), ["selector"]);
    assert_eq!(one("<div css={{ '.title &': { color: 'red' } }} />"), ["selector"]);
    assert_eq!(one("<div css={{ background: ['red', 'blue'] }} />"), ["fallback-value"]);
    assert_eq!(one("<div css={{ ':hover': { '@media (x)': { color: 'red' } } }} />"), ["at-rule-in-pseudo"]);
    assert_eq!(one("<div css={{ ':hover': { color: 'red' }, ':focus': { color: 'blue' } }} />"), ["overlapping-states"]);
    assert_eq!(
        one("<div css={{ '@media (min-width: 900px)': { color: 'red' }, '@media (min-width: 600px)': { color: 'blue' } }} />"),
        ["media-order"]
    );
    assert_eq!(one("<Button css={{ color: 'red' }} />"), ["component-css"]);
    assert_eq!(one("<div className=\"x\" css={{ color: 'red' }} />"), ["css-beside-attribute"]);
    assert_eq!(one("<div {...props} css={{ color: 'red' }} />"), ["spread-props"]);
    assert_eq!(one("<div css={theme => ({ color: theme.c })} />"), ["theme-function"]);
    assert_eq!(one("<div css={css`${mq} { color: red; }`} />"), ["selector-interpolation"]);
    assert_eq!(one("<div css={css`color: red; ${x};`} />"), ["interpolation-position"]);
    assert_eq!(one("<div css={css`a { color: red; }`} />"), ["selector"]);
    assert_eq!(one("const a = css({ color: 'red' });\nfoo(a);"), ["style-used-elsewhere"]);
    assert_eq!(one("export const a = css({ color: 'red' });"), ["exported-style"]);
    assert_eq!(one("const A = () => { const a = css({ color: 'red' }); return null; };"), ["css-not-top-level"]);
    assert_eq!(one("const a = css({ color: darken('red') });\n<div css={a} />"), ["dynamic-value"]);
    assert_eq!(emotion_holds("import { Global } from '@emotion/react';\n<div css={{}} />"), ["unsupported-api"]);
    assert_eq!(emotion_holds("import { jsx } from '@emotion/react';\njsx('div', {});"), ["jsx-call"]);
    assert_eq!(one("let gap = 8;\nconst a = css({ margin: gap });\n<div css={a} />"), ["dynamic-value"]);
    let skipped = emotion_scan("/** @jsxImportSource other-lib */\n<div css={{ color: 'red' }} />");
    assert!(skipped.rewritten.is_none() && skipped.holds.is_empty());
    let skipped = emotion_scan("/** @jsx h */\nimport { h } from 'x';\n<div css={{ color: 'red' }} />");
    assert!(skipped.rewritten.is_none() && skipped.holds.is_empty());
    assert_eq!(one("const gap = read();\nconst a = css({ margin: gap });\n<div css={a} />"), ["dynamic-value"]);
    assert_eq!(one("import { live } from './tokens';\nconst a = css({ margin: live });\n<div css={a} />"), ["dynamic-value"]);
    assert_eq!(one("import { live } from './index';\nconst a = css({ margin: live });\n<div css={a} />"), ["dynamic-value"]);
    assert_eq!(one("import { gap } from 'pkg';\nconst a = css({ margin: gap });\n<div css={a} />"), ["dynamic-value"]);
    for name in ["flag", "none", "label"] {
        let code = format!("import {{ {name} }} from './tokens';\nconst a = css({{ margin: {name} }});\n<div css={{a}} />");
        assert_eq!(one(&code), ["dynamic-value"], "{name}");
    }
    assert_eq!(one("import { theme } from './tokens';\nconst a = css({ margin: theme.missing });\n<div css={a} />"), ["dynamic-value"]);
    assert_eq!(one("import { theme } from './tokens';\nconst a = css({ margin: theme.spacing });\n<div css={a} />"), ["dynamic-value"]);
    assert!(one("import { theme } from './tokens';\nconst a = css({ margin: theme.spacing.small });\n<div css={a} />").is_empty());
    let frames = "import { css } from '@emotion/react';
import { anim } from './tokens';
import { fade } from './anim';
const local = player.keyframes();
export const A = () => <div css={{ animationName: fade, transitionProperty: anim, animation: local }} />;
";
    let out = emotion_one(frames);
    assert!(out.contains("animationName: fade,") && out.contains("(anim, local)} />"), "{out}");
    let resolved = "import { css } from '@emotion/react';
import { space } from './index';
import { theme } from './tokens';
const a = css({ margin: space, padding: theme.gap });
export const A = () => <div css={[a, { gap: space }]} />;
";
    let out = emotion_one(resolved);
    assert!(out.contains("    margin: space,\n    padding: theme.gap,\n"), "{out}");
    assert!(out.contains("    gap: space,\n"), "{out}");
    assert!(emotion_holds("/** @jsx jsx */\nimport { jsx } from '@emotion/react';\n<div css={{ color: 'red' }} />").is_empty());
    let frames = |code: &str| emotion_holds(&format!("import {{ keyframes }} from '@emotion/react';\n{code}"));
    assert_eq!(frames("const a = keyframes`from { opacity: ${x}; }`;"), ["keyframes-interpolation"]);
    assert_eq!(frames("const a = keyframes`half { opacity: 0; }`;"), ["keyframes-selector"]);
    assert_eq!(frames("const a = keyframes({ from: { opacity: o } });"), ["dynamic-value"]);
    assert_eq!(frames("const A = () => { const a = keyframes`from { opacity: 0; }`; };"), ["unsupported-use"]);
    assert_eq!(emotion_holds("import { cx } from '@emotion/css';\n<div css={{}} />"), ["unsupported-import"]);
    let styled = |code: &str| emotion_holds(&format!("import styled from '@emotion/styled';\n{code}"));
    assert_eq!(styled("const A = styled(Link)`color: red;`;\n<A />"), ["styled-component"]);
    assert_eq!(styled("const A = styled('div', { label: 'a' })`color: red;`;\n<A />"), ["styled-options"]);
    assert_eq!(styled("const A = styled.div`color: ${p => p.theme.c};`;\n<A />"), ["dynamic-value"]);
    assert_eq!(styled("const A = styled.div`color: red;`;\n<A className=\"x\" />"), ["styled-beside-attribute"]);
    assert_eq!(styled("const A = styled.div`color: red;`;\n<A {...props} />"), ["spread-props"]);
    assert_eq!(styled("const A = styled.div`color: red;`;\n<A as={Link} />"), ["styled-as"]);
    assert_eq!(styled("const A = styled.div({ color: 'red' });\n<A tone=\"quiet\" />"), ["custom-prop"]);
    assert!(styled("const A = styled.div({ color: 'red' });\n<A data-x=\"1\" aria-label=\"a\" onClick={f} id=\"a\" />").is_empty());
    assert_eq!(styled("const A = styled.div`color: red;`;\nfoo(A);"), ["style-used-elsewhere"]);
    assert_eq!(styled("export const A = styled.div`color: red;`;"), ["exported-style"]);
    assert_eq!(emotion_holds("const styles = 1;\n<div css={{ color: 'red' }} />"), ["binding-taken"]);
}

fn styled_scan(code: &str) -> crate::emotion::Outcome {
    library_scan(&format!("import styled, {{ css, keyframes }} from 'styled-components';\n{code}"), &crate::emotion::STYLED_COMPONENTS_SX)
}

fn styled_holds(code: &str) -> Vec<&'static str> {
    styled_scan(code).holds.iter().map(|h| h.kind).collect()
}

#[test]
fn styled_components_rewrites_templates_and_keyframes() {
    let outcome = styled_scan(
        "const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const base = css`color: red;`;
const Box = styled.div`
  ${base};
  animation-name: ${fade};
  &:hover { color: blue; }
`;
export const A = () => <Box id=\"a\">hi</Box>;
",
    );
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    let expected = "import * as css from '@plumeria/core';
const fade = css.keyframes({
  from: {
    opacity: '0',
  },
  to: {
    opacity: '1',
  },
});
const styles = css.create({
  base: {
    color: 'red',
  },
  Box: {
    animationName: fade,
    ':hover': {
      color: 'blue',
    },
  },
});
export const A = () => <div sx={[styles.base, styles.Box]} id=\"a\">hi</div>;
";
    assert_eq!(outcome.rewritten.unwrap(), expected);
}

#[test]
fn styled_components_holds_runtime_forms() {
    assert_eq!(styled_holds("const A = styled.div`color: ${p => darken(p.c)};`;\n<A />"), ["dynamic-value"]);
    assert_eq!(styled_holds("const A = styled.div.attrs({ id: 'a' })`color: red;`;\n<A />"), ["unsupported-use"]);
    assert_eq!(styled_holds("const A = styled(Link)`color: red;`;\n<A />"), ["styled-component"]);
    assert_eq!(styled_holds("const A = styled.div`color: red;`;\n<A $tone=\"quiet\" />"), ["custom-prop"]);
    let one = |code: &str| {
        let outcome = library_scan(code, &crate::emotion::STYLED_COMPONENTS_SX);
        outcome.holds.iter().map(|h| h.kind).collect::<Vec<_>>()
    };
    assert_eq!(one("import { createGlobalStyle } from 'styled-components';"), ["unsupported-api"]);
    assert_eq!(one("import * as sc from 'styled-components';"), ["namespace-import"]);
    assert_eq!(one("import styled from 'styled-components/native';"), ["unsupported-import"]);
    assert!(one("/** @jsxImportSource @emotion/react */\nimport { css } from 'styled-components';\n<div css={{}} />").is_empty());
    assert!(one("import { css } from '@emotion/react';\n<div css={{ color: 'red' }} />").is_empty());
}

#[test]
fn styled_components_turns_props_into_function_keys() {
    let outcome = styled_scan(
        "const gap = 4;
const Box = styled.div`
  color: ${p => p.$tone};
  margin: ${({ $wide }) => ($wide ? gap * 2 : gap)}px;
  &:hover { color: ${p => p.$tone}; }
`;
export const A = ({ tone }) => <Box $tone={tone} $wide id=\"a\" />;
",
    );
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    let expected = "import * as css from '@plumeria/core';
const gap = 4;
const styles = css.create({
  Box: (a, b) => ({
    color: a,
    margin: `${(b ? gap * 2 : gap)}px`,
    ':hover': {
      color: a,
    },
  }),
});
export const A = ({ tone }) => <div sx={styles.Box(tone, true)} id=\"a\" />;
";
    assert_eq!(outcome.rewritten.unwrap(), expected);
    assert_eq!(styled_holds("const A = styled.div`color: ${p => p.c};`;\n<A />"), ["missing-prop"]);
    assert_eq!(styled_holds("const A = styled.div`color: ${p => p.c};`;\n<A c={pick()} />"), ["prop-value"]);
    assert_eq!(styled_holds("const A = styled.div`color: ${p => p.on && css`color: red;`};`;\n<A />"), ["dynamic-value"]);
    assert_eq!(styled_holds("const A = styled.div`color: ${p => { return p.c; }};`;\n<A />"), ["dynamic-value"]);
    assert_eq!(styled_holds("const A = styled.div`color: ${(p, t) => p.c};`;\n<A />"), ["dynamic-value"]);
    assert_eq!(styled_holds("const A = styled.div`color: ${p => p};`;\n<A />"), ["dynamic-value"]);
}

fn vanilla(code: &str) -> Converted {
    crate::vanilla_extract::convert("src/Button.css.ts", code)
}

#[test]
fn vanilla_moves_styles_into_create() {
    let code = "import { style, styleVariants, keyframes } from '@vanilla-extract/css';

export const fade = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });
const base = style({ padding: 8 });
export const button = style([base, {
  color: 'red',
  animationName: fade,
  ':hover': { color: 'blue' },
  selectors: { '&:focus-visible, &[data-on]': { color: 'green' } },
  '@media': { '(min-width: 640px)': { padding: 16 } },
}]);
export const size = styleVariants({ small: { fontSize: 12 }, large: { fontSize: 20 } });
";
    let expected = "import * as css from '@plumeria/core';

export const fade = css.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });
export const styles = css.create({
  base: {
    padding: 8,
  },
  button: {
    color: 'red',
    animationName: fade,
    ':hover': {
      color: 'blue',
    },
    ':focus-visible': {
      color: 'green',
    },
    '[data-on]': {
      color: 'green',
    },
    '@media (min-width: 640px)': {
      padding: 16,
    },
  },
});
export const size = css.create({
  small: {
    fontSize: 12,
  },
  large: {
    fontSize: 20,
  },
});
";
    let out = vanilla(code);
    assert!(out.reports.is_empty(), "{:?}", kinds(&out));
    assert_eq!(out.code, expected);
    assert_eq!(out.composes.get("button").cloned(), Some(vec!["base".to_string()]));
    assert!(out.variants.contains("size"));
}

#[test]
fn vanilla_leaves_no_gap_where_merged_styles_stood() {
    let code = "import { style } from '@vanilla-extract/css';\n\nexport const card = style({ padding: 24 });\n\nexport const title = style({ fontSize: 18 });\n";
    let out = vanilla(code);
    assert!(out.reports.is_empty(), "{:?}", kinds(&out));
    assert!(out.code.starts_with("import * as css from '@plumeria/core';\n\nexport const styles = css.create({\n"), "{}", out.code);

    let crlf = vanilla(&code.replace('\n', "\r\n"));
    assert!(crlf.reports.is_empty(), "{:?}", kinds(&crlf));
    assert!(crlf.code.starts_with("import * as css from '@plumeria/core';\r\n\r\nexport const styles = css.create({"), "{:?}", crlf.code);
}

#[test]
fn vanilla_holds_what_it_does_not_carry() {
    let held = |code: &str| kinds(&vanilla(&format!("import {{ style, globalStyle, createVar }} from '@vanilla-extract/css';\n{code}")));
    assert_eq!(held("globalStyle('a', { color: 'red' });"), ["unsupported-api"]);
    assert_eq!(held("const v = createVar();"), ["unsupported-api"]);
    assert_eq!(held("export const a = style({ selectors: { '& > p': { color: 'red' } } });"), ["unsupported-selector"]);
    assert_eq!(held("export const a = style({ color: ['red', 'blue'] });"), ["fallback-value"]);
    assert_eq!(held("export const a = style({ vars: {} });"), ["vars"]);
    assert_eq!(held("export const a = style({ paddingTop: 1, padding: 2 });"), ["rank-order"]);
    assert_eq!(held("import { t } from './theme.css';\nexport const a = style({ color: t });"), ["sheet-import"]);
}

#[test]
fn vanilla_rewrites_named_imports() {
    let sheet = Sheet {
        path: "src/Button.css.ts".to_string(),
        target: crate::vanilla_extract::target_of("src/Button.css.ts"),
        converted: vanilla(
            "import { style, styleVariants } from '@vanilla-extract/css';
const base = style({ padding: 8 });
export const button = style([base, { color: 'red' }]);
export const size = styleVariants({ small: { fontSize: 12 } });
",
        ),
    };
    let code = "import { button, size as sz } from './Button.css';
export const A = ({ s, on }) => <button className={on ? sz.small : undefined}><i className={sz[s]} /><b className={button} /></button>;
";
    let result = run_with(code, &[sheet], None);
    assert!(result.holds.is_empty(), "{:?}", result.holds);
    let expected = "import { styles, size as sz } from './Button.styles';
export const A = ({ s, on }) => <button sx={on ? sz.small : undefined}><i sx={sz[s]} /><b sx={[styles.base, styles.button]} /></button>;
";
    assert_eq!(result.output, expected);
}

#[test]
fn vanilla_expands_a_shorthand_style_property() {
    let sheet = Sheet {
        path: "src/Button.css.ts".to_string(),
        target: crate::vanilla_extract::target_of("src/Button.css.ts"),
        converted: vanilla("import { style } from '@vanilla-extract/css';\nexport const button = style({ color: 'red' });\n"),
    };
    let code = "import { button } from './Button.css';\nconst classes = { button };\n";
    let result = run_with(code, &[sheet], None);
    assert!(result.holds.is_empty(), "{:?}", result.holds);
    let expected = "import * as css from '@plumeria/core';\nimport { styles } from './Button.styles';\nconst classes = { button: css.use(styles.button) };\n";
    assert_eq!(result.output, expected);
}

#[test]
fn vanilla_preserves_namespace_variant_reads() {
    let sheet = Sheet {
        path: "src/Button.css.ts".to_string(),
        target: crate::vanilla_extract::target_of("src/Button.css.ts"),
        converted: vanilla("import { style, styleVariants, keyframes } from '@vanilla-extract/css';\nexport const fade = keyframes({ to: { opacity: 1 } });\nconst base = style({ padding: 8 });\nexport const button = style([base, { color: 'red' }]);\nexport const background = styleVariants({ primary: { color: 'blue' } });"),
    };
    let code = "import * as s from './Button.css';\nconst view = <b className={s.button}><i className={s.background[props.variant]} /></b>;";
    let result = run_with(code, std::slice::from_ref(&sheet), None);
    assert!(result.holds.is_empty(), "{:?}", result.holds);
    assert_eq!(result.output, "import * as s from './Button.styles';\nconst view = <b sx={[s.styles.base, s.styles.button]}><i sx={s.background[props.variant]} /></b>;");
    for (access, kind) in [("s.fade", "missing"), ("s.buton", "missing"), ("s[key]", "dynamic-access")] {
        let code = format!("import * as s from './Button.css';\nconst value = {access};");
        assert_eq!(run_with(&code, std::slice::from_ref(&sheet), None).holds, [kind], "{access}");
    }
}

#[test]
fn asks_for_init_before_migrating() {
    assert!(!crate::set_up(None));
    assert!(!crate::set_up(Some(r#"{ "dependencies": { "@plumeria/core": "*" } }"#)));
    assert!(!crate::set_up(Some(r#"{ "devDependencies": { "@plumeria/unplugin": "*" } }"#)));
    assert!(crate::set_up(Some(r#"{ "dependencies": { "@plumeria/core": "*" }, "devDependencies": { "@plumeria/unplugin": "*" } }"#)));
    assert!(crate::set_up(Some(r#"{ "dependencies": { "@plumeria/core": "*", "@plumeria/next-plugin": "*" } }"#)));
    assert!(!crate::set_up(Some(r#"{ "overrides": { "@plumeria/core": "*", "@plumeria/unplugin": "*" } }"#)));
    assert!(!crate::set_up(Some("not json")));
}

#[test]
fn vanilla_holds_a_sheet_it_does_not_read() {
    let code = "import { style } from '@vanilla-extract/css';\nexport const button = style({ color: 'red' });\n";
    for extension in ["tsx", "jsx", "mjs", "cjs"] {
        let out = crate::vanilla_extract::convert(&format!("src/Button.css.{extension}"), code);
        assert_eq!(kinds(&out), ["unsupported-extension"], "{extension}");
    }
}

#[test]
fn vanilla_keeps_what_a_held_sheet_imports() {
    let files = |entries: &[(&str, &str)]| -> Vec<(String, String)> {
        entries.iter().map(|(path, text)| (path.to_string(), text.to_string())).collect()
    };
    let kinds_of = |sheets: &[Sheet], path: &str| -> Vec<&'static str> {
        sheets.iter().find(|s| s.path == path).map(|s| kinds(&s.converted)).unwrap_or_default()
    };
    let b = "import { style } from '@vanilla-extract/css';\nexport const b = style({ color: 'red' });\n";

    let sheets = crate::vanilla_extract::collect(
        &files(&[
            ("src/a.css.tsx", "import { style } from '@vanilla-extract/css';\nimport { b } from './b.css';\nexport const a = style([b]);\n"),
            ("src/b.css.ts", b),
        ]),
        None,
        |_| false,
    );
    assert_eq!(kinds_of(&sheets, "src/a.css.tsx"), ["unsupported-extension"]);
    assert_eq!(kinds_of(&sheets, "src/b.css.ts"), ["imported-by-sheet"]);

    let sheets = crate::vanilla_extract::collect(
        &files(&[
            ("src/button.css.tsx", "import { recipe } from '@vanilla-extract/recipes';\nexport const button = recipe({});\n"),
            ("src/card.css.ts", "import { recipe } from '@vanilla-extract/recipes';\nexport const card = recipe({});\n"),
            ("src/plain.ts", "import { recipe } from '@vanilla-extract/recipes';\n"),
        ]),
        None,
        |_| false,
    );
    assert_eq!(kinds_of(&sheets, "src/button.css.tsx"), ["unsupported-extension"]);
    assert_eq!(kinds_of(&sheets, "src/card.css.ts"), ["unsupported-import"]);
    assert_eq!(sheets.len(), 2);

    let sheets = crate::vanilla_extract::collect(
        &files(&[
            ("src/tokens.css.mjs", "export { color } from './theme.css';\n"),
            ("src/theme.css.ts", "import { style } from '@vanilla-extract/css';\nexport const color = style({ color: 'red' });\n"),
            ("src/other.css.ts", "export const gap = 4;\n"),
        ]),
        None,
        |_| false,
    );
    assert_eq!(kinds_of(&sheets, "src/tokens.css.mjs"), ["unsupported-extension"]);
    assert_eq!(kinds_of(&sheets, "src/theme.css.ts"), ["imported-by-sheet"]);
    assert_eq!(sheets.len(), 2);
}

fn to_styled(code: &str) -> crate::emotion::Outcome {
    library_scan(&format!("import styled, {{ css }} from 'styled-components';\n{code}"), &crate::emotion::STYLED_COMPONENTS)
}

#[test]
fn styled_components_move_to_plumeria_styled() {
    let outcome = to_styled("export const Box = styled.div`\n  padding: 8px;\n  &:hover { color: blue; }\n`;\nexport const App = () => <Box id=\"a\" {...rest} />;\n");
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    assert_eq!(
        outcome.rewritten.as_deref().unwrap(),
        "import { styled } from '@plumeria/react';\nexport const Box = styled.div({\n  padding: '8px',\n  ':hover': {\n    color: 'blue',\n  },\n});\nexport const App = () => <Box id=\"a\" {...rest} />;\n"
    );
    assert_eq!(outcome.renamed, None);

    let aliased = library_scan("import sc from 'styled-components';\nconst Box = sc('section')({ margin: 0 });\n", &crate::emotion::STYLED_COMPONENTS);
    assert_eq!(
        aliased.rewritten.as_deref().unwrap(),
        "import { styled as sc } from '@plumeria/react';\nconst Box = sc.section({\n  margin: 0,\n});\n"
    );

    let holds = |code: &str| to_styled(code).holds.iter().map(|h| h.kind).collect::<Vec<_>>();
    assert_eq!(holds("const Box = styled.div`color: ${(p) => p.tone};`;\n<Box tone=\"red\" />"), ["styled-props"]);
    assert_eq!(holds("const base = css`color: red;`;\nconst Box = styled.div`${base}; padding: 0;`;"), ["styled-mixin"]);
    assert_eq!(holds("const Box = styled(Link)`color: red;`;"), ["styled-component"]);
    assert_eq!(holds("const a = 1, Box = styled.div`color: red;`;"), ["mixed-declaration"]);
}

#[test]
fn styled_components_rename_the_sheet_to_tsx() {
    let plan = |file: &str, sheet: &str| {
        let user = "import { Article } from './Card.styles';\n\nexport const Card = () => <Article>Card</Article>;\n";
        let sources = vec![(file.to_string(), sheet.to_string()), ("src/Card.tsx".to_string(), user.to_string())];
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let sheet = "import styled from 'styled-components';\n\nexport const Article = styled.article`\n  padding: 24px;\n`;\n";
    let out = plan("src/Card.styles.ts", sheet);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?} {:?}", out[0].holds, out[1].holds);
    assert_eq!(out[0].renamed.as_deref(), Some("src/Card.styles.tsx"));
    assert_eq!(
        out[0].rewritten.as_deref().unwrap(),
        "import { styled } from '@plumeria/react';\n\nexport const Article = styled.article({\n  padding: '24px',\n});\n"
    );
    assert!(out[1].rewritten.is_none());

    assert_eq!(plan("src/Card.styles.js", sheet)[0].renamed.as_deref(), Some("src/Card.styles.jsx"));
    let kinds = |file: &str, sheet: &str| plan(file, sheet)[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>();
    assert_eq!(kinds("src/Card.styles.mts", sheet), ["styled-extension"]);
    assert_eq!(kinds("src/Card.styles.ts", &format!("{sheet}export const id = <T,>(x: T) => x;\nexport const n = <number>1;\n")), ["styled-extension"]);
}

#[test]
fn styled_components_follow_the_rename_in_explicit_imports() {
    let plan = |files: &[(&str, &str)]| {
        let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let sheet = "import styled from 'styled-components';\n\nexport const Article = styled.article`\n  padding: 24px;\n`;\n";
    let out = plan(&[
        ("src/Card.styles.ts", sheet),
        ("src/Card.tsx", "import { Article } from './Card.styles.ts';\n\nexport const Card = () => <Article>Card</Article>;\n"),
        ("src/index.ts", "export * from \"./Card.styles.ts\";\nexport { Article as A } from './Card.styles.ts';\n"),
        ("src/Other.tsx", "import { Article } from './Card.styles';\nimport type { X } from './Card.styles.js';\n"),
    ]);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?}", out.iter().map(|o| &o.holds).collect::<Vec<_>>());
    assert_eq!(out[0].renamed.as_deref(), Some("src/Card.styles.tsx"));
    assert_eq!(
        out[1].rewritten.as_deref().unwrap(),
        "import { Article } from './Card.styles.tsx';\n\nexport const Card = () => <Article>Card</Article>;\n"
    );
    assert_eq!(
        out[2].rewritten.as_deref().unwrap(),
        "export * from \"./Card.styles.tsx\";\nexport { Article as A } from './Card.styles.tsx';\n"
    );
    assert!(out[3].rewritten.is_none());

    let out = plan(&[("src/Card.styles.js", sheet), ("src/Card.jsx", "import { Article } from './Card.styles.js';\n")]);
    assert_eq!(out[0].renamed.as_deref(), Some("src/Card.styles.jsx"));
    assert_eq!(out[1].rewritten.as_deref().unwrap(), "import { Article } from './Card.styles.jsx';\n");

    let out = plan(&[
        ("src/Card.styles.ts", sheet),
        ("src/Card.tsx", "import { createGlobalStyle } from 'styled-components';\nimport { Article } from './Card.styles.ts';\n"),
    ]);
    assert!(out.iter().all(|file| file.rewritten.is_none()));
    assert_eq!(out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["linked-to-held"]);
}

#[test]
fn styled_components_hold_a_rename_onto_an_existing_file() {
    let sources: Vec<(String, String)> = [
        ("src/Button.ts", "import styled from 'styled-components';\n\nexport const Button = styled.button`\n  padding: 8px;\n`;\n"),
        ("src/Button.tsx", "export const Other = () => null;\n"),
        ("src/App.tsx", "import { Button } from './Button.ts';\n\nexport const App = () => <Button>Go</Button>;\n"),
    ]
    .iter()
    .map(|(f, t)| (f.to_string(), t.to_string()))
    .collect();
    let out = crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS);
    assert!(out[0].rewritten.is_none() && out[0].renamed.is_none());
    assert_eq!(out[0].holds.iter().map(|h| (h.kind, h.detail.as_str())).collect::<Vec<_>>(), [("styled-extension", "src/Button.tsx exists")]);
    assert!(out[1].rewritten.is_none());
    assert!(out[2].rewritten.is_none(), "{:?}", out[2].rewritten);
}

#[test]
fn styled_components_hold_a_component_rendered_with_as() {
    let plan = |files: &[(&str, &str)]| {
        let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
    let kinds = |out: &[crate::emotion::Outcome]| out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>();

    let out = plan(&[("src/Box.styles.ts", sheet), ("src/App.tsx", "import { Box } from './Box.styles';\nexport const App = () => <Box as=\"a\" href=\"/\" />;\n")]);
    assert_eq!(kinds(&out), ["styled-as"]);
    assert_eq!(out[0].holds[0].detail, "Box at src/App.tsx:2:26");
    assert!(out.iter().all(|file| file.rewritten.is_none() && file.renamed.is_none()));

    let out = plan(&[("src/Box.styles.ts", sheet), ("src/App.tsx", "import { Box as B } from './Box.styles';\nexport const App = () => <B forwardedAs=\"a\" />;\n")]);
    assert_eq!(kinds(&out), ["styled-as"]);

    let out = plan(&[("src/Box.styles.ts", sheet), ("src/App.tsx", "import * as S from './Box.styles';\nexport const App = () => <S.Box as=\"a\" />;\n")]);
    assert_eq!(kinds(&out), ["styled-as"]);

    let local = format!("{sheet}export const App = () => <Box as=\"a\" />;\n");
    let out = plan(&[("src/Box.styles.tsx", &local)]);
    assert_eq!(kinds(&out), ["styled-as"]);

    let out = plan(&[
        ("src/Box.styles.ts", sheet),
        ("src/App.tsx", "import { Box } from './Box.styles';\nimport { Link } from './Link';\nexport const App = () => <><Box id=\"a\" /><Link as=\"a\" /></>;\n"),
    ]);
    assert!(out[0].holds.is_empty(), "{:?}", out[0].holds);
    assert_eq!(out[0].renamed.as_deref(), Some("src/Box.styles.tsx"));
}

#[test]
fn styled_components_hold_type_arguments() {
    let holds = |code: &str| to_styled(code).holds.iter().map(|h| (h.kind, h.detail.clone())).collect::<Vec<_>>();
    let held = vec![("styled-type-arguments", "Button".to_string())];
    assert_eq!(holds("const Button = styled.button<{ $compact?: boolean }>`color: red;`;"), held);
    assert_eq!(holds("const Button = styled('button')<{ $compact?: boolean }>`color: red;`;"), held);
    assert_eq!(holds("const Button = styled.button<{ $compact?: boolean }>({ color: 'red' });"), held);
    assert!(to_styled("const Button = styled.button`color: red;`;").holds.is_empty());
}

#[test]
fn styled_components_follow_the_rename_in_require() {
    let plan = |files: &[(&str, &str)]| {
        let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let sheet = "import styled from 'styled-components';\n\nexport const Article = styled.article`\n  padding: 24px;\n`;\n";
    let out = plan(&[("src/Card.styles.js", sheet), ("src/Card.js", "const { Article } = require('./Card.styles.js');\n")]);
    assert!(out.iter().all(|file| file.holds.is_empty()), "{:?}", out[0].holds);
    assert_eq!(out[0].renamed.as_deref(), Some("src/Card.styles.jsx"));
    assert_eq!(out[1].rewritten.as_deref().unwrap(), "const { Article } = require('./Card.styles.jsx');\n");

    let out = plan(&[
        ("src/Card.styles.js", sheet),
        ("src/Card.test.js", "jest.mock('./Card.styles.js');\nconst { Article } = require('./Card.styles.js');\n"),
    ]);
    assert!(out.iter().all(|file| file.rewritten.is_none() && file.renamed.is_none()));
    assert_eq!(
        out[0].holds.iter().map(|h| (h.kind, h.detail.as_str())).collect::<Vec<_>>(),
        [("styled-extension", "path named at src/Card.test.js:1:11")]
    );
}

#[test]
fn styled_components_hold_a_tag_that_is_not_an_identifier() {
    let outcome = to_styled("export const Button = styled('my-button')`color: red;`;\n");
    assert_eq!(outcome.holds.iter().map(|h| (h.kind, h.detail.as_str())).collect::<Vec<_>>(), [("styled-tag", "my-button")]);
    assert!(outcome.rewritten.is_none());

    let sources = vec![("src/Button.styles.ts".to_string(), "import styled from 'styled-components';\nexport const Button = styled('my-button')`color: red;`;\n".to_string())];
    let out = crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS);
    assert_eq!(out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["styled-tag"]);
    assert!(out[0].rewritten.is_none() && out[0].renamed.is_none());

    assert!(to_styled("export const Button = styled('button')`color: red;`;\n").holds.is_empty());
}

#[test]
fn styled_components_follow_as_through_reexports_and_spreads() {
    let plan = |files: &[(&str, &str)]| {
        let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
    let held = |out: &[crate::emotion::Outcome]| out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>() == ["styled-as"];
    let user = "import { Box } from './ui';\nexport const App = () => <Box as=\"a\" />;\n";

    assert!(held(&plan(&[("src/ui/Box.ts", sheet), ("src/ui/index.ts", "export { Box } from './Box';\n"), ("src/App.tsx", user)])));
    assert!(held(&plan(&[("src/ui/Box.ts", sheet), ("src/ui/index.ts", "export * from './Box';\n"), ("src/App.tsx", user)])));
    assert!(held(&plan(&[
        ("src/ui/Box.ts", sheet),
        ("src/ui/index.ts", "import { Box } from './Box';\nexport { Box };\n"),
        ("src/App.tsx", user),
    ])));

    let default_sheet = "import styled from 'styled-components';\n\nconst Box = styled.div`\n  padding: 8px;\n`;\nexport default Box;\n";
    assert!(held(&plan(&[("src/Box.ts", default_sheet), ("src/App.tsx", "import Box from './Box';\nexport const App = () => <Box as=\"a\" />;\n")])));

    let spread = "import { Box } from './Box';\nexport const App = () => <Box {...{ as: 'a', href: '/' }} />;\n";
    assert!(held(&plan(&[("src/Box.ts", sheet), ("src/App.tsx", spread)])));
    let plain = "import { Box } from './Box';\nexport const App = () => <Box {...{ href: '/' }} />;\n";
    assert!(plan(&[("src/Box.ts", sheet), ("src/App.tsx", plain)])[0].holds.is_empty());
}

#[test]
fn styled_components_read_the_named_styled_import() {
    let named = |code: &str, lib| library_scan(code, lib);
    let outcome = named("import { styled } from 'styled-components';\nconst Box = styled.div`margin: 0;`;\n", &crate::emotion::STYLED_COMPONENTS);
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    assert_eq!(
        outcome.rewritten.as_deref().unwrap(),
        "import { styled } from '@plumeria/react';\nconst Box = styled.div({\n  margin: '0',\n});\n"
    );

    let aliased = named("import { styled as sc } from 'styled-components';\nconst Box = sc.div({ margin: 0 });\n", &crate::emotion::STYLED_COMPONENTS);
    assert!(aliased.rewritten.as_deref().unwrap().starts_with("import { styled as sc } from '@plumeria/react';\n"));

    let sx = named(
        "import { styled } from 'styled-components';\nconst Box = styled.div`margin: 0;`;\nexport const App = () => <Box />;\n",
        &crate::emotion::STYLED_COMPONENTS_SX,
    );
    assert!(sx.holds.is_empty(), "{:?}", sx.holds);
    assert!(sx.rewritten.as_deref().unwrap().contains("<div sx={styles.Box} />"), "{}", sx.rewritten.as_deref().unwrap());

    let theme = named("import { styled, useTheme } from 'styled-components';\nconst Box = styled.div`margin: 0;`;\n", &crate::emotion::STYLED_COMPONENTS);
    assert_eq!(theme.holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["unsupported-api"]);
    assert!(theme.rewritten.is_none());
}

#[test]
fn styled_components_import_every_styled_alias() {
    let outcome = library_scan(
        "import styled from 'styled-components';\nimport sc from 'styled-components';\nconst A = styled.div({ margin: 0 });\nconst B = sc.button({ margin: 0 });\n",
        &crate::emotion::STYLED_COMPONENTS,
    );
    assert!(outcome.holds.is_empty(), "{:?}", outcome.holds);
    assert!(
        outcome.rewritten.as_deref().unwrap().starts_with("import { styled, styled as sc } from '@plumeria/react';\n"),
        "{}",
        outcome.rewritten.as_deref().unwrap()
    );
}

#[test]
fn styled_components_resolve_spread_props_for_as() {
    let plan = |user: &str| {
        let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
        let sources = vec![("src/Box.ts".to_string(), sheet.to_string()), ("src/App.tsx".to_string(), user.to_string())];
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let kinds = |user: &str| plan(user)[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>();
    let head = "import { Box } from './Box';\n";

    for spread in [
        "const linkProps = { as: 'a', href: '/' } as const;\nexport const App = () => <Box {...linkProps} />;\n",
        "const p = { href: '/', id: 'x' };\nexport const App = () => <Box {...p} />;\n",
        "const props = {};\nexport function Link(props: object) {\n  return <Box {...props} />;\n}\n",
        "const props = {};\nObject.assign(props, { as: 'a' });\nexport const App = () => <Box {...props} />;\n",
        "export const App = (o: object) => <Box {...{ ...o }} />;\n",
        "export const App = (o: object) => <Box {...(o as object)} />;\n",
    ] {
        assert_eq!(kinds(&format!("{head}{spread}")), ["styled-spread"], "{spread}");
    }
    assert_eq!(kinds(&format!("{head}export const App = () => <Box {{...{{ as: 'a' }}}} {{...rest}} />;\n")), ["styled-as"]);

    let fine = plan(&format!("{head}export const App = () => <Box {{...{{ id: 'x' }}}} />;\n"));
    assert!(fine[0].holds.is_empty(), "{:?}", fine[0].holds);
    assert_eq!(fine[0].renamed.as_deref(), Some("src/Box.tsx"));
}

#[test]
fn styled_components_hold_a_component_used_as_a_value() {
    let plan = |files: &[(&str, &str)]| {
        let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
        let mut sources = vec![("src/Box.ts".to_string(), sheet.to_string())];
        sources.extend(files.iter().map(|(f, t)| (f.to_string(), t.to_string())));
        crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
    };
    let kinds = |files: &[(&str, &str)]| plan(files)[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>();
    let user = |code: &str| kinds(&[("src/App.tsx", code)]);

    for code in [
        "import { Box } from './Box';\nexport const App = () => <Route component={Box} />;\n",
        "import { Box } from './Box';\nconst B = Box;\nexport const App = () => <B as=\"a\" />;\n",
        "import { createElement } from 'react';\nimport { Box } from './Box';\nexport const App = () => createElement(Box, { as: 'a' });\n",
        "import { Box } from './Box';\nexport const parts = { Box };\n",
        "import { Box } from './Box';\nBox.displayName = 'Box';\n",
        "import * as S from './Box';\nexport const App = () => <Route component={S.Box} />;\n",
        "import * as S from './Box';\nexport const all = S;\n",
        "export const App = () => import('./Box');\n",
        "const ui = require('./Box');\nexport const App = () => <ui.Box />;\n",
    ] {
        assert_eq!(user(code), ["styled-value"], "{code}");
    }
    assert_eq!(user("const { Box } = require('./Box');\nexport const App = () => <Box as=\"a\" />;\n"), ["styled-as"]);
    assert_eq!(
        kinds(&[("src/ui.ts", "export * as ui from './Box';\n"), ("src/App.tsx", "import { ui } from './ui';\nexport const App = () => <ui.Box as=\"a\" />;\n")]),
        ["styled-as"]
    );
    assert_eq!(
        kinds(&[("src/ui.ts", "export * as ui from './Box';\n"), ("src/App.tsx", "import { ui } from './ui';\nexport const all = ui;\n")]),
        ["styled-value"]
    );

    let fine = plan(&[
        ("src/index.ts", "export { Box } from './Box';\nexport { Box as Panel } from './Box';\n"),
        (
            "src/App.tsx",
            "import type { ComponentProps } from 'react';\nimport { Box } from './index';\nimport * as S from './Box';\nconst { Box: Same } = require('./Box');\ntype P = ComponentProps<typeof Box>;\nconst theme = { colors: { Box: 'red' } };\nexport const color = theme.colors.Box;\nexport const App = () => <><Box id=\"a\" /><S.Box /><Same /></>;\n",
        ),
    ]);
    assert!(fine[0].holds.is_empty(), "{:?}", fine[0].holds);
    assert_eq!(fine[0].renamed.as_deref(), Some("src/Box.tsx"));
}

#[test]
fn styled_components_follow_as_through_default_and_wide_reexports() {
    let plan = |files: Vec<(String, String)>| crate::emotion::plan(&files, None, "sx", &crate::emotion::STYLED_COMPONENTS);
    let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
    let kinds = |out: &[crate::emotion::Outcome]| out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>();

    let out = plan(vec![
        ("src/Box.ts".to_string(), sheet.to_string()),
        ("src/entry.ts".to_string(), "import { Box } from './Box';\nexport default Box;\n".to_string()),
        ("src/App.tsx".to_string(), "import Link from './entry';\nexport const App = () => <Link as=\"a\" />;\n".to_string()),
    ]);
    assert_eq!(kinds(&out), ["styled-as"]);

    let mut files = vec![("src/Box.ts".to_string(), sheet.to_string())];
    let mut index = String::from("export * from './Box';\n");
    for i in 0..100 {
        files.push((format!("src/m{i}.ts"), format!("export const m{i} = {i};\n")));
        index.push_str(&format!("export * from './m{i}';\n"));
    }
    files.push(("src/index.ts".to_string(), index));
    files.push(("src/App.tsx".to_string(), "import { Box } from './index';\nexport const App = () => <Box as=\"a\" />;\n".to_string()));
    assert_eq!(kinds(&plan(files)), ["styled-as"]);
}

#[test]
fn styled_components_prefer_an_explicit_reexport_over_export_star() {
    let sheet = "import styled from 'styled-components';\n\nexport const Box = styled.div`\n  padding: 8px;\n`;\n";
    let sources: Vec<(String, String)> = [
        ("src/A.ts", sheet),
        ("src/B.ts", sheet),
        ("src/index.ts", "export { Box } from './A';\nexport * from './B';\n"),
        ("src/App.tsx", "import { Box } from './index';\nexport const App = () => <Box as=\"a\" />;\n"),
    ]
    .iter()
    .map(|(f, t)| (f.to_string(), t.to_string()))
    .collect();
    let out = crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS);
    assert_eq!(out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["styled-as"]);
    assert!(out[0].rewritten.is_none());
    assert!(out[1].holds.is_empty(), "{:?}", out[1].holds);
    assert_eq!(out[1].renamed.as_deref(), Some("src/B.tsx"));
}

fn styled_plan(files: &[(&str, &str)]) -> Vec<crate::emotion::Outcome> {
    let sources: Vec<(String, String)> = files.iter().map(|(f, t)| (f.to_string(), t.to_string())).collect();
    crate::emotion::plan(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS)
}

#[test]
fn styled_components_convert_the_components_beside_a_hold() {
    let out = styled_plan(&[(
        "src/App.tsx",
        "import styled, { useTheme } from 'styled-components';\n\nconst Box = styled.div`\n  margin: 0;\n`;\nconst Tone = styled.p`\n  color: ${(p) => p.theme.tone};\n`;\n",
    )]);
    assert_eq!(
        out[0].rewritten.as_deref().unwrap(),
        "import styled, { useTheme } from 'styled-components';\nimport { styled as plumeriaStyled } from '@plumeria/react';\n\nconst Box = plumeriaStyled.div({\n  margin: '0',\n});\nconst Tone = styled.p`\n  color: ${(p) => p.theme.tone};\n`;\n"
    );
    assert_eq!(out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["unsupported-api", "dynamic-value"]);

    let again = styled_plan(&[(
        "src/App.tsx",
        "import styled from 'styled-components';\nimport { styled as plumeriaStyled } from '@plumeria/react';\nconst A = plumeriaStyled.div({ margin: 0 });\nconst B = styled.p`margin: 0;`;\n",
    )]);
    assert_eq!(
        again[0].rewritten.as_deref().unwrap(),
        "import { styled as plumeriaStyled } from '@plumeria/react';\nconst A = plumeriaStyled.div({ margin: 0 });\nconst B = plumeriaStyled.p({\n  margin: '0',\n});\n"
    );
    assert!(again[0].holds.is_empty(), "{:?}", again[0].holds);
}

#[test]
fn styled_components_keep_the_name_when_no_styled_is_left() {
    let out = styled_plan(&[(
        "src/App.tsx",
        "import styled, { createGlobalStyle } from 'styled-components';\nconst Global = createGlobalStyle`body { margin: 0; }`;\nconst Box = styled.div`margin: 0;`;\n",
    )]);
    assert!(
        out[0].rewritten.as_deref().unwrap().starts_with(
            "import { createGlobalStyle } from 'styled-components';\nimport { styled } from '@plumeria/react';\nconst Global = createGlobalStyle`body"
        ),
        "{:?}",
        out[0].rewritten
    );
    assert_eq!(out[0].holds.iter().map(|h| h.detail.as_str()).collect::<Vec<_>>(), ["createGlobalStyle"]);
}

#[test]
fn styled_components_leave_what_the_rest_of_the_project_still_needs() {
    let sheet = "import styled, { keyframes } from 'styled-components';\nconst spin = keyframes`to { rotate: 1turn; }`;\nexport const Free = styled.i`margin: 0;`;\nexport const Base = styled.a`margin: 0;`;\nexport const Wide = styled(Base)`width: 1px;`;\nexport const Icon = styled.b`margin: 0;`;\nexport const Row = styled.p`${Icon} { margin: 1px; }`;\nexport const Tab = styled.u`margin: 0;`;\nexport const Spin = styled.s`animation: ${spin} 1s;`;\n";
    let user = "import { Tab as T } from './ui';\nexport const App = () => <T as=\"a\" />;\n";
    let out = styled_plan(&[("src/ui.tsx", sheet), ("src/App.tsx", user)]);
    let text = out[0].rewritten.as_deref().unwrap();
    assert_eq!(text.matches("plumeriaStyled.").count(), 1, "{text}");
    assert!(text.contains("export const Free = plumeriaStyled.i({"));
    assert!(out[0].holds.iter().any(|h| h.kind == "styled-as" && h.detail == "Tab at src/App.tsx:2:26"), "{:?}", out[0].holds);
    assert!(out[1].rewritten.is_none());
}

#[test]
fn styled_components_rename_a_partly_converted_file_only_when_no_path_names_it() {
    let sheet = "import styled from 'styled-components';\nexport const Box = styled.div`margin: 0;`;\nexport const Wide = styled(Link)`margin: 0;`;\n";
    let out = styled_plan(&[("src/ui.ts", sheet), ("src/App.tsx", "import { Box } from './ui';\n")]);
    assert_eq!(out[0].renamed.as_deref(), Some("src/ui.tsx"));
    for user in ["import { Box } from './ui.ts';\n", "jest.mock('./ui.ts');\n"] {
        assert!(styled_plan(&[("src/ui.ts", sheet), ("src/App.tsx", user)])[0].rewritten.is_none(), "{user}");
    }
}

#[test]
fn styled_components_hold_values_the_compiler_refuses() {
    let out = styled_plan(&[
        ("src/size.ts", "export const H = 40;\n"),
        (
            "src/ui.tsx",
            "import styled from 'styled-components';\nimport { H } from './size';\nconst W = 8;\nconst A = styled.a`height: ${H}px;`;\nconst B = styled.b`margin: 0 !important;`;\nconst C = styled.i`width: ${W}px;`;\n",
        ),
    ]);
    assert_eq!(out[1].holds.iter().map(|h| h.kind).collect::<Vec<_>>(), ["dynamic-value", "important"]);
    let text = out[1].rewritten.as_deref().unwrap();
    assert!(text.contains("const C = plumeriaStyled.i({") && text.contains("A = styled.a`") && text.contains("B = styled.b`"), "{text}");
}

#[test]
fn styled_components_read_important_as_the_compiler_does() {
    let held = |code: &str| to_styled(code).holds.iter().any(|h| h.kind == "important");
    for value in ["0 !important", "0 !IMPORTANT", "0 ! important", "0!important", "0 ! /* x */ Important"] {
        assert!(held(&format!("const A = styled.a({{ margin: '{value}' }});")), "{value}");
        assert!(held(&format!("const M = '{value}';\nconst A = styled.a({{ ':hover': {{ margin: M }} }});")), "{value}");
        assert!(held(&format!("const S = {{ m: '{value}' }};\nconst A = styled.a({{ margin: S.m }});")), "{value}");
    }
    assert!(held("const A = styled.a`margin: 0 ! IMPORTANT;`;"));
    for code in [
        "const A = styled.a`content: '!important';`;",
        "const A = styled.a({ content: '\"a !important\"' });",
        "const A = styled.a({ backgroundImage: 'url(\"!important\")' });",
        "const M = '0 !important';\nconst A = styled.a({ margin: 0 });",
    ] {
        let out = to_styled(code);
        assert!(out.holds.is_empty() && out.rewritten.is_some(), "{code} {:?}", out.holds);
    }
}

#[test]
fn styled_components_judge_a_component_the_same_alone_or_beside_a_hold() {
    for (code, kind) in [
        ("let A = styled.a`margin: 0;`;\n", "styled-not-const"),
        ("const A: React.FC = styled.a`margin: 0;`;\n", "styled-type-annotation"),
        ("const { A } = styled.a`margin: 0;`;\n", "destructured-style"),
        ("const A = styled.a`margin: 0 !IMPORTANT;`;\n", "important"),
    ] {
        for beside in ["", "const Z = styled(Link)`margin: 0;`;\n"] {
            let out = styled_plan(&[("src/a.tsx", &format!("import styled from 'styled-components';\n{code}{beside}"))]);
            assert!(out[0].rewritten.is_none(), "{code}{beside}");
            assert_eq!(out[0].holds.iter().filter(|h| h.kind == kind).count(), 1, "{code}{beside} {:?}", out[0].holds);
        }
    }
}

#[test]
fn an_import_without_names_stays_for_the_types_it_augments() {
    let types = |name: &str| format!("import '{name}';\n\ndeclare module '{name}' {{\n  export interface Theme {{ tone: string }}\n}}\n");
    let styled = styled_plan(&[("src/styled.d.ts", &types("styled-components"))]);
    let sx = library_scan(&types("styled-components"), &crate::emotion::STYLED_COMPONENTS_SX);
    let emotion = library_scan(&types("@emotion/react"), &crate::emotion::EMOTION);
    for out in [&styled[0], &sx, &emotion] {
        assert!(out.rewritten.as_ref().is_none_or(|text| text.starts_with("import '")), "{:?}", out.rewritten);
        assert!(out.holds.is_empty(), "{:?}", out.holds);
    }
    assert!(styled[0].rewritten.is_none());
}

#[test]
fn styled_components_hold_a_component_given_props_it_would_not_filter() {
    let sheet = "import styled from 'styled-components';\nexport const Box = styled.a`margin: 0;`;\nexport const Free = styled.b`margin: 0;`;\n";
    let kinds = |props: &str| {
        let user = format!("import {{ Box, Free }} from './ui';\nexport const App = () => <><Box {props} /><Free id=\"a\" /></>;\n");
        let out = styled_plan(&[("src/ui.tsx", sheet), ("src/App.tsx", &user)]);
        let text = out[0].rewritten.clone().unwrap();
        assert!(text.contains("Free = plumeriaStyled.b(") || text.contains("Free = styled.b({"), "{text}");
        assert_eq!(text.contains("Box = styled.a`"), !out[0].holds.is_empty(), "{props} {text}");
        out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>()
    };
    for props in ["className=\"x\"", "$on className={x}", "{...{ className: 'x' }}", "{...rest} className=\"x\""] {
        assert_eq!(kinds(props), ["styled-classname"], "{props}");
    }
    for props in ["$on", "tone=\"red\"", "active", "{...{ $on: true }}"] {
        assert_eq!(kinds(props), ["styled-prop"], "{props}");
    }
    for props in ["", "href=\"/\" onClick={go} aria-label=\"a\" data-x=\"1\" key=\"k\" ref={r} style={s} sx={s}", "crossOrigin=\"\" referrerPolicy=\"origin\""] {
        assert!(kinds(props).is_empty(), "{props}");
    }
    assert_eq!(kinds("as=\"b\" className=\"x\""), ["styled-as"]);
}

#[test]
fn styled_components_follow_a_member_only_through_a_grouped_module() {
    let sheet = "import styled from 'styled-components';\nexport const Root = styled.a`margin: 0;`;\n";
    let kinds = |group: &str| {
        let user = "import { Table } from './table';\nexport const App = () => <Table.Root tone=\"red\" />;\n";
        let out = styled_plan(&[("src/ui.tsx", sheet), ("src/table.ts", group), ("src/App.tsx", user)]);
        out[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>()
    };
    assert!(kinds("import { Table } from 'some-package';\nexport { Table };\n").is_empty());
    assert_eq!(kinds("export * as Table from './ui';\n"), ["styled-prop"]);
    assert_eq!(kinds("import * as Table from './ui';\nexport { Table };\n"), ["styled-prop"]);
    assert_eq!(kinds("import { Root } from './ui';\nexport const Table = { Root };\n"), ["styled-value"]);
}

#[test]
fn styled_components_hold_a_component_a_held_style_selects_by_tag() {
    let moved = |held: &str| {
        let code = format!(
            "import styled, {{ css, createGlobalStyle }} from 'styled-components';\nconst P = styled.p`margin-top: 0;`;\nconst B = styled.b`margin-top: 0;`;\nconst I = styled.i`margin-top: 0;`;\n{held}\n"
        );
        let out = styled_plan(&[("src/a.tsx", &code)]);
        let text = out[0].rewritten.clone().unwrap_or_default();
        let selected = out[0].holds.iter().filter(|h| h.kind == "styled-selected").map(|h| h.detail.clone()).collect::<String>();
        let moved: String = ["P", "B", "I"].into_iter().filter(|n| !text.is_empty() && !text.contains(&format!("const {n} = styled.{}`", n.to_lowercase()))).collect();
        assert_eq!(moved.len() + selected.len(), 3, "{held}");
        moved
    };
    for held in [
        "const Z = styled(X)`p { margin-top: 1px; }`;",
        "const Z = styled(X)`& > p:first-child, a.b { color: red; }`;",
        "const Z = styled.div`@media (width > 1px) { .x p { margin-top: ${(q) => q.b}; } }`;",
        "const Z = styled.div({ p: { marginTop: 10 } });",
        "const Z = styled.div.attrs({ id: 'x' })`color: red; p { margin-top: 1px; }`;",
        "const mix = css`p { margin-top: 1px; }`;",
        "const Z = styled(X)`${(q) => q.on && css`p { margin-top: 1px; }`}`;",
        "const Z = styled(X)`&:not(p) { margin-top: 1px; }`;",
    ] {
        assert_eq!(moved(held), "BI", "{held}");
    }
    for held in ["> * { margin-top: 1px; }", "> :first-child { margin: 0; }", "& > [data-x] { margin: 0; }", "[data-x] { margin: 0; }", ".a, [data-x]:hover { margin: 0; }", "& [hidden] { margin: 0; }", ".x > :not(:last-child) { margin: 0; }"] {
        assert_eq!(moved(&format!("const Z = styled(X)`{held}`;")), "", "{held}");
    }
    for held in [
        "const Z = styled(X)`:hover { color: red; } &.p { color: red; } &-p { color: red; } .p, #p, &[p], &:not([p]), &:not(.a)[p] { color: red; }`;",
        "const Z = styled(X)`transition: p 1s; /* p { */ color: red;\n// p {\n`;",
        "const G = createGlobalStyle`p { margin: 0; }`;",
    ] {
        assert_eq!(moved(held), "PBI", "{held}");
    }
}

#[test]
fn styled_components_follow_a_grouped_module_through_renamed_reexports() {
    let sheet = "import styled from 'styled-components';\nexport const Root = styled.a`margin: 0;`;\n";
    let kinds = |files: &[(&str, &str)], import: &str, prop: &str| {
        let user = format!("{import}\nexport const App = () => <Grid.Root {prop} />;\n");
        let mut all = vec![("src/ui.tsx", sheet), ("src/App.tsx", user.as_str())];
        all.extend(files);
        styled_plan(&all)[0].holds.iter().map(|h| h.kind).collect::<Vec<_>>()
    };
    let named = "import { Grid } from './index';";
    let star = ("src/table.ts", "export * as Table from './ui';\n");
    for (prop, kind) in [("tone=\"red\"", "styled-prop"), ("className=\"x\"", "styled-classname"), ("as=\"b\"", "styled-as")] {
        assert_eq!(kinds(&[star, ("src/index.ts", "export { Table as Grid } from './table';\n")], named, prop), [kind]);
        assert_eq!(kinds(&[star, ("src/index.ts", "import { Table } from './table';\nexport { Table as Grid };\n")], named, prop), [kind]);
        assert_eq!(
            kinds(&[star, ("src/mid.ts", "export { Table as Sheet } from './table';\n"), ("src/index.ts", "export { Sheet as Grid } from './mid';\n")], named, prop),
            [kind]
        );
        assert_eq!(kinds(&[star, ("src/index.ts", "export { Table as default } from './table';\n")], "import Grid from './index';", prop), [kind]);
        assert_eq!(kinds(&[("src/index.ts", "import * as T from './ui';\nexport default T;\n")], "import Grid from './index';", prop), [kind]);
    }
    assert!(kinds(&[("src/index.ts", "export { Table as Grid } from 'some-package';\n")], named, "tone=\"red\"").is_empty());
}

#[test]
fn styled_components_hold_matching_exports_in_the_imported_workspace_package() {
    let sheet = "import styled from 'styled-components';\nexport const Box = styled.a`margin: 0;`;\nexport const Free = styled.b`margin: 0;`;\n";
    let plan = |source: &str, prop: &str| {
        let user = format!("import {{ Box as Link }} from '{source}';\nexport const App = () => <Link {prop} />;\n");
        let sources = vec![
            ("ui/src/a.tsx".to_string(), sheet.to_string()),
            ("ui/src/b.tsx".to_string(), sheet.to_string()),
            ("ui/demo/app.tsx".to_string(), sheet.to_string()),
            ("app.tsx".to_string(), user),
        ];
        let manifests = [
            ("ui/package.json", r#"{"name":"@acme/ui"}"#.to_string()),
            ("ui/demo/package.json", r#"{"name":"demo"}"#.to_string()),
        ];
        crate::emotion::plan_with_packages(&sources, None, "sx", &crate::emotion::STYLED_COMPONENTS, manifests.into_iter())
    };
    for (prop, kind) in [("tone='red'", "styled-prop"), ("className='x'", "styled-classname"), ("as='b'", "styled-as")] {
        for source in ["@acme/ui", "@acme/ui/buttons"] {
            let out = plan(source, prop);
            for file in &out[..2] {
                assert_eq!(file.holds.iter().map(|h| h.kind).collect::<Vec<_>>(), [kind]);
                let text = file.rewritten.as_deref().unwrap();
                assert!(text.contains("Box = styled.a`") && text.contains("Free = plumeriaStyled.b("), "{text}");
            }
            assert!(out[2].holds.is_empty());
        }
    }
    let out = plan("demo", "as='b'");
    assert!(out[..2].iter().all(|file| file.holds.is_empty()));
    assert_eq!(out[2].holds[0].kind, "styled-as");
    assert!(plan("@acme/ui-kit", "tone='red'").iter().all(|file| file.holds.is_empty()));
}

#[test]
fn styled_components_hold_a_child_a_parent_in_another_file_selects_by_tag() {
    let held = |parent: &str, app: &str| {
        let list = format!("import styled, {{ css }} from 'styled-components';\n{parent}\n");
        let item = "import styled from 'styled-components';\nexport const Item = styled.li`margin-top: 0;`;\nexport const Other = styled.li`margin-top: 0;`;\n";
        let base = "import styled from 'styled-components';\nexport const Base = styled.ul`li { margin-top: 1px; }`;\n";
        let app = format!("import {{ List, Plain }} from './list';\nimport {{ Item, Other }} from './index';\nexport const App = () => {app};\n");
        let files = [("src/list.tsx", list.as_str()), ("src/item.tsx", item), ("src/base.tsx", base), ("src/index.ts", "export * from './item';\n"), ("src/App.tsx", app.as_str())];
        let out = styled_plan(&files);
        let text = out[1].rewritten.clone().unwrap_or_default();
        assert_eq!(text.contains("Item = styled.li`"), !out[1].holds.is_empty(), "{parent} {app} {text}");
        assert!(text.contains("Other = plumeriaStyled.li(") || text.contains("Other = styled.li("), "{text}");
        assert!(out[1].holds.iter().all(|h| h.kind == "styled-selected" && h.detail.starts_with("Item at src/App.tsx:3:")), "{:?}", out[1].holds);
        !out[1].holds.is_empty()
    };
    let list = "export const List = styled.ul`li { margin-top: 1px; }`;";
    for app in [
        "<List><Item /></List>",
        "<List><div>{rows.map((r) => <Item key={r} />)}</div></List>",
        "<List><Panel><Item /></Panel></List>",
        "<><Other /><List>{on && <Item />}</List></>",
    ] {
        assert!(held(list, app), "{app}");
    }
    for app in ["<><List /><Item /></>", "<Item><List /></Item>", "<div><Item /></div>"] {
        assert!(!held(list, app), "{app}");
    }
    for parent in [
        "export const List = styled(Box)`> * { margin: 1px; }`;",
        "const mix = css`li { margin: 1px; }`;\nexport const List = styled.ul`${mix}`;",
        "import { Base } from './base';\nexport const List = styled(Base)`color: red;`;",
        "export const List = styled.ul({ '& > li': { margin: 1 } });",
    ] {
        assert!(held(parent, "<List><Item /></List>"), "{parent}");
    }
    for parent in ["export const List = styled.ul`p { margin-top: 1px; }`;", "export const List = styled.ul`margin-top: 1px;`;", "export const List = styled(Box)`&:hover { color: red; }`;"] {
        assert!(!held(parent, "<List><Item /></List>"), "{parent}");
    }
}

#[test]
fn styled_components_report_a_child_selected_in_its_own_file_once() {
    let out = styled_plan(&[(
        "src/a.tsx",
        "import styled from 'styled-components';\nconst List = styled.ul`li { margin-top: 1px; }`;\nconst Item = styled.li`margin-top: 0;`;\nconst Free = styled.b`margin: 0;`;\nexport const App = () => <List><Item /></List>;\n",
    )]);
    assert_eq!(out[0].holds.iter().filter(|h| h.kind == "styled-selected").map(|h| h.detail.as_str()).collect::<Vec<_>>(), ["Item"]);
    let text = out[0].rewritten.as_deref().unwrap();
    assert!(text.contains("Item = styled.li`") && text.contains("Free = plumeriaStyled.b("), "{text}");
}
