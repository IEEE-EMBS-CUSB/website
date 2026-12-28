import { defineArrayMember, defineField, defineType } from "sanity";
import { BulkGalleryImageArrayInput } from "../../components/BulkImageArrayInput";

function sectionNavFields(defaultShowInNav: boolean) {
  return [
    defineField({
      name: "showInNav",
      title: "Show in event header navigation",
      type: "boolean",
      initialValue: defaultShowInNav,
    }),
    defineField({
      name: "navLabel",
      title: "Header navigation label (optional)",
      type: "string",
      description:
        "Short label for the floating event header. Leave blank to use the default section name.",
      hidden: ({ parent }) => parent?.showInNav === false,
      validation: (rule) => rule.max(32),
    }),
  ];
}

export const overviewBlock = defineType({
  name: "overviewBlock",
  title: "Overview / Event Recap",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Section heading",
      type: "string",
      initialValue: "About this event",
      description: 'e.g. "About this event" or "Event recap".',
    }),
    defineField({
      name: "paragraphs",
      title: "Story paragraphs",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "showHighlights",
      title: "Show highlights list",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "highlightsHeading",
      title: "Highlights heading",
      type: "string",
      initialValue: "Highlights",
      hidden: ({ parent }) => !parent?.showHighlights,
    }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      hidden: ({ parent }) => !parent?.showHighlights,
      of: [
        defineArrayMember({
          type: "object",
          name: "eventHighlight",
          fields: [
            defineField({
              name: "title",
              title: "Title",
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
          ],
          preview: { select: { title: "title", subtitle: "description" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", paragraphs: "paragraphs" },
    prepare({ title, paragraphs }) {
      const count = Array.isArray(paragraphs) ? paragraphs.length : 0;
      return {
        title: title || "Overview",
        subtitle: `Overview · ${count} paragraph${count === 1 ? "" : "s"}`,
      };
    },
  },
});

export const galleryBlock = defineType({
  name: "galleryBlock",
  title: "Event Gallery",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Event gallery",
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
    }),
    defineField({
      name: "photos",
      title: "Photographs",
      description:
        "Drop or upload multiple event photos at once. Captions and alt text are optional.",
      type: "array",
      options: {
        layout: "grid",
      },
      components: {
        input: BulkGalleryImageArrayInput,
      },
      of: [defineArrayMember({ type: "imageAsset" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "heading", photos: "photos" },
    prepare({ title, photos }) {
      const count = Array.isArray(photos) ? photos.length : 0;
      return {
        title: title || "Event gallery",
        subtitle: `Gallery · ${count} photo${count === 1 ? "" : "s"}`,
      };
    },
  },
});

export const agendaBlock = defineType({
  name: "agendaBlock",
  title: "Agenda / Schedule",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Agenda",
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      initialValue: "Session times are listed in Cairo local time.",
    }),
    defineField({
      name: "items",
      title: "Agenda items",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "agendaItem",
          fields: [
            defineField({
              name: "time",
              title: "Time",
              type: "string",
              description: 'e.g. "10:00 AM"',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "duration",
              title: "Duration",
              type: "string",
              description: 'Optional, e.g. "60 min"',
            }),
            defineField({
              name: "title",
              title: "Session title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "track",
              title: "Track name",
              type: "string",
              description:
                "When 2 or more tracks exist, track filter tabs appear automatically.",
            }),
            defineField({
              name: "speaker",
              title: "Speaker or team",
              type: "string",
            }),
            defineField({
              name: "location",
              title: "Room or hall",
              type: "string",
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: { title: "title", time: "time", track: "track" },
            prepare({ title, time, track }) {
              return {
                title,
                subtitle: [time, track].filter(Boolean).join(" · "),
              };
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", items: "items" },
    prepare({ title, items }) {
      const count = Array.isArray(items) ? items.length : 0;
      return {
        title: title || "Agenda",
        subtitle: `Agenda · ${count} session${count === 1 ? "" : "s"}`,
      };
    },
  },
});

export const sessionsBlock = defineType({
  name: "sessionsBlock",
  title: "Bookable Portal Sessions (EMBS-PLATFORM)",
  type: "object",
  description:
    "Automatically fetches live session slots from EMBS-PLATFORM when this event's 'Event registration URL' (in the Registration tab) points to events.embs.ieeecusb.org or portal.embs.ieeecusb.org.",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Sessions & Workshops",
    }),
    defineField({
      name: "openSubtitle",
      title: "Subtitle when booking is open",
      type: "string",
      initialValue:
        "Reserve individual workshop or clinic seats after completing event registration.",
    }),
    defineField({
      name: "closedSubtitle",
      title: "Subtitle when booking is closed",
      type: "string",
      initialValue: "Session booking is currently closed.",
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare({ title }) {
      return {
        title: title || "Sessions & Workshops",
        subtitle: "Live bookable sessions from EMBS-PLATFORM",
      };
    },
  },
});

export const speakersBlock = defineType({
  name: "speakersBlock",
  title: "Featured Speakers",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Featured speakers",
    }),
    defineField({
      name: "speakers",
      title: "Speakers",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "eventSpeaker",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title",
              title: "Role / Title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "organization",
              title: "Organization",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "photo",
              title: "Optional portrait",
              type: "imageAsset",
            }),
            defineField({
              name: "linkedinUrl",
              title: "Optional LinkedIn URL",
              type: "url",
            }),
          ],
          preview: {
            select: { title: "name", subtitle: "organization", media: "photo" },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", speakers: "speakers" },
    prepare({ title, speakers }) {
      const count = Array.isArray(speakers) ? speakers.length : 0;
      return {
        title: title || "Featured speakers",
        subtitle: `Speakers · ${count}`,
      };
    },
  },
});

export const sponsorsBlock = defineType({
  name: "sponsorsBlock",
  title: "Sponsors & Partners",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Sponsors & Partners",
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      initialValue:
        "Academic institutions and industry partners supporting this event.",
    }),
    defineField({
      name: "sponsors",
      title: "Sponsors",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "eventSponsorRef",
          fields: [
            defineField({
              name: "partner",
              title: "Partner / Sponsor",
              type: "reference",
              to: [{ type: "partner" }],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "tier",
              title: "Tier label",
              type: "string",
              description:
                'e.g. "Academic Partner", "Gold Sponsor", "Host Institution"',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "partner.name",
              subtitle: "tier",
              media: "partner.logo",
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", sponsors: "sponsors" },
    prepare({ title, sponsors }) {
      const count = Array.isArray(sponsors) ? sponsors.length : 0;
      return {
        title: title || "Sponsors & Partners",
        subtitle: `Sponsors · ${count}`,
      };
    },
  },
});

export const faqBlock = defineType({
  name: "faqBlock",
  title: "Frequently Asked Questions",
  type: "object",
  fields: [
    ...sectionNavFields(true),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      initialValue: "Frequently asked questions",
    }),
    defineField({
      name: "items",
      title: "Questions",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "faqItem",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", items: "items" },
    prepare({ title, items }) {
      const count = Array.isArray(items) ? items.length : 0;
      return {
        title: title || "Frequently asked questions",
        subtitle: `FAQ · ${count} item${count === 1 ? "" : "s"}`,
      };
    },
  },
});

export const ctaBlock = defineType({
  name: "ctaBlock",
  title: "Call-to-Action Banner",
  type: "object",
  fields: [
    ...sectionNavFields(false),
    defineField({
      name: "banner",
      title: "Banner settings",
      type: "ctaBanner",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "banner.heading" },
    prepare({ title }) {
      return { title: title || "CTA Banner", subtitle: "Call-to-Action" };
    },
  },
});

export const EVENT_BLOCK_TYPES = [
  overviewBlock,
  galleryBlock,
  agendaBlock,
  sessionsBlock,
  speakersBlock,
  sponsorsBlock,
  faqBlock,
  ctaBlock,
];
