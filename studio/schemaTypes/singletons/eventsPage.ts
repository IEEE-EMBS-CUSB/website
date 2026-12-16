import { defineField, defineType } from "sanity";

export const eventsPage = defineType({
  name: "eventsPage",
  title: "Events Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Fallback page title (when no event is ongoing)",
      type: "string",
      initialValue: "Events",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Fallback subtitle (when no event is ongoing)",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      initialValue: "Events",
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "featuredOngoingEvent",
      title: "Override featured ongoing banner event (optional)",
      type: "reference",
      to: [{ type: "event" }],
      description:
        'Leave empty to automatically feature the newest event with status "Ongoing". If no event is ongoing, the standard light header is shown.',
    }),
    defineField({
      name: "listHeading",
      title: "Event list section heading",
      type: "string",
      initialValue: "Chapter events",
    }),
    defineField({
      name: "listSubtitle",
      title: "Event list section subtitle",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "showStatusFilters",
      title: "Show All / Ongoing / Upcoming / Past filter tabs",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "bottomCta",
      title: "Closing partner/speaker call-to-action",
      type: "ctaBanner",
    }),
  ],
  preview: {
    prepare() {
      return { title: "Events Page" };
    },
  },
});
