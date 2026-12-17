import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TarotCard from '~/components/TarotCard.vue';
import tarotDataJson from '~/data/tarot-data.json';
import type { TarotCardData } from '~/types/tarot';

const sampleCard = (tarotDataJson as TarotCardData[])[0]!;

describe('TarotCard', () => {
  it('renders face-down when revealed is false', () => {
    const wrapper = mount(TarotCard, {
      props: {
        revealed: false,
        backLabel: '01',
      },
    });

    expect(wrapper.find('[data-flipped="false"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('01');
  });

  it('renders flipped front face with fallback design and 180deg rotation when reversed', () => {
    const wrapper = mount(TarotCard, {
      props: {
        card: sampleCard,
        revealed: true,
        isReversed: true,
      },
    });

    expect(wrapper.find('[data-flipped="true"]').exists()).toBe(true);
    const reversedInner = wrapper.find('[data-reversed="true"]');
    expect(reversedInner.exists()).toBe(true);
    expect(reversedInner.classes()).toContain('rotate-180');
    expect(wrapper.text()).toContain(sampleCard.name_en);
    expect(wrapper.text()).toContain('กลับหัว');
  });
});
