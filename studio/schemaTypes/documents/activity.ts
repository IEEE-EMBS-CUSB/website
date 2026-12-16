import { defineArrayMember, defineField, defineType } from "sanity";

export const activity = defineType({
  name: "activity",
  title: "Activity Showcase",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description:
        'Timeless chapter activity title, e.g. "Committee Workshops", "Hackathons", "Projects".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "highlights",
      title: "Key highlights",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "image",
      title: "Photograph",
      type: "imageAsset",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "summary", media: "image" },
  },
});
