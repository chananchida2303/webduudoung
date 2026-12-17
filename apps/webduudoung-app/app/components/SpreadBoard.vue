<script setup lang="ts">
import { computed, ref } from 'vue';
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

const hoveredCenterCard = ref<1 | 2 | null>(null);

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

// Celtic Cross right-hand staff ordered from top (10) down to bottom (7)
const celticStaffOrder = [10, 9, 8, 7] as const;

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
          {{ getDrawn(1)!.card.name_en }} •
          {{ getDrawn(1)!.isReversed ? 'กลับหัว' : 'ตั้งตรง' }}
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
            {{ getDrawn(pos.index)!.isReversed ? 'กลับหัว' : 'ตั้งตรง' }}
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
      <!-- Desktop Authentic Celtic Cross -->
      <div
        data-celtic-desktop
        class="hidden lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(220px,0.45fr)] lg:items-center lg:gap-8"
      >
        <!-- Left Cross (Cards 1-6) -->
        <div
          class="relative rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] p-6"
        >
          <div class="grid grid-cols-3 grid-rows-3 place-items-center gap-6">
            <!-- Row 1, Col 2: Card 3 (Goals / Crown) -->
            <div class="col-start-2 row-start-1 flex flex-col items-center">
              <span
                class="mb-2 text-xs font-semibold text-[var(--tarot-label)]"
              >
                3. {{ getPosition(3)?.shortTitle }}
              </span>
              <TarotCard
                v-if="getDrawn(3)"
                :card="getDrawn(3)!.card"
                :revealed="true"
                :is-reversed="getDrawn(3)!.isReversed"
                :animate-reveal="true"
                :interactive="true"
                size="sm"
                @select="handleCardSelect(3)"
              />
              <div
                v-else
                class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
              >
                <span
                  class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                  >3</span
                >
                <span class="mt-1">เป้าหมาย</span>
              </div>
            </div>

            <!-- Row 2, Col 1: Card 5 (Past) -->
            <div class="col-start-1 row-start-2 flex flex-col items-center">
              <span
                class="mb-2 text-xs font-semibold text-[var(--tarot-label)]"
              >
                5. {{ getPosition(5)?.shortTitle }}
              </span>
              <TarotCard
                v-if="getDrawn(5)"
                :card="getDrawn(5)!.card"
                :revealed="true"
                :is-reversed="getDrawn(5)!.isReversed"
                :animate-reveal="true"
                :interactive="true"
                size="sm"
                @select="handleCardSelect(5)"
              />
              <div
                v-else
                class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
              >
                <span
                  class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                  >5</span
                >
                <span class="mt-1">อดีต</span>
              </div>
            </div>

            <!-- Row 2, Col 2: Center Cross (Card 1 + Card 2 rotated 90 deg) -->
            <div
              class="col-start-2 row-start-2 flex flex-col items-center justify-center"
            >
              <div
                class="relative flex h-60 w-56 items-center justify-center"
                data-celtic-center
              >
                <!-- Card 1: Present Situation -->
                <div
                  data-celtic-card="1"
                  class="relative transition-all duration-300"
                  :class="
                    hoveredCenterCard === 1
                      ? 'z-30 scale-105 drop-shadow-[0_0_24px_rgba(212,175,55,0.45)]'
                      : 'z-10'
                  "
                  @mouseenter="hoveredCenterCard = 1"
                  @mouseleave="hoveredCenterCard = null"
                  @focusin="hoveredCenterCard = 1"
                  @focusout="hoveredCenterCard = null"
                >
                  <TarotCard
                    v-if="getDrawn(1)"
                    :card="getDrawn(1)!.card"
                    :revealed="true"
                    :is-reversed="getDrawn(1)!.isReversed"
                    :animate-reveal="true"
                    :interactive="true"
                    size="sm"
                    @select="handleCardSelect(1)"
                  />
                  <div
                    v-else
                    class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
                  >
                    <span
                      class="font-tarot-serif text-lg text-[var(--tarot-gold)]/75"
                      >1</span
                    >
                    <span class="mt-1">ปัจจุบัน</span>
                  </div>
                  <span
                    class="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--tarot-center-pill-1-border)] bg-[var(--tarot-center-pill-1-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tarot-center-pill-1-text)]"
                  >
                    1. ปัจจุบัน
                  </span>
                </div>

                <!-- Card 2: Crossing / Obstacle (Rotated 90 deg) -->
                <div
                  data-celtic-card="2"
                  class="absolute inset-0 flex items-center justify-center transition-all duration-300"
                  :class="
                    hoveredCenterCard === 1
                      ? 'z-10 opacity-65'
                      : hoveredCenterCard === 2
                        ? 'z-30 scale-105 drop-shadow-[0_0_24px_rgba(212,175,55,0.45)]'
                        : 'z-20'
                  "
                >
                  <div
                    class="relative rotate-90 transition-transform duration-300"
                    @mouseenter="hoveredCenterCard = 2"
                    @mouseleave="hoveredCenterCard = null"
                    @focusin="hoveredCenterCard = 2"
                    @focusout="hoveredCenterCard = null"
                  >
                    <TarotCard
                      v-if="getDrawn(2)"
                      :card="getDrawn(2)!.card"
                      :revealed="true"
                      :is-reversed="getDrawn(2)!.isReversed"
                      :animate-reveal="true"
                      :interactive="true"
                      size="sm"
                      @select="handleCardSelect(2)"
                    />
                    <div
                      v-else
                      class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
                    >
                      <span
                        class="font-tarot-serif text-lg text-[var(--tarot-gold)]/75"
                        >2</span
                      >
                      <span class="mt-1">อุปสรรค</span>
                    </div>
                  </div>
                  <span
                    class="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--tarot-center-pill-2-border)] bg-[var(--tarot-center-pill-2-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tarot-center-pill-2-text)]"
                  >
                    2. อุปสรรค/สิ่งที่พาดผ่าน
                  </span>
                </div>
              </div>
              <p class="mt-3 text-[11px] text-[var(--tarot-text-muted)]">
                ชี้เมาส์ที่ใบที่ 1 หรือ 2 เพื่อยกไพ่ขึ้นมาดูแบบไม่บังกัน
              </p>
            </div>

            <!-- Row 2, Col 3: Card 6 (Near Future) -->
            <div class="col-start-3 row-start-2 flex flex-col items-center">
              <span
                class="mb-2 text-xs font-semibold text-[var(--tarot-label)]"
              >
                6. {{ getPosition(6)?.shortTitle }}
              </span>
              <TarotCard
                v-if="getDrawn(6)"
                :card="getDrawn(6)!.card"
                :revealed="true"
                :is-reversed="getDrawn(6)!.isReversed"
                :animate-reveal="true"
                :interactive="true"
                size="sm"
                @select="handleCardSelect(6)"
              />
              <div
                v-else
                class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
              >
                <span
                  class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                  >6</span
                >
                <span class="mt-1">อนาคตอันใกล้</span>
              </div>
            </div>

            <!-- Row 3, Col 2: Card 4 (Foundation) -->
            <div class="col-start-2 row-start-3 flex flex-col items-center">
              <span
                class="mb-2 text-xs font-semibold text-[var(--tarot-label)]"
              >
                4. {{ getPosition(4)?.shortTitle }}
              </span>
              <TarotCard
                v-if="getDrawn(4)"
                :card="getDrawn(4)!.card"
                :revealed="true"
                :is-reversed="getDrawn(4)!.isReversed"
                :animate-reveal="true"
                :interactive="true"
                size="sm"
                @select="handleCardSelect(4)"
              />
              <div
                v-else
                class="flex h-52 w-32 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)]"
              >
                <span
                  class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                  >4</span
                >
                <span class="mt-1">รากฐาน</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Staff Column (Cards 7-10 stacked bottom -> top: 10, 9, 8, 7) -->
        <div
          data-celtic-staff
          class="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] px-4 py-5"
        >
          <p
            class="text-[11px] font-medium tracking-wider text-[var(--tarot-label)]"
          >
            แถวสรุป (7 ล่าง → 10 บน)
          </p>
          <div
            v-for="posIndex in celticStaffOrder"
            :key="posIndex"
            :data-staff-position="posIndex"
            class="flex flex-col items-center"
          >
            <span
              class="mb-1.5 text-xs font-semibold text-[var(--tarot-label)]"
            >
              {{ posIndex }}. {{ getPosition(posIndex)?.shortTitle }}
            </span>
            <TarotCard
              v-if="getDrawn(posIndex)"
              :card="getDrawn(posIndex)!.card"
              :revealed="true"
              :is-reversed="getDrawn(posIndex)!.isReversed"
              :animate-reveal="true"
              :interactive="true"
              size="sm"
              @select="handleCardSelect(posIndex)"
            />
            <div
              v-else
              class="flex h-44 w-28 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] text-xs text-[var(--tarot-text-muted)] sm:h-52 sm:w-32"
            >
              <span
                class="font-tarot-serif text-lg text-[var(--tarot-gold)]/70"
                >{{ posIndex }}</span
              >
              <span class="mt-1 px-2 text-center">{{
                getPosition(posIndex)?.shortTitle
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
              {{ getDrawn(pos.index)!.isReversed ? 'กลับหัว' : 'ตั้งตรง' }}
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
