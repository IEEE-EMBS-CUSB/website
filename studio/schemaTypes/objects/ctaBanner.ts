import { defineField, defineType } from "sanity";

export const ctaBanner = defineType({
  name: "ctaBanner",
  title: "Call-to-Action Banner",
  type: "object",
  fields: [
    defineField({
      name: "enabled",
      title: "Show this section",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "surface",
      title: "Background surface",
      type: "string",
      options: {
        list: [
          { title: "Soft paper", value: "paper" },
          { title: "White", value: "white" },
        ],
        layout: "radio",
      },
      initialValue: "paper",
    }),
    defineField({
      name: "logo",
      title: "Optional emblem / logo",
      type: "imageAsset",
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      validation: (rule) =>
        rule.custom((val, ctx) => {
          const parent = ctx.parent as { enabled?: boolean } | undefined;
          if (parent?.enabled && !val) return "Heading is required when enabled.";
          return true;
        }),
    }),
    defineField({
      name: "body",
      title: "Supporting text",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "primaryAction",
      title: "Primary button",
      type: "ctaLink",
    }),
    defineField({
      name: "secondaryAction",
      title: "Optional secondary button",
      type: "ctaLink",
    }),
  ],
});
