import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  workspaceDir: '../../',
  devtools: { enabled: false },
  modules: ['@nuxtjs/google-fonts'],
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      title: 'WebDuuDoung',
      titleTemplate: '%s | WebDuuDoung',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    },
  },
  devServer: {
    host: 'localhost',
    port: 4200,
  },
  nitro: {
    preset: 'bun',
    externals: {
      inline: [
        // Nitro 2 must bundle Nuxt's renderer on Windows to resolve its virtual manifest.
        // https://github.com/nuxt/nuxt/issues/36467
        /[\\/]node_modules[\\/]nuxt[\\/]dist[\\/]/,
      ],
    },
  },
  typescript: {
    typeCheck: false,
    tsConfig: {
      extends: '../../../tsconfig.base.json',
      compilerOptions: {
        composite: false,
        declarationMap: false,
      },
    },
  },
  sourcemap: {
    client: false,
    server: false,
  },
  imports: {
    autoImport: true,
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api',
      appVersion: process.env.NUXT_PUBLIC_APP_VERSION || 'development',
    },
  },
  googleFonts: {
    families: {
      'Noto Sans Thai': [400, 500, 700],
    },
    display: 'swap',
    download: true,
    inject: true,
  },
  css: ['~/assets/css/main.css'],
  vite: {
    build: {
      modulePreload: {
        polyfill: false,
      },
      sourcemap: false,
    },
    server: {
      strictPort: true,
    },
    plugins: [tailwindcss()],
  },
});
