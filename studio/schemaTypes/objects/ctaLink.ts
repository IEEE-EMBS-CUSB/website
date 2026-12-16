import { defineField, defineType } from "sanity";

export const ctaLink = defineType({
  name: "ctaLink",
  title: "Link / Action",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: "href",
      title: "URL or path",
      type: "string",
      description:
        "Use an internal path (e.g. /committees, /events/cubes, /join) or full https:// URL.",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!value) return true;
          if (
            value.startsWith("/") ||
            value.startsWith("https://") ||
            value.startsWith("http://") ||
            value.startsWith("mailto:")
          ) {
            return true;
          }
          return "Enter a relative path starting with '/' or a full URL (https:// or mailto:).";
        }),
    }),
    defineField({
      name: "external",
      title: "Open in new tab",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "href" },
  },
});
