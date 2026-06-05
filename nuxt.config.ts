// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/image',
  ],
  devtools: { enabled: true },
  compatibilityDate: '2024-04-03',
  
  image: {
    domains: ['images2.imgbox.com', 'imgur.com', 'i.imgur.com', 'live.staticflickr.com', 'farm5.staticflickr.com'],
  },

  app: {
    head: {
      title: 'SpaceX Launch Explorer',
      meta: [
        { name: 'description', content: 'Browse, filter, and explore SpaceX launches' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/spacexlogo.png' }
      ]
    }
  }
})
