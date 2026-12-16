import { defineField, defineType } from "sanity";

export const partner = defineType({
  name: "partner",
  title: "Partner / Sponsor",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Organization name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "imageAsset",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "Website URL (optional)",
      type: "url",
    }),
    defineField({
      name: "square",
      title: "Square logo framing",
      type: "boolean",
      description:
        "Enable for square logos so the Trusted By marquee sizes them cleanly.",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "href", media: "logo" },
  },
});
