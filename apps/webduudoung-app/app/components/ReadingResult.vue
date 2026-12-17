<script setup lang="ts">
import TarotCard from '~/components/TarotCard.vue';
import type {
  DrawnTarotCard,
  ReadingCategory,
  ReadingCategoryOption,
  SpreadConfig,
  TarotMeaning,
} from '~/types/tarot';

const props = defineProps<{
  spread: SpreadConfig;
  drawnCards: DrawnTarotCard[];
  category: ReadingCategory;
  categories: ReadingCategoryOption[];
  question: string;
  isComplete: boolean;
  copyStatus: 'idle' | 'copied' | 'error';
  copyMessage: string;
  highlightedPosition?: number | null;
}>();

const emit = defineEmits<{
  'update:category': [category: ReadingCategory];
  copy: [];
}>();

const getMeaning = (drawn: DrawnTarotCard): TarotMeaning =>
  drawn.isReversed ? drawn.card.reversed : drawn.card.upright;

const getCategoryReading = (drawn: DrawnTarotCard): string => {
  const meaning = getMeaning(drawn);
  return meaning[props.category];
};

const activeCategoryLabel = (categoryId: ReadingCategory): string =>
  props.categories.find((item) => item.id === categoryId)?.label ?? 'ภาพรวม';
</script>

<template>
  <section
    v-if="drawnCards.length > 0"
    aria-label="คำทำนายไพ่ยิปซี"
    class="mystic-panel rounded-3xl p-5 sm:p-8"
  >
    <!-- Header & Copy CTA -->
    <div
      class="flex flex-col gap-4 border-b border-[var(--tarot-divider)] pb-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div>
        <p
          class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-[var(--tarot-label)]"
        >
          Tarot Interpretation
        </p>
        <h2 class="mt-1 text-2xl font-bold text-[var(--tarot-text)]">
          คำทำนายตามตำแหน่งไพ่
        </h2>
        <p
          v-if="question.trim()"
          class="mt-2 text-sm text-[var(--tarot-text-muted)]"
        >
          <span class="font-semibold text-[var(--tarot-label)]"
            >คำถามในใจ:</span
          >
          “{{ question.trim() }}”
        </p>
      </div>

      <div class="flex flex-col items-stretch gap-3 sm:items-end">
        <button
          type="button"
          data-copy-button
          class="gold-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
          @click="emit('copy')"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            class="h-4 w-4 shrink-0"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>คัดลอกหน้าไพ่เพื่อปรึกษาหมอดู</span>
        </button>

        <Transition name="toast-fade">
          <p
            v-if="copyStatus !== 'idle' && copyMessage"
            role="status"
            data-copy-toast
            class="rounded-xl border px-3.5 py-2 text-xs font-medium"
            :style="
              copyStatus === 'copied'
                ? 'background: var(--tarot-status-done-bg); border-color: var(--tarot-status-done-border); color: var(--tarot-status-done-text);'
                : 'background: var(--tarot-orient-reversed-bg); border-color: var(--tarot-orient-reversed-border); color: var(--tarot-orient-reversed-text);'
            "
          >
            {{ copyMessage }}
          </p>
        </Transition>
      </div>
    </div>

    <!-- Category Switcher Bar -->
    <div
      class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] px-4 py-3"
    >
      <span class="text-xs font-medium text-[var(--tarot-text-muted)]">
        สลับมุมมองคำทำนาย:
      </span>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          :class="category === cat.id ? 'option-card--active' : 'option-card'"
          @click="emit('update:category', cat.id)"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <!-- Incomplete Reminder -->
    <p
      v-if="!isComplete"
      class="mt-4 rounded-xl border border-[var(--tarot-status-pending-border)] bg-[var(--tarot-status-pending-bg)] px-4 py-2.5 text-xs font-medium text-[var(--tarot-status-pending-text)]"
    >
      กำลังแสดงคำทำนายของไพ่ที่เปิดแล้ว สามารถเลือกไพ่เพิ่มเติมให้ครบ
      {{ spread.cardCount }} ใบเพื่อดูคำทำนายฉบับสมบูรณ์
    </p>

    <!-- Interpretations List -->
    <TransitionGroup name="reading-fade" tag="div" class="mt-6 space-y-5">
      <article
        v-for="drawn in drawnCards"
        :id="`reading-position-${drawn.position.index}`"
        :key="`${drawn.position.index}-${drawn.card.id}`"
        class="rounded-2xl border bg-[var(--tarot-surface-card)] p-5 transition-all duration-300"
        :class="
          highlightedPosition === drawn.position.index
            ? 'border-[var(--tarot-gold)] shadow-[0_0_24px_rgba(212,175,55,0.24)]'
            : 'border-[var(--tarot-surface-card-border)]'
        "
      >
        <div class="flex flex-col gap-5 sm:flex-row">
          <!-- Mini Card Preview -->
          <div class="flex shrink-0 flex-col items-center sm:items-start">
            <TarotCard
              :card="drawn.card"
              :revealed="true"
              :is-reversed="drawn.isReversed"
              size="sm"
            />
          </div>

          <!-- Reading Text Content -->
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="inline-flex items-center rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] px-3 py-0.5 text-xs font-semibold text-[var(--tarot-badge-text)]"
              >
                ตำแหน่งที่ {{ drawn.position.index }} •
                {{ drawn.position.title }}
              </span>
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                :style="
                  drawn.isReversed
                    ? 'background: var(--tarot-orient-reversed-bg); border-color: var(--tarot-orient-reversed-border); color: var(--tarot-orient-reversed-text);'
                    : 'background: var(--tarot-orient-upright-bg); border-color: var(--tarot-orient-upright-border); color: var(--tarot-orient-upright-text);'
                "
              >
                {{
                  drawn.isReversed
                    ? 'ไพ่กลับหัว (Reversed)'
                    : 'ไพ่ตั้งตรง (Upright)'
                }}
              </span>
            </div>

            <h3
              class="mt-2.5 text-xl font-bold text-[var(--tarot-text-strong)]"
            >
              {{ drawn.card.name_th }}
              <span
                class="ml-1 font-tarot-serif text-sm font-normal text-[var(--tarot-text-muted)]"
              >
                ({{ drawn.card.name_en }})
              </span>
            </h3>

            <p class="mt-1 text-xs text-[var(--tarot-text-soft)]">
              {{ drawn.position.description }}
            </p>

            <!-- Keywords -->
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="keyword in getMeaning(drawn).keywords"
                :key="keyword"
                class="rounded-md border border-[var(--tarot-keyword-border)] bg-[var(--tarot-keyword-bg)] px-2.5 py-1 text-xs font-medium text-[var(--tarot-keyword-text)]"
              >
                #{{ keyword }}
              </span>
            </div>

            <!-- Selected Category Reading -->
            <div class="mt-4">
              <p
                class="text-xs font-bold tracking-wide text-[var(--tarot-label)]"
              >
                คำทำนายด้าน{{ activeCategoryLabel(category) }}
              </p>
              <p class="mt-1.5 leading-relaxed text-[var(--tarot-text)]">
                {{ getCategoryReading(drawn) }}
              </p>
            </div>

            <!-- Fortune Teller Advice Box -->
            <div
              class="mt-4 rounded-xl border border-[var(--tarot-advice-border)] p-4"
              style="background: var(--tarot-advice-bg)"
            >
              <p
                class="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--tarot-advice-label)]"
              >
                <span>✦</span>
                <span>คำแนะนำจากหมอดู</span>
              </p>
              <p
                class="mt-1.5 text-sm leading-relaxed text-[var(--tarot-advice-text)]"
              >
                {{ getMeaning(drawn).advice }}
              </p>
            </div>
          </div>
        </div>
      </article>
    </TransitionGroup>
  </section>
</template>
