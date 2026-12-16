import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { defineLocations, presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { schemaTypes, SINGLETON_TYPES } from "./schemaTypes";
import { structure } from "./structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "1w7c1fvd";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";
const previewOrigin =
  process.env.SANITY_STUDIO_PREVIEW_URL || "https://ieee-embs-cusb.vercel.app";

const SINGLETON_ALLOWED_ACTIONS = new Set([
  "publish",
  "discardChanges",
  "restore",
]);

export default defineConfig({
  name: "default",
  title: "IEEE EMBS Cairo University",
  projectId,
  dataset,
  plugins: [
    structureTool({ structure }),
    presentationTool({
      previewUrl: {
        initial: previewOrigin,
        previewMode: {
          enable: "/api/draft-mode/enable",
          disable: "/api/draft-mode/disable",
        },
      },
      allowOrigins: [
        "https://ieee-embs-cusb.vercel.app",
        "https://embs.ieeecusb.org",
        "http://localhost:3000",
      ],
      resolve: {
        locations: {
          homePage: defineLocations({
            locations: [{ title: "Home", href: "/" }],
          }),
          aboutPage: defineLocations({
            locations: [{ title: "About", href: "/about" }],
          }),
          committeesPage: defineLocations({
            locations: [{ title: "Committees", href: "/committees" }],
          }),
          committeeTrack: defineLocations({
            locations: [{ title: "Committees", href: "/committees" }],
          }),
          committee: defineLocations({
            locations: [{ title: "Committees", href: "/committees" }],
          }),
          eventsPage: defineLocations({
            locations: [{ title: "Events", href: "/events" }],
          }),
          event: defineLocations({
            select: { title: "title", slug: "slug.current" },
            resolve: (doc) => ({
              locations: [
                ...(doc?.slug
                  ? [
                      {
                        title: doc.title || "Event detail",
                        href: `/events/${doc.slug}`,
                      },
                    ]
                  : []),
                { title: "All events", href: "/events" },
              ],
            }),
          }),
          activitiesPage: defineLocations({
            locations: [{ title: "Activities", href: "/activities" }],
          }),
          activity: defineLocations({
            locations: [{ title: "Activities", href: "/activities" }],
          }),
          contactPage: defineLocations({
            locations: [{ title: "Contact", href: "/contact" }],
          }),
          boardMember: defineLocations({
            locations: [{ title: "About (Board)", href: "/about" }],
          }),
          siteSettings: defineLocations({
            locations: [
              { title: "Home", href: "/" },
              { title: "Recruitment (/join)", href: "/join" },
              { title: "Contact", href: "/contact" },
            ],
          }),
        },
      },
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) =>
            action ? SINGLETON_ALLOWED_ACTIONS.has(action) : false
          )
        : input,
  },
});
