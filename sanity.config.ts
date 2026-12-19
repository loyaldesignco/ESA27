import {defineConfig} from 'sanity'
import {structureTool, type StructureBuilder} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {media} from 'sanity-plugin-media'
import {schemaTypes, SINGLETONS} from './schemas'

// Works both inside Astro (import.meta.env) and in the Sanity CLI (process.env)
const env = (k: string): string | undefined =>
  (import.meta as any).env?.[k] ?? (typeof process !== 'undefined' ? process.env?.[k] : undefined)
// The hosted Studio is built by the Sanity CLI, which only exposes SANITY_STUDIO_* variables to the
// browser, so the project ID falls back to ESA 2027's own (it is public, not a secret).
const projectId = env('PUBLIC_SANITY_PROJECT_ID') || env('SANITY_STUDIO_PROJECT_ID') || '32uvoe9x'
const dataset = env('PUBLIC_SANITY_DATASET') || 'production'

const PAGES: [string, string][] = [
  ['homePage', 'Home'],
  ['adultPage', 'Adult classes'],
  ['kidsPage', 'Kids classes'],
  ['schedulePage', 'Schedule'],
  ['historyPage', 'History'],
  ['instructorsPage', 'Instructors'],
  ['blackBeltsPage', 'Black belts'],
  ['visitPage', 'Visit us'],
  ['waiverPage', 'Waiver'],
]

const one = (S: StructureBuilder, id: string, title: string) =>
  S.listItem().title(title).id(id).child(S.document().schemaType(id).documentId(id).title(title))

/** Newest-first list of form submissions (saved privately by the forms service), optionally filtered. */
const submissions = (S: StructureBuilder, title: string, where: string | null) =>
  S.listItem()
    .title(title)
    .id(`submissions-${title.toLowerCase().replace(/\W+/g, '-')}`)
    .child(
      S.documentList()
        .title(title)
        .schemaType('formSubmission')
        .filter(`_type == "formSubmission"${where ? ` && ${where}` : ''}`)
        .defaultOrdering([{field: 'submittedAt', direction: 'desc'}]),
    )

export default defineConfig({
  name: 'esa',
  title: 'Emerson Souza BJJ',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Pages')
              .child(S.list().title('Pages').items(PAGES.map(([id, t]) => one(S, id, t)))),
            one(S, 'classSchedule', 'Class schedule'),
            S.documentTypeListItem('blackBelt').title('Black belts'),
            S.divider(),
            S.listItem()
              .title('Form submissions')
              .id('formSubmissions')
              .child(
                S.list()
                  .title('Form submissions')
                  .items([
                    submissions(S, 'New', 'status == "new"'),
                    submissions(S, 'Waivers', 'fields[0].value == "Signed waiver"'),
                    submissions(S, 'Free class requests', 'fields[0].value == "Free class request"'),
                    submissions(S, 'Replied', 'status == "replied"'),
                    submissions(S, 'Archived', 'status == "archived"'),
                    S.divider(),
                    submissions(S, 'All', null),
                  ]),
              ),
            S.divider(),
            one(S, 'siteSettings', 'Site settings'),
          ]),
    }),
    // Media tab: browse, search, tag and bulk-edit every image
    media(),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    // Pages and settings exist exactly once — hide them from "Create new"
    templates: (templates) => templates.filter(({schemaType}) => !SINGLETONS.includes(schemaType) && schemaType !== 'formSubmission'),
  },
  document: {
    actions: (input, {schemaType}) =>
      SINGLETONS.includes(schemaType)
        ? input.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : schemaType === 'formSubmission'
          ? input.filter(({action}) => action !== 'duplicate')
          : input,
  },
})
