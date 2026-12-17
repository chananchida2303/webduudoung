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
  allowReversed,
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
  copyReadingSummary,
} = useTarot({ deferInitialShuffle: true });

const highlightedPosition = ref<number | null>(null);

onMounted(() => {
  // Ensure every visitor gets a fresh client-side Fisher-Yates shuffle
  // after SSR/static hydration without hydration mismatches.
  shuffleDeck({ animate: false });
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
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full blur-3xl"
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
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--tarot-theme-btn-border)] bg-[var(--tarot-theme-btn-bg)] px-4 py-2 text-xs font-semibold text-[var(--tarot-theme-btn-text)] shadow-sm backdrop-blur-md transition-all hover:scale-[1.02] hover:border-[var(--tarot-gold)]"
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
          class="inline-flex items-center gap-2 rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--tarot-badge-text)]"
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
          class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--tarot-text-muted)] sm:text-base"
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
              class="block text-xs font-bold tracking-wider text-[var(--tarot-label)] uppercase"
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

          <!-- Category & Reversed Controls -->
          <div class="flex flex-col justify-between gap-5 lg:col-span-5">
            <!-- Category Selector -->
            <div>
              <label
                class="block text-xs font-bold tracking-wider text-[var(--tarot-label)] uppercase"
              >
                2. หมวดหมู่คำทำนาย
              </label>
              <div class="mt-2.5 grid grid-cols-3 gap-2">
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

            <!-- Reversed Toggle + Shuffle Action -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] px-4 py-3"
            >
              <label
                for="allow-reversed-toggle"
                class="flex cursor-pointer items-center gap-3 select-none"
              >
                <button
                  id="allow-reversed-toggle"
                  type="button"
                  role="switch"
                  :aria-checked="allowReversed"
                  data-reversed-toggle
                  class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors"
                  :style="
                    allowReversed
                      ? 'background: var(--tarot-switch-on-bg); border-color: var(--tarot-switch-on-border);'
                      : 'background: var(--tarot-switch-off-bg); border-color: var(--tarot-switch-off-border);'
                  "
                  @click="allowReversed = !allowReversed"
                >
                  <span
                    class="inline-block h-4 w-4 rounded-full transition-transform"
                    :class="allowReversed ? 'translate-x-5' : 'translate-x-1'"
                    :style="
                      allowReversed
                        ? 'background: var(--tarot-switch-thumb-on);'
                        : 'background: var(--tarot-switch-thumb-off);'
                    "
                  />
                </button>
                <span>
                  <span
                    class="block text-sm font-semibold text-[var(--tarot-text)]"
                  >
                    ไพ่กลับหัว (Reversed)
                  </span>
                  <span
                    class="block text-[11px] text-[var(--tarot-text-muted)]"
                  >
                    {{
                      allowReversed
                        ? 'เปิดใช้งาน (สุ่มโอกาส 30%)'
                        : 'ปิดใช้งาน (ตั้งตรงทุกใบ)'
                    }}
                  </span>
                </span>
              </label>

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

          <!-- Question Input -->
          <div class="lg:col-span-12">
            <label
              for="tarot-question"
              class="block text-xs font-bold tracking-wider text-[var(--tarot-label)] uppercase"
            >
              3. คำถามในใจของคุณ (ไม่บังคับ — เก็บไว้แสดงและแนบตอนคัดลอกผล)
            </label>
            <input
              id="tarot-question"
              v-model="question"
              type="text"
              maxlength="200"
              placeholder="เช่น ช่วง 3 เดือนนี้การงานของฉันจะมีทิศทางเป็นอย่างไร?"
              class="tarot-input mt-2 w-full rounded-xl px-4 py-3 text-sm transition"
            />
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
              class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-[var(--tarot-label)]"
            >
              Choose Your Cards
            </p>
            <h2 class="mt-1 text-xl font-bold text-[var(--tarot-text)]">
              เลือกไพ่จากสำรับ
            </h2>
          </div>

          <div
            data-selection-status
            class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
            :style="
              isReadingComplete
                ? 'background: var(--tarot-status-done-bg); border-color: var(--tarot-status-done-border); color: var(--tarot-status-done-text);'
                : 'background: var(--tarot-status-pending-bg); border-color: var(--tarot-status-pending-border); color: var(--tarot-status-pending-text);'
            "
          >
            <span v-if="!isReadingComplete">
              กรุณาเลือกไพ่อีก {{ remainingCount }} ใบ
            </span>
            <span v-else>
              เลือกไพ่ครบ {{ totalNeeded }} ใบแล้ว
              เลื่อนลงเพื่ออ่านคำทำนายด้านล่าง
            </span>
          </div>
        </div>

        <div class="tarot-deck-scroll overflow-x-auto pb-2">
          <TransitionGroup
            name="deck-shuffle"
            tag="div"
            data-overlapping-deck
            class="mx-auto flex w-max items-center justify-center px-6 pt-8 pb-4"
          >
            <div
              v-for="slot in deck"
              :key="`${deckVersion}-${slot.slotIndex}`"
              class="relative -ml-10 transition-all duration-300 first:ml-0 sm:-ml-9 md:-ml-8"
              :class="
                slot.isPicked
                  ? 'pointer-events-none z-0 translate-y-3 scale-90 opacity-15'
                  : 'z-10 opacity-100 hover:z-30 hover:-translate-y-4 focus-within:z-30 focus-within:-translate-y-4'
              "
            >
              <TarotCard
                :revealed="false"
                :interactive="
                  !slot.isPicked && !isReadingComplete && !isShuffling
                "
                :disabled="slot.isPicked || isReadingComplete || isShuffling"
                :is-shuffling="isShuffling"
                :back-label="String(slot.slotIndex + 1).padStart(2, '0')"
                size="xs"
                :data-deck-slot="slot.slotIndex"
                :aria-label="`เลือกไพ่ใบที่ ${slot.slotIndex + 1} จากกอง`"
                @select="pickCard(slot.card.id)"
              />
            </div>
          </TransitionGroup>
        </div>

        <p
          v-if="!hasDrawnAny"
          class="mt-5 text-center text-xs text-[var(--tarot-text-muted)]"
        >
          สูดหายใจลึกๆ นึกถึงคำถาม แล้วคลิกเลือกไพ่ใบที่ดึงดูดสายตาคุณทีละใบ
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
