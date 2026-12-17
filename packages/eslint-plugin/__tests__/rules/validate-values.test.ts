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
      code: `import * as css from '@plumeria/core'; css.create({ s: { gap: 'normal 1rem', gridGap: '8px normal', textEmphasis: 'filled dot red', outline: 'auto', scrollPaddingTop: 'auto', flexWrap: 'balance' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textEmphasis: 'red' } });`,
    },
    ...[
      'block list-item',
      'inline flow-root list-item',
      'list-item flow',
      'run-in flow',
      'grid inline',
      'var(--outer) flex',
    ].map((display) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { display: '${display}' } });`,
    })),
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { anchorName: '--日本語', containerName: 'カード', viewTransitionClass: 'a\\\\.b', positionArea: 'center center', positionAnchor: '--1', textBoxEdge: 'text text', textBox: 'trim-start cap alphabetic', textAutospace: 'ideograph-alpha ideograph-numeric punctuation insert', textDecorationSkip: 'objects leading-spaces trailing-spaces edges', imageResolution: 'from-image 2x snap', whiteSpaceTrim: 'discard-before discard-inner', speakAs: 'spell-out digits no-punctuation', textFit: 'shrink per-line 80%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { positionArea: 'start end' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textBox: 'trim-end auto', masonryAutoFlow: 'pack var(--order)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textBox: 'cap alphabetic' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textDecoration: 'underline overline dotted 2px currentColor', clip: 'rect(auto 10px 10px auto)', WebkitLineClamp: 2, order: -1, zIndex: +2, containerName: '--card sidebar', viewTransitionClass: 'card --hero' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { textDecoration: 'spelling-error var(--c)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { positionArea: 'block-start span-inline-end' } });`,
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
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'color-mix(in srgb, 20% red, white)' } });`,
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
      code: `import * as css from '@plumeria/core'; css.varType({ syntax: '<length>+', initialValue: '' });`,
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
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'min(100%, calc(50% + 10px))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'clamp(1rem, calc(1rem + 2vw), 3rem)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'max(min(10px, 5vw), 1rem)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'calc(100% - min(10px, (2px + 1px)))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: '100cqi' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { height: '50dvb' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'translate(calc(100% - 1px), 0) rotate(45deg)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 1 calc(50% - (1rem + 2px))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'currentcolor' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'oklch(from var(--brand) l c calc(h + 180))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'rgb(from #f00 r g b / 50%)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color(from red srgb r g b)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color-mix(in srgb, red 50%, color-mix(in srgb, blue, white))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundColor: 'color-mix(in oklch, light-dark(white, black), transparent 30%)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fill: 'color-mix(in oklab, #dff4ff, #232463 calc(50% + var(--light, -0.4) * 45%))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color-mix(in oklab, white clamp(0%, (var(--l) - 1) * 400%, 60%), red)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { boxShadow: '0 0 2px light-dark(rgb(from red r g b / 50%), black)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundImage: 'image-set(url(a.avif) type("image/avif"), url(a.png) 1x)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskImage: 'image-set("a.png" 1x)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"(" counter(item) ")"' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'open-quote "x" close-quote' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'url(a.png) / "alt"' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'round(up, 10.5px, 1px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'mod(18px, 5px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { margin: 'abs(-10px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color(from red --custom r g b)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(.5, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'cubic-bezier(.4, 0, .2, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { margin: '-.5rem' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { padding: '.5px .25em' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { opacity: '.5' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'oklch(70% .1 200 / .5)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImageSlice: '.5 fill' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'calc(.5px + 1px)' } });`,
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
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: /abc/ } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { position: 'absolute' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'flex' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflow: 'scroll auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationIterationCount: '1' } });`,
    },

    // Length & Color
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSize: '1.5em' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: '#f00' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderColor: 'red blue' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { margin: '10px 20px' } });`,
    },

    // Shorthand & Complex
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: '1px solid red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { background: 'red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { filter: 'blur(5px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transition: 'width 2s ease-in-out' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 1 auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 2 auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 2 10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '2 1' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '2 1px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flexFlow: 'row wrap' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animation: 'slidein 3s ease' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { grid: '1fr / 1fr' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'translateX(10px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { cursor: 'url(hand.cur), auto' } });`,
    },

    // Global values & CSS Vars
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'inherit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'var(--my-color)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderStyle: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderRadius: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { opacity: '0.5' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskImage: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImageSlice: 'inherit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImage: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { aspectRatio: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionDuration: '0.2s' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationDirection: 'normal' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationFillMode: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationPlayState: 'paused' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationIterationCount: 'inherit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'cover 20%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'entry-crossing 50%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'calc(100% - 20px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 20 } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeEnd: 'normal' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRange: 'entry 0% exit 100%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRange: 'cover 20%, exit 80%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimeline: '--my-timeline' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimeline: 'scroll(root block)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { top: 'anchor(--a bottom)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { insetBlockStart: 'anchor(--a bottom)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'anchor-size(--a width)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marginTop: 'anchor-size(--a width)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'BLOCK' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'COVER' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderColor: 'CURRENTCOLOR' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolation: 'srgb' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: '10PX' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'INHERIT' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'inherit' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundSize: 'cover' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundClip: 'initial' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPosition: 'top' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundImage: 'none' } });`,
    },

    // isFitContentGroup for test
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'fit-content(100px)' } });`,
    },

    // isNumber for test
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { lineHeight: '1.5' } });`,
    },

    // isBorderWidth for test
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderWidth: 'thin' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderWidth: 'medium' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderWidth: 'thick' } });`,
    },

    // Translate valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: '10px 20px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: '10px 20px 30px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: '50%' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { translate: 'none' } });`,
    },

    // Transform valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'rotate(45deg)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scale(1.5)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scaleX(var(--progress, 0))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'translateX(var(--offset)) rotate(var(--angle, 0deg))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'fit-content(var(--size))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'min(var(--size), 100px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'var(--size, calc(100% - 1rem))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignmentBaseline: 'var(--baseline, var(--fallback, baseline))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat(var(--columns), minmax(var(--minimum), 1fr))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { clipPath: 'circle(var(--radius))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeOutside: 'inset(var(--offset))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetPath: 'circle(var(--radius))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'counter(var(--counter))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"var("' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'var(--content, "var(")' } });`,
    },
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"a\\b var("' } });`,
    },
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'scaleX("a\\b(" var(--scale))' } });`,
    },
    {
      code: String.raw`import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'var(--content, "a\\b var(")' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantAlternates: 'stylistic(var(--style))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { filter: 'blur(var(--radius))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { filter: 'drop-shadow(var(--shadow))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(var(--steps), end)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(2)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(var(--step-args)), linear(var(--stops)), cubic-bezier(var(--points))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'cubic-bezier(var(--x1), 0, 1, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'cubic-bezier(0.4, var(--y1), 0.2, var(--y2))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(var(--start), var(--end))' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, var(--mid) 50%, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 0.5 var(--position), 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 1.2, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, -0.02, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 0.5 -10%, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'linear(0, 0.009, 0.035 2.1%, 0.723 12.9%, 1.149 24.3%, 1.017 43.1%, 0.997 69.8%, 1)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSynthesis: 'var(--weight) var(--style)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantNumeric: 'var(--figures) var(--spacing)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'var(--size,)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transform: 'none' } });`,
    },

    // TransformOrigin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transformOrigin: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transformOrigin: 'top left' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transformOrigin: '50% 50%' } });`,
    },

    // TextEmphasis valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasis: 'filled' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasis: 'filled red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasis: 'dot' } });`,
    },

    // TextEmphasisStyle valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisStyle: 'dot' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisStyle: 'filled circle' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisStyle: '"x"' } });`,
    },

    // TextEmphasisPosition valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisPosition: 'over' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisPosition: 'over right' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textEmphasisPosition: 'under left' } });`,
    },

    // ScrollSnapType valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapType: 'x' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapType: 'y mandatory' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapType: 'both proximity' } });`,
    },

    // ScrollSnapAlign valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapAlign: 'start' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollSnapAlign: 'center end' } });`,
    },

    // MaskBorderRepeat valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderRepeat: 'stretch' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderRepeat: 'repeat round' } });`,
    },

    // JustifyItems valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyItems: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyItems: 'safe center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyItems: 'legacy center' } });`,
    },

    // JustifySelf valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifySelf: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifySelf: 'safe center' } });`,
    },

    // JustifyContent valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyContent: 'space-between' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { justifyContent: 'safe center' } });`,
    },

    // HangingPunctuation valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hangingPunctuation: 'first' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hangingPunctuation: 'first force-end' } });`,
    },

    // FlexFlow valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flexFlow: 'column wrap' } });`,
    },

    // BackgroundRepeat valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundRepeat: 'repeat-x' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundRepeat: 'no-repeat' } });`,
    },

    // PlaceSelf valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeSelf: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeSelf: 'start end' } });`,
    },

    // PlaceItems valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeItems: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeItems: 'start end' } });`,
    },

    // PlaceContent valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeContent: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { placeContent: 'space-between' } });`,
    },

    // Display multi-keyword valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'inline flex' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'list-item block' } });`,
    },

    // AlignItems valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignItems: 'safe center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignItems: 'first baseline' } });`,
    },

    // AlignSelf valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignSelf: 'safe center' } });`,
    },

    // AlignContent valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignContent: 'safe center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignContent: 'first baseline' } });`,
    },

    // TouchAction valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { touchAction: 'pan-x' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { touchAction: 'pan-y pinch-zoom' } });`,
    },

    // TextShadow valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textShadow: '2px 2px 4px black' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textShadow: 'red 2px 2px 4px' } });`,
    },

    // TextIndent valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textIndent: '2em' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textIndent: '2em hanging' } });`,
    },

    // TextDecorationLine valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline overline' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'var(--decoration)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline var(--decoration)' } });`,
    },

    // StrokeMiterlimit valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { strokeMiterlimit: '4' } });`,
    },

    // StrokeDasharray valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { strokeDasharray: '5, 10' } });`,
    },

    // Stroke valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { stroke: 'red' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { stroke: 'url(#gradient)' } });`,
    },

    // ShapeOutside valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeOutside: 'circle(50%)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeOutside: 'margin-box' } });`,
    },

    // ShapeImageThreshold valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeImageThreshold: '0.5' } });`,
    },

    // ScrollbarColor valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollbarColor: 'red blue' } });`,
    },

    // ScrollPadding valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollPadding: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollPadding: '10px 20px' } });`,
    },

    // ScrollMargin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scrollMargin: '10px' } });`,
    },

    // Scale valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scale: '1.5' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { scale: '1.5 2' } });`,
    },

    // Rotate valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { rotate: '45deg' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { rotate: 'x 45deg' } });`,
    },

    // Quotes valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { quotes: '"«" "»"' } });`,
    },

    // PaintOrder valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { paintOrder: 'fill' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { paintOrder: 'stroke fill' } });`,
    },

    // OverscrollBehavior valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overscrollBehavior: 'contain' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overscrollBehavior: 'auto contain' } });`,
    },

    // OverflowClipMargin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflowClipMargin: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflowClipMargin: 'border-box' } });`,
    },

    // Overflow valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { overflow: 'hidden' } });`,
    },

    // Offset valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offset: 'path("M 0 0 L 100 100")' } });`,
    },

    // OffsetPath valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetPath: 'path("M 0 0 L 100 100")' } });`,
    },

    // OffsetRotate valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetRotate: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { offsetRotate: '45deg' } });`,
    },

    // LengthPosition properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { objectPosition: 'center' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { objectPosition: '50% 50%' } });`,
    },

    // MathDepth valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { mathDepth: '2' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { mathDepth: 'add(1)' } });`,
    },

    // Mask valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { mask: 'url(mask.png)' } });`,
    },

    // MaskBorder valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorder: 'url(border.png)' } });`,
    },

    // MaskSize valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskSize: 'cover' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskSize: '100px 200px' } });`,
    },

    // MaskRepeat valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskRepeat: 'repeat' } });`,
    },

    // MaskPosition valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskPosition: 'center' } });`,
    },

    // MaskOrigin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskOrigin: 'border-box' } });`,
    },

    // MaskMode valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskMode: 'alpha' } });`,
    },

    // MaskComposite valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskComposite: 'add' } });`,
    },

    // MaskClip valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskClip: 'border-box' } });`,
    },

    // MaskBorderWidth valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderWidth: '10px' } });`,
    },

    // MaskBorderSlice valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderSlice: '10' } });`,
    },

    // MaskBorderOutset valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderOutset: '10px' } });`,
    },

    // Marker properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marker: 'url(#marker)' } });`,
    },

    // MarginPair properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marginBlock: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marginBlock: '10px 20px' } });`,
    },

    // InsetPair properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { insetBlock: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { insetBlock: '10px 20px' } });`,
    },

    // InitialLetter valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { initialLetter: '3' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { initialLetter: '3 drop' } });`,
    },

    // ImageOrientation valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { imageOrientation: 'from-image' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { imageOrientation: '90deg' } });`,
    },

    // HyphenateLimitChars valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hyphenateLimitChars: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { hyphenateLimitChars: '5 2 3' } });`,
    },

    // Grid valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { grid: 'auto-flow / 1fr' } });`,
    },

    // GridTemplate valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplate: '1fr / 1fr' } });`,
    },

    // GridTemplateColumns/Rows valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: '1fr 2fr' } });`,
    },

    // GridTemplateAreas valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateAreas: '"header header"' } });`,
    },

    // GridAutoColumns/Rows valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridAutoColumns: 'auto' } });`,
    },

    // FontFeatureSettings valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontFeatureSettings: '"liga" on' } });`,
    },

    // FontVariant valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariant: 'small-caps' } });`,
    },

    // FontLanguageOverride valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontLanguageOverride: 'normal' } });`,
    },

    // FontVariationSettings valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariationSettings: '"wght" 700' } });`,
    },

    // FontVariantNumeric valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantNumeric: 'lining-nums' } });`,
    },

    // FontVariantLigatures valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantLigatures: 'common-ligatures' } });`,
    },

    // FontVariantEastAsian valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantEastAsian: 'jis78' } });`,
    },

    // FontVariantAlternates valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantAlternates: 'historical-forms' } });`,
    },

    // FontSynthesis valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSynthesis: 'weight' } });`,
    },

    // FontStyle valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontStyle: 'oblique 10deg' } });`,
    },

    // FontPalette valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontPalette: 'light' } });`,
    },

    // FontSizeAdjust valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: '0.5' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontSizeAdjust: 'ex-height 0.5' } });`,
    },

    // FontStretch valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontStretch: '50%' } });`,
    },

    // Flex valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '1 1' } });`,
    },

    // Cursor valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { cursor: 'pointer' } });`,
    },

    // Content valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"text"' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: 'url(image.png)' } });`,
    },

    // Columns valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columns: '100px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columns: '3' } });`,
    },

    // ClipPath valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { clipPath: 'circle(50%)' } });`,
    },

    // BoxShadow valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { boxShadow: '2px 2px 4px black' } });`,
    },

    // BackgroundAttachment valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundAttachment: 'fixed' } });`,
    },

    // BackgroundBlendMode valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundBlendMode: 'multiply' } });`,
    },

    // BackgroundOrigin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundOrigin: 'border-box' } });`,
    },

    // BackgroundPosition quad valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPosition: 'left 10px top 20px' } });`,
    },

    // BackgroundSize pair valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPositionY: 'top, bottom' } });`,
    },

    // Filter valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { filter: 'brightness(1.5)' } });`,
    },

    // AnimationTimingFunction valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'ease-in-out' } });`,
    },

    // AspectRatio valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { aspectRatio: '16 / 9' } });`,
    },

    // Border valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { border: 'var(--border-width)' } });`,
    },

    // BorderImage valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImage: 'url(border.png) 30' } });`,
    },

    // BorderImageSlice valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImageSlice: '30 fill' } });`,
    },

    // ImageSource properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { listStyleImage: 'url(bullet.png)' } });`,
    },

    // Border properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderTop: 'thin solid red' } });`,
    },

    // SingleColor properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { accentColor: 'blue' } });`,
    },

    // BorderColor valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderColor: 'red blue green yellow' } });`,
    },

    // Integer group properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columnCount: '3' } });`,
    },

    // Other group properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flexGrow: '2' } });`,
    },

    // LengthValue properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: '100px' } });`,
    },

    // BorderRadius valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderRadius: '10px / 20px' } });`,
    },

    // BorderStyle valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderStyle: 'solid dashed' } });`,
    },

    // MultipleValue properties valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { padding: '10px 20px 30px 40px' } });`,
    },

    // ============================================
    // New Property Valid Tests
    // ============================================

    // Fill valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fill: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fill: 'currentColor' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fill: 'red' } });`,
    },

    // FillOpacity valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fillOpacity: '0.5' } });`,
    },

    // FillRule valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fillRule: 'nonzero' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fillRule: 'evenodd' } });`,
    },

    // AlignmentBaseline valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignmentBaseline: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignmentBaseline: 'middle' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { alignmentBaseline: 'mathematical' } });`,
    },

    // DominantBaseline valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { dominantBaseline: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { dominantBaseline: 'central' } });`,
    },

    // BaselineShift valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { baselineShift: 'baseline' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { baselineShift: 'sub' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { baselineShift: '10px' } });`,
    },

    // ShapeMargin valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeMargin: '10px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { shapeMargin: '50%' } });`,
    },

    // ContainerType valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { containerType: 'size' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { containerType: 'inline-size' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { containerType: 'normal' } });`,
    },

    // ContentVisibility valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contentVisibility: 'visible' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contentVisibility: 'hidden' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contentVisibility: 'auto' } });`,
    },

    // Direction valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { direction: 'ltr' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { direction: 'rtl' } });`,
    },

    // ForcedColorAdjust valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { forcedColorAdjust: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { forcedColorAdjust: 'none' } });`,
    },

    // Contain valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'strict' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'content' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'size' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'inline-size' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'layout' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'style' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'paint' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'size layout' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'inline-size layout style paint' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'paint style layout size' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'layout paint' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: 'var(--contain) paint' } });`,
    },

    // TextSizeAdjust valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textSizeAdjust: 'none' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textSizeAdjust: 'auto' } });`,
    },

    // ColorInterpolation valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolation: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolation: 'sRGB' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolation: 'linearRGB' } });`,
    },

    // ColorInterpolationFilters valid cases
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolationFilters: 'auto' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolationFilters: 'sRGB' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { colorInterpolationFilters: 'linearRGB' } });`,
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
    ...[
      ['border', '1px\\tsolid\\tred'],
      ['borderColor', 'red\\tblue'],
      ['transform', 'TRANSLATEX(10PX)'],
      ['columns', '10px 3'],
      ['gridTemplateRows', 'fit-content(100px)'],
      ['background', 'url(a.png) 50% 50% / cover no-repeat'],
      ['color', 'oklch(70% 0.1 120deg)'],
      ['color', 'oklab(0.5 0.1 0.1)'],
      ['color', 'rgb(0 0 0/50%)'],
      ['color', 'rgb(var(--r) 0 0)'],
      ['clipPath', 'circle(calc(50% - 1px))'],
      ['fontVariationSettings', '"wght" 400, "GRAD" 50'],
      ['hangingPunctuation', 'last first'],
      ['fontVariantLigatures', 'contextual common-ligatures'],
      ['width', '1e3px'],
      ['cursor', 'image-set("a.png" 1x, "a@2x.png" 2x), auto'],
      ['cursor', 'url(a.png) 4 12, image-set("b.png" 1x) 2 2, pointer'],
      ['cursor', 'url(a.png) var(--hotspot), auto'],
      [
        'maskImage',
        'linear-gradient(to right, transparent, #000 6%), linear-gradient(to bottom, transparent, #000 10%)',
      ],
      ['maskImage', 'url(a.png), none'],
      ['maskImage', 'var(--mask), none'],
      ['viewTransitionClass', '➡︎ card'],
      ['viewTransitionGroup', 'a→b'],
      ['containerName', '-→1'],
      ['WebkitMaskImage', 'linear-gradient(red, blue), url(a.png)'],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: '${value}' } });`,
    })),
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
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { ['color']: {} } });`,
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
    // Additional tests for remaining coverage
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { fontVariantEastAsian: 'jis78 full-width ruby' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { columnRuleWidth: 'thin' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { outlineWidth: 'thin' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { outlineWidth: '2px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { outlineWidth: 'calc(1px + 2px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundPositionX: 'left' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'fit-content(100px)' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateRows: '1fr' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderSpacing: '10px 20px' } });`,
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderTopLeftRadius: '10px 20px' } });`,
    },
  ],

  invalid: [
    ...[
      ['border', '1px dot red'],
      ['border', 'x'],
      ['borderColor', ' '],
      ['transform', ''],
      ['animationName', ' '],
      ['stroke', 'foo url(#a)'],
      ['stroke', 'linear-gradient(red, blue) junk'],
      ['stroke', ' red'],
      ['overflowClipMargin', '1px solid red'],
      ['gridTemplateAreas', 'url(a.png) / "alt"'],
      ['columns', '3 4'],
      ['grid', '"a" / '],
      ['filter', ' blur(5px)'],
      ['textIndent', '2em '],
      ['color', '#12345'],
      ['color', 'hsl(10% 50% 50%)'],
      ['width', 'var(--x, ])'],
      ['cursor', 'url(a.png) 4, auto'],
      ['cursor', 'url(a.png) 4 12 8, auto'],
      ['cursor', 'image-set("a.png" 1x)'],
    ].map(([key, value]) => ({
      code: `import * as css from '@plumeria/core'; css.create({ s: { ${key}: '${value}' } });`,
      errors: [{ messageId: 'validateValue' }],
    })),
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
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'color-mix(in srgb, red blue, white)' } });`,
      errors: 1,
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
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'rgb(from)' } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'rgb(from red)' } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'color-mix(in srgb, "red)", blue)' } });`,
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
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'rgb(red)' } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'color-mix(in srgb, var("x)"), red)' } });`,
      errors: 1,
    },
    {
      code: `import * as css from '@plumeria/core'; css.create({ s: { color: 'color-mix(in srgb, red, blue' } });`,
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
    {
      code: `import { varType } from '@plumeria/core'; const v = varType({ syntax: '<length>', initialValue: '1em' });`,
      errors: [{ messageId: 'varTypeDependent' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color(from red bogus r g b)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { backgroundImage: 'image-set()' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskImage: 'image-set( )' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'rgb(from red r g)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color-mix(in srgb, redd, blue)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'color-mix(srgb, red, blue)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'light-dark(red)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'color-mix(in srgb, red, blue)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"a" foo' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { content: '"a" / ' } });`,
      errors: [{ messageId: 'validateValue' }],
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
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: 'auto 2' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value 'auto 2'. Keyword examples include 'none', 'auto', 'content'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { flex: '10px 1' } });`,
      errors: [
        {
          message:
            "'flex' has an invalid value '10px 1'. Keyword examples include 'none', 'auto', 'content'.",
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
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { color: 'var(--color, var(progress))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(-3, end)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(0, end)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'steps(1, jump-none)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'cubic-bezier(1.5, 0, 0.2, 1)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationTimingFunction: 'cubic-bezier(var(--x1), 0, 1)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0.5 50%0.5)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 1 2)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 1.2.3, 1)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { transitionTimingFunction: 'linear(0, 50%, 1)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat()' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat( )' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat(())' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { gridTemplateColumns: 'repeat(( ))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { borderImageSource: 'url(var(--image))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { listStyleImage: 'url(var(--image))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskBorderSource: 'url(var(--image))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { maskImage: 'url(var(--image))' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { marker: 'url(var(--marker))' } });`,
      errors: [{ messageId: 'validateValue' }],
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
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'var(--size, "100px)' } });`,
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
          message:
            "'borderImageSlice' has an invalid value 'inherits'. Keyword examples include 'fill'.",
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

    // Anchor positioning outside the properties that accept it
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { width: 'anchor(--a top)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { animationRangeStart: 'anchor(--a top)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { paddingTop: 'anchor-size(--a width)' } });`,
      errors: [{ messageId: 'validateValue' }],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { display: 'BLOCKS' } });`,
      errors: [{ messageId: 'validateValue' }],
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
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: ' underline' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value ' underline'. Keyword examples include 'none', 'underline', 'overline'.",
        },
      ],
    },
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textDecorationLine: 'underline ' } });`,
      errors: [
        {
          message:
            "'textDecorationLine' has an invalid value 'underline '. Keyword examples include 'none', 'underline', 'overline'.",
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
          message:
            "'maskBorderSlice' has an invalid value 'invalid'. Keyword examples include 'fill'.",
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
            "'fontVariationSettings' has an invalid value 'invalid'. Keyword examples include 'normal', '\"wght\"', '\"wdth\"'.",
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
            "'alignmentBaseline' has an invalid value 'invalid'. Property keywords: auto, baseline, before-edge, text-before-edge, middle, central, after-edge, text-after-edge, ideographic, alphabetic, hanging, mathematical.",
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
            "'containerType' has an invalid value 'invalid'. Property keywords: size, inline-size, normal, scroll-state.",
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
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { contain: ' strict' } });`,
      errors: [
        {
          message:
            "'contain' has an invalid value ' strict'. Keyword examples include 'none', 'strict', 'content'.",
        },
      ],
    },

    // TextSizeAdjust invalid
    {
      code: `import * as css from '@plumeria/core'; const styles = css.create({ s: { textSizeAdjust: 'invalid' } });`,
      errors: [
        {
          message:
            "'textSizeAdjust' has an invalid value 'invalid'. Property keywords: none, auto.",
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
