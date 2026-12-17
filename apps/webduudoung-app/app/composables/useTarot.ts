import { computed, getCurrentInstance, onBeforeUnmount, ref } from 'vue';
import { READING_CATEGORIES, SPREAD_MAP, TAROT_SPREADS } from '~/data/spreads';
import tarotDataJson from '~/data/tarot-data.json';
import type {
  DeckSlot,
  DrawnTarotCard,
  ReadingCategory,
  SpreadConfig,
  SpreadId,
  TarotCardData,
} from '~/types/tarot';

export interface UseTarotOptions {
  cards?: TarotCardData[];
  initialSpreadId?: SpreadId;
  randomFn?: () => number;
  reversedProbability?: number;
  shuffleDurationMs?: number;
  deferInitialShuffle?: boolean;
}

/**
 * Unbiased Fisher-Yates shuffle returning a new array with no duplicates.
 */
export function fisherYatesShuffle<T>(
  items: readonly T[],
  randomFn: () => number = Math.random,
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    const temp = result[i]!;
    result[i] = result[j]!;
    result[j] = temp;
  }
  return result;
}

export function formatReadingSummary(params: {
  spread: SpreadConfig;
  category: ReadingCategory;
  question: string;
  drawnCards: readonly DrawnTarotCard[];
}): string {
  const categoryLabel =
    READING_CATEGORIES.find((item) => item.id === params.category)?.label ??
    'ภาพรวม';
  const trimmedQuestion = params.question.trim();

  const lines: string[] = [
    '🔮 สรุปหน้าไพ่ยิปซี (WebDuuDoung)',
    `รูปแบบการเปิดไพ่: ${params.spread.name}`,
    `หมวดหมู่คำทำนาย: ${categoryLabel}`,
  ];

  if (trimmedQuestion) {
    lines.push(`คำถามในใจ: ${trimmedQuestion}`);
  }

  lines.push('');
  lines.push('ไพ่ที่เปิดได้:');

  for (const drawn of params.drawnCards) {
    const orientationLabel = drawn.isReversed
      ? 'กลับหัว (Reversed)'
      : 'ตั้งตรง (Upright)';
    lines.push(
      `${drawn.position.index}. [${drawn.position.title}] — ${drawn.card.name_th} (${drawn.card.name_en}) • ${orientationLabel}`,
    );
  }

  return lines.join('\n');
}

async function writeToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  }

  return false;
}

export function useTarot(options: UseTarotOptions = {}) {
  const allCards = options.cards ?? (tarotDataJson as TarotCardData[]);
  const randomFn = options.randomFn ?? Math.random;
  const reversedProbability = options.reversedProbability ?? 0.3;
  const shuffleDurationMs = options.shuffleDurationMs ?? 380;

  const selectedSpreadId = ref<SpreadId>(
    options.initialSpreadId ?? 'three-card',
  );
  const question = ref('');
  const selectedCategory = ref<ReadingCategory>('general');
  const allowReversed = ref(true);

  const deck = ref<DeckSlot[]>([]);
  const drawnCards = ref<DrawnTarotCard[]>([]);
  const isShuffling = ref(false);
  const deckVersion = ref(0);

  const copyStatus = ref<'idle' | 'copied' | 'error'>('idle');
  const copyMessage = ref('');

  let shuffleTimer: ReturnType<typeof setTimeout> | undefined;
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const currentSpread = computed<SpreadConfig>(
    () => SPREAD_MAP[selectedSpreadId.value],
  );
  const totalNeeded = computed(() => currentSpread.value.cardCount);
  const remainingCount = computed(() =>
    Math.max(0, totalNeeded.value - drawnCards.value.length),
  );
  const isReadingComplete = computed(
    () => drawnCards.value.length >= totalNeeded.value,
  );
  const hasDrawnAny = computed(() => drawnCards.value.length > 0);
  const availableDeckCount = computed(
    () => deck.value.filter((slot) => !slot.isPicked).length,
  );

  const buildDeckSlots = (shouldRandomize: boolean): DeckSlot[] => {
    const orderedCards = shouldRandomize
      ? fisherYatesShuffle(allCards, randomFn)
      : [...allCards];
    return orderedCards.map((card, slotIndex) => ({
      card,
      isPicked: false,
      slotIndex,
    }));
  };

  const resetCopyNotice = () => {
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }
    copyStatus.value = 'idle';
    copyMessage.value = '';
  };

  const shuffleDeck = (shuffleOptions: { animate?: boolean } = {}) => {
    const shouldAnimate = shuffleOptions.animate ?? true;

    if (shuffleTimer) {
      clearTimeout(shuffleTimer);
      shuffleTimer = undefined;
    }

    resetCopyNotice();
    drawnCards.value = [];
    deck.value = buildDeckSlots(true);
    deckVersion.value += 1;

    if (shouldAnimate && shuffleDurationMs > 0) {
      isShuffling.value = true;
      shuffleTimer = setTimeout(() => {
        isShuffling.value = false;
        shuffleTimer = undefined;
      }, shuffleDurationMs);
    } else {
      isShuffling.value = false;
    }
  };

  const selectSpread = (spreadId: SpreadId) => {
    selectedSpreadId.value = spreadId;
    shuffleDeck({ animate: true });
  };

  const pickCard = (cardId: string): DrawnTarotCard | null => {
    if (isShuffling.value || isReadingComplete.value) {
      return null;
    }

    const slot = deck.value.find(
      (item) => item.card.id === cardId && !item.isPicked,
    );
    if (!slot) {
      return null;
    }

    const nextPosition = currentSpread.value.positions[drawnCards.value.length];
    if (!nextPosition) {
      return null;
    }

    slot.isPicked = true;
    const isReversed = allowReversed.value
      ? randomFn() < reversedProbability
      : false;

    const drawn: DrawnTarotCard = {
      card: slot.card,
      position: nextPosition,
      isReversed,
      isFlipped: true,
    };

    drawnCards.value = [...drawnCards.value, drawn];
    return drawn;
  };

  const buildSummaryText = () =>
    formatReadingSummary({
      spread: currentSpread.value,
      category: selectedCategory.value,
      question: question.value,
      drawnCards: drawnCards.value,
    });

  const copyReadingSummary = async (): Promise<boolean> => {
    if (!drawnCards.value.length) {
      return false;
    }

    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }

    try {
      const summary = buildSummaryText();
      const copied = await writeToClipboard(summary);

      if (copied) {
        copyStatus.value = 'copied';
        copyMessage.value =
          'คัดลอกหน้าไพ่เรียบร้อยแล้ว! สามารถนำไปวางส่งต่อในแชท Line OA ได้ทันที';
      } else {
        copyStatus.value = 'error';
        copyMessage.value = 'ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง';
      }

      copyTimer = setTimeout(() => {
        copyStatus.value = 'idle';
        copyMessage.value = '';
        copyTimer = undefined;
      }, 3500);

      return copied;
    } catch {
      copyStatus.value = 'error';
      copyMessage.value =
        'ไม่สามารถเข้าถึง Clipboard ได้ กรุณาอนุญาตสิทธิ์เบราว์เซอร์';
      copyTimer = setTimeout(() => {
        copyStatus.value = 'idle';
        copyMessage.value = '';
        copyTimer = undefined;
      }, 3500);
      return false;
    }
  };

  // Initialize deck deterministically when deferring shuffle for SSR/static hydration.
  deck.value = buildDeckSlots(!options.deferInitialShuffle);

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      if (shuffleTimer) {
        clearTimeout(shuffleTimer);
      }
      if (copyTimer) {
        clearTimeout(copyTimer);
      }
    });
  }

  return {
    spreads: TAROT_SPREADS,
    categories: READING_CATEGORIES,
    totalDeckSize: allCards.length,
    selectedSpreadId,
    currentSpread,
    question,
    selectedCategory,
    allowReversed,
    deck,
    drawnCards,
    isShuffling,
    deckVersion,
    totalNeeded,
    remainingCount,
    isReadingComplete,
    hasDrawnAny,
    availableDeckCount,
    copyStatus,
    copyMessage,
    selectSpread,
    shuffleDeck,
    pickCard,
    buildSummaryText,
    copyReadingSummary,
  };
}
