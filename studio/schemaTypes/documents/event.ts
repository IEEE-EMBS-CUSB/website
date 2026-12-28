import { defineArrayMember, defineField, defineType } from "sanity";
import { ColorPickerInput } from "../../components/ColorPickerInput";

export const eventDocument = defineType({
  name: "event",
  title: "Event",
  type: "document",
  groups: [
    { name: "basics", title: "Basics & Logistics", default: true },
    { name: "branding", title: "Hero & Branding" },
    { name: "header", title: "Header & Navigation" },
    { name: "sections", title: "Page Builder Sections" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Event title",
      type: "string",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL slug (/events/<slug>)",
      type: "slug",
      group: "basics",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      title: "Event status",
      type: "string",
      group: "basics",
      description:
        'Setting an event to "Ongoing" promotes it into the top hero banner on /events.',
      options: {
        list: [
          { title: "Ongoing (featured on /events banner)", value: "ongoing" },
          { title: "Upcoming", value: "upcoming" },
          { title: "Past / Archive", value: "past" },
        ],
        layout: "radio",
      },
      initialValue: "upcoming",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "startDate",
      title: "Start date (for sorting)",
      type: "date",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "format",
      title: "Event format label",
      type: "string",
      group: "basics",
      description: 'e.g. "Flagship Summit", "Clinical Talk", "Exhibition".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Hero tagline",
      type: "text",
      rows: 2,
      group: "basics",
      validation: (rule) => rule.required().max(220),
    }),
    defineField({
      name: "summary",
      title: "List & SEO summary",
      type: "text",
      rows: 3,
      group: "basics",
      validation: (rule) => rule.required().max(320),
    }),
    defineField({
      name: "dateLabel",
      title: "Display date",
      type: "string",
      group: "basics",
      description: 'e.g. "Mar 14, 2027"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "timeLabel",
      title: "Display schedule",
      type: "string",
      group: "basics",
      description: 'e.g. "10:00 AM - 6:30 PM (Cairo Time)"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "venue",
      title: "Venue name",
      type: "string",
      group: "basics",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "locationUrl",
      title: "Venue map URL (optional)",
      type: "url",
      group: "basics",
    }),
    defineField({
      name: "platformEventSlug",
      title: "EMBS-PLATFORM event slug (optional)",
      type: "string",
      group: "basics",
      description:
        "Loose link to portal.embs.ieeecusb.org/api/public/events/<slug>/availability. Leave empty for archive or non-portal events.",
    }),
    defineField({
      name: "coverImage",
      title: "List thumbnail image",
      type: "imageAsset",
      group: "branding",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "headerImage",
      title: "Full-width hero photograph",
      type: "imageAsset",
      group: "branding",
    }),
    defineField({
      name: "logo",
      title: "Event logo (displayed borderless on the white details rail)",
      type: "imageAsset",
      group: "branding",
    }),
    defineField({
      name: "gradientColor",
      title: "Hero banner gradient tint color",
      type: "string",
      group: "branding",
      description:
        "Controls the top full-bleed banner gradient overlay color on this event page (and when featured on /events). Defaults to IEEE Deep Navy (#001630).",
      initialValue: "#001630",
      components: {
        input: ColorPickerInput,
      },
      validation: (rule) =>
        rule.regex(/^#[0-9a-fA-F]{6}$/, {
          name: "6-digit hex color",
        }),
    }),
    defineField({
      name: "accentColor",
      title: "Hero bottom accent bar color",
      type: "string",
      group: "branding",
      initialValue: "#ffc627",
      components: {
        input: ColorPickerInput,
      },
      validation: (rule) =>
        rule.regex(/^#[0-9a-fA-F]{6}$/, {
          name: "6-digit hex color",
        }),
    }),
    defineField({
      name: "showBackLink",
      title: 'Show "Back to events" link in hero',
      type: "boolean",
      group: "branding",
      initialValue: true,
    }),
    defineField({
      name: "showLogo",
      title: "Show event logo in details column",
      type: "boolean",
      group: "branding",
      initialValue: true,
    }),
    defineField({
      name: "showRegistration",
      title: "Enable portal Registration CTA & availability check",
      type: "boolean",
      group: "branding",
      initialValue: false,
    }),
    defineField({
      name: "showLogistics",
      title: "Show Date / Schedule / Venue details column",
      type: "boolean",
      group: "branding",
      initialValue: true,
    }),
    defineField({
      name: "showEmbsLogoInHeader",
      title: "Show IEEE EMBS main logo in header",
      type: "boolean",
      group: "header",
      description:
        "Enabled by default (links back to /). Turn off to replace it completely with the custom logos below.",
      initialValue: true,
    }),
    defineField({
      name: "headerLogos",
      title: "Additional header logos",
      type: "array",
      group: "header",
      description:
        "Logos shown next to (or instead of) the IEEE EMBS logo in this event's mini-site header. Drag to reorder.",
      of: [
        defineArrayMember({
          name: "eventHeaderLogo",
          title: "Custom Logo",
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Name (used for accessibility label)",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logo image",
              type: "imageAsset",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Link URL (optional)",
              type: "string",
              description: "e.g. #top, /events, or https://...",
            }),
          ],
          preview: {
            select: { title: "name", subtitle: "href", media: "logo" },
          },
        }),
        defineArrayMember({
          name: "eventHeaderPartnerLogo",
          title: "Partner / Sponsor Logo",
          type: "object",
          fields: [
            defineField({
              name: "partner",
              title: "Partner / Sponsor",
              type: "reference",
              to: [{ type: "partner" }],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "hrefOverride",
              title: "Link URL override (optional)",
              type: "string",
              description: "Overrides the partner's default website URL if set.",
            }),
          ],
          preview: {
            select: {
              title: "partner.name",
              subtitle: "partner.href",
              media: "partner.logo",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "sections",
      title: "Page sections (add, toggle, and drag to reorder)",
      type: "array",
      group: "sections",
      of: [
        defineArrayMember({ type: "overviewBlock" }),
        defineArrayMember({ type: "galleryBlock" }),
        defineArrayMember({ type: "agendaBlock" }),
        defineArrayMember({ type: "sessionsBlock" }),
        defineArrayMember({ type: "speakersBlock" }),
        defineArrayMember({ type: "sponsorsBlock" }),
        defineArrayMember({ type: "faqBlock" }),
        defineArrayMember({ type: "ctaBlock" }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Start date (newest first)",
      name: "startDateDesc",
      by: [{ field: "startDate", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      status: "status",
      dateLabel: "dateLabel",
      media: "coverImage",
    },
    prepare({ title, status, dateLabel, media }) {
      return {
        title,
        subtitle: [status?.toUpperCase(), dateLabel].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
