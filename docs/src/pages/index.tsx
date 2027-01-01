import * as css from '@plumeria/core';
import { Link } from 'waku';
import { HomeInspector } from 'component/HomeInspector';
import { Seo } from 'component/Seo';
import { SiteFooter } from 'component/SiteFooter';
import type { Language } from 'lib/i18n';
import { breakpoints } from 'lib/mediaQuery';
import { homeTheme } from 'lib/theme';

const styles = css.create({
  home: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'calc(100vh - 56px)',
    color: homeTheme.foreground,
    background: homeTheme.background,
    WebkitTapHighlightColor: 'transparent',
  },
  page: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    width: '100%',
    maxWidth: 1200,
    paddingInline: 32,
    marginInline: 'auto',
    [breakpoints.md]: {
      paddingInline: 24,
    },
  },
  hero: {
    display: 'grid',
    gap: 24,
    alignContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100svh - 56px)',
    paddingBlock: 32,
    [breakpoints.md]: {
      minHeight: 'calc(100lvh - 56px)',
    },
  },
  title: {
    fontSize: 'clamp(48px, 10vw, 60px)',
    fontWeight: 650,
    lineHeight: 1.1,
    letterSpacing: '-0.04em',
    wordBreak: 'keep-all',
    textWrap: 'balance',
  },
  description: {
    marginTop: 12,
    fontSize: 'clamp(22px, 2.5vw, 28px)',
    lineHeight: 1.5,
    letterSpacing: '-0.02em',
    wordBreak: 'keep-all',
    textWrap: 'balance',
  },
  line: {
    whiteSpace: 'nowrap',
    [breakpoints.md]: {
      whiteSpace: 'normal',
    },
  },
  details: {
    '[open]::details-content': {
      visibility: 'visible',
      gridTemplateRows: '1fr',
      opacity: 1,
    },
    '::details-content': {
      display: 'grid',
      visibility: 'hidden',
      gridTemplateRows: '0fr',
      transition: 'grid-template-rows 0.25s ease, opacity 0.25s ease, visibility 0.25s',
      contentVisibility: 'visible',
      opacity: 0,
    },
  },
  panel: {
    minHeight: 0,
    overflow: 'hidden',
  },
  summary: {
    width: 'fit-content',
    fontSize: 15,
    color: homeTheme.muted,
    cursor: 'pointer',
    ':hover': {
      color: homeTheme.foreground,
    },
    [breakpoints.md]: {
      marginInline: 'auto',
    },
  },
  note: {
    display: 'grid',
    gap: 12,
    maxWidth: 680,
    paddingLeft: 16,
    marginTop: 16,
    fontSize: 14,
    lineHeight: 1.7,
    color: homeTheme.muted,
    textAlign: 'left',
    borderLeftColor: homeTheme.buttonBorder,
    borderLeftStyle: 'solid',
    borderLeftWidth: 3,
    [breakpoints.md]: {
      marginInline: 'auto',
    },
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center',
    [breakpoints.md]: {
      justifyContent: 'center',
    },
  },
  button: {
    display: 'inline-flex',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 16px',
    fontSize: 16,
    fontWeight: 600,
    lineHeight: 1.5,
    borderColor: homeTheme.buttonBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 8,
    ':hover': {
      color: homeTheme.background,
      background: homeTheme.foreground,
      boxShadow: '0 4px 6px -1px #0000001a, 0 2px 4px -2px #0000001a',
      scale: '1.05',
    },
  },
  primary: {
    position: 'relative',
    color: homeTheme.foreground,
    background: 'transparent',
    borderWidth: 0,
    isolation: 'isolate',
    transitionProperty: 'scale',
    '::before': {
      position: 'absolute',
      inset: -3,
      zIndex: -2,
      content: '""',
      backgroundColor: '#0f766e',
      backgroundImage: 'url(/primary-button-background.svg)',
      backgroundPosition: '50%',
      backgroundSize: 'cover',
      borderRadius: 11,
    },
    '::after': {
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      content: '""',
      background: homeTheme.background,
      borderRadius: 8,
    },
    ':hover': {
      color: homeTheme.foreground,
      background: 'transparent',
      scale: '1.05',
    },
    ':hover::before': {
      filter: 'brightness(130%)',
      transform: 'scale(1.0125, 1.025)',
    },
    ':hover::after': {
      transform: 'scale(0.98, 0.96)',
    },
  },
  heroBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: 44,
    [breakpoints.md]: {
      textAlign: 'center',
    },
  },
  banner: {
    width: '100%',
    aspectRatio: '2.85',
    overflow: 'hidden',
    backgroundColor: '#294aa6',
    borderRadius: 6,
    maskImage:
      'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)',
    maskComposite: 'intersect',
    [breakpoints.md]: {
      aspectRatio: '2',
    },
  },
  portrait: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: '72% center',
  },
});

export function HomePage({ lang = 'en' }: { lang?: Language }) {
  const ja = lang === 'ja';
  const docs = ja ? '/ja/docs' : '/docs';
  return (
    <main lang={lang} data-home sx={styles.home}>
      <Seo
        path={ja ? '/ja' : '/'}
        title={
          ja
            ? 'Plumeria — 信頼性の高いインターフェースのための React スタイリングライブラリ'
            : 'Plumeria — React styling library for reliable interfaces'
        }
        subtitle={
          ja
            ? 'Plumeria は React のスタイルを書くためのライブラリです。スタイルを配列で組み合わせると、import や読み込みの順番に関係なく、プロパティごとに右側の値が使われます。'
            : 'Plumeria brings predictable overrides to React styling. When you combine styles in an array, the rightmost style wins for each property, regardless of import or load order.'
        }
      />
      <div sx={styles.page}>
        <div data-inspect sx={styles.hero}>
          <div sx={styles.heroBody}>
            <div>
              <h1 sx={styles.title}>
                {ja ? (
                  <>
                    ゼロ
                    <wbr />
                    ランタイム <wbr />
                    CSS-in-JS
                  </>
                ) : (
                  'Zero-Runtime CSS-in-JS'
                )}
              </h1>
              <p sx={styles.description}>
                <span sx={styles.line}>
                  {ja ? (
                    <>
                      信頼性の高い
                      <wbr />
                      インターフェースのための <wbr />
                      React スタイリング
                      <wbr />
                      ライブラリ
                    </>
                  ) : (
                    'React styling library for reliable interfaces'
                  )}
                </span>
              </p>
            </div>
            <details sx={styles.details}>
              <summary sx={styles.summary}>{ja ? 'Plumeria とは？' : 'What is Plumeria?'}</summary>
              <div sx={styles.panel}>
                <div sx={styles.note}>
                  {ja ? (
                    <>
                      <p>
                        Plumeria
                        は、バンドラーを通してビルド時に動く静的コンパイラです。すべてのスタイルをコンパイラの表に集め、ビルドが終わる前に、その表から正しいクラス名と
                        JS
                        を書き出します。スタイルの合成もビルド中に終わるので、ブラウザーに届くのは結果が決まった静的なコードです。
                      </p>
                      <p>
                        使い始める方は「さあ始めましょう」へ、使う理由を知りたい方は「Plumeria を使う理由」へどうぞ。
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        Plumeria is a static compiler that runs at build time, through your bundler. Every style is
                        collected into the compiler&apos;s data tables. Before the build ends, the right class names and
                        JS are handed out from those tables. Merging also finishes during the build, so what reaches the
                        browser has settled into a static form.
                      </p>
                      <p>To start using it, see Get Started. For why to use it, see Why Plumeria?</p>
                    </>
                  )}
                </div>
              </div>
            </details>
            <div sx={styles.actions}>
              <Link to={docs} unstable_prefetchOnView={{}} sx={[styles.button, styles.primary]}>
                {ja ? 'さあ始めましょう' : 'Get Started'}
              </Link>
              <Link to={`${docs}/why-plumeria`} unstable_prefetchOnView={{}} sx={styles.button}>
                {ja ? 'Plumeria を使う理由' : 'Why Plumeria?'}
              </Link>
              <HomeInspector />
            </div>
          </div>
          <div aria-hidden="true" sx={styles.banner}>
            <img
              src="/surveyor-banner.avif"
              alt=""
              width={1368}
              height={480}
              fetchPriority="high"
              sx={styles.portrait}
            />
          </div>
        </div>
        <SiteFooter home lang={lang} />
      </div>
    </main>
  );
}

export default function Page() {
  return <HomePage />;
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
