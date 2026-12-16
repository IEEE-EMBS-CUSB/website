import { defineField, defineType } from "sanity";

export const socialChannel = defineType({
  name: "socialChannel",
  title: "Social Channel",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      title: "Platform",
      type: "string",
      options: {
        list: [
          { title: "LinkedIn", value: "LinkedIn" },
          { title: "Instagram", value: "Instagram" },
          { title: "YouTube", value: "YouTube" },
          { title: "Facebook", value: "Facebook" },
          { title: "X (Twitter)", value: "X" },
          { title: "TikTok", value: "TikTok" },
          { title: "GitHub", value: "GitHub" },
          { title: "Discord", value: "Discord" },
          { title: "Linktree", value: "Linktree" },
          { title: "Member Portal", value: "Member Portal" },
          { title: "Website", value: "Website" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "handle",
      title: "Display handle",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "URL",
      type: "url",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "showOnAbout",
      title: "Show in About → Follow us",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showOnContact",
      title: "Show on Contact page",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "platform", subtitle: "handle" },
  },
});
