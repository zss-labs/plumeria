'use client';

import * as React from 'react';
import * as css from '@plumeria/core';

let isCssInjected = false;
const injectInspectorCSS = () => {
  if (typeof document === 'undefined' || isCssInjected) return;
  const styleId = 'plumeria-inspector-styles';
  if (document.getElementById(styleId)) {
    isCssInjected = true;
    return;
  }
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = '__INLINE_CSS__';
  document.head.appendChild(style);
  isCssInjected = true;
};

const accent = css.createStatic({
  cyan: '#16b8d8',
  cyanGlow: 'rgba(22, 184, 216, 0.35)',
  cyanFill: 'rgba(22, 184, 216, 0.06)',
});

// Style definitions using Plumeria
const styles = css.create({
  toggleBadge: {
    position: 'fixed',
    right: '16px',
    bottom: '16px',
    zIndex: 9999999,
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    padding: '8px 16px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '12px',
    fontWeight: 500,
    color: '#e5e7eb',
    cursor: 'pointer',
    userSelect: 'none',
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderRadius: '9999px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.25)',
    backdropFilter: 'blur(12px)',
    transition: 'all 0.2s ease',
  },
  toggleBadgeActive: {
    borderColor: accent.cyan,
    boxShadow: `0 4px 20px ${accent.cyanGlow}`,
  },
  statusDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#9ca3af',
    borderRadius: '50%',
    transition: 'background-color 0.2s ease',
  },
  statusDotActive: {
    backgroundColor: accent.cyan,
    boxShadow: `0 0 8px ${accent.cyan}`,
  },
  overlay: (top: string, left: string, width: string, height: string) => ({
    position: 'fixed',
    top,
    left,
    zIndex: 999999,
    width,
    height,
    pointerEvents: 'none',
    backgroundColor: accent.cyanFill,
    borderColor: accent.cyan,
    borderStyle: 'dashed',
    borderWidth: '1px',
    transition: 'all 0.08s cubic-bezier(0.16, 1, 0.3, 1)',
  }),
  tooltip: (
    pointerEvents: 'auto' | 'none',
    top: string,
    left: string,
    opacity: number | string,
    transform: string,
  ) => ({
    position: 'fixed',
    top,
    left,
    zIndex: 1000000,
    width: '320px',
    padding: '12px 16px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#f3f4f6',
    pointerEvents,
    colorScheme: 'dark',
    backgroundColor: 'rgba(17, 24, 39, 0.9)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderRadius: '12px',
    boxShadow:
      '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(12px)',
    transform,
    transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
    opacity,
  }),
  title: {
    display: 'flex',
    alignItems: 'baseline',
    marginBottom: '6px',
    fontSize: '13px',
    fontWeight: 'bold',
  },
  tag: {
    marginRight: '6px',
    fontFamily: 'monospace',
    color: '#f3f4f6',
  },
  classNameText: {
    fontFamily: 'monospace',
    fontSize: '11px',
    fontWeight: 'normal',
    color: '#9ca3af',
    wordBreak: 'break-all',
  },
  rulesContainer: {
    maxHeight: '180px',
    paddingTop: '8px',
    marginTop: '6px',
    overflowY: 'auto',
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
  ruleBlock: {
    marginBottom: '8px',
  },
  selector: {
    display: 'block',
    marginBottom: '2px',
    fontFamily: 'monospace',
    fontSize: '11px',
    color: '#d1d5db',
  },
  condition: {
    display: 'block',
    marginBottom: '2px',
    fontFamily: 'monospace',
    fontSize: '11px',
    color: '#9ca3af',
  },
  propertyLine: {
    display: 'block',
    paddingLeft: '12px',
    fontFamily: 'monospace',
    fontSize: '11px',
    lineHeight: '1.4',
    color: '#d1d5db',
  },
  propertyName: {
    color: '#e5e7eb',
  },
  propertyValue: {
    color: '#5ee7f7',
  },
  emptyText: {
    fontSize: '11px',
    fontStyle: 'italic',
    color: '#9ca3af',
  },
  hintText: {
    paddingTop: '6px',
    marginTop: '8px',
    fontSize: '10px',
    fontStyle: 'italic',
    color: '#9ca3af',
    textAlign: 'center',
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
});

interface RuleInfo {
  condition: string;
  selector: string;
  cssText: string;
}

const getClassName = (el: HTMLElement | SVGElement | null): string => {
  if (!el) return '';
  const className = el.className;
  if (typeof className === 'string') {
    return className;
  }
  if (className && typeof className.baseVal === 'string') {
    return className.baseVal;
  }
  return '';
};

const conditionOf = (rule: CSSRule): string => {
  if (rule instanceof CSSMediaRule) return `@media ${rule.conditionText}`;
  if (rule instanceof CSSContainerRule)
    return `@container ${rule.conditionText}`;
  if (rule instanceof CSSSupportsRule) return `@supports ${rule.conditionText}`;
  return '';
};

const NEGATION = /:not\((?:\\.|[^\\()]|\((?:\\.|[^\\()])*\))*\)/g;

const getStylesForElement = (el: HTMLElement): RuleInfo[] => {
  const rulesFound: RuleInfo[] = [];

  const traverse = (rule: CSSRule | CSSStyleSheet, condition: string) => {
    try {
      const rules = 'cssRules' in rule ? Array.from(rule.cssRules) : [];
      for (const r of rules) {
        if (r instanceof CSSStyleRule) {
          const selector = r.selectorText;
          if (!el.matches(selector)) continue;
          const cssText = r.style.cssText;
          const isListed = rulesFound.some(
            (rule) =>
              rule.condition === condition &&
              rule.selector === selector &&
              rule.cssText === cssText,
          );
          if (!isListed) {
            rulesFound.push({ condition, selector, cssText });
          }
        } else if ('cssRules' in r) {
          traverse(
            r as CSSRule,
            [condition, conditionOf(r as CSSRule)].filter(Boolean).join(' '),
          );
        }
      }
    } catch (e) {
      // Ignore cross-origin stylesheet / nested rule errors
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    traverse(sheet, '');
  }

  const classSelectors = Array.from(
    el.classList,
    (name) => `.${CSS.escape(name)}`,
  );
  const byClass = (rule: RuleInfo) =>
    classSelectors.some((name) =>
      rule.selector
        .replace(NEGATION, '')
        .split(name)
        .slice(1)
        .some((rest) => !/^[\w-]/.test(rest)),
    );
  return [
    ...rulesFound.filter(byClass),
    ...rulesFound.filter((rule) => !byClass(rule)),
  ];
};

const parseCssText = (cssText: string): { name: string; value: string }[] => {
  if (!cssText) return [];
  return cssText
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((prop) => {
      const index = prop.indexOf(':');
      if (index === -1) return null;
      return {
        name: prop.substring(0, index).trim(),
        value: prop.substring(index + 1).trim(),
      };
    })
    .filter((x): x is { name: string; value: string } => x !== null);
};

interface InspectorProps {
  initial?: boolean;
  within?: string;
}

const DevInspector = ({ initial = false, within }: InspectorProps) => {
  React.useEffect(() => {
    injectInspectorCSS();
  }, []);

  const [isActive, setIsActive] = React.useState(initial);
  const [isFrozen, setIsFrozen] = React.useState(false);
  const [hoveredElement, setHoveredElement] =
    React.useState<HTMLElement | null>(null);
  const [overlayStyle, setOverlayStyle] = React.useState<React.CSSProperties>({
    opacity: 0,
  });
  const [tooltipStyle, setTooltipStyle] = React.useState<React.CSSProperties>({
    opacity: 0,
  });
  const [rules, setRules] = React.useState<RuleInfo[]>([]);

  const tooltipRef = React.useRef<HTMLDivElement>(null);

  // Toggle active state with Alt + I or Cmd + I
  React.useEffect(() => {
    if (within) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey || e.metaKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsActive((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [within]);

  // Listen to Shift key to toggle freeze state (fixed macOS Shift + scroll issue)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        setIsFrozen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Listen to mouseover when active and not frozen
  React.useEffect(() => {
    if (!isActive) {
      setHoveredElement(null);
      setOverlayStyle({ opacity: 0 });
      setTooltipStyle({ opacity: 0 });
      return;
    }

    if (within) {
      try {
        document.querySelector(within);
      } catch (error) {
        console.error(error);
        return;
      }
    }

    const handleMouseOver = (e: MouseEvent) => {
      if (isFrozen) return;

      const target = e.target as HTMLElement;
      if (!target) return;

      // Clear target if hovering over inspector UI or an ignored element
      if (target.closest('[data-plumeria-inspector-ignore]')) {
        setHoveredElement(null);
        return;
      }

      // Clear target if hovering over root document structure
      if (target === document.documentElement || target === document.body) {
        setHoveredElement(null);
        return;
      }

      if (within && !target.closest(within)) {
        setHoveredElement(null);
        return;
      }

      setHoveredElement(target);
    };

    const handleMouseLeave = () => {
      if (within && !isFrozen) setHoveredElement(null);
    };

    const root = document.documentElement;
    document.addEventListener('mouseover', handleMouseOver);
    root.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      root.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isActive, isFrozen, within]);

  // Fetch rules only when hoveredElement changes
  React.useEffect(() => {
    if (!hoveredElement || !isActive) {
      setRules([]);
      return;
    }
    setRules(getStylesForElement(hoveredElement));
  }, [hoveredElement, isActive]);

  // Track and position relative to hoveredElement
  React.useEffect(() => {
    if (!hoveredElement || !isActive) return;

    const update = () => {
      const rect = hoveredElement.getBoundingClientRect();
      setOverlayStyle({
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        opacity: 1,
      });

      // Measure tooltip dimensions dynamically
      const tooltipWidth = tooltipRef.current
        ? tooltipRef.current.offsetWidth
        : 320;
      const tooltipHeight = tooltipRef.current
        ? tooltipRef.current.offsetHeight
        : 180;
      const margin = 20; // Elegant distance
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Position tooltip near the top-right of the hovered element
      let top = rect.top - tooltipHeight - margin;
      let left = rect.right - tooltipWidth;

      if (top < margin) {
        // Position below if it overflows the top
        top = rect.bottom + margin;
      }
      if (left < margin) {
        left = margin;
      }
      if (left + tooltipWidth > viewportWidth - margin) {
        left = viewportWidth - tooltipWidth - margin;
      }
      if (top + tooltipHeight > viewportHeight - margin) {
        top = Math.max(margin, rect.top - tooltipHeight - margin);
      }

      setTooltipStyle({
        top: `${top}px`,
        left: `${left}px`,
        opacity: 1,
        transform: 'none',
      });
    };

    update();

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [hoveredElement, isActive, isFrozen, rules]);

  return (
    <React.Fragment>
      {/* Dynamic toggle badge */}
      {!within && (
        <div
          data-plumeria-inspector-ignore="true"
          sx={[styles.toggleBadge, isActive && styles.toggleBadgeActive]}
          onClick={() => setIsActive((prev) => !prev)}
        >
          <span sx={[styles.statusDot, isActive && styles.statusDotActive]} />
          <span>
            Inspector: {isActive ? 'ON' : 'OFF'}{' '}
            <span style={{ opacity: 0.6 }}>(⌘ + I)</span>
          </span>
        </div>
      )}

      {/* Target element highlight overlay */}
      {isActive && hoveredElement && (
        <div
          data-plumeria-inspector-ignore="true"
          sx={styles.overlay(
            (overlayStyle.top as string) || '0px',
            (overlayStyle.left as string) || '0px',
            (overlayStyle.width as string) || '0px',
            (overlayStyle.height as string) || '0px',
          )}
        />
      )}

      {/* CSS Properties Tooltip */}
      {isActive && hoveredElement && (
        <div
          ref={tooltipRef}
          data-plumeria-inspector-ignore="true"
          sx={styles.tooltip(
            isFrozen ? 'auto' : 'none',
            (tooltipStyle.top as string) || '0px',
            (tooltipStyle.left as string) || '0px',
            tooltipStyle.opacity ?? 0,
            (tooltipStyle.transform as string) || 'none',
          )}
        >
          <div sx={styles.title}>
            <span sx={styles.tag}>
              &lt;{hoveredElement.tagName.toLowerCase()}&gt;
            </span>
            {getClassName(hoveredElement) && (
              <span sx={styles.classNameText}>
                .
                {getClassName(hoveredElement)
                  .split(' ')
                  .filter(Boolean)
                  .join(' .')}
              </span>
            )}
          </div>
          <div sx={styles.rulesContainer}>
            {rules.length === 0 ? (
              <div sx={styles.emptyText}>No matching CSS rules</div>
            ) : (
              rules.map((rule, idx) => {
                const parsedProps = parseCssText(rule.cssText);
                return (
                  <div key={idx} sx={styles.ruleBlock}>
                    {rule.condition && (
                      <span sx={styles.condition}>{rule.condition}</span>
                    )}
                    <span sx={styles.selector}>
                      {rule.selector} {'{'}
                    </span>
                    {parsedProps.map((prop, pIdx) => (
                      <span key={pIdx} sx={styles.propertyLine}>
                        <span sx={styles.propertyName}>{prop.name}</span>
                        {': '}
                        <span sx={styles.propertyValue}>{prop.value}</span>
                        {';'}
                      </span>
                    ))}
                    <span sx={styles.selector}>{'}'}</span>
                  </div>
                );
              })
            )}
          </div>
          <div sx={styles.hintText}>
            {isFrozen
              ? '❄️ Targeting Locked (Press Shift to unlock)'
              : '⚡ Press Shift to lock targeting & scroll rules'}
          </div>
        </div>
      )}
    </React.Fragment>
  );
};

export const Inspector = (props: InspectorProps) => {
  return <DevInspector {...props} />;
};
