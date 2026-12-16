import { defineField, defineType } from "sanity";

export const recruitmentConfig = defineType({
  name: "recruitmentConfig",
  title: "Recruitment Routing (/join)",
  type: "object",
  description:
    "Controls what happens when visitors open /join or click recruitment CTAs across the website.",
  fields: [
    defineField({
      name: "isOpen",
      title: "Recruitment currently open",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "cycleLabel",
      title: "Active cycle label",
      type: "string",
      description: "e.g. Members Recruitment, Heads Recruitment, or Workshops.",
      hidden: ({ parent }) => !parent?.isOpen,
    }),
    defineField({
      name: "ctaLabel",
      title: "Button label across site",
      type: "string",
      initialValue: "Join the chapter",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "activeFormUrl",
      title: "Active recruitment form URL",
      type: "url",
      description:
        "When recruitment is open, /join immediately redirects visitors to this form URL.",
      hidden: ({ parent }) => !parent?.isOpen,
      validation: (rule) =>
        rule.custom((val, ctx) => {
          const parent = ctx.parent as { isOpen?: boolean } | undefined;
          if (parent?.isOpen && !val) {
            return "Provide the active recruitment form URL while recruitment is open.";
          }
          return true;
        }),
    }),
    defineField({
      name: "closedHeading",
      title: "Closed-state heading",
      type: "string",
      initialValue: "Recruitment is currently closed",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "closedMessage",
      title: "Closed-state message",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "secondaryHref",
      title: "Closed-state primary link path",
      type: "string",
      initialValue: "/committees",
    }),
    defineField({
      name: "secondaryLabel",
      title: "Closed-state primary link label",
      type: "string",
      initialValue: "Explore committees",
    }),
  ],
});
