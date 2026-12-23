<script setup lang="ts">
import AppNavbar from '~/components/AppNavbar.vue';
</script>

<template>
  <div
    class="min-h-screen text-[var(--tarot-text)] antialiased selection:bg-[#d4af37]/30"
  >
    <NuxtRouteAnnouncer />
    <AppNavbar />
    <NuxtPage />
  </div>
</template>
