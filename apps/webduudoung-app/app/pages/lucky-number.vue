<script setup lang="ts">
import { useHead } from '#imports';
import { onMounted, ref } from 'vue';
import { useLuckyNumber } from '~/composables/useLuckyNumber';

useHead({
  title: 'สุ่มเลขประจำวัน',
});

const {
  modes,
  selectedMode,
  currentModeOption,
  currentResult,
  displayedGroups,
  history,
  isRolling,
  todayLabel,
  copyStatus,
  copyMessage,
  selectMode,
  rollNumbers,
  clearHistory,
  copyLuckyResult,
} = useLuckyNumber();

const displayDate = ref('');

onMounted(() => {
  displayDate.value = todayLabel.value;
});
</script>

<template>
  <div class="relative overflow-x-clip pb-20">
    <!-- Decorative Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-0 left-1/2 -z-10 h-112 w-192 -translate-x-1/2 rounded-full blur-3xl"
      style="background: var(--tarot-hero-glow)"
    />

    <main class="mx-auto max-w-4xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
      <!-- Hero Header -->
      <header class="text-center">
        <div
          class="inline-flex items-center gap-2 rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--tarot-badge-text)]"
        >
          <span>✧</span>
          <span class="font-tarot-serif tracking-[0.2em] uppercase"
            >Daily Lucky Numbers</span
          >
          <span>✧</span>
        </div>
        <h1
          class="hero-title-gradient mt-4 text-3xl font-bold tracking-tight sm:text-5xl"
        >
          สุ่มเลขประจำวัน
        </h1>
        <p
          class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--tarot-text-muted)] sm:text-base"
        >
          ลูกเล่นสุ่มเลขนำโชคแบบสนุกๆ ประจำวัน
          เลือกรูปแบบที่ต้องการแล้วกดสุ่มได้ทันที
        </p>
        <p
          v-if="displayDate"
          class="mt-2 text-xs font-medium text-[var(--tarot-label)]"
        >
          {{ displayDate }}
        </p>
      </header>

      <!-- Mode Selector Card -->
      <section
        aria-label="เลือกรูปแบบการสุ่มเลข"
        class="mystic-panel rounded-3xl p-5 sm:p-7"
      >
        <p
          class="text-xs font-bold tracking-wider text-[var(--tarot-label)] uppercase"
        >
          1. เลือกรูปแบบเลขที่ต้องการสุ่ม
        </p>
        <div
          class="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <button
            v-for="mode in modes"
            :key="mode.id"
            type="button"
            :data-lucky-mode="mode.id"
            class="cursor-pointer rounded-2xl p-3.5 text-left"
            :class="
              selectedMode === mode.id ? 'option-card--active' : 'option-card'
            "
            @click="selectMode(mode.id)"
          >
            <span class="block text-sm font-bold">{{ mode.label }}</span>
            <span
              class="mt-1 block text-xs leading-snug"
              :style="
                selectedMode === mode.id
                  ? 'color: var(--tarot-option-active-sub)'
                  : 'color: var(--tarot-option-sub)'
              "
            >
              {{ mode.subtitle }}
            </span>
          </button>
        </div>
      </section>

      <!-- Lucky Number Stage -->
      <section
        aria-label="ผลลัพธ์เลขสุ่มประจำวัน"
        class="mystic-panel rounded-3xl p-6 text-center sm:p-10"
      >
        <p
          class="font-tarot-serif text-xs uppercase tracking-[0.26em] text-[var(--tarot-label)]"
        >
          {{ currentModeOption.label }}
        </p>

        <!-- Numbers Display -->
        <div
          v-if="displayedGroups.length > 0"
          data-lucky-result
          class="mt-6 flex flex-col items-center justify-center gap-6"
        >
          <div
            v-for="group in displayedGroups"
            :key="group.label"
            class="w-full"
          >
            <p
              class="mb-3 text-xs font-semibold tracking-wide text-[var(--tarot-text-muted)]"
            >
              {{ group.label }}
            </p>
            <div class="flex flex-wrap items-center justify-center gap-4">
              <div
                v-for="(value, idx) in group.values"
                :key="`${group.label}-${idx}`"
                class="flex items-center gap-1.5 sm:gap-2"
              >
                <span
                  v-for="(digit, dIdx) in value.split('')"
                  :key="dIdx"
                  data-lucky-digit
                  class="tarot-card-front-surface inline-flex h-16 w-12 items-center justify-center rounded-2xl font-tarot-serif text-3xl font-bold text-[#1c1438] transition-transform duration-150 sm:h-20 sm:w-16 sm:text-4xl"
                  :class="isRolling ? 'scale-95 opacity-85' : 'scale-100'"
                >
                  {{ digit }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty Initial State -->
        <div
          v-else
          data-lucky-empty
          class="mx-auto mt-6 flex max-w-md flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--tarot-placeholder-border)] bg-[var(--tarot-placeholder-bg)] px-6 py-10"
        >
          <span class="font-tarot-serif text-4xl text-[var(--tarot-gold)]"
            >✧</span
          >
          <p class="mt-3 text-sm font-medium text-[var(--tarot-text-muted)]">
            กดปุ่มด้านล่างเพื่อสุ่ม{{ currentModeOption.label }}ของคุณ
          </p>
        </div>

        <!-- Action Buttons -->
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-roll-button
            :disabled="isRolling"
            class="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold"
            @click="rollNumbers({ animate: true })"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              class="h-4 w-4"
              :class="{ 'animate-spin': isRolling }"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span>{{
              isRolling
                ? 'กำลังสุ่มเลข...'
                : currentResult
                  ? 'สุ่มใหม่อีกครั้ง'
                  : 'สุ่มเลขประจำวัน'
            }}</span>
          </button>

          <button
            v-if="currentResult && !isRolling"
            type="button"
            data-copy-lucky-button
            class="option-card inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
            @click="copyLuckyResult()"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              class="h-4 w-4"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path
                d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
              />
            </svg>
            <span>คัดลอกเลข</span>
          </button>
        </div>

        <Transition name="toast-fade">
          <p
            v-if="copyStatus !== 'idle' && copyMessage"
            role="status"
            data-lucky-copy-toast
            class="mx-auto mt-4 inline-block rounded-xl border px-4 py-2 text-xs font-medium"
            :style="
              copyStatus === 'copied'
                ? 'background: var(--tarot-status-done-bg); border-color: var(--tarot-status-done-border); color: var(--tarot-status-done-text);'
                : 'background: var(--tarot-error-bg); border-color: var(--tarot-error-border); color: var(--tarot-error-text);'
            "
          >
            {{ copyMessage }}
          </p>
        </Transition>
      </section>

      <!-- Session Roll History -->
      <section
        v-if="history.length > 0"
        aria-label="ประวัติการสุ่มรอบนี้"
        class="mystic-panel rounded-3xl p-5 sm:p-6"
      >
        <div
          class="mb-4 flex items-center justify-between gap-2 border-b border-[var(--tarot-divider)] pb-3"
        >
          <h2 class="text-base font-bold text-[var(--tarot-text)]">
            ประวัติการสุ่มล่าสุด ({{ history.length }} ครั้ง)
          </h2>
          <button
            type="button"
            data-clear-history
            class="cursor-pointer text-xs font-semibold text-[var(--tarot-text-muted)] transition-colors hover:text-[var(--tarot-text)]"
            @click="clearHistory()"
          >
            ล้างประวัติ
          </button>
        </div>

        <ul class="space-y-2.5">
          <li
            v-for="item in history"
            :key="item.id"
            class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--tarot-surface-soft-border)] bg-[var(--tarot-surface-soft)] px-4 py-3 text-sm"
          >
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="rounded-full border border-[var(--tarot-badge-border)] bg-[var(--tarot-badge-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--tarot-badge-text)]"
              >
                {{ item.modeLabel }}
              </span>
              <span class="font-bold text-[var(--tarot-text-strong)]">
                {{
                  item.groups
                    .map((g) => `${g.label}: ${g.values.join(', ')}`)
                    .join(' • ')
                }}
              </span>
            </div>
            <span class="text-xs text-[var(--tarot-text-muted)]">
              {{ item.timeLabel }}
            </span>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>
