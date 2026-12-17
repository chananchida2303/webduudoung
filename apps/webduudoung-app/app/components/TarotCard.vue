<script setup lang="ts">
import { useRuntimeConfig } from '#imports';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { TarotCardData } from '~/types/tarot';

const props = withDefaults(
  defineProps<{
    card?: TarotCardData | null;
    revealed?: boolean;
    isReversed?: boolean;
    animateReveal?: boolean;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    interactive?: boolean;
    disabled?: boolean;
    backLabel?: string;
    isShuffling?: boolean;
  }>(),
  {
    card: null,
    revealed: false,
    isReversed: false,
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

const romanNumeral = computed(() => {
  if (!props.card) return '';
  const num = props.card.number;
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
    class="tarot-perspective group relative block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0818] rounded-2xl transition-transform duration-300"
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
      <!-- Card Back (Dark Purple + Gold Pattern + Thin Cream Outer Trim) -->
      <div
        class="tarot-card-face tarot-card-back tarot-card-back-pattern border-2 border-[#f3e6cc]/85 p-1.5 shadow-[0_10px_24px_rgba(4,2,14,0.7)]"
      >
        <div
          class="relative flex h-full w-full flex-col items-center justify-center rounded-[0.55rem] border border-[#d4af37]/60 bg-[#120b2c]/55"
        >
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

          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            class="h-10 w-10 text-[#e6c667] transition-transform duration-500 group-hover:scale-110"
            :class="{
              'h-7 w-7': size === 'xs',
              'h-14 w-14': size === 'lg',
            }"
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
            class="mt-2 font-tarot-serif text-[10px] tracking-[0.2em] text-[#f3e6cc]/85"
          >
            {{ backLabel }}
          </span>
        </div>
      </div>

      <!-- Card Front (Antique Cream / Ivory Parchment + Gold Frame + Deep Indigo Ink) -->
      <div
        data-card-front="cream"
        class="tarot-card-face tarot-card-front tarot-card-front-surface border-2 border-[#e6cc86] shadow-[0_0_26px_rgba(240,215,140,0.22),0_14px_32px_rgba(6,3,18,0.72)]"
      >
        <div
          v-if="card"
          class="relative flex h-full w-full flex-col justify-between p-2 transition-transform duration-500"
          :class="{ 'rotate-180': isReversed }"
          :data-reversed="isReversed ? 'true' : 'false'"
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
                :class="size === 'xs' ? 'text-[10px]' : 'text-xs sm:text-sm'"
              >
                {{ romanNumeral }}
              </span>
              <span class="text-[9px] text-[#a77e22]">✦</span>
            </div>

            <div class="my-auto flex flex-col items-center px-1">
              <div
                class="mb-2 flex items-center justify-center rounded-full border border-[#b99335]/70 bg-gradient-to-b from-[#23164a] to-[#13193b] shadow-[0_4px_12px_rgba(28,20,56,0.22)]"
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
                      ? 'text-[11px]'
                      : size === 'lg'
                        ? 'text-lg'
                        : 'text-xs sm:text-sm'
                "
              >
                {{ card.name_en }}
              </p>

              <p
                v-if="size !== 'xs'"
                class="mt-1 line-clamp-2 leading-snug font-medium text-[#463664]"
                :class="
                  size === 'sm'
                    ? 'text-[10px]'
                    : size === 'lg'
                      ? 'text-sm'
                      : 'text-[11px] sm:text-xs'
                "
              >
                {{ card.name_th }}
              </p>
            </div>

            <div
              class="w-full border-t border-[#b99335]/45 pt-1 text-center font-tarot-serif font-semibold uppercase tracking-[0.18em] text-[#8d6818]"
              :class="size === 'xs' ? 'text-[7px]' : 'text-[9px]'"
            >
              {{ card.arcana }} Arcana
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

        <!-- Orientation Corner Indicator (always upright for legibility) -->
        <span
          v-if="card && size !== 'xs'"
          class="pointer-events-none absolute top-1.5 right-1.5 z-20 rounded-full px-2 py-0.5 text-[9px] font-semibold shadow-sm"
          :class="
            isReversed
              ? 'border border-rose-400/70 bg-[#5c1d2e] text-[#fde2e7]'
              : 'border border-[#b99335]/70 bg-[#1e1440] text-[#f7e5b0]'
          "
        >
          {{ isReversed ? 'กลับหัว' : 'ตั้งตรง' }}
        </span>
      </div>
    </div>
  </button>
</template>
