import { defineCliConfig } from "sanity/cli";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "1w7c1fvd";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";
const studioHost = process.env.SANITY_STUDIO_HOSTNAME || "embs-cusb";

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
  studioHost,
  deployment: {
    appId: "ejzsyp2phup4arrcvnebrke1",
  },
});
