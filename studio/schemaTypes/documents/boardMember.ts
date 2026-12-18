import { defineField, defineType } from "sanity";

export const boardMember = defineType({
  name: "boardMember",
  title: "Board Member",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Full name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Board title / role",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bio",
      title: "Short bio (optional)",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(260),
    }),
    defineField({
      name: "accent",
      title: "Role accent color",
      type: "string",
      options: {
        list: [
          { title: "Gold (Executive Chair / Vice Chair)", value: "gold" },
          { title: "Teal (Technical Director)", value: "teal" },
          { title: "Lilac (Creative Director)", value: "lilac" },
          { title: "Sky Blue (Operations / Finance)", value: "sky" },
          { title: "Emerald (Advisor)", value: "emerald" },
          { title: "Rose (Honorary Board)", value: "rose" },
        ],
        layout: "radio",
      },
      initialValue: "teal",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Portrait photograph",
      type: "imageAsset",
      description:
        "Use the hotspot circle to keep the member's face centered in square crops.",
    }),
    defineField({
      name: "linkedinUrl",
      title: "LinkedIn profile URL",
      type: "url",
    }),
    defineField({
      name: "email",
      title: "Public chapter email (optional)",
      type: "string",
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "role", media: "photo" },
  },
});
