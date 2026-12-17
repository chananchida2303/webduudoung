import { computed, getCurrentInstance, onMounted, ref } from 'vue';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'webduudoung-theme';

const currentTheme = ref<ThemeMode>('light');

function applyThemeToDocument(mode: ThemeMode) {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.dataset.theme = mode;
}

export function useTheme() {
  const isDark = computed(() => currentTheme.value === 'dark');

  const setTheme = (mode: ThemeMode) => {
    currentTheme.value = mode;
    applyThemeToDocument(mode);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Ignore storage quota/privacy restrictions.
      }
    }
  };

  const toggleTheme = () => {
    setTheme(currentTheme.value === 'dark' ? 'light' : 'dark');
  };

  const initTheme = () => {
    if (typeof window === 'undefined') {
      return;
    }

    let saved: string | null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }

    const resolved: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    currentTheme.value = resolved;
    applyThemeToDocument(resolved);
  };

  if (getCurrentInstance()) {
    onMounted(() => {
      initTheme();
    });
  }

  return {
    theme: currentTheme,
    isDark,
    setTheme,
    toggleTheme,
    initTheme,
  };
}
