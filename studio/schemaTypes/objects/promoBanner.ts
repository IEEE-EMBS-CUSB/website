import { defineField, defineType } from "sanity";

export const promoBanner = defineType({
  name: "promoBanner",
  title: "Promotional Announcement Banner",
  type: "object",
  description:
    "Shared announcement object used by the Header floating pill, Hero top-right mini spotlight, and Below-Hero campaign banner.",
  fields: [
    defineField({
      name: "enabled",
      title: "Enabled",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "scope",
      title: "Visibility scope (Header pill only)",
      type: "string",
      options: {
        list: [
          { title: "Home page only", value: "home-only" },
          { title: "All pages (sitewide)", value: "sitewide" },
        ],
        layout: "radio",
      },
      initialValue: "home-only",
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "title",
      title: "Headline",
      type: "string",
      hidden: ({ parent }) => !parent?.enabled,
      validation: (rule) =>
        rule.custom((val, ctx) => {
          const parent = ctx.parent as { enabled?: boolean } | undefined;
          if (parent?.enabled && !val) return "Headline is required when enabled.";
          return true;
        }),
    }),
    defineField({
      name: "description",
      title: "Short description (used in Hero mini spotlight & Below-Hero banner)",
      type: "text",
      rows: 2,
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "ctaLabel",
      title: "Button label",
      type: "string",
      hidden: ({ parent }) => !parent?.enabled,
      validation: (rule) =>
        rule.custom((val, ctx) => {
          const parent = ctx.parent as { enabled?: boolean } | undefined;
          if (parent?.enabled && !val)
            return "Button label is required when enabled.";
          return true;
        }),
    }),
    defineField({
      name: "ctaHref",
      title: "Destination URL or path",
      type: "string",
      description:
        "Point to /join for active recruitment, /events/<slug> for an event, or an external https:// URL.",
      hidden: ({ parent }) => !parent?.enabled,
      validation: (rule) =>
        rule.custom((val, ctx) => {
          const parent = ctx.parent as { enabled?: boolean } | undefined;
          if (parent?.enabled && !val)
            return "Destination URL is required when enabled.";
          return true;
        }),
    }),
    defineField({
      name: "external",
      title: "Open in new tab",
      type: "boolean",
      initialValue: false,
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "image",
      title: "Background photograph (Hero mini spotlight & Below-Hero banner)",
      type: "imageAsset",
      hidden: ({ parent }) => !parent?.enabled,
    }),
  ],
});
