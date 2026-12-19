/**
 * JSON-LD builders, all fed from Sanity data. Every page has one @graph (see Shell.astro): the academy,
 * the website and the page, plus what that page adds. Nodes point at each other by @id, so search
 * engines see one academy rather than a new business per page.
 */
import {scheduleForScript} from './format'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`

export const baseUrl = (s: any) => String(s.siteUrl || import.meta.env.SITE || '').replace(/\/$/, '')
const id = (s: any, name: string) => `${baseUrl(s)}/#${name}`

/** Links to the shared nodes. Name and type are repeated so each one reads on its own. */
export const academyRef = (s: any) => ({'@type': 'SportsActivityLocation', '@id': id(s, 'academy'), name: s.siteName})
export const professorRef = (s: any, roster: any[] = []) => {
  const prof = roster.find((r) => /^professor/i.test(r.role || ''))
  return prof && {'@type': 'Person', '@id': id(s, 'professor'), name: prof.name, url: `${baseUrl(s)}/instructors`}
}

export function address(s: any) {
  return {
    '@type': 'PostalAddress',
    streetAddress: s.street,
    addressLocality: s.city,
    addressRegion: s.region,
    postalCode: s.zip,
    addressCountry: 'US',
  }
}

/** Opening hours from the class schedule: first class start → last class start + 1h, grouped by identical days. */
export function openingHours(schedule: any) {
  const S = scheduleForScript(schedule)
  const spans: Record<string, string[]> = {}
  for (let d = 0; d < 7; d++) {
    const list = S[d]
    if (!list.length) continue
    const key = `${hhmm(list[0][0])}|${hhmm(Math.min(23.99, list[list.length - 1][0] + 1))}`
    ;(spans[key] ||= []).push(DAY_NAMES[d])
  }
  return Object.entries(spans).map(([k, days]) => {
    const [opens, closes] = k.split('|')
    return {'@type': 'OpeningHoursSpecification', dayOfWeek: days.length === 1 ? days[0] : days, opens, closes}
  })
}

/** showRating: only where the Google rating badge is on the page (Home). Same Sanity numbers as the badge. */
export function business(s: any, schedule: any, siteUrl = '', roster: any[] = [], showRating = false) {
  return {
    '@type': ['SportsActivityLocation', 'LocalBusiness'],
    '@id': id(s, 'academy'),
    name: s.siteName,
    url: s.siteUrl,
    image: siteUrl ? `${siteUrl}/og-default.jpg` : undefined,
    logo: siteUrl ? `${siteUrl}/images/logo-black.svg` : undefined,
    hasMap: s.googleProfileUrl ? s.googleProfileUrl : s.mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}` : undefined,
    telephone: s.phoneDial ? `+${String(s.phoneDial).replace(/\D/g, '')}` : undefined,
    email: s.email,
    address: address(s),
    geo: s.location ? {'@type': 'GeoCoordinates', latitude: s.location.lat, longitude: s.location.lng} : undefined,
    foundingDate: s.foundedYear || undefined,
    founder: professorRef(s, roster),
    makesOffer: s.firstClassOffer
      ? {'@type': 'Offer', name: s.firstClassOffer, price: '0', priceCurrency: 'USD', url: `${baseUrl(s)}/visit-us`}
      : undefined,
    // Google's review guidelines say not to mark up ratings from other sites; added at the client's request.
    aggregateRating: showRating && s.googleRating && s.googleReviewCount
      ? {'@type': 'AggregateRating', ratingValue: s.googleRating, bestRating: 5, reviewCount: s.googleReviewCount}
      : undefined,
    areaServed: [...(s.towns || []).map((t: any) => t.name), 'Nassau County'],
    openingHoursSpecification: openingHours(schedule),
    knowsLanguage: s.languages?.length ? s.languages : undefined,
    sameAs: [s.googleProfileUrl, s.instagram, s.facebook, s.youtube].filter(Boolean),
  }
}

export const website = (s: any) => ({
  '@type': 'WebSite',
  '@id': id(s, 'website'),
  url: `${baseUrl(s)}/`,
  name: s.siteName,
  inLanguage: 'en-US',
  publisher: academyRef(s),
})

/** The page itself. `extra` (a page's pageLd) can set a narrower @type and its main subject. */
export const webPage = (s: any, {url, title, description}: {url?: string; title?: string; description?: string}, extra: any = {}) => ({
  '@type': 'WebPage',
  '@id': `${url}#webpage`,
  url,
  name: title,
  description: description || undefined,
  inLanguage: 'en-US',
  isPartOf: {'@id': id(s, 'website')},
  about: academyRef(s),
  ...extra,
})

/** "Ages 5-9" → audience with a minimum and maximum age */
export const ageAudience = (ages = '') => {
  const [min, max] = (ages.match(/\d+/g) || []).map(Number)
  return min === undefined ? undefined : {'@type': 'PeopleAudience', suggestedMinAge: min, suggestedMaxAge: max}
}

/** pageLd for a page with questions and answers */
export const faqPage = (faqs: any[] = []) => ({
  '@type': ['WebPage', 'FAQPage'],
  mainEntity: faqs.map((f) => ({'@type': 'Question', name: f.question, acceptedAnswer: {'@type': 'Answer', text: f.answer}})),
})

/** One JSON-LD block. "<" is escaped so CMS text can never close the script tag. */
export const graph = (nodes: any[]) =>
  JSON.stringify({'@context': 'https://schema.org', '@graph': nodes.filter(Boolean)}).replace(/</g, '\\u003c')
