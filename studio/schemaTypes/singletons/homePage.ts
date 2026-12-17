import { defineArrayMember, defineField, defineType } from "sanity";
import { BulkHelixImageArrayInput } from "../../components/BulkImageArrayInput";

export const homePage = defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",
  groups: [
    { name: "hero", title: "Hero & DNA Helix", default: true },
    { name: "promos", title: "Promo Banners (Options 1, 2 & 3)" },
    { name: "trustedBy", title: "Trusted By" },
    { name: "whatIsEmbs", title: "What is EMBS" },
    { name: "whatWeDo", title: "What We Do" },
    { name: "blackboard", title: "Blackboard CTA" },
  ],
  validation: (rule) =>
    rule.custom((doc) => {
      const record = doc as {
        headerPromo?: { enabled?: boolean };
        heroCornerPromo?: { enabled?: boolean };
        belowHeroPromo?: { enabled?: boolean };
      };
      const enabledCount = [
        record?.headerPromo?.enabled,
        record?.heroCornerPromo?.enabled,
        record?.belowHeroPromo?.enabled,
      ].filter(Boolean).length;
      if (enabledCount > 1) {
        return `${enabledCount} promo banner placements are enabled at the same time. Fine for side-by-side testing, though keeping one active in production is recommended.`;
      }
      return true;
    }).warning(),
  fields: [
    defineField({
      name: "heroTaglineLines",
      title: "Default hero top-right tagline (1–2 lines)",
      type: "array",
      group: "hero",
      description:
        "Shown in the top-right corner of the hero when Option 2 (Hero Corner Mini Spotlight) is disabled.",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(1).max(3),
    }),
    defineField({
      name: "heroHeadlinePrefix",
      title: "Hero headline line 1",
      type: "string",
      group: "hero",
      initialValue: "You make us",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroHeadlineEmphasis",
      title: "Hero headline italic emphasis",
      type: "string",
      group: "hero",
      initialValue: "who we are",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "helixNodeClickBehavior",
      title: "Hero DNA node click behavior",
      type: "string",
      group: "hero",
      description:
        "Choose what happens when a visitor clicks an expanded DNA helix photo node.",
      options: {
        list: [
          {
            title: "Open full-screen photo viewer (Lightbox)",
            value: "lightbox",
          },
          { title: "Navigate to moment route (Link)", value: "navigate" },
          { title: "Hover preview only (Not clickable)", value: "none" },
        ],
        layout: "radio",
      },
      initialValue: "lightbox",
    }),
    defineField({
      name: "helixMoments",
      title: "Interactive DNA helix photos",
      description:
        "Drop or upload multiple photos at once. Hover titles, tags, and routes are all optional.",
      type: "array",
      group: "hero",
      options: {
        layout: "grid",
      },
      components: {
        input: BulkHelixImageArrayInput,
      },
      of: [
        defineArrayMember({
          type: "object",
          name: "helixMoment",
          title: "Helix photo",
          fields: [
            defineField({
              name: "image",
              title: "Photo",
              type: "imageAsset",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title",
              title: "Hover title (optional)",
              type: "string",
              description:
                "Optional label shown at the bottom of the expanded circle and lightbox.",
            }),
            defineField({
              name: "tag",
              title: "Short tag (optional)",
              type: "string",
              description:
                "Optional small badge below the title (e.g. Events, Lab, Summit).",
            }),
            defineField({
              name: "route",
              title: "Target path (optional)",
              type: "string",
              description:
                'Used only when Hero DNA node click behavior is set to "Navigate". e.g. /events/cubes',
              hidden: ({ document }) =>
                document?.helixNodeClickBehavior !== "navigate",
            }),
          ],
          preview: {
            select: {
              title: "title",
              tag: "tag",
              filename: "image.asset.originalFilename",
              media: "image",
            },
            prepare({ title, tag, filename, media }) {
              return {
                title: title || filename || "Helix photo",
                subtitle: tag || (title ? undefined : "Photo only"),
                media,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "headerPromo",
      title: "Option 1 — Header Floating Announcement Pill",
      type: "promoBanner",
      group: "promos",
      description:
        "Dismissible floating dark-navy pill centered directly beneath the frosted navbar (can target Home only or all pages).",
    }),
    defineField({
      name: "heroCornerPromo",
      title: "Option 2 — Hero Top-Right Mini Spotlight",
      type: "promoBanner",
      group: "promos",
      description:
        "Replaces the default top-right hero tagline with a miniature purple-and-gold photographic spotlight card.",
    }),
    defineField({
      name: "belowHeroPromo",
      title: "Option 3 — Below-Hero Campaign Banner",
      type: "promoBanner",
      group: "promos",
      description:
        "Full-width purple-and-gold photographic campaign stage directly between the DNA Hero and Trusted By.",
    }),
    defineField({
      name: "trustedByEnabled",
      title: "Show Trusted By section",
      type: "boolean",
      group: "trustedBy",
      initialValue: true,
    }),
    defineField({
      name: "trustedByHeading",
      title: "Heading",
      type: "string",
      group: "trustedBy",
      initialValue: "Trusted by",
    }),
    defineField({
      name: "trustedByPartners",
      title: "Partner logos",
      type: "array",
      group: "trustedBy",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "partner" }],
        }),
      ],
    }),
    defineField({
      name: "whatIsEmbsEnabled",
      title: "Show What is EMBS accordion",
      type: "boolean",
      group: "whatIsEmbs",
      initialValue: true,
    }),
    defineField({
      name: "whatIsEmbsHeading",
      title: "Heading",
      type: "string",
      group: "whatIsEmbs",
      initialValue: "What is EMBS",
    }),
    defineField({
      name: "whatIsEmbsDefaultLetter",
      title: "Default expanded pillar letter",
      type: "string",
      group: "whatIsEmbs",
      initialValue: "S",
    }),
    defineField({
      name: "whatIsEmbsPillars",
      title: "Accordion pillars (4 items)",
      type: "array",
      group: "whatIsEmbs",
      of: [
        defineArrayMember({
          type: "object",
          name: "embsPillar",
          fields: [
            defineField({
              name: "letter",
              title: "Initial letter",
              type: "string",
              validation: (rule) => rule.required().max(2),
            }),
            defineField({
              name: "rest",
              title: "Rest of word",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "image",
              title: "Background photo",
              type: "imageAsset",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { letter: "letter", rest: "rest", media: "image" },
            prepare({ letter, rest, media }) {
              return { title: `${letter ?? ""}${rest ?? ""}`, media };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "whatWeDoEnabled",
      title: "Show What We Do wire polaroids",
      type: "boolean",
      group: "whatWeDo",
      initialValue: true,
    }),
    defineField({
      name: "whatWeDoHeading",
      title: "Heading",
      type: "string",
      group: "whatWeDo",
      initialValue: "What we do",
    }),
    defineField({
      name: "whatWeDoCards",
      title: "Hanging polaroid cards",
      type: "array",
      group: "whatWeDo",
      of: [
        defineArrayMember({
          type: "object",
          name: "wireCard",
          fields: [
            defineField({
              name: "caption",
              title: "Handwritten caption",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "route",
              title: "Target path",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "image",
              title: "Photograph",
              type: "imageAsset",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "caption", subtitle: "route", media: "image" },
          },
        }),
      ],
    }),
    defineField({
      name: "blackboardEnabled",
      title: "Show Blackboard join section",
      type: "boolean",
      group: "blackboard",
      initialValue: true,
    }),
    defineField({
      name: "blackboardStickyNotes",
      title: "Left sticky notes (up to 2)",
      type: "array",
      group: "blackboard",
      validation: (rule) => rule.max(2),
      of: [
        defineArrayMember({
          type: "object",
          name: "stickyNote",
          fields: [
            defineField({
              name: "lines",
              title: "Short lines (1–2 lines)",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              validation: (rule) => rule.required().min(1).max(2),
            }),
            defineField({
              name: "tone",
              title: "Paper color",
              type: "string",
              options: {
                list: [
                  { title: "Yellow", value: "yellow" },
                  { title: "Lilac", value: "lilac" },
                ],
                layout: "radio",
              },
              initialValue: "yellow",
            }),
          ],
          preview: {
            select: { lines: "lines", tone: "tone" },
            prepare({ lines, tone }) {
              return {
                title: Array.isArray(lines) ? lines.join(" / ") : "Sticky note",
                subtitle: tone,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "blackboardBeforeImage",
      title: "Before-wipe blackboard image (equations)",
      type: "imageAsset",
      group: "blackboard",
    }),
    defineField({
      name: "blackboardAfterImage",
      title: "Revealed blackboard image (Join EMBS!)",
      type: "imageAsset",
      group: "blackboard",
    }),
    defineField({
      name: "blackboardActions",
      title: "Blackboard action buttons",
      type: "array",
      group: "blackboard",
      of: [
        defineArrayMember({
          type: "object",
          name: "blackboardAction",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "URL or path",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "external",
              title: "Open in new tab",
              type: "boolean",
              initialValue: false,
            }),
            defineField({
              name: "primary",
              title: "Primary purple button",
              type: "boolean",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "href" },
          },
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Home Page" };
    },
  },
});
