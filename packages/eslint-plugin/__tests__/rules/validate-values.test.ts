import { RuleTester } from 'eslint';
import { validateValues } from '../../src/rules/validate-values';

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
  },
});

ruleTester.run('validate-values', validateValues, {
  valid: [
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textDecorationLine: ' underline', contain: 'strict ', borderColor: ' red ' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { animationIterationCount: 2.5, columns: 3, borderImageSlice: 1.5, width: 100, zIndex: -1, opacity: 0.5, lineHeight: 1.5, flex: 1 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { mathDepth: 0, zIndex: 0 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { mathDepth: -1, zIndex: 0 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { columns: 0, animationIterationCount: 0, borderImageSlice: 0 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { constructor: 'red', toString: 'blue', r: 10, fill: \`url(#a) red\` } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; function example(css) { css.create({ s: { color: 'bogus' } }); }`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { gap: 'normal 1rem', gridGap: '8px normal', textEmphasis: 'filled dot red', outline: 'auto', scrollPaddingTop: 'auto', flexWrap: 'balance' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { anchorName: '--日本語', containerName: 'カード', viewTransitionClass: 'a\\\\.b', positionArea: 'center center', positionAnchor: '--1', textBoxEdge: 'text text', textBox: 'trim-start cap alphabetic', textAutospace: 'ideograph-alpha ideograph-numeric punctuation insert', textDecorationSkip: 'objects leading-spaces trailing-spaces edges', imageResolution: 'from-image 2x snap', whiteSpaceTrim: 'discard-before discard-inner', speakAs: 'spell-out digits no-punctuation', textFit: 'shrink per-line 80%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textBox: 'trim-end auto', masonryAutoFlow: 'pack var(--order)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textDecoration: 'underline overline dotted 2px currentColor', clip: 'rect(auto 10px 10px auto)', WebkitLineClamp: 2, order: -1, zIndex: +2, containerName: '--card sidebar', viewTransitionClass: 'card --hero' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { containIntrinsicHeight: 'auto 100px', cornerTopShape: 'round bevel', interestDelayStart: '1s', unknownProperty: 'value' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { anchorName: '--a, --b', containerName: 'card sidebar', page: 'cover', positionAnchor: '--tip', animationComposition: 'add, replace', viewTimelineAxis: 'x', alignTracks: 'safe center, first baseline', columnRuleInset: '4px overlap-join / 10%', containIntrinsicSize: 'auto 100px auto none', cornerShape: 'round superellipse(2) bevel notch', cornerTopLeftShape: 'squircle', corner: '10px 20% / 5px round superellipse(2)', cornerTop: 'scoop 8px', cornerBlockStart: '4px 8px / 2px', cornerTopLeft: '12px 6px squircle', cornerTopRight: 'round 10px / 20px', borderRadius: 'calc(var(--r) - 2px) 0', borderEndEndRadius: 'calc(8px + -2px)', cornerBottomLeft: '8px superellipse( -1)',borderTopLeftRadius: 0,cornerEndStart: 'bevel', cornerBottomRight: 8,textDecorationInset: '1px 2px', viewTimelineInset: 'auto 10%', scrollSnapCoordinate: '0 0, 50% 50%', scrollSnapDestination: 'center top', interestDelay: 'normal 200ms', fitTolerance: '10%', fontSmooth: '2px', pathLength: '100', d: 'path("M0 0 L10 10")', clip: 'rect(0, 10px, 10px, 0)', objectViewBox: 'inset(10% 20%)', dynamicRangeLimit: 'dynamic-range-limit-mix(standard 50%, no-limit 50%)', fontWidth: '75%', positionArea: 'top span-left', textBoxEdge: 'cap alphabetic', textBox: 'trim-both cap alphabetic', textDecorationSkip: 'objects spaces', imageResolution: 'from-image 2x', textFit: 'grow per-line', timelineTriggerActivationRange: 'entry 10% exit 90%', timelineTriggerActiveRangeStart: 'cover 20%', rule: '1px solid red', rowRule: 'thick dashed', rowRuleStyle: 'dotted', WebkitMaskImage: 'url(mask.png)', animation: 'fade 1s ease-in', container: 'card / inline-size', textDecoration: 'underline wavy red', bufferedRendering: 'static', colorRendering: 'optimizeSpeed', containIntrinsicWidth: 200 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { floodColor: 'red', rowRuleColor: 'rgb(0 0 0 / 50%)', WebkitTapHighlightColor: 'transparent', cx: '50%', y: 10, columnHeight: 'auto', ruleWidth: 'thin', WebkitTextStrokeWidth: '1px', gridGap: '8px 4%', floodOpacity: '40%', boxFlex: 1.5, orphans: 2, WebkitLineClamp: 'none', lineClamp: 3, hyphenateLimitLines: 'no-limit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { fieldSizing: 'content', readingFlow: 'grid-rows', textBoxTrim: 'trim-both', WebkitFontSmoothing: 'antialiased', ruleStyle: 'dashed', pageBreakInside: 'avoid', glyphOrientationVertical: '90deg', interpolateSize: 'allow-keywords', boxDirection: 'inherit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType();`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ ...options });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: dynamic, initialValue: '1px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: 1, initialValue: '1px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>', initialValue: dynamic });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>', initialValue: true });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>+', initialValue: 'calc(1px + 2px) 3px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: 'small+', initialValue: 'small' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>+', initialValue: ' 1px  2px ' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '*', other: true, initialValue: 'x' });`,
    },
    // css.varType initial values the browser registers
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '10px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '1vw' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: 'calc(1px + 2px)' });`,
    },
    ...[
      ['<length>', 'min(1px, 2px)'],
      ['<length>', 'clamp(1px, 2px, 3px)'],
      ['<time>', 'max(2s, 1s)'],
      ['<number>', 'min(1, 2)'],
      ['<number>', 'calc(sin(90deg))'],
      ['<length>', 'calc(10px * sin(30deg))'],
      ['<angle>', 'acos(0)'],
      ['<angle>', 'atan2(1px, 2px)'],
      ['<number>', 'sign(1px)'],
      ['<length-percentage>', 'min(10%, 1px)'],
      ['<length>', 'round(up, 1px, 2px)'],
      ['<length>', 'calc(clamp(none, 2px, 3px))'],
      ['<length>', 'clamp(1px, 2px, none)'],
      ['<number>', 'log(8, 2)'],
      ['<number>', 'round(2.5)'],
      ['<number>', 'round(up, 2.5)'],
      ['<length>', 'round(5px, 1px)'],
      ['<number>', 'calc(1px / 1px)'],
      ['<number>', 'calc(1s / 500ms)'],
      ['<length>', 'calc(2px * 3px / 1px)'],
      ['<length>', 'calc((2px + 4px) / 2)'],
      ['<length-percentage>', 'calc((1px * 2px + 10% * 2px) / 2px)'],
      ['<length-percentage>', 'calc((10% + 2px) * 20% / 1px)'],
      ['<length-percentage>', 'calc((10% + 2px) * 2px / 20%)'],
      ['<length>', 'calc(2px*3/2)'],
      ['<number>', 'sin(1deg + 10deg)'],
      ['<angle>', 'atan2(500ms, 1s)'],
      ['<length>', 'abs(-1px)'],
      ['<custom-ident>', '日本語'],
      ['<custom-ident>', '--brand'],
      ['<custom-ident>', 'foo'],
    ].map(([syntax, initialValue]) => ({
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '${syntax}', initialValue: '${initialValue}' });`,
    })),
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '0' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length-percentage>', initialValue: '50%' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<number>', initialValue: 0.5 });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<integer>', initialValue: '3' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<angle>', initialValue: '0deg' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<time>', initialValue: '200ms' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<resolution>', initialValue: '2x' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<color>', initialValue: 'red' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<color>', initialValue: 'currentcolor' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<color> | <length>', initialValue: 'red' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<color> | <length>', initialValue: '10px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>+', initialValue: '1px 2px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>#', initialValue: '1px, 2px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: 'small | medium', initialValue: 'small' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<transform-function>', initialValue: 'rotate(10deg)' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<transform-list>', initialValue: 'rotate(10deg) scale(2)' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<string>', initialValue: '"1em"' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<custom-ident>', initialValue: 'auto-fill' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '*', initialValue: 'var(--x)' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<lenght>', initialValue: '1px' });`,
    },
    {
      code: `import { varType } from '@plumeria/core'; const v = varType({ syntax: '<length>', initialValue: '1px' });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: '1em', height: 'var(--x)' } });`,
    },
    // Basic keywords
    {
      code: `import { create } from '@plumeria/core'; const styles = create({ s: { color: 'red' } });`,
    },
    {
      code: `import { keyframes } from '@plumeria/core'; const anim = keyframes({ s: { color: 'red' } });`,
    },
    {
      code: `import { viewTransitionClass } from '@plumeria/core'; const vt = viewTransitionClass({ s: { color: 'red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const above = css.positionTry({ positionArea: 'top', marginBottom: '8px' });`,
    },
    {
      code: `import plumeria from '@plumeria/core'; const styles = plumeria.create({ s: { color: 'red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { 'color': 'red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: myVar } });`,
    },

    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 20 } });`,
    },

    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"a\\b var("' } });`,
    },
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'var(--content, "a\\b var(")' } });`,
    },

    // Number value accepted for length property (not rejected)
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { zIndex: 10 } });`,
    },
    {
      // Computed member access
      code: 'import * as css from "@plumeria/core"; css["create"]({ s: { color: "red" } });',
    },
    {
      // String literal import
      code: 'import { "create" as c } from "@plumeria/core"; c({ s: { color: "red" } });',
    },
    {
      // Non-Identifier object in MemberExpression
      code: 'import * as css from "@plumeria/core"; (function(){ return css; })().create({ s: { color: "red" } });',
    },
    {
      // Non-Identifier callee
      code: 'import * as css from "@plumeria/core"; (function(){})()',
    },
    {
      // Non-ObjectExpression argument
      code: 'import { create } from "@plumeria/core"; create(arg);',
    },
    {
      // Non-Plumeria import
      code: 'import * as other from "other"; other.create({ s: { color: "red" } });',
    },
    {
      // Another non-Plumeria import specifier
      code: 'import { create } from "other"; create({ s: { color: "red" } });',
    },
    {
      // Non-CSS member access
      code: 'import * as css from "@plumeria/core"; css.somethingElse();',
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>', initialValue: '10PX' });`,
    },
    {
      // No arguments
      code: 'import { create } from "@plumeria/core"; create();',
    },
    {
      // Multiple arguments
      code: 'import { create } from "@plumeria/core"; create({}, {});',
    },
    {
      // Non-Identifier object in MemberExpression
      code: 'import * as css from "@plumeria/core"; (css).create({});',
    },
    {
      // No imports at all
      code: 'const x = someFunc();',
    },
    {
      // Spread element in style object
      code: 'import { create } from "@plumeria/core"; create({ s: { ...spread } });',
    },
    // Coverage for !isCssProperties (no import)
    { code: `create({ s: { color: 'red' } });` },
    // Coverage for prop.value.type !== 'ObjectExpression' in create call
    { code: `import { create } from '@plumeria/core'; create({ s: 1 });` },
    // Coverage for stringNameProperties branch
    {
      code: `import { create } from '@plumeria/core'; create({ s: { animationName: 'myAnim', fontFamily: 'Arial' } });`,
    },
    // Coverage for compted property branch
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { [dynamicKey]: {} } });`,
    },
    {
      code: `
    import * as css from '@plumeria/core';
    css.create({
      testClass: {
        border: 'var(--my-border-width) var(--my-border-style)',
        outline: 'var(--outline-w) var(--outline-s) var(--outline-c)',
        borderTop: 'var(--bw, 1px) var(--bs, solid)',
      }
    });
  `,
    },
    ...[
      ['transition', '`opacity 1s,\n  color 2s`'],
      ['animation', '`fade 1s,\n  slide 2s`'],
      ['fontFamily', '`Arial,\n  sans-serif`'],
      ['padding', "'1px  2px'"],
      ['margin', "'1px\\t2px'"],
      ['borderRadius', "'10px  20px'"],
      ['gap', "'1rem  2rem'"],
      ['color', "'red/**/'"],
      ['width', "'10px/**/'"],
      ['color', "'rgb(0 /*x*/ 0 0)'"],
      ['display', "'inline /*a*/ flex'"],
      ['flexFlow', "'wrap row'"],
      ['flexFlow', "'wrap-reverse column'"],
      ['flex', "'10px 2 1'"],
      ['flex', "'auto 2'"],
      ['flex', "'50%'"],
      ['flex', "'1 1 0%'"],
      ['flex', "'1 1 50%'"],
      ['flex', "'1 0 0%'"],
      ['flex', "'1 1 min-content'"],
      ['flex', "'1 1 fit-content(30px)'"],
      ['textShadow', "'1px 1px 2px red'"],
      ['textShadow', "'red 1px 1px'"],
      ['aspectRatio', "'auto 16 / 9'"],
      ['clipPath', "'circle()'"],
      ['clipPath', "'ellipse()'"],
      ['shapeOutside', "'circle()'"],
      ['shapeOutside', "'ellipse()'"],
      ['offsetPath', "'circle()'"],
      ['offsetPath', "'ellipse()'"],
      ['fontStyle', "'oblique 10deg'"],
      ['fontStyle', "'oblique -90deg'"],
      ['fontFeatureSettings', `'"liga" 2'`],
      ['fontVariantNumeric', "'lining-nums tabular-nums slashed-zero'"],
      ['fontVariant', "'small-caps lining-nums'"],
      ['fontVariantAlternates', "'swash(a) historical-forms stylistic(b)'"],
      ['borderImage', "'30 round'"],
      ['borderImage', "'url(a) 30 / / 2'"],
      ['borderImage', "'round url(a) 30'"],
      ['borderImage', "'url(a) 30 / 10px / 2 round stretch'"],
      ['borderBlockStyle', "'solid dashed'"],
      ['borderInlineStyle', "'solid dashed'"],
      ['outline', "'auto red'"],
      ['outline', "'2px auto red'"],
      ['offsetRotate', "'45deg auto'"],
      ['offsetRotate', "'reverse 30deg'"],
      ['gridAutoFlow', "'dense row'"],
      ['gridAutoFlow', "'dense column'"],
      ['gridAutoFlow', "'row  dense'"],
      ['gridAutoFlow', "'row /*c*/ dense'"],
      ['gridTemplateColumns', "'[a] 1fr [b c] 2fr [d]'"],
      ['gridTemplateColumns', "'masonry'"],
      ['gridAutoRows', "'auto 100px'"],
      ['gridTemplateAreas', `'"a a ." "b b ."'`],
      ['gridTemplateAreas', `'"a b" "a b"'`],
      ['outlineOffset', "'-1px'"],
      ['scrollMargin', "'-1px'"],
      ['scrollSnapAlign', "'none start'"],
      ['scrollSnapAlign', "'center none'"],
      ['scrollSnapAlign', "'none none'"],
      ['scrollbarGutter', "'both-edges stable'"],
      ['justifyItems', "'left legacy'"],
      ['justifyItems', "'center legacy'"],
      ['justifyItems', "'legacy'"],
      ['textEmphasisStyle', "'dot open'"],
      ['textEmphasisStyle', "'circle filled'"],
      ['textIndent', "'hanging 1em'"],
      ['textIndent', "'each-line 2em'"],
      ['textIndent', "'1em each-line hanging'"],
      ['textIndent', "'-1em hanging'"],
      ['textIndent', "'10%'"],
      ['textIndent', "'hanging -5%'"],
      ['textIndent', "'10% each-line'"],
      ['whiteSpace', "'none'"],
      ['whiteSpace', "'preserve nowrap none'"],
      ['whiteSpace', "'preserve nowrap var(--trim)'"],
      ['transitionBehavior', "'normal, allow-discrete'"],
      ['whiteSpace', "'preserve nowrap'"],
      ['whiteSpace', "'wrap preserve'"],
      ['whiteSpace', "'collapse wrap'"],
      ['whiteSpace', "'pre'"],
      ['scrollbarColor', "'red blue'"],
      ['scrollbarColor', "'auto'"],
      ['quotes', `'"a" "b"'`],
      ['quotes', "'match-parent'"],
      ['justifyContent', "'safe center'"],
      ['justifyContent', "'stretch'"],
      ['alignContent', "'first baseline'"],
      ['borderImageOutset', '1'],
      ['borderImageOutset', "'0 2px'"],
      ['color', "'color-mix(in oklch longer hue, red, blue)'"],
      ['color', "'color-mix(in srgb, red, blue)'"],
      ['filter', "'blur()'"],
      ['filter', "'grayscale()'"],
      ['filter', "'blur(5px) grayscale()'"],
      ['filter', "'hue-rotate()'"],
      ['filter', "'hue-rotate(0)'"],
      ['filter', "'blur(0)'"],
      ['filter', "'hue-rotate(0deg)'"],
      ['filter', "'hue-rotate(-10deg)'"],
      ['filter', "'saturate(0)'"],
      ['filter', "'url(#a)'"],
      ['backdropFilter', "'brightness()'"],
      ['backgroundClip', "'text, border-box'"],
      ['backgroundClip', "'padding-box, text'"],
      ['backgroundClip', "'text border-area'"],
      ['backgroundClip', "'text'"],
      ['backgroundClip', "'border-box, content-box'"],
      ['mask', "'none, url(a)'"],
      ['mask', "'no-repeat url(a)'"],
      ['mask', "'luminance url(a)'"],
      ['mask', "'url(a) left 10px top 20px'"],
      ['mask', "'url(a) no-repeat'"],
      ['mask', "'url(a), url(b)'"],
      ['mask', "'url(a),url(b)'"],
      ['mask', "'url(a) center / 100% 50%'"],
      ['mask', "'url(a) center / cover'"],
      ['mask', "'url(a) center / cover repeat-x var(--mode)'"],
      ['mask', "'url(a) center / cover no-repeat border-box var(--mode)'"],
      ['mask', "'url(a), var(--layer)'"],
      ['mask', "'var(--image) center / var(--size)'"],
      ['maskRepeat', "'repeat , no-repeat'"],
      ['maskPosition', "'center , top'"],
      ['maskPosition', "'left top'"],
      ['maskPosition', "'left 10px top 20px'"],
      ['maskSize', "'cover , contain'"],
      ['maskSize', "'cover, contain'"],
      ['maskSize', "'10px auto'"],
      ['maskMode', "'alpha , luminance'"],
      ['maskBorder', "'30 round'"],
      ['maskBorder', "'url(a) 30 / / 2'"],
      ['maskBorder', "'url(a) 30 stretch'"],
      ['maskBorder', "'url(a) 1 2 3 4 fill'"],
      ['maskBorder', "'url(a) 30 repeat'"],
      ['maskBorderWidth', "'1 2 3 4'"],
      ['maskBorderOutset', "'0 2px'"],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: ${value} } });`,
    })),
    {
      code: `import * as css from '@plumeria/core'; const create = 'unrelated'; css[create]({ s: { color: 'bogus' } });`,
    },
    ...[
      ['width', '10'],
      ['color', `'red'`],
      ['opacity', '1e-1'],
      ['opacity', '0'],
      ['width', '0'],
      ['zoom', '1.25'],
      ['tabSize', '0'],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: ${value} } });`,
    })),
    ...[
      ['transform', 'var(--base) translateX(8px)'],
      ['transform', 'rotate(5deg) var(--extra)'],
      ['transform', 'var(--a) var(--b)'],
      ['transform', 'translate(var(--xy))'],
      ['transform', 'rotate(calc(var(--a) + 5deg))'],
      ['boxShadow', 'var(--shadow), 0 1px 2px black'],
      ['boxShadow', 'inset var(--xy) red'],
      ['filter', 'drop-shadow(var(--xy) red)'],
      ['textShadow', 'red var(--xy)'],
      ['textShadow', '0 0 black, var(--glow)'],
      ['transition', 'opacity var(--timing), color 200ms'],
      ['animation', 'fade 1s steps(var(--n))'],
      ['animation', 'var(--anim), spin 2s linear'],
      ['animation', 'fade 1s var(--next) spin 2s'],
      ['clipPath', 'circle(var(--position) 50% 50%)'],
      ['font', 'italic var(--size)/1.5 var(--family, Arial, sans-serif)'],
      ['clipPath', 'circle(var(--r) at center)'],
      ['clipPath', 'inset(var(--edges) round 4px)'],
      ['clipPath', 'shape(from 0 0, line to var(--end))'],
      ['backgroundImage', 'image-set(var(--src) 1x, url(b.png) 2x)'],
      ['backgroundImage', 'linear-gradient(var(--stops))'],
      ['backgroundImage', 'linear-gradient(var(--start, red), blue)'],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: '${value}' } });`,
    })),
    `const styles = css.create({ s: { color: 'red' } });\nimport * as css from '@plumeria/core';`,
    `const styles = make({ s: { color: 'red' } });\nimport { create as make } from '@plumeria/core';`,
    `import { create as __proto__ } from '@plumeria/core';\n__proto__({ s: { color: 'red' } });`,
    `import { create } from 'other-package';\ncreate({ s: { color: 'gren' } });`,
    `import { create } from '@plumeria/core';\nfunction f(create) { return create({ s: { color: 'gren' } }); }`,
  ],

  invalid: [
    ...[
      ['width', '10n', 'invalidPrimitive'],
      ['color', '/red/i', 'invalidPrimitive'],
      ['opacity', '1e309', 'validateValue'],
      ['opacity', '+1e309', 'validateValue'],
      ['strokeMiterlimit', '0.5', 'validateValue'],
      ['hyphenateLimitChars', '2.5', 'validateValue'],
      ['initialLetter', '0.5', 'validateValue'],
      ...[
        'width',
        'minWidth',
        'maxWidth',
        'height',
        'minHeight',
        'maxHeight',
        'inlineSize',
        'minInlineSize',
        'maxInlineSize',
        'blockSize',
        'minBlockSize',
        'maxBlockSize',
        'zoom',
        'columnWidth',
        'perspective',
        'tabSize',
        'shapeMargin',
        'columnHeight',
        'lineHeightStep',
        'containIntrinsicInlineSize',
        'fitTolerance',
      ].map((key) => [key, '-1', 'validateValue']),
    ].map(([key, value, messageId]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: ${value} } });`,
      errors: [{ messageId }],
    })),
    ...[
      `const styles = css.create({ s: { color: 'gren' } });\nimport * as css from '@plumeria/core';`,
      `const styles = make({ s: { color: 'gren' } });\nimport { create as make } from '@plumeria/core';`,
      `import { create as __proto__ } from '@plumeria/core';\n__proto__({ s: { color: 'gren' } });`,
    ].map((code) => ({ code, errors: [{ messageId: 'validateValue' }] })),
    ...[
      ['fieldSizing', `'auto'`],
      ['readingFlow', `'grid'`],
      ['textBoxTrim', `'both'`],
      ['WebkitFontSmoothing', `'smooth'`],
      ['ruleStyle', `'thick'`],
      ['pageBreakInside', `'always'`],
      ['interpolateSize', '1', 'invalidNumber'],
      ['anchorName', `'tip'`],
      ['containerName', `'1card'`],
      ['positionAnchor', `'tip'`],
      ['animationComposition', `'merge'`],
      ['alignTracks', `'safe stretch'`],
      ['columnRuleInset', `'4px 4px 4px'`],
      ['containIntrinsicSize', `'auto'`],
      ['cornerTopLeftShape', `'round bevel'`],
      ['cornerShape', `'curve'`],
      ['corner', `'10px 10px 10px 10px 10px'`],
      ['corner', `'round 10px bevel'`],
      ['cornerTop', `'10px 20px 30px'`],
      ['cornerTopLeft', `'10px 20px / 5px'`],
      ['cornerTopLeft', `'round bevel'`],
      ['borderRadius', `-4`],
      ['borderRadius', `'-4px'`],
      ['borderRadius', `'8px / -10%'`],
      ['borderTopLeftRadius', `'4px -2px'`],
      ['corner', `'round -4px'`],
      ['cornerTop', `-8`],
      ['interestDelay', `'200'`],
      ['d', `'M0 0'`],
      ['clip', `'circle(1px)'`],
      ['positionArea', `'top top'`],
      ['positionArea', `'top bottom'`],
      ['positionArea', `'left block-start'`],
      ['positionArea', `'none top'`],
      [
        'positionVisibility',
        `'anchors-valid anchors-visible no-overflow always'`,
      ],
      ['positionVisibility', `'anchors-valid anchors-valid'`],
      ['whiteSpaceTrim', `'none discard-before'`],
      ['textDecorationSkip', `'spaces leading-spaces'`],
      ['masonryAutoFlow', `'pack next'`],
      ['speakAs', `'literal-punctuation no-punctuation'`],
      ['textAutospace', `'insert replace'`],
      ['textFit', `'grow shrink'`],
      ['textBoxEdge', `'cap cap'`],
      ['textBoxEdge', `'alphabetic'`],
      ['textBoxEdge', `'cap'`],
      ['textBoxEdge', `'ex'`],
      ['textBox', `'alphabetic'`],
      ['textBox', `'cap'`],
      ['textBox', `'trim-start ex'`],
      ['textBox', `'trim-both trim-both'`],
      ['textBox', `'cap trim-both alphabetic'`],
      ['textBox', `'cap alphabetic text'`],
      ['textBox', `'trim-start alphabetic'`],
      ['imageResolution', `'2'`],
      ['imageResolution', `'1x 2x'`],
      ['imageResolution', `'snap'`],
      ['rowRuleStyle', `'wavy'`],
      ['colorRendering', `'fast'`],
      ['pathLength', '100', 'invalidNumber'],
      ['floodColor', `'10px'`],
      ['cx', `'auto'`],
      ['columnHeight', `'none'`],
      ['ruleWidth', `'thicker'`],
      ['gridGap', `'1px 2px 3px'`],
      ['boxOrdinalGroup', `'1.5'`],
      ['WebkitLineClamp', `'auto'`],
      ['lightingColor', '1', 'invalidNumber'],
      ['display', `'block inline'`],
      ['display', `'flex grid'`],
      ['display', `'grid list-item'`],
      ['display', `'list-item list-item'`],
      ['display', `'block flow list-item extra'`],
      ['display', `'block flex table'`],
      ['WebkitLineClamp', '1.5'],
      ['lineClamp', '0'],
      ['columnCount', `'0'`],
      ['zIndex', '1.5'],
      ['textDecoration', `'banana'`],
      ['textDecoration', `'underline none'`],
      ['textDecoration', `'solid dashed'`],
      ['textDecoration', `'underline underline'`],
      ['clip', `'rect(banana)'`],
      ['clip', `'rect(1px, 2px, 3px)'`],
      ['clip', `'rect(0, 0 0, 0)'`],
      ['WebkitLineClamp', '-1'],
      ['zIndex', '-1.5'],
      ['color', '-1', 'invalidNumber'],
      ['containerName', `'none sidebar'`],
      ['viewTransitionClass', `'card none'`],
      ['containerName', `'and'`],
      ['containerName', `'OR'`],
      ['containerName', `'card not'`],
      ['containerName', `'Default'`],
      ['containerName', `'card inherit'`],
      ['viewTransitionClass', `'default'`],
    ].map(([key, value, messageId = 'validateValue']) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: ${value} } });`,
      errors: [{ messageId }],
    })),
    ...[
      ['transform', 'var(--base) rotate(2px)'],
      ['transform', 'rotate(bogus(var(--a)))'],
      ['transform', 'scaleX(2px var(--x))'],
      ['boxShadow', 'var(--shadow), 1px red'],
      ['textShadow', 'inset var(--xy) red'],
      ['transition', 'opacity 1s 2s 3s var(--ease)'],
      ['animation', 'fade 1s 2s 3s steps(var(--n))'],
      ['font', 'var(--size) Arial,, serif'],
      ['font', '16px var(--family),'],
      ['clipPath', 'circle(var(--r), center)'],
      ['clipPath', 'inset(1px 2px 3px 4px 5px var(--x))'],
      ['clipPath', 'shape(from 0 0,, line to var(--end))'],
      ['backgroundImage', 'image-set(var(--src) 1x, 42px)'],
      ['backgroundImage', 'linear-gradient(var(--start),, blue)'],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: '${value}' } });`,
      errors: [{ messageId: 'validateValue' }],
    })),
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scaleX("a\\b(" var(--scale))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<color>', initialValue: 'color-mix(in srgb, red 20% extra, white)' });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<color>', initialValue: 'rgb(from)' });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>+', initialValue: '' });`,
      errors: 1,
    },
    ...[
      ['animationIterationCount', -1],
      ['columns', -1],
      ['columns', 1.5],
      ['mathDepth', 1.5],
      ['mathDepth', -1.5],
      ['borderImageSlice', -1],
      ['maskBorderSlice', -1],
      ['lineHeight', -1],
      ['fontWeight', 1001],
      ['strokeDasharray', -1],
      ['r', -1],
      ["'color'", "'bogus'"],
      ['color', '`bogus`'],
      ['flex', "'-1'"],
      ['flex', "'1 -2 10px'"],
      ['flex', "'1 1 -10px'"],
      ['aspectRatio', "'auto auto'"],
      ['aspectRatio', "'auto 1 / 1 auto'"],
      ['aspectRatio', "'-1 / 2'"],
      ['aspectRatio', "'1 / -1'"],
      ['textShadow', "'red 1px 1px blue'"],
      ['textShadow', "'0 0 -2px red'"],
      ['backgroundImage', "'linear-gradient()'"],
      ['backgroundImage', "'radial-gradient()'"],
      ['flex', '-1'],
      ['flexGrow', '-1'],
      ['flexShrink', '-1'],
      ['aspectRatio', '-1'],
      ['flexGrow', "'-1'"],
      ['flexShrink', "'-1'"],
      ['flexBasis', '-1'],
      ['flexBasis', "'-1px'"],
      ['flexBasis', "'-10%'"],
      ['fontStyle', "'12deg'"],
      ['fontStyle', "'oblique oblique'"],
      ['fontStyle', "'oblique 100deg'"],
      ['fontStyle', "'10deg 20deg'"],
      ['fontFeatureSettings', `'"liga" -1'`],
      ['fontVariantNumeric', "'lining-nums oldstyle-nums'"],
      ['fontVariantNumeric', "'proportional-nums tabular-nums'"],
      ['fontVariant', "'small-caps small-caps'"],
      ['borderImage', "'url(a) / 2'"],
      ['borderImage', "'url(a) 30 / -1'"],
      ['offsetRotate', "'45deg 30deg'"],
      ['gridTemplateColumns', "'[foo]'"],
      ['gridTemplateColumns', "'[foo] [bar]'"],
      ['gridTemplateColumns', "'row'"],
      ['gridTemplateColumns', "'column dense'"],
      ['gridAutoRows', "'column'"],
      ['gridAutoRows', "'row dense'"],
      ['gridTemplateAreas', `'"a a" "b"'`],
      ['gridTemplateAreas', `'"a b" "b a"'`],
      ['border', "'-1px solid red'"],
      ['borderWidth', "'-1px'"],
      ['borderImageWidth', "'-1'"],
      ['borderSpacing', "'-1px'"],
      ['columnGap', "'-1px'"],
      ['gap', "'-1px 2px'"],
      ['scrollPadding', "'-1px'"],
      ['scrollbarGutter', "'both-edges'"],
      ['transitionBehavior', "'normal,'"],
      ['transitionBehavior', "'normal,,allow-discrete'"],
      ['whiteSpace', "'wrap nowrap'"],
      ['whiteSpace', "'preserve collapse'"],
      ['textIndent', "'hanging'"],
      ['textIndent', "'1em hanging hanging'"],
      ['scrollbarColor', "'red'"],
      ['quotes', `'"a"'`],
      ['quotes', `'"a" "b" "c"'`],
      ['justifyContent', "'safe stretch'"],
      ['justifyItems', "'safe stretch'"],
      ['justifySelf', "'safe stretch'"],
      ['justifyContent', "'first baseline'"],
      ['justifyContent', "'last baseline'"],
      ['borderImageOutset', '-1'],
      ['borderImageOutset', "'-1'"],
      ['borderImageOutset', "'-1px'"],
      ['color', "'color-mix(in srgb longer hue, red, blue)'"],
      ['filter', "'drop-shadow()'"],
      ['filter', "'blur(-1px)'"],
      ['filter', "'brightness(-1)'"],
      ['filter', "'contrast(-20%)'"],
      ['filter', "'opacity(-.5)'"],
      ['filter', "'linear-gradient(red, blue)'"],
      ['backdropFilter', "'blur(-1px)'"],
      ['maskRepeat', "'repeat,'"],
      ['maskSize', "'cover auto'"],
      ['maskSize', "'auto contain'"],
      ['maskSize', "'cover contain'"],
      ['maskSize', "'-1px'"],
      ['maskSize', "'10px -20%'"],
      ['mask', "'url(a) center / cover auto'"],
      ['mask', "'url(a) center / -1px'"],
      ['mask', "'url(a) / cover'"],
      ['mask', "'url(a) var(--x) url(b)'"],
      ['mask', "'url(a), '"],
      ['filter', "'hue-rotate(0px)'"],
      ['filter', "'hue-rotate(0s)'"],
      ['filter', "'hue-rotate(0%)'"],
      ['maskPosition', "'left left'"],
      ['maskPosition', "'top bottom'"],
      ['maskPosition', "'10px left'"],
      ['maskBorder', "'url(a) 30 repeat-x'"],
      ['maskBorder', "'url(a) 30 no-repeat'"],
      ['maskBorder', "'url(a) fill fill'"],
      ['maskBorder', "'url(a) -1'"],
      ['maskBorder', "'url(a) 30 / -1'"],
      ['maskBorder', "'url(a) 30 / 1 / -2'"],
      ['maskBorderRepeat', "'no-repeat'"],
      ['maskBorderWidth', '-1'],
      ['maskBorderWidth', "'-1'"],
      ['maskBorderWidth', "'-10%'"],
      ['maskBorderOutset', '-1'],
      ['maskBorderOutset', "'-1px'"],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: ${value} } });`,
      errors: 1,
    })),
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>', initialValue: -1 });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: \`<length>\`, initialValue: 'red' });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ 'syntax': '<length>', initialValue: 'red' });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css['create']({ s: { color: 'bogus' } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: "color-mix(in srgb, 'red)', blue)" } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<color>', initialValue: 'color-mix(in srgb, var("x)"), red)' });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; const above = css.positionTry({ width: 'wide' });`,
      errors: [{ messageId: 'validateValue' }],
    },
    // css.varType initial values the browser drops
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '1em' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '1rem' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: '10cqw' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: 'calc(1px + 1em)' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>', initialValue: 'var(--x)' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<color> | <length>', initialValue: '1em' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<angle>', initialValue: '0' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<angle>', initialValue: 'red' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<time>', initialValue: '200' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>+', initialValue: '1px red' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<length>#', initialValue: '1px 2px' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: 'small | medium', initialValue: 'large' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<integer>', initialValue: '1.5' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const v = css.varType({ syntax: '<custom-ident>', initialValue: 'inherit' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    },
    ...[
      ['<length>', 'min(1s, 2s)'],
      ['<length>', 'calc(1px + 2s)'],
      ['<number>', 'min(1px, 2px)'],
      ['<angle>', 'sin(90deg)'],
      ['<length>', 'min(1px, 2)'],
      ['<number>', 'min(,)'],
      ['<number>', 'sin(1px)'],
      ['<number>', 'sin(1, 2)'],
      ['<number>', 'pow(2)'],
      ['<number>', 'round(up)'],
      ['<angle>', 'atan2(1px, 1s)'],
      ['<angle>', 'atan2(1)'],
      ['<length>', 'clamp(1px, 2px)'],
      ['<length>', 'mod(1px)'],
      ['<length>', 'clamp(1px, none, 3px)'],
      ['<number>', 'calc(up)'],
      ['<length>', 'round(5px)'],
      ['<time>', 'round(up, 2s)'],
      ['<number>', 'constructor(1)'],
      ['<number>', '__proto__(1)'],
      ['<length>', 'calc(1px + 2)'],
      ['<length>', 'calc(1px - 2)'],
      ['<length>', 'calc(1px * 2px)'],
      ['<length>', 'calc(1px / 1px)'],
      ['<length>', 'min(1px, 2px + 3)'],
      ['<number>', 'calc(1 + )'],
      ['<length>', 'calc(1px+ 2px)'],
      ['<number>', 'sin(1deg + 10%)'],
      ['<angle>', 'atan2(10%, 1s)'],
      ['<custom-ident>', 'default'],
    ].map(([syntax, initialValue]) => ({
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '${syntax}', initialValue: '${initialValue}' });`,
      errors: [{ messageId: 'varTypeMismatch' }],
    })),
    {
      code: `import { varType } from '@plumeria/core'; const v = varType({ syntax: '<length>', initialValue: '1em' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    // OutlineWidth
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { outlineWidth: '50%' } });`,
      errors: [
        {
          message:
            "'outlineWidth' has an invalid value '50%'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },

    ...[
      [
        `fieldSizing: 'contennnt'`,
        "'fieldSizing' has an invalid value 'contennnt'. Did you mean 'content'?",
      ],
      [
        `position: 'fixd'`,
        "'position' has an invalid value 'fixd'. Did you mean 'fixed'?",
      ],
      [
        `fontSize: 'xx-smal'`,
        "'fontSize' has an invalid value 'xx-smal'. Did you mean 'xx-small'?",
      ],
      [
        `WebkitLineClamp: 2.5`,
        "'WebkitLineClamp' has an invalid value '2.5'. Use a positive integer.",
      ],
      [`zIndex: '1.5'`, "'zIndex' has an invalid value '1.5'. Use an integer."],
      [`cx: 'none'`, "'cx' has an invalid value 'none'."],
      [`fontVariantEastAsian: 'jis73'`, /^(?!.*Did you mean).*$/],
    ].map(([style, message]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${style} } });`,
      errors: [{ message }],
    })),

    // Inline object at second level
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { wrapper: { color: { valueOf() { return 'hello'; } } } } });`,
      errors: [
        {
          message:
            "'color' cannot be assigned a object value (object). CSS properties require string or number values.",
        },
      ],
    },

    // Position
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { position: 'center' } });`,
      errors: [
        {
          message:
            "'position' has an invalid value 'center'. Property keywords: static, relative, absolute, fixed, sticky.",
        },
      ],
    },

    // ZIndex
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { zIndex: 'high' } });`,
      errors: [
        {
          message:
            "'zIndex' has an invalid value 'high'. Keyword examples include 'auto'.",
        },
      ],
    },

    // Display
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'foo' } });`,
      errors: [
        {
          message:
            "'display' has an invalid value 'foo'. Keyword examples include 'block', 'inline', 'run-in'.",
        },
      ],
    },

    // Flex
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value ''. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: 'auto 2 10px' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value 'auto 2 10px'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 auto 10px' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value '1 auto 10px'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: 'auto auto 10px' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value 'auto auto 10px'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 2 invalid' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value '1 2 invalid'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },

    // Color
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'invalid-color' } });`,
      errors: [
        {
          message: "'color' has an invalid value 'invalid-color'.",
        },
      ],
    },

    // Margin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { margin: '10px 20px 30px 40px 50px' } });`,
      errors: [
        {
          message:
            "'margin' has an invalid value '10px 20px 30px 40px 50px'. Keyword examples include 'auto'.",
        },
      ],
    },

    // Border
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: '1px solid red blue' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value '1px solid red blue'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },
    // Check for duplicate width
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: '1px 2em solid' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value '1px 2em solid'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },
    // Check for duplicate styles
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: 'solid dashed 1px' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value 'solid dashed 1px'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },

    // Check for duplicate colors
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: 'red blue solid' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value 'red blue solid'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: 'var(--custom) invalid-value' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value 'var(--custom) invalid-value'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: 'invalid-value' } });`,
      errors: [
        {
          message:
            "'border' has an invalid value 'invalid-value'. Keyword examples include 'thin', 'medium', 'thick'.",
        },
      ],
    },

    // Background
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { background: 'url(/foo.png) no-repeat extra' } });`,
      errors: [
        {
          message:
            "'background' has an invalid value 'url(/foo.png) no-repeat extra'. Keyword examples include 'none'.",
        },
      ],
    },

    // Flex
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 1 auto 0' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value '1 1 auto 0'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },

    // animationIterationCount invalid case
    {
      code: `import { create } from '@plumeria/core'; create({ s: { animationIterationCount: 'invalid' } });`,
      errors: [
        {
          message: "'animationIterationCount' has an invalid value 'invalid'.",
        },
      ],
    },

    // animationName invalid case (empty string)
    {
      code: `import { create } from '@plumeria/core'; create({ s: { animationName: '' } });`,
      errors: [
        {
          message:
            "'animationName' has an invalid value ''. Keyword examples include 'none', 'slide', 'bounce'.",
        },
      ],
    },

    // Transform
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'translateX(10px) wrong' } });`,
      errors: [
        {
          message:
            "'transform' has an invalid value 'translateX(10px) wrong'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scaleX(var(--progress)' } });`,
      errors: [
        {
          message:
            "'transform' has an invalid value 'scaleX(var(--progress)'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scaleX(var(progress))' } });`,
      errors: [
        {
          message:
            "'transform' has an invalid value 'scaleX(var(progress))'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'myvar(--size)' } });`,
      errors: [
        {
          message:
            "'width' has an invalid value 'myvar(--size)'. Keyword examples include 'auto', 'max-content', 'min-content'.",
        },
      ],
    },
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { width: '\u0001' } });`,
      errors: [{ messageId: 'validateValue' }],
    },

    // Cursor
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { cursor: 'url(hand.cur), auto, pointer' } });`,
      errors: [
        {
          message:
            "'cursor' has an invalid value 'url(hand.cur), auto, pointer'. Keyword examples include 'auto'.",
        },
      ],
    },

    // BorderStyle
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderStyle: 'nones' } });`,
      errors: [
        {
          message:
            "'borderStyle' has an invalid value 'nones'. Did you mean 'none'?",
        },
      ],
    },

    // BorderRadius
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderRadius: 'nones' } });`,
      errors: [
        {
          message: "'borderRadius' has an invalid value 'nones'.",
        },
      ],
    },

    // Width
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'none' } });`,
      errors: [
        {
          message:
            "'width' has an invalid value 'none'. Keyword examples include 'auto', 'max-content', 'min-content'.",
        },
      ],
    },

    // Opacity
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { opacity: 'none' } });`,
      errors: [{ message: "'opacity' has an invalid value 'none'." }],
    },

    // BorderColor
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderColor: 'red green white blue orange' } });`,
      errors: [
        {
          message:
            "'borderColor' has an invalid value 'red green white blue orange'. Keyword examples include 'currentColor'.",
        },
      ],
    },

    // MaskImage
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskImage: 'nones' } });`,
      errors: [
        {
          message:
            "'maskImage' has an invalid value 'nones'. Did you mean 'none'?",
        },
      ],
    },

    // BorderImageSlice
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImageSlice: 'inherits' } });`,
      errors: [
        {
          message: "'borderImageSlice' has an invalid value 'inherits'.",
        },
      ],
    },

    // BorderImage
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImage: 'nones' } });`,
      errors: [
        {
          message:
            "'borderImage' has an invalid value 'nones'. Did you mean 'none'?",
        },
      ],
    },

    // AspectRatio
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { aspectRatio: 'autos' } });`,
      errors: [
        {
          message:
            "'aspectRatio' has an invalid value 'autos'. Did you mean 'auto'?",
        },
      ],
    },

    // TransitionDuration
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionDuration: 'none' } });`,
      errors: [
        {
          message: "'transitionDuration' has an invalid value 'none'.",
        },
      ],
    },

    // AnimationDirection
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationDirection: 'normals' } });`,
      errors: [
        {
          message: "'animationDirection' has an invalid value 'normals'.",
        },
      ],
    },

    // AnimationFillMode
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationFillMode: 'nones' } });`,
      errors: [
        {
          message: "'animationFillMode' has an invalid value 'nones'.",
        },
      ],
    },

    // AnimationPlayState
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationPlayState: 'pauseds' } });`,
      errors: [
        {
          message: "'animationPlayState' has an invalid value 'pauseds'.",
        },
      ],
    },

    // AnimationRange
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'covor 20%' } });`,
      errors: [
        {
          message:
            "'animationRangeStart' has an invalid value 'covor 20%'. Keyword examples include 'normal', 'cover', 'contain'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'cover 20' } });`,
      errors: [
        {
          message:
            "'animationRangeStart' has an invalid value 'cover 20'. Keyword examples include 'normal', 'cover', 'contain'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRange: 'entry 0% exit 100% cover 50%' } });`,
      errors: [
        {
          message:
            "'animationRange' has an invalid value 'entry 0% exit 100% cover 50%'. Keyword examples include 'normal', 'cover', 'contain'.",
        },
      ],
    },

    // AnimationTimeline
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimeline: 20 } });`,
      errors: [
        {
          message:
            "'animationTimeline' does not accept numeric values. Expected a string value.",
        },
      ],
    },

    // AnimationTimingFunction
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'inherits' } });`,
      errors: [
        {
          message:
            "'animationTimingFunction' has an invalid value 'inherits'. Keyword examples include 'ease', 'linear', 'ease-in'.",
        },
      ],
    },

    // BackgroundSize
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundSize: 'none' } });`,
      errors: [
        {
          message:
            "'backgroundSize' has an invalid value 'none'. Keyword examples include 'auto', 'cover', 'contain'.",
        },
      ],
    },

    // BackgroundClip
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundClip: 'initials' } });`,
      errors: [
        {
          message:
            "'backgroundClip' has an invalid value 'initials'. Keyword examples include 'text', 'border-area'.",
        },
      ],
    },

    // Filter
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { filter: 'nones' } });`,
      errors: [
        {
          message:
            "'filter' has an invalid value 'nones'. Did you mean 'none'?",
        },
      ],
    },

    // BackgroundPosition
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPosition: 'tops' } });`,
      errors: [
        {
          message: "'backgroundPosition' has an invalid value 'tops'.",
        },
      ],
    },

    // BackgroundImage
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundImage: 'nones' } });`,
      errors: [
        {
          message:
            "'backgroundImage' has an invalid value 'nones'. Did you mean 'none'?",
        },
      ],
    },

    // BackgroundBlendMode
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundBlendMode: 'colors' } });`,
      errors: [
        {
          message: "'backgroundBlendMode' has an invalid value 'colors'.",
        },
      ],
    },

    // TouchAction
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { touchAction: 'invalid-action' } });`,
      errors: [
        {
          message:
            "'touchAction' has an invalid value 'invalid-action'. Keyword examples include 'auto', 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { touchAction: 'pan-x pan-x' } });`,
      errors: [
        {
          message:
            "'touchAction' has an invalid value 'pan-x pan-x'. Keyword examples include 'auto', 'none'.",
        },
      ],
    },

    // AlignContent
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignContent: 'invalid-align' } });`,
      errors: [
        {
          message:
            "'alignContent' has an invalid value 'invalid-align'. Keyword examples include 'normal', 'start', 'center'.",
        },
      ],
    },

    // AlignItems
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignItems: 'invalid-item' } });`,
      errors: [
        {
          message:
            "'alignItems' has an invalid value 'invalid-item'. Keyword examples include 'normal', 'stretch', 'center'.",
        },
      ],
    },

    // AlignSelf
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignSelf: 'invalid-self' } });`,
      errors: [
        {
          message:
            "'alignSelf' has an invalid value 'invalid-self'. Keyword examples include 'auto', 'normal', 'stretch'.",
        },
      ],
    },

    // Display invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'invalid-display' } });`,
      errors: [
        {
          message:
            "'display' has an invalid value 'invalid-display'. Keyword examples include 'block', 'inline', 'run-in'.",
        },
      ],
    },

    // FlexFlow
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flexFlow: 'invalid-flow' } });`,
      errors: [
        {
          message:
            "'flexFlow' has an invalid value 'invalid-flow'. Keyword examples include 'row', 'row-reverse', 'column'.",
        },
      ],
    },

    // HangingPunctuation
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hangingPunctuation: 'invalid-punctuation' } });`,
      errors: [
        {
          message:
            "'hangingPunctuation' has an invalid value 'invalid-punctuation'. Keyword examples include 'none', 'first', 'last'.",
        },
      ],
    },

    // JustifyContent
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyContent: 'invalid-justify' } });`,
      errors: [
        {
          message:
            "'justifyContent' has an invalid value 'invalid-justify'. Keyword examples include 'normal', 'stretch', 'start'.",
        },
      ],
    },

    // JustifySelf
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifySelf: 'invalid-justify-self' } });`,
      errors: [
        {
          message:
            "'justifySelf' has an invalid value 'invalid-justify-self'. Keyword examples include 'auto', 'normal', 'stretch'.",
        },
      ],
    },

    // ScrollSnapAlign
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapAlign: 'invalid-snap' } });`,
      errors: [
        {
          message:
            "'scrollSnapAlign' has an invalid value 'invalid-snap'. Keyword examples include 'none', 'start', 'end'.",
        },
      ],
    },

    // Translate
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: 'invalid-translate' } });`,
      errors: [
        {
          message:
            "'translate' has an invalid value 'invalid-translate'. Keyword examples include 'none'.",
        },
      ],
    },

    // Transform
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'invalid-transform' } });`,
      errors: [
        {
          message:
            "'transform' has an invalid value 'invalid-transform'. Keyword examples include 'none'.",
        },
      ],
    },

    // TransformOrigin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transformOrigin: 'invalid-origin' } });`,
      errors: [
        {
          message: "'transformOrigin' has an invalid value 'invalid-origin'.",
        },
      ],
    },

    // TextEmphasis
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasis: 'invalid-emphasis' } });`,
      errors: [
        {
          message:
            "'textEmphasis' has an invalid value 'invalid-emphasis'. Keyword examples include 'none', 'filled', 'open'.",
        },
      ],
    },

    // TextEmphasisStyle
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisStyle: 'invalid-style' } });`,
      errors: [
        {
          message:
            "'textEmphasisStyle' has an invalid value 'invalid-style'. Keyword examples include 'none', 'filled', 'open'.",
        },
      ],
    },

    // TextEmphasisPosition
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisPosition: 'invalid-position' } });`,
      errors: [
        {
          message:
            "'textEmphasisPosition' has an invalid value 'invalid-position'. Keyword examples include 'auto', 'over', 'under'.",
        },
      ],
    },

    // ScrollSnapType
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapType: 'invalid-type' } });`,
      errors: [
        {
          message:
            "'scrollSnapType' has an invalid value 'invalid-type'. Keyword examples include 'none', 'x', 'y'.",
        },
      ],
    },

    // MaskBorderRepeat
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderRepeat: 'invalid-repeat' } });`,
      errors: [
        {
          message:
            "'maskBorderRepeat' has an invalid value 'invalid-repeat'. Keyword examples include 'stretch', 'repeat', 'round'.",
        },
      ],
    },

    // JustifyItems
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyItems: 'invalid-justify-items' } });`,
      errors: [
        {
          message:
            "'justifyItems' has an invalid value 'invalid-justify-items'. Keyword examples include 'normal', 'stretch', 'start'.",
        },
      ],
    },

    // BackgroundRepeat
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundRepeat: 'invalid-repeat' } });`,
      errors: [
        {
          message:
            "'backgroundRepeat' has an invalid value 'invalid-repeat'. Keyword examples include 'repeat', 'repeat-x', 'repeat-y'.",
        },
      ],
    },

    // PlaceSelf
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeSelf: 'invalid invalid invalid' } });`,
      errors: [
        {
          message:
            "'placeSelf' has an invalid value 'invalid invalid invalid'.",
        },
      ],
    },

    // PlaceItems
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeItems: 'invalid invalid invalid' } });`,
      errors: [
        {
          message:
            "'placeItems' has an invalid value 'invalid invalid invalid'.",
        },
      ],
    },

    // PlaceContent
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeContent: 'invalid invalid invalid' } });`,
      errors: [
        {
          message:
            "'placeContent' has an invalid value 'invalid invalid invalid'.",
        },
      ],
    },

    // TextShadow
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textShadow: 'invalid' } });`,
      errors: [
        {
          message:
            "'textShadow' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // TextIndent
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textIndent: 'invalid' } });`,
      errors: [
        {
          message: "'textIndent' has an invalid value 'invalid'.",
        },
      ],
    },

    // TextDecorationLine
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline underline' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value 'underline underline'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },

    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline invalid' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value 'underline invalid'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'xyz' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value 'xyz'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: ':' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value ':'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline var' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value 'underline var'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },

    // StrokeMiterlimit
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { strokeMiterlimit: 'invalid' } });`,
      errors: [
        {
          message: "'strokeMiterlimit' has an invalid value 'invalid'.",
        },
      ],
    },

    // StrokeDasharray
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { strokeDasharray: 'invalid' } });`,
      errors: [
        {
          message:
            "'strokeDasharray' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // Stroke
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { stroke: 'invalid' } });`,
      errors: [
        {
          message:
            "'stroke' has an invalid value 'invalid'. Keyword examples include 'none', 'context-fill', 'context-stroke'.",
        },
      ],
    },

    // ShapeOutside
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeOutside: 'invalid' } });`,
      errors: [
        {
          message:
            "'shapeOutside' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // ShapeImageThreshold
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeImageThreshold: 'invalid' } });`,
      errors: [
        {
          message: "'shapeImageThreshold' has an invalid value 'invalid'.",
        },
      ],
    },

    // ScrollbarColor
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollbarColor: 'invalid' } });`,
      errors: [
        {
          message:
            "'scrollbarColor' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // ScrollPadding
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollPadding: 'invalid' } });`,
      errors: [
        {
          message:
            "'scrollPadding' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // ScrollMargin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollMargin: 'invalid' } });`,
      errors: [
        {
          message: "'scrollMargin' has an invalid value 'invalid'.",
        },
      ],
    },

    // Scale
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scale: 'invalid' } });`,
      errors: [
        {
          message:
            "'scale' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // Rotate
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { rotate: 'invalid' } });`,
      errors: [
        {
          message:
            "'rotate' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // Quotes
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { quotes: 'invalid' } });`,
      errors: [
        {
          message:
            "'quotes' has an invalid value 'invalid'. Keyword examples include 'none', 'auto', 'match-parent'.",
        },
      ],
    },

    // PaintOrder
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { paintOrder: 'invalid' } });`,
      errors: [
        {
          message:
            "'paintOrder' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // OverscrollBehavior
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overscrollBehavior: 'invalid' } });`,
      errors: [
        {
          message:
            "'overscrollBehavior' has an invalid value 'invalid'. Keyword examples include 'none', 'auto', 'contain'.",
        },
      ],
    },

    // OverflowClipMargin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflowClipMargin: 'invalid' } });`,
      errors: [
        {
          message:
            "'overflowClipMargin' has an invalid value 'invalid'. Keyword examples include 'content-box', 'padding-box', 'border-box'.",
        },
      ],
    },

    // Overflow
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflow: 'invalid' } });`,
      errors: [
        {
          message:
            "'overflow' has an invalid value 'invalid'. Keyword examples include 'visible', 'hidden', 'clip'.",
        },
      ],
    },

    // Offset
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offset: 'invalid' } });`,
      errors: [
        {
          message:
            "'offset' has an invalid value 'invalid'. Keyword examples include 'auto', 'none', 'normal'.",
        },
      ],
    },

    // OffsetPath
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetPath: 'invalid' } });`,
      errors: [
        {
          message:
            "'offsetPath' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // OffsetRotate
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetRotate: 'invalid' } });`,
      errors: [
        {
          message:
            "'offsetRotate' has an invalid value 'invalid'. Keyword examples include 'auto', 'reverse'.",
        },
      ],
    },

    // ObjectPosition
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { objectPosition: 'invalid' } });`,
      errors: [
        {
          message:
            "'objectPosition' has an invalid value 'invalid'. Keyword examples include 'top', 'bottom', 'left'.",
        },
      ],
    },

    // MathDepth
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { mathDepth: 'invalid' } });`,
      errors: [
        {
          message:
            "'mathDepth' has an invalid value 'invalid'. Keyword examples include 'auto-add'.",
        },
      ],
    },

    // Mask
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { mask: 'invalid' } });`,
      errors: [
        {
          message:
            "'mask' has an invalid value 'invalid'. Keyword examples include 'none', 'left', 'center'.",
        },
      ],
    },

    // MaskBorder
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorder: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskBorder' has an invalid value 'invalid'. Keyword examples include 'none', 'stretch', 'repeat'.",
        },
      ],
    },

    // MaskSize
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskSize: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskSize' has an invalid value 'invalid'. Keyword examples include 'cover', 'contain'.",
        },
      ],
    },

    // MaskRepeat
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskRepeat: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskRepeat' has an invalid value 'invalid'. Keyword examples include 'repeat-x', 'repeat-y', 'repeat'.",
        },
      ],
    },

    // MaskPosition
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskPosition: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskPosition' has an invalid value 'invalid'. Keyword examples include 'top', 'bottom', 'left'.",
        },
      ],
    },

    // MaskOrigin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskOrigin: 'invalid' } });`,
      errors: [
        {
          message: "'maskOrigin' has an invalid value 'invalid'.",
        },
      ],
    },

    // MaskMode
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskMode: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskMode' has an invalid value 'invalid'. Keyword examples include 'alpha', 'luminance', 'match-source'.",
        },
      ],
    },

    // MaskComposite
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskComposite: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskComposite' has an invalid value 'invalid'. Keyword examples include 'add', 'subtract', 'intersect'.",
        },
      ],
    },

    // MaskClip
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskClip: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskClip' has an invalid value 'invalid'. Keyword examples include 'no-clip'.",
        },
      ],
    },

    // MaskBorderWidth
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderWidth: 'invalid' } });`,
      errors: [
        {
          message:
            "'maskBorderWidth' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // MaskBorderSlice
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderSlice: 'invalid' } });`,
      errors: [
        {
          message: "'maskBorderSlice' has an invalid value 'invalid'.",
        },
      ],
    },

    // MaskBorderOutset
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderOutset: 'invalid' } });`,
      errors: [
        {
          message: "'maskBorderOutset' has an invalid value 'invalid'.",
        },
      ],
    },

    // Marker
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marker: 'invalid' } });`,
      errors: [
        {
          message:
            "'marker' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // MarginBlock
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marginBlock: 'invalid' } });`,
      errors: [
        {
          message:
            "'marginBlock' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // InsetBlock
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { insetBlock: 'invalid' } });`,
      errors: [
        {
          message:
            "'insetBlock' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // InitialLetter
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { initialLetter: 'invalid' } });`,
      errors: [
        {
          message:
            "'initialLetter' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // ImageOrientation
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { imageOrientation: 'invalid' } });`,
      errors: [
        {
          message:
            "'imageOrientation' has an invalid value 'invalid'. Keyword examples include 'none', 'from-image', 'flip'.",
        },
      ],
    },

    // HyphenateLimitChars
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hyphenateLimitChars: 'invalid' } });`,
      errors: [
        {
          message:
            "'hyphenateLimitChars' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // Grid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { grid: 'invalid invalid invalid' } });`,
      errors: [
        {
          message:
            "'grid' has an invalid value 'invalid invalid invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // GridTemplate
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplate: 'invalid invalid' } });`,
      errors: [
        {
          message:
            "'gridTemplate' has an invalid value 'invalid invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // GridTemplateColumns
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'invalid' } });`,
      errors: [
        {
          message:
            "'gridTemplateColumns' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // GridTemplateAreas
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateAreas: 'invalid' } });`,
      errors: [
        {
          message:
            "'gridTemplateAreas' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // GridAutoColumns
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridAutoColumns: 'invalid' } });`,
      errors: [
        {
          message:
            "'gridAutoColumns' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // FontFeatureSettings
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontFeatureSettings: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontFeatureSettings' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // FontVariant
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariant: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontVariant' has an invalid value 'invalid'. Keyword examples include 'normal', 'none'.",
        },
      ],
    },

    // FontVariationSettings
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariationSettings: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontVariationSettings' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // FontVariantNumeric
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantNumeric: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontVariantNumeric' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // FontVariantLigatures
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantLigatures: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontVariantLigatures' has an invalid value 'invalid'. Keyword examples include 'none', 'normal', 'common-ligatures'.",
        },
      ],
    },

    // FontVariantEastAsian
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantEastAsian: 'jis78 jis83' } });`,
      errors: [
        {
          message:
            "'fontVariantEastAsian' has an invalid value 'jis78 jis83'. Keyword examples include 'normal', 'ruby', 'jis78'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantEastAsian: 'invalid-value' } });`,
      errors: [
        {
          message:
            "'fontVariantEastAsian' has an invalid value 'invalid-value'. Keyword examples include 'normal', 'ruby', 'jis78'.",
        },
      ],
    },

    // FontVariantAlternates
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantAlternates: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontVariantAlternates' has an invalid value 'invalid'. Keyword examples include 'normal', 'historical-forms'.",
        },
      ],
    },

    // FontSynthesis
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSynthesis: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontSynthesis' has an invalid value 'invalid'. Keyword examples include 'none', 'weight', 'style'.",
        },
      ],
    },

    // FontStyle
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontStyle: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontStyle' has an invalid value 'invalid'. Keyword examples include 'normal', 'italic', 'oblique'.",
        },
      ],
    },

    // FontPalette
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontPalette: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontPalette' has an invalid value 'invalid'. Keyword examples include 'normal', 'light', 'dark'.",
        },
      ],
    },

    // FontSizeAdjust
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: 'invalid invalid invalid' } });`,
      errors: [
        {
          message:
            "'fontSizeAdjust' has an invalid value 'invalid invalid invalid'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: 'ex-height invalid' } });`,
      errors: [
        {
          message:
            "'fontSizeAdjust' has an invalid value 'ex-height invalid'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: 'invalid 0.5' } });`,
      errors: [
        {
          message:
            "'fontSizeAdjust' has an invalid value 'invalid 0.5'. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: '' } });`,
      errors: [
        {
          message:
            "'fontSizeAdjust' has an invalid value ''. Keyword examples include 'none'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: 'ex-height cap-height 0.5' } });`,
      errors: [
        {
          message:
            "'fontSizeAdjust' has an invalid value 'ex-height cap-height 0.5'. Keyword examples include 'none'.",
        },
      ],
    },

    // FontStretch
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontStretch: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontStretch' has an invalid value 'invalid'. Keyword examples include 'normal', 'ultra-condensed', 'extra-condensed'.",
        },
      ],
    },

    // Flex invalid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: 'invalid' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value 'invalid'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },

    // Cursor invalid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { cursor: 'invalid' } });`,
      errors: [
        {
          message:
            "'cursor' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // Content
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'invalid' } });`,
      errors: [
        {
          message:
            "'content' has an invalid value 'invalid'. Keyword examples include 'open-quote', 'close-quote', 'no-open-quote'.",
        },
      ],
    },

    // Columns
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columns: 'invalid invalid invalid' } });`,
      errors: [
        {
          message: "'columns' has an invalid value 'invalid invalid invalid'.",
        },
      ],
    },

    // ClipPath
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { clipPath: 'invalid' } });`,
      errors: [
        {
          message:
            "'clipPath' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // BoxShadow
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { boxShadow: 'invalid' } });`,
      errors: [
        {
          message:
            "'boxShadow' has an invalid value 'invalid'. Keyword examples include 'none'.",
        },
      ],
    },

    // BackgroundAttachment
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundAttachment: 'invalid' } });`,
      errors: [
        {
          message: "'backgroundAttachment' has an invalid value 'invalid'.",
        },
      ],
    },

    // BackgroundOrigin
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundOrigin: 'invalid' } });`,
      errors: [
        {
          message: "'backgroundOrigin' has an invalid value 'invalid'.",
        },
      ],
    },

    // BackgroundPositionY
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPositionY: 'invalid' } });`,
      errors: [
        {
          message:
            "'backgroundPositionY' has an invalid value 'invalid'. Keyword examples include 'y-start', 'y-end'.",
        },
      ],
    },

    // ColumnCount
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columnCount: 'invalid' } });`,
      errors: [
        {
          message:
            "'columnCount' has an invalid value 'invalid'. Keyword examples include 'auto'.",
        },
      ],
    },

    // FlexGrow
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flexGrow: 'invalid' } });`,
      errors: [
        {
          message: "'flexGrow' has an invalid value 'invalid'.",
        },
      ],
    },

    // Padding too many values
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { padding: '10px 20px 30px 40px 50px' } });`,
      errors: [
        {
          message: "'padding' has an invalid value '10px 20px 30px 40px 50px'.",
        },
      ],
    },

    // FontLanguageOverride
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontLanguageOverride: 'invalid' } });`,
      errors: [
        {
          message:
            "'fontLanguageOverride' has an invalid value 'invalid'. Keyword examples include 'normal'.",
        },
      ],
    },

    // ============================================
    // New Property Tests
    // ============================================

    // AlignmentBaseline invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignmentBaseline: 'invalid' } });`,
      errors: [
        {
          message:
            "'alignmentBaseline' has an invalid value 'invalid'. Property keywords: auto, baseline, before-edge, text-before-edge, middle, central, after-edge, text-after-edge, ideographic, alphabetic, hanging, mathematical, text-top, text-bottom.",
        },
      ],
    },

    // DominantBaseline invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { dominantBaseline: 'invalid' } });`,
      errors: [
        {
          message:
            "'dominantBaseline' has an invalid value 'invalid'. Property keywords: auto, use-script, no-change, reset-size, ideographic, alphabetic, hanging, mathematical, central, middle, text-after-edge, text-before-edge, text-bottom, text-top.",
        },
      ],
    },

    // FillRule invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fillRule: 'invalid' } });`,
      errors: [
        {
          message:
            "'fillRule' has an invalid value 'invalid'. Property keywords: nonzero, evenodd.",
        },
      ],
    },

    // ContainerType invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { containerType: 'invalid' } });`,
      errors: [
        {
          message:
            "'containerType' has an invalid value 'invalid'. Keyword examples include 'size', 'inline-size', 'normal'.",
        },
      ],
    },

    // ContentVisibility invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contentVisibility: 'invalid' } });`,
      errors: [
        {
          message:
            "'contentVisibility' has an invalid value 'invalid'. Property keywords: visible, hidden, auto.",
        },
      ],
    },

    // Direction invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { direction: 'invalid' } });`,
      errors: [
        {
          message:
            "'direction' has an invalid value 'invalid'. Property keywords: ltr, rtl.",
        },
      ],
    },

    // ForcedColorAdjust invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { forcedColorAdjust: 'invalid' } });`,
      errors: [
        {
          message:
            "'forcedColorAdjust' has an invalid value 'invalid'. Property keywords: auto, none, preserve-parent-color.",
        },
      ],
    },

    // Contain invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'invalid' } });`,
      errors: [
        {
          message:
            "'contain' has an invalid value 'invalid'. Keyword examples include 'none', 'strict', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'strict paint' } });`,
      errors: [
        {
          message:
            "'contain' has an invalid value 'strict paint'. Keyword examples include 'none', 'strict', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'size inline-size' } });`,
      errors: [
        {
          message:
            "'contain' has an invalid value 'size inline-size'. Keyword examples include 'none', 'strict', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'layout layout' } });`,
      errors: [
        {
          message:
            "'contain' has an invalid value 'layout layout'. Keyword examples include 'none', 'strict', 'content'.",
        },
      ],
    },

    // TextSizeAdjust invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textSizeAdjust: 'invalid' } });`,
      errors: [
        {
          message:
            "'textSizeAdjust' has an invalid value 'invalid'. Keyword examples include 'none', 'auto'.",
        },
      ],
    },

    // ColorInterpolation invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolation: 'invalid' } });`,
      errors: [
        {
          message:
            "'colorInterpolation' has an invalid value 'invalid'. Property keywords: auto, sRGB, linearRGB.",
        },
      ],
    },

    // ColorInterpolationFilters invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolationFilters: 'invalid' } });`,
      errors: [
        {
          message:
            "'colorInterpolationFilters' has an invalid value 'invalid'. Property keywords: auto, sRGB, linearRGB.",
        },
      ],
    },

    // ============================================
    // Primitive Value Tests
    // ============================================

    // Boolean true rejected
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: true } });`,
      errors: [
        {
          message:
            "'display' cannot be assigned a boolean value (true). CSS properties require string or number values.",
        },
      ],
    },

    // Boolean false rejected
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: false } });`,
      errors: [
        {
          message:
            "'color' cannot be assigned a boolean value (false). CSS properties require string or number values.",
        },
      ],
    },

    // Null rejected
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { margin: null } });`,
      errors: [
        {
          message:
            "'margin' cannot be assigned a null value (null). CSS properties require string or number values.",
        },
      ],
    },

    // Number rejected for string-only property
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 123 } });`,
      errors: [
        {
          message:
            "'display' does not accept numeric values. Expected a string value.",
        },
      ],
    },

    // Number rejected for fillRule (keyword-only)
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fillRule: 1 } });`,
      errors: [
        {
          message:
            "'fillRule' does not accept numeric values. Expected a string value.",
        },
      ],
    },

    // Number rejected for direction (keyword-only)
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { direction: 0 } });`,
      errors: [
        {
          message:
            "'direction' does not accept numeric values. Expected a string value.",
        },
      ],
    },
  ],
});
