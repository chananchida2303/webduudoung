import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '~/pages/index.vue';

describe('IndexPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('supports switching to Daily Draw, picking a card, and rendering reading + advice', async () => {
    const useHeadMock = vi.fn();
    vi.stubGlobal('useHead', useHeadMock);

    const wrapper = mount(IndexPage);

    expect(useHeadMock).toHaveBeenCalledWith({
      title: 'ดูดวงไพ่ยิปซีออนไลน์',
    });
    expect(wrapper.text()).toContain('ดูดวงไพ่ยิปซีออนไลน์');

    // Switch to 1-card Daily Draw
    await wrapper.find('[data-spread-option="daily"]').trigger('click');
    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'กรุณาเลือกไพ่อีก 1 ใบ',
    );

    // Enter a question
    await wrapper.find('#tarot-question').setValue('วันนี้ควรโฟกัสเรื่องอะไร');

    // Wait briefly or verify card draw after shuffle timeout
    await new Promise((resolve) => setTimeout(resolve, 420));

    // Pick first face-down card from deck
    await wrapper.find('[data-deck-slot="0"]').trigger('click');

    expect(wrapper.find('[data-selection-status]').text()).toContain(
      'เลือกไพ่ครบ 1 ใบแล้ว',
    );
    expect(wrapper.text()).toContain('คำแนะนำจากหมอดู');
    expect(wrapper.text()).toContain('วันนี้ควรโฟกัสเรื่องอะไร');
    expect(wrapper.find('[data-copy-button]').exists()).toBe(true);
  });
});
