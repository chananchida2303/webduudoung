import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '~/pages/index.vue';

describe('IndexPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the welcome heading and sets page title', () => {
    const useHeadMock = vi.fn();
    vi.stubGlobal('useHead', useHeadMock);

    const wrapper = mount(IndexPage);

    expect(wrapper.text()).toContain('WebDuuDoung');
    expect(useHeadMock).toHaveBeenCalledWith({ title: 'หน้าแรก' });
  });
});
