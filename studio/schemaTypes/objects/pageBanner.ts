import { defineField, defineType } from "sanity";
import { ColorPickerInput } from "../../components/ColorPickerInput";

export const pageBanner = defineType({
  name: "pageBanner",
  title: "Optional Full-Bleed Page Banner",
  type: "object",
  description:
    "Leave disabled to show the standard light header instead of a full-bleed photographic banner.",
  fields: [
    defineField({
      name: "enabled",
      title: "Enable full-bleed banner",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "title",
      title: "Banner headline",
      type: "string",
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "subtitle",
      title: "Banner subtitle",
      type: "text",
      rows: 3,
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "image",
      title: "Background photograph",
      type: "imageAsset",
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "scrimDirection",
      title: "Gradient overlay direction",
      type: "string",
      options: {
        list: [
          { title: "Bottom to top (group & scene photos)", value: "bottom" },
          { title: "Left to right (stage & speaker photos)", value: "left" },
        ],
        layout: "radio",
      },
      initialValue: "bottom",
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "gradientColor",
      title: "Banner gradient tint color",
      type: "string",
      description:
        "Controls the full-bleed top banner gradient overlay tint. Leave empty for default IEEE Deep Navy (#001630).",
      initialValue: "#001630",
      components: {
        input: ColorPickerInput,
      },
      validation: (rule) =>
        rule.regex(/^#[0-9a-fA-F]{6}$/, {
          name: "6-digit hex color",
        }),
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "logo",
      title: "Optional logo above headline",
      type: "imageAsset",
      hidden: ({ parent }) => !parent?.enabled,
    }),
    defineField({
      name: "logoInvert",
      title: "Render logo in solid white",
      type: "boolean",
      description:
        "Use for dark-colored transparent PNG logos (like the IEEE EMBS logo) over dark hero photography.",
      initialValue: true,
      hidden: ({ parent }) => !parent?.enabled || !parent?.logo,
    }),
    defineField({
      name: "cta",
      title: "Optional gold button",
      type: "ctaLink",
      hidden: ({ parent }) => !parent?.enabled,
    }),
  ],
});
