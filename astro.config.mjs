// @ts-check
import {defineConfig} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '')
const projectId = env.PUBLIC_SANITY_PROJECT_ID
const dataset = env.PUBLIC_SANITY_DATASET || 'production'

export default defineConfig({
  site: env.PUBLIC_SITE_URL || 'https://souzabjj.com',
  // Static site: Vercel rebuilds it whenever content is published in Sanity (see SETUP.md).
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  // The Studio moved to Sanity's hosting; keep the old address working.
  redirects: {'/studio': 'https://souzabjj.sanity.studio'},
  build: {format: 'file'},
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
