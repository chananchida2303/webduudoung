<script setup lang="ts">
import { computed } from 'vue';
import TarotCard from '~/components/TarotCard.vue';
import type {
  DrawnTarotCard,
  SpreadConfig,
  SpreadPosition,
} from '~/types/tarot';

const props = defineProps<{
  spread: SpreadConfig;
  drawnCards: DrawnTarotCard[];
  activePositionIndex?: number | null;
}>();

const emit = defineEmits<{
  'select-position': [positionIndex: number];
}>();

const drawnByPosition = computed(() => {
  const map = new Map<number, DrawnTarotCard>();
  for (const item of props.drawnCards) {
    map.set(item.position.index, item);
  }
  return map;
});

const positionByIndex = computed(() => {
  const map = new Map<number, SpreadPosition>();
  for (const pos of props.spread.positions) {
    map.set(pos.index, pos);
  }
  return map;
});

const getDrawn = (index: number): DrawnTarotCard | undefined =>
  drawnByPosition.value.get(index);

const getPosition = (index: number): SpreadPosition | undefined =>
  positionByIndex.value.get(index);

// 10-card desktop layout matching the 4x4 reference diagram:
// Row 1: [   ] [   ] [   ] [10]
// Row 2: [ 6 ] [ 3 ] [   ] [ 9]
// Row 3: [ 2 ] [ 1 ] [ 4 ] [ 8]
// Row 4: [   ] [ 5 ] [   ] [ 7]
const celticDesktopCells: Array<{
  posIndex: number;
  row: number;
  col: number;
  gridClass: string;
}> = [
  {
    posIndex: 10,
    row: 1,
    col: 4,
    gridClass: 'col-start-4 row-start-1 lg:ml-6',
  },
  { posIndex: 6, row: 2, col: 1, gridClass: 'col-start-1 row-start-2' },
  { posIndex: 3, row: 2, col: 2, gridClass: 'col-start-2 row-start-2' },
  { posIndex: 9, row: 2, col: 4, gridClass: 'col-start-4 row-start-2 lg:ml-6' },
  { posIndex: 2, row: 3, col: 1, gridClass: 'col-start-1 row-start-3' },
  { posIndex: 1, row: 3, col: 2, gridClass: 'col-start-2 row-start-3' },
  { posIndex: 4, row: 3, col: 3, gridClass: 'col-start-3 row-start-3' },
  { posIndex: 8, row: 3, col: 4, gridClass: 'col-start-4 row-start-3 lg:ml-6' },
  { posIndex: 5, row: 4, col: 2, gridClass: 'col-start-2 row-start-4' },
  { posIndex: 7, row: 4, col: 4, gridClass: 'col-start-4 row-start-4 lg:ml-6' },
];

const handleCardSelect = (index: number) => {
  if (getDrawn(index)) {
    emit('select-position', index);
  }
};
</script>

<template>
  <section
    aria-label="กระดานวางไพ่ยิปซี"
    class="mystic-panel rounded-3xl p-5 sm:p-8"
  >
    <div
      class="mb-6 flex flex-col gap-2 border-b border-[var(--tarot-divider)] pb-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <p
          class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-[var(--tarot-label)]"
        >
          Sacred Spread Layout
        </p>
        <h2 class="mt-1 text-xl font-bold text-[var(--tarot-text)] sm:text-2xl">
          ผังไพ่: {{ spread.name }}
        </h2>
      </div>
      <p class="text-sm text-[var(--tarot-text-muted)]">
        เปิดแล้ว
        <span class="font-semibold text-[var(--tarot-text-strong)]">{{
          drawnCards.length
        }}</span>
        / {{ spread.cardCount }} ใบ
      </p>
    </div>

    <!-- 1-Card Spread (Daily Draw) -->
    <div
      v-if="spread.id === 'daily'"
      data-layout="daily"
      class="flex flex-col items-center justify-center py-6"
    >
      <div class="mb-4 text-center">
        <span
          class="inline-flex items-center gap-1.5 rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] px-3.5 py-1 text-xs font-semibold text-[var(--tarot-badge-text)]"
        >
          ตำแหน่งที่ 1 • {{ spread.positions[0]?.title }}
        </span>
      </div>

      <div
        v-if="getDrawn(1)"
        class="relative flex flex-col items-center"
        @click="handleCardSelect(1)"
      >
        <div
          class="pointer-events-none absolute -inset-4 rounded-3xl bg-[#d4af37]/12 blur-2xl"
        />
        <TarotCard
          :card="getDrawn(1)!.card"
          :revealed="true"
          :is-reversed="getDrawn(1)!.isReversed"
          :animate-reveal="true"
          :interactive="true"
          size="lg"
        />
        <p
          class="mt-4 text-center text-base font-semibold text-[var(--tarot-text-strong)]"
        >
          {{ getDrawn(1)!.card.name_th }}
        </p>
        <p class="text-xs text-[var(--tarot-text-muted)]">
          {{ getDrawn(1)!.card.name_en }}
        </p>
      </div>

      <div
        v-else
        class="flex h-88 w-56 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] p-6 text-center sm:h-[25rem] sm:w-64"
      >
        <span class="font-tarot-serif text-3xl text-[var(--tarot-gold)]/65"
          >✦</span
        >
        <p class="mt-3 text-sm text-[var(--tarot-text-muted)]">
          คลิกเลือกไพ่ 1 ใบจากกองด้านบน
        </p>
      </div>
    </div>

    <!-- 3-Card Spread -->
    <div
      v-else-if="spread.id === 'three-card'"
      data-layout="three-card"
      class="grid grid-cols-1 gap-6 md:grid-cols-3"
    >
      <div
        v-for="pos in spread.positions"
        :key="pos.index"
        class="flex flex-col items-center rounded-2xl border p-4 text-center transition-colors"
        :class="
          activePositionIndex === pos.index
            ? 'border-[var(--tarot-gold)] bg-[var(--tarot-badge-bg)]'
            : 'border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)]'
        "
      >
        <span
          class="mb-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] font-tarot-serif text-xs font-bold text-[var(--tarot-badge-text)]"
        >
          {{ pos.index }}
        </span>
        <h3 class="mb-3 text-sm font-semibold text-[var(--tarot-text)]">
          {{ pos.title }}
        </h3>

        <div
          v-if="getDrawn(pos.index)"
          class="flex flex-col items-center"
          @click="handleCardSelect(pos.index)"
        >
          <TarotCard
            :card="getDrawn(pos.index)!.card"
            :revealed="true"
            :is-reversed="getDrawn(pos.index)!.isReversed"
            :animate-reveal="true"
            :interactive="true"
            size="md"
          />
          <p class="mt-3 text-sm font-semibold text-[var(--tarot-text-strong)]">
            {{ getDrawn(pos.index)!.card.name_th }}
          </p>
          <p class="text-xs text-[var(--tarot-text-muted)]">
            {{ getDrawn(pos.index)!.card.name_en }}
          </p>
        </div>

        <div
          v-else
          class="flex h-56 w-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] px-3 text-center sm:h-72 sm:w-44"
        >
          <span class="font-tarot-serif text-xl text-[var(--tarot-gold)]/65">{{
            pos.index
          }}</span>
          <p class="mt-2 text-xs text-[var(--tarot-text-muted)]">รอเปิดไพ่</p>
        </div>
      </div>
    </div>

    <!-- 10-Card Celtic Cross -->
    <div v-else data-layout="celtic-cross">
      <!-- Desktop 4x4 Layout matching reference diagram -->
      <div
        data-celtic-desktop
        class="hidden rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] p-6 lg:block"
      >
        <div
          class="mx-auto grid max-w-4xl grid-cols-4 grid-rows-4 place-items-center gap-x-5 gap-y-5"
        >
          <div
            v-for="cell in celticDesktopCells"
            :key="cell.posIndex"
            :data-celtic-card="cell.posIndex"
            :data-grid-row="cell.row"
            :data-grid-col="cell.col"
            class="flex flex-col items-center"
            :class="cell.gridClass"
          >
            <span
              class="mb-1.5 text-center text-xs font-semibold text-[var(--tarot-label)]"
            >
              {{ cell.posIndex }}. {{ getPosition(cell.posIndex)?.shortTitle }}
            </span>

            <div
              v-if="getDrawn(cell.posIndex)"
              class="flex flex-col items-center"
              @click="handleCardSelect(cell.posIndex)"
            >
              <TarotCard
                :card="getDrawn(cell.posIndex)!.card"
                :revealed="true"
                :is-reversed="false"
                :animate-reveal="true"
                :interactive="true"
                size="sm"
              />
            </div>

            <div
              v-else
              class="flex h-44 w-28 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] px-2 text-center text-xs text-[var(--tarot-text-muted)] sm:h-52 sm:w-32"
            >
              <span
                class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                >{{ cell.posIndex }}</span
              >
              <span class="mt-1">{{
                getPosition(cell.posIndex)?.shortTitle
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile & Tablet Responsive Numbered Grid (1-10) -->
      <div
        data-celtic-mobile
        class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:hidden"
      >
        <div
          v-for="pos in spread.positions"
          :key="pos.index"
          class="flex flex-col items-center rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] p-3 text-center"
        >
          <span
            class="mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] font-tarot-serif text-xs font-bold text-[var(--tarot-badge-text)]"
          >
            {{ pos.index }}
          </span>
          <h3
            class="mb-2.5 line-clamp-2 min-h-[2rem] text-xs font-semibold text-[var(--tarot-text)]"
          >
            {{ pos.title }}
          </h3>

          <div
            v-if="getDrawn(pos.index)"
            class="flex flex-col items-center"
            @click="handleCardSelect(pos.index)"
          >
            <TarotCard
              :card="getDrawn(pos.index)!.card"
              :revealed="true"
              :is-reversed="getDrawn(pos.index)!.isReversed"
              :animate-reveal="true"
              :interactive="true"
              size="sm"
            />
            <p
              class="mt-2 line-clamp-1 text-xs font-semibold text-[var(--tarot-text-strong)]"
            >
              {{ getDrawn(pos.index)!.card.name_th }}
            </p>
            <p class="text-[11px] text-[var(--tarot-text-muted)]">
              {{ getDrawn(pos.index)!.card.name_en }}
            </p>
          </div>

          <div
            v-else
            class="flex h-44 w-28 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] px-2 text-center"
          >
            <span
              class="font-tarot-serif text-base text-[var(--tarot-gold)]/70"
              >{{ pos.index }}</span
            >
            <span class="mt-1 text-[11px] text-[var(--tarot-text-muted)]"
              >รอเปิดไพ่</span
            >
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
