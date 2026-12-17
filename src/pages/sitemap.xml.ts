/** /sitemap.xml — every public page. The waiver and the styleguide are noindex and left out. */
import type {APIRoute} from 'astro'
import {getShared} from '../lib/content'

const PATHS = ['/', '/adult-classes', '/kids-classes', '/schedule', '/visit-us', '/instructors', '/black-belts', '/history']

export const GET: APIRoute = async ({site}) => {
  const {settings} = await getShared()
  const base = (settings.siteUrl || site?.toString() || '').replace(/\/$/, '')
  const urls = PATHS.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: {'Content-Type': 'application/xml; charset=utf-8'},
  })
}
