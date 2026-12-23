import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LuckyNumberPage from '~/pages/lucky-number.vue';

describe('LuckyNumberPage', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('switches modes, rolls digits with animation, and renders results + history', async () => {
    vi.useFakeTimers();
    const useHeadMock = vi.fn();
    vi.stubGlobal('useHead', useHeadMock);

    const wrapper = mount(LuckyNumberPage);
    expect(useHeadMock).toHaveBeenCalledWith({ title: 'สุ่มเลขประจำวัน' });
    expect(wrapper.find('[data-lucky-empty]').exists()).toBe(true);

    // Switch to 3-digit mode
    await wrapper.find('[data-lucky-mode="three-digit"]').trigger('click');

    // Roll numbers
    await wrapper.find('[data-roll-button]').trigger('click');
    expect(wrapper.find('[data-roll-button]').text()).toContain('กำลังสุ่มเลข');

    vi.advanceTimersByTime(750);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[data-lucky-result]').exists()).toBe(true);
    expect(wrapper.findAll('[data-lucky-digit]')).toHaveLength(3);
    expect(wrapper.find('[data-copy-lucky-button]').exists()).toBe(true);
    expect(wrapper.text()).toContain('ประวัติการสุ่มล่าสุด (1 ครั้ง)');
  });
});
