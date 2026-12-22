import { afterEach, describe, expect, it, vi } from 'vitest';
import tarotDataJson from '~/data/tarot-data.json';
import {
  fisherYatesShuffle,
  formatReadingSummary,
  useTarot,
} from '~/composables/useTarot';
import type { TarotCardData } from '~/types/tarot';

const cards = tarotDataJson as TarotCardData[];

describe('useTarot', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('has at least 12 cards in tarot-data.json to support 10-card Celtic Cross', () => {
    expect(cards.length).toBeGreaterThanOrEqual(12);
    const uniqueIds = new Set(cards.map((c) => c.id));
    expect(uniqueIds.size).toBe(cards.length);
    for (const card of cards) {
      expect(card.upright.money.trim().length).toBeGreaterThan(0);
      expect(card.caution.general.trim().length).toBeGreaterThan(0);
      expect(card.caution.love.trim().length).toBeGreaterThan(0);
      expect(card.caution.work.trim().length).toBeGreaterThan(0);
      expect(card.caution.money.trim().length).toBeGreaterThan(0);
      expect(card.guidance.general.trim().length).toBeGreaterThan(0);
      expect(card.guidance.love.trim().length).toBeGreaterThan(0);
      expect(card.guidance.work.trim().length).toBeGreaterThan(0);
      expect(card.guidance.money.trim().length).toBeGreaterThan(0);
    }
  });

  it('shuffles cards without duplicates using Fisher-Yates', () => {
    const shuffled = fisherYatesShuffle(cards, () => 0.25);
    expect(shuffled).toHaveLength(cards.length);
    expect(new Set(shuffled.map((c) => c.id)).size).toBe(cards.length);
    expect(shuffled.map((c) => c.id)).not.toEqual(cards.map((c) => c.id));
  });

  it('draws 10 unique cards for Celtic Cross and stops when full', () => {
    const tarot = useTarot({
      initialSpreadId: 'celtic-cross',
      randomFn: () => 0.5,
      shuffleDurationMs: 0,
    });

    expect(tarot.totalNeeded.value).toBe(10);
    expect(tarot.remainingCount.value).toBe(10);

    for (let i = 0; i < 10; i += 1) {
      const nextSlot = tarot.deck.value[i]!;
      const drawn = tarot.pickCard(nextSlot.card.id);
      expect(drawn).not.toBeNull();
      expect(drawn?.position.index).toBe(i + 1);
    }

    expect(tarot.isReadingComplete.value).toBe(true);
    expect(tarot.remainingCount.value).toBe(0);
    expect(new Set(tarot.drawnCards.value.map((d) => d.card.id)).size).toBe(10);

    // Extra draw after completion should be ignored
    const extraSlot = tarot.deck.value[10]!;
    expect(tarot.pickCard(extraSlot.card.id)).toBeNull();
  });

  it('resets board and reshuffles automatically when spread changes', () => {
    const tarot = useTarot({
      initialSpreadId: 'three-card',
      shuffleDurationMs: 0,
    });

    tarot.pickCard(tarot.deck.value[0]!.card.id);
    expect(tarot.drawnCards.value).toHaveLength(1);
    const previousVersion = tarot.deckVersion.value;

    tarot.selectSpread('celtic-cross');

    expect(tarot.selectedSpreadId.value).toBe('celtic-cross');
    expect(tarot.drawnCards.value).toHaveLength(0);
    expect(tarot.deckVersion.value).toBe(previousVersion + 1);
    expect(tarot.remainingCount.value).toBe(10);
  });

  it('formats and copies reading summary to clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const tarot = useTarot({
      initialSpreadId: 'daily',
      randomFn: () => 0.5,
      shuffleDurationMs: 0,
    });
    tarot.question.value = 'งานใหม่จะราบรื่นไหม';
    tarot.selectedCategory.value = 'work';
    tarot.pickCard(tarot.deck.value[0]!.card.id);

    const summary = formatReadingSummary({
      spread: tarot.currentSpread.value,
      category: tarot.selectedCategory.value,
      question: tarot.question.value,
      drawnCards: tarot.drawnCards.value,
    });

    expect(summary).toContain('1 ใบ (Daily Draw)');
    expect(summary).toContain('การงาน');
    expect(summary).toContain('งานใหม่จะราบรื่นไหม');

    const ok = await tarot.copyReadingSummary();
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith(summary);
    expect(tarot.copyStatus.value).toBe('copied');
  });
});
