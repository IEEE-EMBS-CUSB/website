import { defineField, defineType } from "sanity";

export const committee = defineType({
  name: "committee",
  title: "Committee",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Committee name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Anchor slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "lead",
      title: "Bold lead sentence",
      type: "string",
      validation: (rule) => rule.required().max(180),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      title: "Photograph",
      type: "imageAsset",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "lead", media: "image" },
  },
});
