import { defineArrayMember, defineField, defineType } from "sanity";

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact Page",
  type: "document",
  description:
    "Manages public contact copy, topics, and campus details. Visitor form submissions are forwarded privately to EMBS-PLATFORM and are never stored in Sanity.",
  fields: [
    defineField({
      name: "title",
      title: "Page title",
      type: "string",
      initialValue: "Contact",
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
      name: "formHeading",
      title: "Form heading",
      type: "string",
      initialValue: "Send a message",
    }),
    defineField({
      name: "formSubtitle",
      title: "Form subtitle",
      type: "string",
    }),
    defineField({
      name: "inquiryTopics",
      title: "Selectable inquiry topics",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "directContactHeading",
      title: "Sidebar direct-contact heading",
      type: "string",
      initialValue: "Direct contact",
    }),
    defineField({
      name: "directContactBody",
      title: "Sidebar direct-contact description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "primaryEmailOverride",
      title: "Override contact email (optional)",
      type: "string",
      description:
        "Leave empty to inherit the primary email configured in Site Settings.",
    }),
    defineField({
      name: "campusLocation",
      title: "Campus location heading",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "campusDetail",
      title: "Campus address detail",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "socialsHeading",
      title: "Socials list heading",
      type: "string",
      initialValue: "Follow the chapter",
    }),
    defineField({
      name: "contactSocials",
      title: "Social channels shown on Contact (optional override)",
      type: "array",
      description:
        "Leave empty to inherit channels enabled for Contact in Site Settings → Official Socials. Add items here to choose a custom set or order specifically for the Contact page.",
      of: [defineArrayMember({ type: "socialChannel" })],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Contact Page" };
    },
  },
});
