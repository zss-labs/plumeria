use std::sync::OnceLock;

use rustc_hash::FxHashMap;

use crate::js::Value;
use crate::js::number::number_to_string;

pub const EXCEPTION: &[&str] = &[
    "-webkit-animation-delay",
    "-webkit-animation-duration",
    "-webkit-animation-iteration-count",
    "-webkit-box-flex",
    "-webkit-box-flex-group",
    "-webkit-box-ordinal-group",
    "-webkit-column-count",
    "-webkit-columns",
    "-webkit-flex",
    "-webkit-flex-grow",
    "-webkit-flex-shrink",
    "-webkit-initial-letter",
    "-webkit-line-clamp",
    "-webkit-mask-box-image-slice",
    "-webkit-order",
    "-webkit-transition-delay",
    "-webkit-transition-duration",
    "animation-delay",
    "animation-duration",
    "animation-iteration-count",
    "aspect-ratio",
    "border-image-slice",
    "box-flex",
    "box-flex-group",
    "box-ordinal-group",
    "column-count",
    "columns",
    "fill-opacity",
    "flex",
    "flex-grow",
    "flex-line-count",
    "flex-shrink",
    "flood-opacity",
    "font-size-adjust",
    "font-weight",
    "grid-area",
    "grid-column",
    "grid-column-end",
    "grid-column-start",
    "grid-row",
    "grid-row-end",
    "grid-row-start",
    "hyphenate-limit-chars",
    "hyphenate-limit-lines",
    "initial-letter",
    "line-clamp",
    "line-height",
    "mask-border-slice",
    "math-depth",
    "max-lines",
    "opacity",
    "order",
    "orphans",
    "reading-order",
    "scale",
    "shape-image-threshold",
    "stop-opacity",
    "stroke-miterlimit",
    "stroke-opacity",
    "tab-size",
    "text-autospace-size",
    "transition-delay",
    "transition-duration",
    "widows",
    "z-index",
    "zoom",
];

pub fn exception_camel_case() -> &'static [String] {
    static CAMEL: OnceLock<Vec<String>> = OnceLock::new();
    CAMEL.get_or_init(|| EXCEPTION.iter().map(|prop| hyphen_to_upper(prop)).collect())
}

fn hyphen_to_upper(property: &str) -> String {
    let chars: Vec<char> = property.chars().collect();
    let mut out = String::with_capacity(property.len());
    let mut index = 0;
    while index < chars.len() {
        if chars[index] == '-' && index + 1 < chars.len() && chars[index + 1].is_ascii_lowercase() {
            out.push(chars[index + 1].to_ascii_uppercase());
            index += 2;
        } else {
            out.push(chars[index]);
            index += 1;
        }
    }
    out
}

pub fn is_exception(css_prop: &str) -> bool {
    EXCEPTION.contains(&css_prop)
}

fn lightning_value(css_prop: &str, value: &str) -> Option<String> {
    use lightningcss::printer::PrinterOptions;
    use lightningcss::stylesheet::{MinifyOptions, ParserOptions, StyleAttribute};

    thread_local! {
        static CACHE: std::cell::RefCell<FxHashMap<(String, String), Option<String>>> =
            std::cell::RefCell::new(FxHashMap::default());
    }
    let key = (css_prop.to_string(), value.to_string());
    if let Some(hit) = CACHE.with(|cache| cache.borrow().get(&key).cloned()) {
        return hit;
    }
    let code = format!("{css_prop}:{value}");
    let normalized = StyleAttribute::parse(&code, ParserOptions::default())
        .ok()
        .and_then(|mut attribute| {
            attribute.minify(MinifyOptions::default());
            attribute
                .to_css(PrinterOptions {
                    minify: true,
                    ..PrinterOptions::default()
                })
                .ok()
        })
        .and_then(|out| {
            out.code
                .strip_prefix(css_prop)
                .and_then(|rest| rest.strip_prefix(':'))
                .map(str::to_string)
        });
    CACHE.with(|cache| cache.borrow_mut().insert(key, normalized.clone()));
    normalized
}

pub fn apply_css_unit(value: &Value, css_prop: &str) -> String {
    match value {
        Value::Num(number) => {
            if is_exception(css_prop) || css_prop.starts_with("--") {
                number_to_string(*number)
            } else {
                format!("{}px", number_to_string(*number))
            }
        }
        Value::Str(text) => text.clone(),
        other => other.to_js_string(),
    }
}

pub fn apply_css_value(value: &Value, css_prop: &str) -> String {
    let raw = apply_css_unit(value, css_prop);
    if css_prop.starts_with("--") {
        return raw;
    }
    lightning_value(css_prop, &raw).unwrap_or(raw)
}

pub fn camel_to_kebab_case(property: &str) -> String {
    if property.starts_with("--")
        || (!property.starts_with("ms")
            && property
                .bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-'))
    {
        return property.to_string();
    }
    let prefixed;
    let property = if property.starts_with("ms")
        || property.starts_with("Moz")
        || property.starts_with("Webkit")
    {
        prefixed = format!("-{property}");
        prefixed.as_str()
    } else {
        property
    };
    let chars: Vec<char> = property.chars().collect();
    let mut first: Vec<char> = Vec::with_capacity(chars.len() + 4);
    let mut index = 0;
    while index < chars.len() {
        let c = chars[index];
        if index + 1 < chars.len()
            && (c.is_ascii_lowercase() || c.is_ascii_digit())
            && chars[index + 1].is_ascii_uppercase()
        {
            first.push(c);
            first.push('-');
            first.push(chars[index + 1]);
            index += 2;
        } else {
            first.push(c);
            index += 1;
        }
    }
    let mut second: Vec<char> = Vec::with_capacity(first.len() + 4);
    let mut index = 0;
    while index < first.len() {
        if first[index].is_ascii_uppercase() {
            let mut end = index;
            while end < first.len() && first[end].is_ascii_uppercase() {
                end += 1;
            }
            let run = end - index;
            if run >= 2 && end < first.len() && first[end].is_ascii_lowercase() {
                second.extend_from_slice(&first[index..end - 1]);
                second.push('-');
                second.push(first[end - 1]);
                second.push(first[end]);
                index = end + 1;
                continue;
            }
            second.extend_from_slice(&first[index..end]);
            index = end;
            continue;
        }
        second.push(first[index]);
        index += 1;
    }
    second.into_iter().collect::<String>().to_lowercase()
}

pub fn kebab_to_camel_case(property: &str) -> String {
    if property.starts_with("--") {
        return property.to_string();
    }
    let camel = hyphen_to_upper(property);
    let bytes = camel.as_bytes();
    if bytes.len() >= 3 && bytes[0] == b'M' && bytes[1] == b's' && bytes[2].is_ascii_uppercase() {
        return format!("ms{}", &camel[2..]);
    }
    camel
}

pub fn is_at_rule(prop: &str) -> bool {
    prop.starts_with("@media")
        || prop.starts_with("@container")
        || prop.starts_with("@supports")
        || prop.starts_with("@starting-style")
}
