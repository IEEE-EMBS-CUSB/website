import { defineArrayMember, defineField, defineType } from "sanity";

export const activitiesPage = defineType({
  name: "activitiesPage",
  title: "Activities Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Page title",
      type: "string",
      initialValue: "Activities",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Page subtitle",
      type: "text",
      rows: 2,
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
      name: "activities",
      title: "Activities showcase (ordered)",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "activity" }],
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
      return { title: "Activities Page" };
    },
  },
});
