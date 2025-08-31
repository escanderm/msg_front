import tailwindcss from "@tailwindcss/vite";
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  future: {
    compatibilityVersion: 4,
  },

  vite: {
    plugins: [tailwindcss()],
  },

  css: ["~/assets/app.css"],
  modules: [
    "nuxt-auth-utils",
    "@pinia/nuxt",
    "@formkit/auto-animate",
    "@vueuse/nuxt",
    "@nuxt/icon",
    "dayjs-nuxt",
  ],
  pinia: {
    storesDirs: ["./stores/**"],
  },

  runtimeConfig: {
    public: {
      apiUrl: process.env.API_ORIGIN,
    },
    session: {
      maxAge: 60 * 60 * 24 * 7,
      password: process.env.NUXT_SESSION_PASSWORD || '',
    },
  },
  dayjs: {
    locales: ['ru'],
    plugins: ['relativeTime', 'utc', 'timezone'],
    defaultLocale: 'ru',
    defaultTimezone: 'Europe/Kaliningrad',
  }
});