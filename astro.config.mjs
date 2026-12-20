// @ts-check
import {defineConfig, fontProviders} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '')
const projectId = env.PUBLIC_SANITY_PROJECT_ID
const dataset = env.PUBLIC_SANITY_DATASET || 'production'

export default defineConfig({
  site: env.PUBLIC_SITE_URL || 'https://www.souzabjj.com',
  // Static site: Vercel rebuilds it whenever content is published in Sanity (see SETUP.md).
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  redirects: {
    // The Studio moved to Sanity's hosting; keep the old address working.
    '/studio': 'https://souzabjj.sanity.studio',
    // Pages of the previous souzabjj.com (Webflow) whose address changed.
    '/blackbelts': '/black-belts',
    '/long-island-brazilian-jiu-jitsu': '/adult-classes',
    '/kids-jiu-jitsu-self-defense': '/kids-classes',
    '/old-home-2': '/',
    '/style-sheet': '/',
  },
  build: {format: 'file'},
  // Open-source fonts, downloaded at build time and served from this site. Only the weights the design uses: add one
  // here before using it. ds.css turns the variables into font-heading, font-body and font-quote, with backup fonts.
  fonts: [
    {provider: fontProviders.google(), name: 'Titillium Web', cssVariable: '--face-heading', weights: [400, 600, 700], styles: ['normal'], subsets: ['latin', 'latin-ext'], fallbacks: []},
    {provider: fontProviders.google(), name: 'IBM Plex Mono', cssVariable: '--face-body', weights: [400, 600], styles: ['normal'], subsets: ['latin', 'latin-ext'], fallbacks: []},
    {provider: fontProviders.google(), name: 'Lora', cssVariable: '--face-quote', weights: [400], styles: ['italic'], subsets: ['latin'], fallbacks: []},
  ],
  vite: {plugins: [tailwindcss()]},
  integrations: [
    sanity({
      // A placeholder keeps the build working before Sanity is set up (content then comes from /seed).
      projectId: projectId || 'placeholder',
      dataset,
      useCdn: false,
      apiVersion: '2025-01-01',
    }),
  ],
})
