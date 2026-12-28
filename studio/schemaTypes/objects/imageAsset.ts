import { defineField, defineType } from "sanity";
import { ImageStudioInput } from "../../components/ImageStudioInput";

export const imageAsset = defineType({
  name: "imageAsset",
  title: "Image",
  type: "image",
  options: {
    hotspot: true,
  },
  components: {
    input: ImageStudioInput,
  },
  fields: [
    defineField({
      name: "alt",
      title: "Alternative text (optional)",
      type: "string",
      description:
        "Optional accessibility description. Leave blank for bulk uploads — the site falls back cleanly.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "caption",
      title: "Caption (optional)",
      type: "string",
      description: "Optional short caption (used in event galleries).",
      hidden: ({ path }) => path.includes("helixMoments"),
    }),
    defineField({
      name: "originalAsset",
      title: "Original asset (internal)",
      type: "reference",
      to: [{ type: "sanity.imageAsset" }],
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: "editedAssetRef",
      title: "Edited asset reference (internal)",
      type: "string",
      hidden: true,
      readOnly: true,
    }),
  ],
});
