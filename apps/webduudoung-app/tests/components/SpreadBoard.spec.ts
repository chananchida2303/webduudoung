import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import SpreadBoard from '~/components/SpreadBoard.vue';
import { SPREAD_MAP } from '~/data/spreads';
import tarotDataJson from '~/data/tarot-data.json';
import type { DrawnTarotCard, TarotCardData } from '~/types/tarot';

const cards = tarotDataJson as TarotCardData[];

describe('SpreadBoard', () => {
  it('renders 10-card spread in the exact 4x4 grid layout matching reference diagram', () => {
    const spread = SPREAD_MAP['celtic-cross'];
    const drawnCards: DrawnTarotCard[] = spread.positions.map(
      (position, idx) => ({
        card: cards[idx]!,
        position,
        isReversed: false,
        isFlipped: true,
      }),
    );

    const wrapper = mount(SpreadBoard, {
      props: {
        spread,
        drawnCards,
      },
    });

    // Desktop 4x4 grid exists alongside mobile numbered grid
    expect(wrapper.find('[data-celtic-desktop]').exists()).toBe(true);
    expect(wrapper.find('[data-celtic-mobile]').exists()).toBe(true);

    const expectedGrid: Record<number, { row: string; col: string }> = {
      1: { row: '3', col: '2' },
      2: { row: '3', col: '1' },
      3: { row: '2', col: '2' },
      4: { row: '3', col: '3' },
      5: { row: '4', col: '2' },
      6: { row: '2', col: '1' },
      7: { row: '4', col: '4' },
      8: { row: '3', col: '4' },
      9: { row: '2', col: '4' },
      10: { row: '1', col: '4' },
    };

    for (const [cardNum, pos] of Object.entries(expectedGrid)) {
      const cell = wrapper.find(`[data-celtic-card="${cardNum}"]`);
      expect(cell.exists()).toBe(true);
      expect(cell.attributes('data-grid-row')).toBe(pos.row);
      expect(cell.attributes('data-grid-col')).toBe(pos.col);
    }
  });
});
