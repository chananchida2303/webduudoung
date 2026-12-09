// Nuxt-generated imports have no runtime outside Nuxt. Tests provide the Nuxt
// boundary explicitly with vi.stubGlobal; Vue itself always remains real.
export { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const callNuxt = (name: string, args: unknown[]) => {
  const implementation = (globalThis as Record<string, unknown>)[name];
  if (typeof implementation !== 'function') {
    throw new Error(`Provide the Nuxt ${name} boundary with vi.stubGlobal.`);
  }
  return implementation(...args);
};

export const definePageMeta = (...args: unknown[]) =>
  callNuxt('definePageMeta', args);
export const useHead = (...args: unknown[]) => callNuxt('useHead', args);
export const useRoute = (...args: unknown[]) => callNuxt('useRoute', args);
export const useRuntimeConfig = (...args: unknown[]) =>
  callNuxt('useRuntimeConfig', args);
