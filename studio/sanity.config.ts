import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes, SINGLETON_TYPES } from "./schemaTypes";
import { structure } from "./structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "1w7c1fvd";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

const SINGLETON_ALLOWED_ACTIONS = new Set([
  "publish",
  "discardChanges",
  "restore",
]);

export default defineConfig({
  name: "default",
  title: "IEEE EMBS Cairo University",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) =>
            action ? SINGLETON_ALLOWED_ACTIONS.has(action) : false
          )
        : input,
  },
});
