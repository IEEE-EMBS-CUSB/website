import { defineArrayMember, defineField, defineType } from "sanity";

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  groups: [
    { name: "hero", title: "Hero & Banner", default: true },
    { name: "story", title: "Story, Mission & Vision" },
    { name: "board", title: "Executive Board" },
    { name: "follow", title: "Follow Us" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Page title (used when banner is disabled)",
      type: "string",
      group: "hero",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Page subtitle (used when banner is disabled)",
      type: "text",
      rows: 2,
      group: "hero",
    }),
    defineField({
      name: "banner",
      title: "Optional full-bleed hero banner",
      type: "pageBanner",
      group: "hero",
    }),
    defineField({
      name: "storyPullHeading",
      title: "Story left pull-heading",
      type: "string",
      group: "story",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "affiliationLabel",
      title: "Institutional affiliation caption",
      type: "string",
      group: "story",
    }),
    defineField({
      name: "storyParagraphs",
      title: "Chapter story paragraphs",
      type: "array",
      group: "story",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "institutionalRoots",
      title: "Institutional partner logos",
      type: "array",
      group: "story",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "partner" }],
        }),
      ],
    }),
    defineField({
      name: "missionHeading",
      title: "Mission heading",
      type: "string",
      group: "story",
      initialValue: "Our Mission",
    }),
    defineField({
      name: "missionBody",
      title: "Mission statement",
      type: "text",
      rows: 3,
      group: "story",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "visionHeading",
      title: "Vision heading",
      type: "string",
      group: "story",
      initialValue: "Our Vision",
    }),
    defineField({
      name: "visionBody",
      title: "Vision statement",
      type: "text",
      rows: 3,
      group: "story",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "boardEnabled",
      title: "Show executive board section",
      type: "boolean",
      group: "board",
      initialValue: true,
    }),
    defineField({
      name: "boardHeading",
      title: "Board section heading",
      type: "string",
      group: "board",
      description: 'e.g. "Season 26/27 board"',
    }),
    defineField({
      name: "boardSubtitle",
      title: "Board section subtitle",
      type: "text",
      rows: 2,
      group: "board",
    }),
    defineField({
      name: "boardCta",
      title: "Optional board header CTA",
      type: "ctaLink",
      group: "board",
    }),
    defineField({
      name: "advisorHeading",
      title: "Advisor area heading",
      type: "string",
      group: "board",
      initialValue: "Chapter Advisor",
    }),
    defineField({
      name: "advisors",
      title: "Chapter advisor(s) — shown above the executive board",
      type: "array",
      group: "board",
      description:
        "Displayed in a dedicated highlight band above the executive board.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "boardMember" }],
        }),
      ],
    }),
    defineField({
      name: "boardMembers",
      title: "Executive board members (ordered)",
      type: "array",
      group: "board",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "boardMember" }],
        }),
      ],
    }),
    defineField({
      name: "honoraryBoardHeading",
      title: "Honorary board heading",
      type: "string",
      group: "board",
      initialValue: "Honorary Board",
    }),
    defineField({
      name: "honoraryBoardMembers",
      title: "Honorary board members — shown below the executive board",
      type: "array",
      group: "board",
      description:
        "Displayed in a dedicated section below the executive board.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "boardMember" }],
        }),
      ],
    }),
    defineField({
      name: "followEnabled",
      title: "Show Follow us socials section",
      type: "boolean",
      group: "follow",
      initialValue: true,
    }),
    defineField({
      name: "followHeading",
      title: "Follow section heading",
      type: "string",
      group: "follow",
      initialValue: "Follow us",
    }),
    defineField({
      name: "followSubtitle",
      title: "Follow section subtitle",
      type: "text",
      rows: 2,
      group: "follow",
    }),
    defineField({
      name: "followSocials",
      title: "Social channels shown on About (optional override)",
      type: "array",
      group: "follow",
      description:
        "Leave empty to inherit channels enabled for About in Site Settings → Official Socials. Add items here to choose a custom set or order specifically for the About page.",
      of: [defineArrayMember({ type: "socialChannel" })],
    }),
  ],
  preview: {
    prepare() {
      return { title: "About Page" };
    },
  },
});
