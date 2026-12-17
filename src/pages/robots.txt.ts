/** /robots.txt — allow everything except the internal styleguide; point to the sitemap. */
import type {APIRoute} from 'astro'
import {getShared} from '../lib/content'

export const GET: APIRoute = async ({site}) => {
  const {settings} = await getShared()
  const base = (settings.siteUrl || site?.toString() || '').replace(/\/$/, '')
  return new Response(`User-agent: *\nDisallow: /styleguide\n\nSitemap: ${base}/sitemap.xml\n`, {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
}
