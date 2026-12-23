import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  workspaceDir: '../../',
  devtools: { enabled: false },
  modules: ['@nuxtjs/google-fonts'],
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      htmlAttrs: {
        lang: 'th',
      },
      title: 'ดูดวงไพ่ยิปซีออนไลน์',
      titleTemplate: '%s | WebDuuDoung',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'เว็บไซต์ดูดวงไพ่ยิปซีแบบ Interactive รองรับการเปิดไพ่ 1 ใบ, 3 ใบ และ Celtic Cross 10 ใบ พร้อมคำทำนายจากคลังไพ่มาตรฐาน',
        },
      ],
      script: [
        {
          innerHTML:
            "(function(){try{var t=localStorage.getItem('webduudoung-theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark';}else{document.documentElement.dataset.theme='light';}}catch(e){}})();",
        },
      ],
    },
  },
  devServer: {
    host: 'localhost',
    port: 4200,
  },
  nitro: {
    ...(process.env.NITRO_PRESET ? { preset: process.env.NITRO_PRESET } : {}),
    prerender: {
      routes: ['/', '/lucky-number'],
    },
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
      'Noto Sans Thai': [400, 500, 600, 700],
      Cinzel: [500, 600, 700],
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
