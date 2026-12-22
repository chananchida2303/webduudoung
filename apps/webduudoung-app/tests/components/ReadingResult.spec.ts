import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ReadingResult from '~/components/ReadingResult.vue';
import { READING_CATEGORIES, SPREAD_MAP } from '~/data/spreads';
import tarotDataJson from '~/data/tarot-data.json';
import type { DrawnTarotCard, TarotCardData } from '~/types/tarot';

const cards = tarotDataJson as TarotCardData[];

describe('ReadingResult', () => {
  it('reads upright for pos 1, caution for pos 2, and guidance for pos 3 in 3-card spread', async () => {
    const spread = SPREAD_MAP['three-card'];
    const drawnCards: DrawnTarotCard[] = spread.positions.map(
      (position, idx) => ({
        card: cards[idx]!,
        position,
        isFlipped: true,
      }),
    );

    const wrapper = mount(ReadingResult, {
      props: {
        spread,
        drawnCards,
        category: 'work',
        categories: READING_CATEGORIES,
        question: '',
        isComplete: true,
        copyStatus: 'idle',
        copyMessage: '',
      },
    });

    const pos1 = wrapper.find('#reading-position-1');
    const pos2 = wrapper.find('#reading-position-2');
    const pos3 = wrapper.find('#reading-position-3');

    // Position 1: upright.work
    expect(pos1.find('[data-category-reading]').exists()).toBe(true);
    expect(pos1.find('[data-advice-box]').exists()).toBe(true);
    expect(pos1.text()).toContain(cards[0]!.upright.work);

    // Position 2: caution.work
    expect(pos2.find('[data-category-reading]').exists()).toBe(true);
    expect(pos2.find('[data-advice-box]').exists()).toBe(true);
    expect(pos2.text()).toContain('คำทำนายด้านการงาน');
    expect(pos2.text()).toContain(cards[1]!.caution.work);
    expect(pos2.text()).not.toContain(cards[1]!.upright.work);

    // Position 3: guidance.work
    expect(pos3.find('[data-category-reading]').exists()).toBe(true);
    expect(pos3.find('[data-advice-box]').exists()).toBe(true);
    expect(pos3.text()).toContain('คำทำนายด้านการงาน');
    expect(pos3.text()).toContain(cards[2]!.guidance.work);
    expect(pos3.text()).not.toContain(cards[2]!.upright.work);

    // Switching category updates all 3 positions from their respective buckets
    await wrapper.setProps({ category: 'love' });
    expect(pos1.text()).toContain(cards[0]!.upright.love);
    expect(pos2.text()).toContain(cards[1]!.caution.love);
    expect(pos3.text()).toContain(cards[2]!.guidance.love);
  });
});
