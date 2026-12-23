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

  it('renders flipped front face with cream fallback design', () => {
    const wrapper = mount(TarotCard, {
      props: {
        card: sampleCard,
        revealed: true,
      },
    });

    expect(wrapper.find('[data-flipped="true"]').exists()).toBe(true);
    expect(wrapper.find('[data-card-front="cream"]').exists()).toBe(true);
    expect(wrapper.text()).toContain(sampleCard.name_en);
    expect(wrapper.text()).toContain(sampleCard.name_th);
  });

  it('renders court card label and suit footer for Minor Arcana cards', () => {
    const minorCourtCard = (tarotDataJson as TarotCardData[]).find(
      (c) => c.id === 'wands-13-queen-of-wands',
    )!;
    const wrapper = mount(TarotCard, {
      props: {
        card: minorCourtCard,
        revealed: true,
      },
    });

    expect(wrapper.text()).toContain('QUEEN');
    expect(wrapper.text()).toContain('Wands • Minor');
  });
});
