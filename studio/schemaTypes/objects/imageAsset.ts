import { defineField, defineType } from "sanity";

export const imageAsset = defineType({
  name: "imageAsset",
  title: "Image",
  type: "image",
  options: {
    hotspot: true,
  },
  fields: [
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      description:
        "Describe what is visible in the photograph for accessibility and SEO.",
      validation: (rule) => rule.required().min(3).max(240),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      description: "Optional short caption (used in galleries).",
    }),
  ],
});
