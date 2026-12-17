import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import SpreadBoard from '~/components/SpreadBoard.vue';
import { SPREAD_MAP } from '~/data/spreads';
import tarotDataJson from '~/data/tarot-data.json';
import type { DrawnTarotCard, TarotCardData } from '~/types/tarot';

const cards = tarotDataJson as TarotCardData[];

describe('SpreadBoard', () => {
  it('renders authentic Celtic Cross with card 2 rotated 90 deg, hover z-index, and staff 10 -> 7', async () => {
    const spread = SPREAD_MAP['celtic-cross'];
    const drawnCards: DrawnTarotCard[] = spread.positions.map(
      (position, idx) => ({
        card: cards[idx]!,
        position,
        isReversed: idx % 3 === 0,
        isFlipped: true,
      }),
    );

    const wrapper = mount(SpreadBoard, {
      props: {
        spread,
        drawnCards,
      },
    });

    // Desktop Celtic Cross exists alongside mobile numbered grid
    expect(wrapper.find('[data-celtic-desktop]').exists()).toBe(true);
    expect(wrapper.find('[data-celtic-mobile]').exists()).toBe(true);

    // Card 2 crosses Card 1 with rotate-90
    const card2Container = wrapper.find('[data-celtic-card="2"]');
    expect(card2Container.find('.rotate-90').exists()).toBe(true);

    // Hovering Card 1 lifts Card 1 to z-30
    const card1Container = wrapper.find('[data-celtic-card="1"]');
    await card1Container.trigger('mouseenter');
    expect(card1Container.classes()).toContain('z-30');
    expect(card2Container.classes()).toContain('z-10');

    // Right staff is ordered 10 (top) down to 7 (bottom)
    const staffOrder = wrapper
      .findAll('[data-staff-position]')
      .map((el) => Number(el.attributes('data-staff-position')));
    expect(staffOrder).toEqual([10, 9, 8, 7]);
  });
});
