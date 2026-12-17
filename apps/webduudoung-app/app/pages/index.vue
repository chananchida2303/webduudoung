<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ReadingResult from '~/components/ReadingResult.vue';
import SpreadBoard from '~/components/SpreadBoard.vue';
import TarotCard from '~/components/TarotCard.vue';
import { useTarot } from '~/composables/useTarot';

useHead({
  title: 'ดูดวงไพ่ยิปซีออนไลน์',
});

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
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-[#6d28d9]/15 blur-3xl"
    />

    <main class="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
      <!-- Hero Header -->
      <header class="text-center">
        <div
          class="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#1a113a]/75 px-4 py-1.5 text-xs font-medium text-[#f0d78c]"
        >
          <span>✦</span>
          <span class="font-tarot-serif tracking-[0.2em] uppercase"
            >Interactive Tarot Reading</span
          >
          <span>✦</span>
        </div>
        <h1
          class="mt-4 bg-gradient-to-r from-[#f7e5b0] via-[#d4af37] to-[#f7e5b0] bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-5xl"
        >
          ดูดวงไพ่ยิปซีออนไลน์
        </h1>
        <p
          class="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#c9bda6] sm:text-base"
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
              class="block text-xs font-semibold tracking-wider text-[#d4af37] uppercase"
            >
              1. เลือกรูปแบบการเปิดไพ่ (Spread)
            </label>
            <div class="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                v-for="spread in spreads"
                :key="spread.id"
                type="button"
                :data-spread-option="spread.id"
                class="cursor-pointer rounded-2xl border p-3.5 text-left transition-all"
                :class="
                  selectedSpreadId === spread.id
                    ? 'border-[#d4af37] bg-[#241650]/90 shadow-[0_0_22px_rgba(212,175,55,0.22)]'
                    : 'border-[#d4af37]/20 bg-[#100b26]/70 hover:border-[#d4af37]/50 hover:bg-[#19113a]/80'
                "
                @click="selectSpread(spread.id)"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-bold text-[#f7e5b0]">
                    {{ spread.name }}
                  </span>
                </div>
                <p class="mt-1 text-xs leading-snug text-[#c9bda6]">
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
                class="block text-xs font-semibold tracking-wider text-[#d4af37] uppercase"
              >
                2. หมวดหมู่คำทำนาย
              </label>
              <div class="mt-2.5 grid grid-cols-3 gap-2">
                <button
                  v-for="cat in categories"
                  :key="cat.id"
                  type="button"
                  :data-category-option="cat.id"
                  class="cursor-pointer rounded-xl border px-3 py-2.5 text-center text-sm font-semibold transition-all"
                  :class="
                    selectedCategory === cat.id
                      ? 'border-[#d4af37] bg-[#d4af37]/20 text-[#f7e5b0] shadow-[0_0_18px_rgba(212,175,55,0.2)]'
                      : 'border-[#d4af37]/20 bg-[#100b26]/70 text-[#c9bda6] hover:border-[#d4af37]/45 hover:text-[#f5efe0]'
                  "
                  @click="selectedCategory = cat.id"
                >
                  {{ cat.label }}
                </button>
              </div>
            </div>

            <!-- Reversed Toggle + Shuffle Action -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4af37]/18 bg-[#0e0a23]/70 px-4 py-3"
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
                  :class="
                    allowReversed
                      ? 'border-[#d4af37] bg-[#d4af37]/35'
                      : 'border-[#d4af37]/25 bg-[#1b1438]'
                  "
                  @click="allowReversed = !allowReversed"
                >
                  <span
                    class="inline-block h-4 w-4 rounded-full transition-transform"
                    :class="
                      allowReversed
                        ? 'translate-x-5 bg-[#f7e5b0]'
                        : 'translate-x-1 bg-[#9f937e]'
                    "
                  />
                </button>
                <span>
                  <span class="block text-sm font-semibold text-[#f5efe0]">
                    ไพ่กลับหัว (Reversed)
                  </span>
                  <span class="block text-[11px] text-[#c9bda6]">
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
              class="block text-xs font-semibold tracking-wider text-[#d4af37] uppercase"
            >
              3. คำถามในใจของคุณ (ไม่บังคับ — เก็บไว้แสดงและแนบตอนคัดลอกผล)
            </label>
            <input
              id="tarot-question"
              v-model="question"
              type="text"
              maxlength="200"
              placeholder="เช่น ช่วง 3 เดือนนี้การงานของฉันจะมีทิศทางเป็นอย่างไร?"
              class="mt-2 w-full rounded-xl border border-[#d4af37]/30 bg-[#0c0820]/85 px-4 py-3 text-sm text-[#f5efe0] placeholder-[#8e8270] transition focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/30 focus:outline-none"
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
              class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-[#d4af37]"
            >
              Choose Your Cards
            </p>
            <h2 class="mt-1 text-xl font-bold text-[#f5efe0]">
              เลือกไพ่จากสำรับ
            </h2>
          </div>

          <div
            data-selection-status
            class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
            :class="
              isReadingComplete
                ? 'border-emerald-400/45 bg-emerald-950/60 text-emerald-200'
                : 'border-[#d4af37]/50 bg-[#23154b]/85 text-[#f7e5b0]'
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

        <TransitionGroup
          name="deck-shuffle"
          tag="div"
          class="grid grid-cols-3 justify-items-center gap-3 sm:grid-cols-5 md:grid-cols-7"
        >
          <div
            v-for="slot in deck"
            :key="`${deckVersion}-${slot.slotIndex}`"
            class="transition-all duration-300"
            :class="
              slot.isPicked
                ? 'pointer-events-none scale-90 opacity-20'
                : 'opacity-100'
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

        <p
          v-if="!hasDrawnAny"
          class="mt-5 text-center text-xs text-[#c9bda6]/85"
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
