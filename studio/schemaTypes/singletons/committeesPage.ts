import { defineArrayMember, defineField, defineType } from "sanity";

export const committeesPage = defineType({
  name: "committeesPage",
  title: "Committees Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Page title",
      type: "string",
      initialValue: "Committees",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Introductory subtitle",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "banner",
      title: "Optional full-bleed hero banner",
      type: "pageBanner",
    }),
    defineField({
      name: "tracks",
      title: "Committee tracks (ordered)",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "committeeTrack" }],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "bottomCta",
      title: "Closing call-to-action banner",
      type: "ctaBanner",
    }),
  ],
  preview: {
    prepare() {
      return { title: "Committees Page" };
    },
  },
});
