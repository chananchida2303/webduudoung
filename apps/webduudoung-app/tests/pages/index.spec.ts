import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '~/pages/index.vue';

describe('IndexPage', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('plays shuffle animation on load, supports picking a card, re-shuffling, and theme toggle', async () => {
    vi.useFakeTimers();
    const useHeadMock = vi.fn();
    vi.stubGlobal('useHead', useHeadMock);

    const wrapper = mount(IndexPage);
    await wrapper.vm.$nextTick();

    expect(useHeadMock).toHaveBeenCalledWith({
      title: 'ดูดวงไพ่ยิปซีออนไลน์',
    });
    expect(wrapper.text()).toContain('ดูดวงไพ่ยิปซีออนไลน์');

    // Initial page load triggers shuffle animation
    expect(
      wrapper.find('[data-overlapping-deck]').attributes('data-shuffling'),
    ).toBe('true');
    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'กำลังสับไพ่',
    );

    // Finish initial shuffle
    vi.advanceTimersByTime(1200);
    await wrapper.vm.$nextTick();
    expect(
      wrapper.find('[data-overlapping-deck]').attributes('data-shuffling'),
    ).toBe('false');

    // Switch to 1-card Daily Draw (triggers shuffle animation again)
    await wrapper.find('[data-spread-option="daily"]').trigger('click');
    expect(
      wrapper.find('[data-overlapping-deck]').attributes('data-shuffling'),
    ).toBe('true');

    vi.advanceTimersByTime(1200);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'กรุณาเลือกไพ่อีก 1 ใบ',
    );

    // Pick first face-down card from deck
    await wrapper.find('[data-deck-slot="0"]').trigger('click');

    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'เลือกไพ่ครบ 1 ใบแล้ว',
    );
    expect(wrapper.text()).toContain('คำแนะนำจากหมอดู');
    expect(wrapper.find('[data-copy-button]').exists()).toBe(true);

    // Clicking Shuffle button replays shuffle animation and resets selection
    const shuffleBtn = wrapper.find('[data-shuffle-button]');
    expect(shuffleBtn.exists()).toBe(true);
    await shuffleBtn.trigger('click');
    expect(
      wrapper.find('[data-overlapping-deck]').attributes('data-shuffling'),
    ).toBe('true');

    vi.advanceTimersByTime(1200);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'กรุณาเลือกไพ่อีก 1 ใบ',
    );

    // Auto-pick button completes the spread automatically
    expect(wrapper.find('[data-tiered-deck]').exists()).toBe(true);
    const autoPickBtn = wrapper.find('[data-auto-pick-button]');
    expect(autoPickBtn.exists()).toBe(true);
    await autoPickBtn.trigger('click');
    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'เลือกไพ่ครบ 1 ใบแล้ว',
    );

    // Theme toggle switches from Lavender Mist (light) to Dark Mode and back
    const themeToggle = wrapper.find('[data-theme-toggle]');
    expect(themeToggle.exists()).toBe(true);
    expect(themeToggle.text()).toContain('Dark Mode');

    await themeToggle.trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(themeToggle.text()).toContain('Lavender Mode');

    await themeToggle.trigger('click');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
