import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AppNavbar from '~/components/AppNavbar.vue';

describe('AppNavbar', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('dark');
    window.localStorage.clear();
  });

  it('renders navigation links for Tarot and Lucky Number and toggles Dark Mode', async () => {
    vi.stubGlobal('useRoute', () => ({ path: '/lucky-number' }));

    const wrapper = mount(AppNavbar, {
      global: {
        stubs: {
          NuxtLink: {
            props: ['to'],
            template: '<a :href="to"><slot /></a>',
          },
        },
      },
    });

    const tarotLink = wrapper.find('[data-nav-link="/"]');
    const luckyLink = wrapper.find('[data-nav-link="/lucky-number"]');
    expect(tarotLink.exists()).toBe(true);
    expect(luckyLink.exists()).toBe(true);
    expect(luckyLink.attributes('aria-current')).toBe('page');

    const themeToggle = wrapper.find('[data-theme-toggle]');
    expect(themeToggle.text()).toContain('Dark Mode');

    await themeToggle.trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(themeToggle.text()).toContain('Lavender Mode');

    await themeToggle.trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
