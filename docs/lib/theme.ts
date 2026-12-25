import * as css from '@plumeria/core';

export const theme = css.createTheme('.dark', {
  plumeAccent: {
    default: '#63a6bb',
    theme: '#5dcac8',
  },
  cardBg: {
    default: 'rgba(255, 255, 255, 0.5)',
    theme: 'rgba(24, 24, 27, 0.5)',
  },
  dropdownBg: {
    default: '#ffffff',
    theme: '#18181b',
  },
  cardBorder: {
    default: 'rgba(100, 100, 100, 0.4)',
    theme: 'rgba(255, 255, 255, 0.12)',
  },
  cardShadow: {
    default: '0 8px 32px 0 rgba(0, 0, 0, 1), 0 2px 8px 0 rgba(0, 0, 0, 1)',
    theme: '0 8px 32px 0 rgba(0, 0, 0, 0.3), 0 2px 8px 0 rgba(0, 0, 0, 0.2)',
  },
  iconBg: {
    default: 'rgba(242, 242, 242, 1)',
    theme: 'rgba(255, 255, 255, 0.09)',
  },
  textPrimary: {
    default: '#0b0b0b',
    theme: '#f4f4f5',
  },
  textSecondary: {
    default: '#69676cff',
    theme: '#a09ea4ff',
  },
  textMuted: {
    default: '#71717a',
    theme: '#71717a',
  },
});

export const homeTheme = css.createTheme('.dark', {
  background: { default: '#fff', theme: '#000' },
  foreground: { default: '#0a0a0a', theme: '#ebebeb' },
  muted: { default: '#595959', theme: '#959595' },
  border: { default: '#cccccc80', theme: '#6663' },
  accent: { default: '#d1d1d180', theme: '#6868684d' },
  strong: { default: '#000000', theme: '#ffffff' },
  prose: { default: '#383437', theme: '#999999' },
  label: { default: '#767676', theme: '#807d82' },
  buttonBorder: { default: '#c4c4c4', theme: '#423f45' },
  code: { default: '#f5f5f5', theme: '#212121' },
  primary: { default: '#d653bb', theme: '#d653bb' },
  inspect: { default: '#16b8d8', theme: '#16b8d8' },
  inspectSoft: { default: 'rgba(22, 184, 216, 0.1)', theme: 'rgba(22, 184, 216, 0.1)' },
  primarySoft: { default: 'rgba(214, 83, 187, 0.1)', theme: 'rgba(214, 83, 187, 0.1)' },
});
