import { defineArrayMember, defineField, defineType } from "sanity";

export const committeeTrack = defineType({
  name: "committeeTrack",
  title: "Committee Track",
  type: "document",
  fields: [
    defineField({
      name: "label",
      title: "Track name",
      type: "string",
      description: 'e.g. "Technical", "Creative", "Operations"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Anchor slug",
      type: "slug",
      options: { source: "label", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Track summary",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "accentTone",
      title: "Section accent tint & color",
      type: "string",
      options: {
        list: [
          { title: "Teal", value: "teal" },
          { title: "EMBS Purple", value: "purple" },
          { title: "IEEE Blue", value: "blue" },
          { title: "Brand Gold", value: "gold" },
        ],
        layout: "radio",
      },
      initialValue: "teal",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "committees",
      title: "Committees in this track (ordered)",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "committee" }],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "description" },
  },
});
