<script setup lang="ts">
import { useRoute } from '#imports';
import { computed } from 'vue';
import { useTheme } from '~/composables/useTheme';

const { isDark, toggleTheme } = useTheme();

const currentPath = computed(() => {
  try {
    const route = useRoute() as { path?: string } | undefined;
    return route?.path || '/';
  } catch {
    return '/';
  }
});

interface NavItem {
  to: string;
  label: string;
  icon: 'tarot' | 'lucky';
}

const navItems: NavItem[] = [
  { to: '/', label: 'ดูดวงไพ่ยิปซี', icon: 'tarot' },
  { to: '/lucky-number', label: 'สุ่มเลขประจำวัน', icon: 'lucky' },
];

const isActive = (to: string) => {
  const normalized = currentPath.value.replace(/\/+$/, '') || '/';
  return normalized === to;
};
</script>

<template>
  <header class="tarot-navbar sticky top-0 z-40">
    <div
      class="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 sm:flex-nowrap sm:px-6 lg:px-8"
    >
      <!-- Brand: Frameless Mystic Star + Purple–Gold Gradient Wordmark -->
      <NuxtLink
        to="/"
        class="group order-1 inline-flex shrink-0 items-center gap-2.5 py-2.5 transition-opacity hover:opacity-90 sm:py-3"
      >
        <svg
          viewBox="0 0 28 28"
          aria-hidden="true"
          class="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-12"
          style="filter: drop-shadow(0 2px 6px rgba(186, 140, 37, 0.32))"
        >
          <defs>
            <linearGradient
              id="wd-brand-star"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stop-color="var(--tarot-brand-star-from)" />
              <stop offset="100%" stop-color="var(--tarot-brand-star-to)" />
            </linearGradient>
          </defs>
          <path
            d="M13 2.5L15.6 10.4L23.5 13L15.6 15.6L13 23.5L10.4 15.6L2.5 13L10.4 10.4L13 2.5Z"
            fill="url(#wd-brand-star)"
          />
          <path
            d="M22.5 4.2L23.3 6.4L25.5 7.2L23.3 8L22.5 10.2L21.7 8L19.5 7.2L21.7 6.4L22.5 4.2Z"
            fill="var(--tarot-gold)"
            opacity="0.88"
          />
        </svg>

        <div class="leading-tight">
          <div
            class="font-tarot-serif tarot-brand-gradient text-base font-extrabold tracking-wider sm:text-lg"
          >
            WEBDUUDOUNG
          </div>
          <div
            class="text-[11px] font-semibold tracking-[0.18em] uppercase text-(--tarot-nav-sub)"
          >
            Tarot &amp; Daily Luck
          </div>
        </div>
      </NuxtLink>

      <!-- Main Navigation: Editorial Minimal Underline -->
      <nav
        aria-label="เมนูหลัก"
        class="order-3 -mx-4 flex w-[calc(100%+2rem)] items-center justify-around gap-1 border-t border-(--tarot-nav-divider) px-4 sm:order-2 sm:mx-0 sm:ml-auto sm:w-auto sm:self-stretch sm:justify-end sm:border-t-0 sm:px-0"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :data-nav-link="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="relative inline-flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors sm:h-full sm:py-0 sm:text-sm"
          :class="
            isActive(item.to)
              ? 'text-(--tarot-nav-text-active)'
              : 'text-(--tarot-nav-text) hover:text-(--tarot-nav-text-active)'
          "
        >
          <!-- Tarot Card Icon -->
          <svg
            v-if="item.icon === 'tarot'"
            viewBox="0 0 24 24"
            aria-hidden="true"
            class="h-4 w-4 shrink-0 transition-colors"
            :class="isActive(item.to) ? 'text-(--tarot-nav-accent)' : ''"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path
              d="M12 8l1.2 2.5L16 11.5l-2.1 1.8.6 2.7-2.5-1.4-2.5 1.4.6-2.7L8 11.5l2.8-1L12 8z"
            />
          </svg>

          <!-- Lucky Sparkle Icon -->
          <svg
            v-else
            viewBox="0 0 24 24"
            aria-hidden="true"
            class="h-4 w-4 shrink-0 transition-colors"
            :class="isActive(item.to) ? 'text-(--tarot-nav-accent)' : ''"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9L12 3z"
            />
            <path
              d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"
            />
          </svg>

          <span>{{ item.label }}</span>

          <!-- Active Gold Underline -->
          <span
            v-if="isActive(item.to)"
            aria-hidden="true"
            class="absolute right-2.5 bottom-0 left-2.5 h-[2.5px] rounded-full bg-(--tarot-nav-accent)"
          />
        </NuxtLink>
      </nav>

      <!-- Desktop Vertical Divider -->
      <span
        aria-hidden="true"
        class="hidden bg-(--tarot-nav-divider) sm:order-3 sm:mx-4 sm:block sm:h-4 sm:w-px"
      />

      <!-- Theme Toggle -->
      <div class="order-2 py-2 sm:order-4 sm:py-0">
        <button
          type="button"
          data-theme-toggle
          :aria-pressed="isDark"
          :aria-label="
            isDark
              ? 'สลับเป็นโหมดสว่าง (Lavender Mist)'
              : 'สลับเป็นโหมดมืด (Midnight Mystic)'
          "
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-(--tarot-theme-btn-border) bg-(--tarot-theme-btn-bg) px-3 py-1.5 text-xs font-semibold text-(--tarot-theme-btn-text) shadow-sm transition-all hover:scale-[1.02] hover:border-(--tarot-gold)"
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
          <span class="hidden sm:inline">{{
            isDark ? 'Lavender Mode' : 'Dark Mode'
          }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
