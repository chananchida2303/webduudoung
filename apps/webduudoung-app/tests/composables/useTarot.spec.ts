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

  it('respects reversed card toggle and 30% probability', () => {
    // randomFn = 0.1 < 0.3 => reversed when enabled
    const tarotEnabled = useTarot({
      initialSpreadId: 'daily',
      randomFn: () => 0.1,
      shuffleDurationMs: 0,
    });
    tarotEnabled.allowReversed.value = true;
    const drawnReversed = tarotEnabled.pickCard(
      tarotEnabled.deck.value[0]!.card.id,
    );
    expect(drawnReversed?.isReversed).toBe(true);

    // Disabled => always upright even when randomFn < 0.3
    const tarotDisabled = useTarot({
      initialSpreadId: 'daily',
      randomFn: () => 0.05,
      shuffleDurationMs: 0,
    });
    tarotDisabled.allowReversed.value = false;
    const drawnUpright = tarotDisabled.pickCard(
      tarotDisabled.deck.value[0]!.card.id,
    );
    expect(drawnUpright?.isReversed).toBe(false);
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
    expect(summary).toContain('ตั้งตรง (Upright)');

    const ok = await tarot.copyReadingSummary();
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith(summary);
    expect(tarot.copyStatus.value).toBe('copied');
  });
});
