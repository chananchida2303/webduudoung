<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ReadingResult from '~/components/ReadingResult.vue';
import SpreadBoard from '~/components/SpreadBoard.vue';
import TarotCard from '~/components/TarotCard.vue';
import { useTarot } from '~/composables/useTarot';
import { useTheme } from '~/composables/useTheme';

useHead({
  title: 'ดูดวงไพ่ยิปซีออนไลน์',
});

const { isDark, toggleTheme } = useTheme();

const {
  spreads,
  categories,
  totalDeckSize,
  selectedSpreadId,
  currentSpread,
  question,
  selectedCategory,
  deck,
  drawnCards,
  isShuffling,
  deckVersion,
  totalNeeded,
  remainingCount,
  isReadingComplete,
  hasDrawnAny,
  copyStatus,
  copyMessage,
  selectSpread,
  shuffleDeck,
  pickCard,
  autoPickRemaining,
  copyReadingSummary,
} = useTarot({ deferInitialShuffle: true });

const highlightedPosition = ref<number | null>(null);

const getDeckSlotStyle = (slotIndex: number) => {
  const rowSize = 26;
  const rowIndex = Math.floor(slotIndex / rowSize);
  const colIndex = slotIndex % rowSize;
  const colOffset = colIndex - (rowSize - 1) / 2;
  const gatherX = Math.max(-240, Math.min(240, Math.round(-colOffset * 18)));
  const gatherY = (1 - rowIndex) * 84;
  const direction = slotIndex % 2 === 0 ? -1 : 1;
  const splitX = direction * (44 + (slotIndex % 3) * 10);
  const liftY = slotIndex % 2 === 0 ? -16 : -6;
  const rotation = direction * (6 + (slotIndex % 3) * 2);
  const delayMs = (colIndex % 7) * 18 + rowIndex * 28;

  return {
    '--shuffle-gather-x': `${gatherX}px`,
    '--shuffle-gather-y': `${gatherY}px`,
    '--shuffle-split-x': `${splitX}px`,
    '--shuffle-lift-y': `${liftY}px`,
    '--shuffle-rot': `${rotation}deg`,
    '--shuffle-delay': `${delayMs}ms`,
  };
};

onMounted(() => {
  // Play the shuffle animation on initial load after SSR/static hydration.
  shuffleDeck({ animate: true });
});

const handleSelectPosition = (positionIndex: number) => {
  highlightedPosition.value = positionIndex;
  if (typeof document !== 'undefined') {
    const el = document.getElementById(`reading-position-${positionIndex}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};
</script>

<template>
  <div class="relative overflow-x-clip pb-20">
    <!-- Decorative Celestial Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-128 w-208 -translate-x-1/2 rounded-full blur-3xl"
      style="background: var(--tarot-hero-glow)"
    />

    <main class="mx-auto max-w-6xl space-y-8 px-4 pt-6 sm:px-6 lg:px-8">
      <!-- Top Bar: Dark Mode Switch -->
      <div class="flex justify-end">
        <button
          type="button"
          data-theme-toggle
          :aria-pressed="isDark"
          :aria-label="
            isDark
              ? 'สลับเป็นโหมดสว่าง (Lavender Mist)'
              : 'สลับเป็นโหมดมืด (Midnight Mystic)'
          "
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-(--tarot-theme-btn-border) bg-(--tarot-theme-btn-bg) px-4 py-2 text-xs font-semibold text-(--tarot-theme-btn-text) shadow-sm backdrop-blur-md transition-all hover:scale-[1.02] hover:border-(--tarot-gold)"
          @click="toggleTheme"
        >
          <svg
            v-if="!isDark"
            viewBox="0 0 24 24"
            aria-hidden="true"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            aria-hidden="true"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
          <span>{{ isDark ? 'Lavender Mode' : 'Dark Mode' }}</span>
        </button>
      </div>

      <!-- Hero Header -->
      <header class="text-center">
        <div
          class="inline-flex items-center gap-2 rounded-full border border-(--tarot-badge-border) bg-(--tarot-badge-bg) px-4 py-1.5 text-xs font-semibold text-(--tarot-badge-text)"
        >
          <span>✦</span>
          <span class="font-tarot-serif tracking-[0.2em] uppercase"
            >Interactive Tarot Reading</span
          >
          <span>✦</span>
        </div>
        <h1
          class="hero-title-gradient mt-4 text-3xl font-bold tracking-tight sm:text-5xl"
        >
          ดูดวงไพ่ยิปซีออนไลน์
        </h1>
        <p
          class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-(--tarot-text-muted) sm:text-base"
        >
          ตั้งจิตอธิษฐานให้สงบ เลือกรูปแบบการเปิดไพ่ แล้วหยิบไพ่ด้วยมือคุณเอง
          คำทำนายดึงตรงจากคลังความหมายไพ่ยิปซีมาตรฐาน (คลังปัจจุบัน
          {{ totalDeckSize }} ใบ)
        </p>
      </header>

      <!-- Step 1: Configuration Panel -->
      <section
        aria-label="ตั้งค่าก่อนจับไพ่"
        class="mystic-panel rounded-3xl p-5 sm:p-7"
      >
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <!-- Spread Selector -->
          <div class="lg:col-span-7">
            <label
              class="block text-xs font-bold tracking-wider text-(--tarot-label) uppercase"
            >
              1. เลือกรูปแบบการเปิดไพ่ (Spread)
            </label>
            <div class="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                v-for="spread in spreads"
                :key="spread.id"
                type="button"
                :data-spread-option="spread.id"
                class="cursor-pointer rounded-2xl p-3.5 text-left"
                :class="
                  selectedSpreadId === spread.id
                    ? 'option-card--active'
                    : 'option-card'
                "
                @click="selectSpread(spread.id)"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-bold">
                    {{ spread.name }}
                  </span>
                </div>
                <p
                  class="mt-1 text-xs leading-snug"
                  :style="
                    selectedSpreadId === spread.id
                      ? 'color: var(--tarot-option-active-sub)'
                      : 'color: var(--tarot-option-sub)'
                  "
                >
                  {{ spread.subtitle }}
                </p>
              </button>
            </div>
          </div>

          <!-- Category & Shuffle Controls -->
          <div class="flex flex-col justify-between gap-5 lg:col-span-5">
            <!-- Category Selector -->
            <div>
              <label
                class="block text-xs font-bold tracking-wider text-(--tarot-label) uppercase"
              >
                2. หมวดหมู่คำทำนาย
              </label>
              <div class="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  v-for="cat in categories"
                  :key="cat.id"
                  type="button"
                  :data-category-option="cat.id"
                  class="cursor-pointer rounded-xl px-3 py-2.5 text-center text-sm font-semibold"
                  :class="
                    selectedCategory === cat.id
                      ? 'option-card--active'
                      : 'option-card'
                  "
                  @click="selectedCategory = cat.id"
                >
                  {{ cat.label }}
                </button>
              </div>
            </div>

            <!-- Shuffle Action -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--tarot-surface-soft-border) bg-(--tarot-surface-soft) px-4 py-3"
            >
              <div>
                <span class="block text-sm font-semibold text-(--tarot-text)">
                  สับไพ่อีกครั้ง
                </span>
                <span class="block text-[11px] text-(--tarot-text-muted)">
                  ล้างกระดานและสับสำรับใหม่
                </span>
              </div>

              <button
                type="button"
                data-shuffle-button
                :disabled="isShuffling"
                class="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                @click="shuffleDeck({ animate: true })"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  class="h-4 w-4"
                  :class="{ 'animate-spin': isShuffling }"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
                  />
                  <path d="M3 3v5h5" />
                  <path
                    d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"
                  />
                  <path d="M16 16h5v5" />
                </svg>
                <span>{{ isShuffling ? 'กำลังสับไพ่...' : 'สับไพ่ใหม่' }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Step 2: Interactive Face-Down Deck -->
      <section
        aria-label="กองไพ่สำหรับเลือก"
        class="mystic-panel rounded-3xl p-5 sm:p-7"
      >
        <div
          class="mb-5 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left"
        >
          <div>
            <p
              class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-(--tarot-label)"
            >
              Choose Your Cards
            </p>
            <h2 class="mt-1 text-xl font-bold text-(--tarot-text)">
              เลือกไพ่จากสำรับ
            </h2>
          </div>

          <div
            class="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end"
          >
            <button
              type="button"
              data-auto-pick-button
              :disabled="isShuffling || isReadingComplete"
              class="option-card inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-45"
              @click="autoPickRemaining()"
            >
              <span aria-hidden="true">✦</span>
              <span>สุ่มเลือกให้อัตโนมัติ</span>
            </button>

            <div
              data-selection-status
              class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
              :style="
                isReadingComplete
                  ? 'background: var(--tarot-status-done-bg); border-color: var(--tarot-status-done-border); color: var(--tarot-status-done-text);'
                  : 'background: var(--tarot-status-pending-bg); border-color: var(--tarot-status-pending-border); color: var(--tarot-status-pending-text);'
              "
            >
              <span v-if="isShuffling" class="inline-flex items-center gap-2">
                <span aria-hidden="true" class="inline-block animate-spin"
                  >✦</span
                >
                <span>กำลังสับไพ่และจัดเรียงสำรับ...</span>
              </span>
              <span v-else-if="!isReadingComplete">
                กรุณาเลือกไพ่อีก {{ remainingCount }} ใบ
              </span>
              <span v-else>
                เลือกไพ่ครบ {{ totalNeeded }} ใบแล้ว
                เลื่อนลงเพื่ออ่านคำทำนายด้านล่าง
              </span>
            </div>
          </div>
        </div>

        <div class="relative">
          <!-- Soft Mystical Glow Pulse while Shuffling -->
          <div
            v-if="isShuffling"
            aria-hidden="true"
            class="tarot-shuffle-aura pointer-events-none absolute top-1/2 left-1/2 z-0 h-44 w-80 rounded-full blur-2xl"
            style="
              background: radial-gradient(
                circle,
                rgba(212, 175, 55, 0.36) 0%,
                rgba(124, 58, 237, 0.24) 55%,
                transparent 78%
              );
            "
          />

          <!-- Zero-scroll 3-Row Tiered Deck (26 x 3 desktop, 13 x 6 mobile) -->
          <div class="relative z-10 px-4 pt-5 pb-3 sm:px-6">
            <div
              data-overlapping-deck
              data-tiered-deck
              :data-shuffling="isShuffling ? 'true' : 'false'"
              class="tarot-tiered-deck mx-auto w-full"
            >
              <div
                v-for="slot in deck"
                :key="`${deckVersion}-${slot.slotIndex}`"
                :style="getDeckSlotStyle(slot.slotIndex)"
                class="relative transition-all duration-200"
                :class="[
                  isShuffling ? 'tarot-deck-slot--shuffling' : '',
                  slot.isPicked
                    ? 'pointer-events-none z-0 translate-y-2 scale-85 opacity-15'
                    : isShuffling
                      ? 'pointer-events-none z-10 opacity-100'
                      : 'z-10 opacity-100 hover:z-40 hover:-translate-y-3 hover:scale-110 focus-within:z-40 focus-within:-translate-y-3 focus-within:scale-110',
                ]"
              >
                <TarotCard
                  :revealed="false"
                  :interactive="
                    !slot.isPicked && !isReadingComplete && !isShuffling
                  "
                  :disabled="slot.isPicked || isReadingComplete || isShuffling"
                  :is-shuffling="isShuffling"
                  :back-label="String(slot.slotIndex + 1).padStart(2, '0')"
                  size="deck"
                  :data-deck-slot="slot.slotIndex"
                  :aria-label="`เลือกไพ่ใบที่ ${slot.slotIndex + 1} จากกอง`"
                  @select="pickCard(slot.card.id)"
                />
              </div>
            </div>
          </div>
        </div>

        <p
          v-if="!hasDrawnAny"
          class="mt-4 text-center text-xs text-(--tarot-text-muted)"
        >
          สูดหายใจลึกๆ นึกถึงคำถาม แล้วคลิกเลือกไพ่ใบที่ดึงดูดสายตาคุณทีละใบ
          หรือกดปุ่ม “สุ่มเลือกให้อัตโนมัติ” (แสดงครบทั้ง
          {{ totalDeckSize }} ใบ)
        </p>
      </section>

      <!-- Step 3: Spread Layout Board -->
      <SpreadBoard
        :spread="currentSpread"
        :drawn-cards="drawnCards"
        :active-position-index="highlightedPosition"
        @select-position="handleSelectPosition"
      />

      <!-- Step 4: Reading Result & Copy for Advisor -->
      <ReadingResult
        :spread="currentSpread"
        :drawn-cards="drawnCards"
        :category="selectedCategory"
        :categories="categories"
        :question="question"
        :is-complete="isReadingComplete"
        :copy-status="copyStatus"
        :copy-message="copyMessage"
        :highlighted-position="highlightedPosition"
        @update:category="selectedCategory = $event"
        @copy="copyReadingSummary"
      />
    </main>
  </div>
</template>
