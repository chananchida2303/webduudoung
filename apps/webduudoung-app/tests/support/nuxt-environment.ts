// Match Nuxt's environment flags in browser and server test environments.
// Getters also follow tests that temporarily remove window for SSR checks.
Object.defineProperties(globalThis, {
  __NUXT_TEST_CLIENT__: {
    configurable: true,
    get: () => typeof globalThis.window !== 'undefined',
  },
  __NUXT_TEST_SERVER__: {
    configurable: true,
    get: () => typeof globalThis.window === 'undefined',
  },
});
