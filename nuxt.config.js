export default defineNuxtConfig({
    modules: ["@nuxtjs/tailwindcss", "@nuxt/eslint"],
    css: ["~/assets/css/tailwind.css"],
    runtimeConfig: {
        public: {
            weatherApiKey: process.env.WEATHER_API_KEY || ""
        }
    },
    typescript: {
        strict: true,
        typeCheck: true
    }
});