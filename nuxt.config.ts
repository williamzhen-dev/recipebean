import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: true,

  routeRules: {
    '/': { prerender: true },
    // Client-only: per-user data, with no SEO value.
    '/dashboard/**': { ssr: false },
    '/login': { ssr: false },
    '/forgot-password': { ssr: false },
    '/sign-up/**': { ssr: false },
    '/sso-callback': { ssr: false },
  },

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@clerk/nuxt',
    'shadcn-nuxt',
    '@nuxt/fonts',
    '@vueuse/nuxt',
    'nitro-cloudflare-dev',
  ],

  eslint: {
    config: {
      standalone: false,
    },
  },

  css: ['~/assets/css/tailwind.css'],

  fonts: {
    families: [
      { name: 'Hanken Grotesk', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Newsreader', provider: 'google', weights: [400, 500, 600, 700], styles: ['normal', 'italic'] },
    ],
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  shadcn: {
    prefix: '',
    componentDir: '@/components/ui',
  },

  runtimeConfig: {
    clerk: {
      secretKey: '',
    },
    public: {
      clerk: {
        publishableKey: '',
      },
      // Origin that serves R2 objects. Blank means the /api/media route, for
      // local development.
      mediaBaseUrl: '',
    },
  },

  typescript: {
    // Nuxt generates the shared tsconfig with `types: []`, so `bun:test` would
    // not resolve in the unit tests. Run `bun run postinstall` after an edit.
    sharedTsConfig: {
      include: ['../test/**/*'],
      compilerOptions: {
        types: ['bun'],
      },
    },
  },

  nitro: {
    preset: 'cloudflare_module',

    typescript: {
      tsConfig: {
        // Binding types. Unlike the app and shared tsconfigs, the server one does
        // not include root `*.d.ts` files. Run `bun run cf-typegen` after editing
        // wrangler.jsonc.
        include: ['../worker-configuration.d.ts'],
      },
    },

    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },

    rollupConfig: {
      external: ['pg-native', 'cloudflare:sockets'],
    },
  },
})
