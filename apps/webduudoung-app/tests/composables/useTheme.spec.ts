import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useTheme } from '~/composables/useTheme';

describe('useTheme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.theme;
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('defaults to light (Lavender Mist) and toggles to dark mode with persistence', () => {
    const { theme, isDark, initTheme, toggleTheme } = useTheme();

    initTheme();
    expect(theme.value).toBe('light');
    expect(isDark.value).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    toggleTheme();
    expect(theme.value).toBe('dark');
    expect(isDark.value).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('webduudoung-theme')).toBe('dark');

    toggleTheme();
    expect(theme.value).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('webduudoung-theme')).toBe('light');
  });
});
