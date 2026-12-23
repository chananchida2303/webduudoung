<script setup lang="ts">
import { useRuntimeConfig } from '#imports';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { TarotCardData } from '~/types/tarot';

const props = withDefaults(
  defineProps<{
    card?: TarotCardData | null;
    revealed?: boolean;
    animateReveal?: boolean;
    size?: 'deck' | 'xs' | 'sm' | 'md' | 'lg';
    interactive?: boolean;
    disabled?: boolean;
    backLabel?: string;
    isShuffling?: boolean;
  }>(),
  {
    card: null,
    revealed: false,
    animateReveal: false,
    size: 'md',
    interactive: false,
    disabled: false,
    backLabel: '',
    isShuffling: false,
  },
);

const emit = defineEmits<{
  select: [];
}>();

const isVisuallyFlipped = ref(props.revealed && !props.animateReveal);
const imageLoaded = ref(false);
const imageFailed = ref(false);
let revealTimer: ReturnType<typeof setTimeout> | undefined;

const scheduleReveal = () => {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = undefined;
  }

  if (!props.revealed) {
    isVisuallyFlipped.value = false;
    return;
  }

  if (props.animateReveal && typeof window !== 'undefined') {
    isVisuallyFlipped.value = false;
    revealTimer = setTimeout(() => {
      isVisuallyFlipped.value = true;
      revealTimer = undefined;
    }, 45);
  } else {
    isVisuallyFlipped.value = true;
  }
};

onMounted(() => {
  if (props.revealed && props.animateReveal) {
    scheduleReveal();
  }
});

watch(
  () => [props.revealed, props.card?.id],
  () => {
    imageLoaded.value = false;
    imageFailed.value = false;
    scheduleReveal();
  },
);

onBeforeUnmount(() => {
  if (revealTimer) {
    clearTimeout(revealTimer);
  }
});

const sizeClass = computed(() => {
  switch (props.size) {
    case 'deck':
      return 'w-11 h-17 sm:w-13 sm:h-20 lg:w-15 lg:h-23';
    case 'xs':
      return 'w-20 h-32';
    case 'sm':
      return 'w-28 h-44 sm:w-32 sm:h-52';
    case 'lg':
      return 'w-56 h-88 sm:w-64 sm:h-[25rem]';
    case 'md':
    default:
      return 'w-36 h-56 sm:w-44 sm:h-72';
  }
});

const cardHeaderLabel = computed(() => {
  if (!props.card) return '';
  const num = props.card.number;
  if (props.card.arcana === 'Minor') {
    if (num === 1) return 'ACE';
    if (num === 11) return 'PAGE';
    if (num === 12) return 'KNIGHT';
    if (num === 13) return 'QUEEN';
    if (num === 14) return 'KING';
  }
  if (num === 0) return '0';
  const numerals: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let remaining = num;
  let result = '';
  for (const [value, symbol] of numerals) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
});

const cardFooterLabel = computed(() => {
  if (!props.card) return '';
  if (props.card.arcana === 'Minor') {
    const suit = props.card.id.split('-')[0];
    if (suit) {
      const suitName = suit.charAt(0).toUpperCase() + suit.slice(1);
      return `${suitName} • Minor`;
    }
  }
  return `${props.card.arcana} Arcana`;
});

const resolvedImageSrc = computed(() => {
  const src = props.card?.image;
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) {
    return src;
  }

  let baseURL = '/';
  try {
    const config = useRuntimeConfig() as
      { app?: { baseURL?: string } } | undefined;
    baseURL = config?.app?.baseURL || '/';
  } catch {
    baseURL = '/';
  }

  const normalizedBase = baseURL.endsWith('/') ? baseURL : `${baseURL}/`;
  const normalizedSrc = src.startsWith('/') ? src.slice(1) : src;
  return `${normalizedBase}${normalizedSrc}`;
});

const handleClick = () => {
  if (props.disabled || !props.interactive) {
    return;
  }
  emit('select');
};
</script>

<template>
  <button
    type="button"
    :disabled="disabled || !interactive"
    class="tarot-perspective group relative block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tarot-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--tarot-page-bg)] rounded-2xl transition-transform duration-300"
    :class="[
      sizeClass,
      interactive && !disabled
        ? 'cursor-pointer hover:-translate-y-2 hover:drop-shadow-[0_12px_26px_rgba(212,175,55,0.32)]'
        : 'cursor-default',
      isShuffling ? 'animate-shuffle-card' : '',
    ]"
    @click="handleClick"
  >
    <div
      class="tarot-card-inner"
      :class="{ 'is-flipped': isVisuallyFlipped }"
      :data-flipped="isVisuallyFlipped ? 'true' : 'false'"
    >
      <!-- Card Back (Dark Purple / Dusky Lavender + Gold Pattern + Thin Cream Outer Trim) -->
      <div
        class="tarot-card-face tarot-card-back tarot-card-back-pattern"
        :class="size === 'deck' ? 'p-0.5 sm:p-1' : 'p-1.5'"
      >
        <div
          class="relative flex h-full w-full flex-col items-center justify-center border border-[#d4af37]/60 bg-[#120b2c]/55"
          :class="size === 'deck' ? 'rounded-[0.4rem]' : 'rounded-[0.55rem]'"
        >
          <template v-if="size !== 'deck'">
            <span
              class="absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#d4af37]/80"
            />
            <span
              class="absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#d4af37]/80"
            />
            <span
              class="absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#d4af37]/80"
            />
            <span
              class="absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-[#d4af37]/80"
            />
          </template>

          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            class="text-[#e6c667] transition-transform duration-500 group-hover:scale-110"
            :class="
              size === 'deck'
                ? 'h-4 w-4 sm:h-5 sm:w-5'
                : size === 'xs'
                  ? 'h-7 w-7'
                  : size === 'lg'
                    ? 'h-14 w-14'
                    : 'h-10 w-10'
            "
          >
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <polygon
              points="32,8 37,27 56,32 37,37 32,56 27,37 8,32 27,27"
              fill="currentColor"
              fill-opacity="0.24"
              stroke="currentColor"
              stroke-width="1.4"
            />
            <circle cx="32" cy="32" r="4.2" fill="currentColor" />
          </svg>

          <span
            v-if="backLabel"
            class="font-tarot-serif text-[#f3e6cc]/85"
            :class="
              size === 'deck'
                ? 'mt-1 text-[8px] tracking-[0.08em] sm:text-[9px]'
                : 'mt-2 text-[10px] tracking-[0.2em]'
            "
          >
            {{ backLabel }}
          </span>
        </div>
      </div>

      <!-- Card Front (Antique Cream / Ivory Parchment + Gold Frame + Deep Indigo Ink) -->
      <div
        data-card-front="cream"
        class="tarot-card-face tarot-card-front tarot-card-front-surface"
      >
        <div
          v-if="card"
          class="relative flex h-full w-full flex-col justify-between p-2 transition-transform duration-500"
        >
          <!-- Optional Real Image Overlay (auto-falls back to ornate cream card if missing) -->
          <img
            v-if="resolvedImageSrc && !imageFailed"
            :src="resolvedImageSrc"
            :alt="`${card.name_th} (${card.name_en})`"
            class="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
            :class="imageLoaded ? 'opacity-100' : 'opacity-0'"
            @load="imageLoaded = true"
            @error="imageFailed = true"
          />

          <!-- Ornate Antique Cream Fallback Design -->
          <div
            v-if="!imageLoaded || imageFailed"
            class="relative z-10 flex h-full w-full flex-col items-center justify-between rounded-lg border border-[#b99335]/75 bg-[#fbf4e3]/70 px-2 py-2.5 text-center shadow-[inset_0_0_0_2px_rgba(246,236,214,0.9),inset_0_0_0_3px_rgba(185,147,53,0.38)]"
          >
            <div class="flex w-full items-center justify-between px-1">
              <span class="text-[9px] text-[#a77e22]">✦</span>
              <span
                class="font-tarot-serif font-bold tracking-[0.18em] text-[#221740]"
                :class="
                  size === 'xs'
                    ? 'text-[10px]'
                    : size === 'sm'
                      ? 'text-[12px]'
                      : size === 'lg'
                        ? 'text-[16px]'
                        : 'text-[13px] sm:text-[14px]'
                "
              >
                {{ cardHeaderLabel }}
              </span>
              <span class="text-[9px] text-[#a77e22]">✦</span>
            </div>

            <div class="my-auto flex flex-col items-center px-1">
              <div
                class="mb-2 flex items-center justify-center rounded-full border border-[#b99335]/70 shadow-[0_4px_12px_rgba(28,20,56,0.2)]"
                style="background: var(--tarot-card-emblem-bg)"
                :class="
                  size === 'xs'
                    ? 'h-8 w-8'
                    : size === 'sm'
                      ? 'h-11 w-11'
                      : size === 'lg'
                        ? 'h-22 w-22'
                        : 'h-14 w-14'
                "
              >
                <svg
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                  class="h-2/3 w-2/3 text-[#f0d78c]"
                >
                  <path
                    d="M24 4 L28 18 L42 24 L28 30 L24 44 L20 30 L6 24 L20 18 Z"
                    fill="currentColor"
                    fill-opacity="0.3"
                    stroke="currentColor"
                    stroke-width="1.5"
                  />
                  <circle cx="24" cy="24" r="4" fill="currentColor" />
                </svg>
              </div>

              <p
                class="font-tarot-serif leading-tight font-bold tracking-wide text-[#1c1438]"
                :class="
                  size === 'xs'
                    ? 'text-[9px]'
                    : size === 'sm'
                      ? 'text-[12px]'
                      : size === 'lg'
                        ? 'text-[20px]'
                        : 'text-[14px] sm:text-[15px]'
                "
              >
                {{ card.name_en }}
              </p>

              <p
                v-if="size !== 'xs'"
                class="mt-1 line-clamp-2 leading-snug font-medium text-[#463664]"
                :class="
                  size === 'sm'
                    ? 'text-[11px]'
                    : size === 'lg'
                      ? 'text-[16px]'
                      : 'text-[13px] sm:text-[14px]'
                "
              >
                {{ card.name_th }}
              </p>
            </div>

            <div
              class="w-full border-t border-[#b99335]/45 pt-1 text-center font-tarot-serif font-semibold uppercase tracking-[0.18em] text-[#8d6818]"
              :class="
                size === 'xs'
                  ? 'text-[8px]'
                  : size === 'sm'
                    ? 'text-[9px]'
                    : 'text-[10px]'
              "
            >
              {{ cardFooterLabel }}
            </div>
          </div>

          <!-- Caption overlay when real image is loaded -->
          <div
            v-if="imageLoaded && !imageFailed && size !== 'xs'"
            class="relative z-10 mt-auto rounded-md border border-[#b99335]/50 bg-[#fbf4e3]/92 px-2 py-1 text-center backdrop-blur-sm"
          >
            <p class="font-tarot-serif text-[11px] font-bold text-[#1c1438]">
              {{ card.name_en }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </button>
</template>
