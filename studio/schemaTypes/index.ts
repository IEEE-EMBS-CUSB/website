import { activity } from "./documents/activity";
import { boardMember } from "./documents/boardMember";
import { committee } from "./documents/committee";
import { committeeTrack } from "./documents/committeeTrack";
import { eventDocument } from "./documents/event";
import { partner } from "./documents/partner";
import { ctaBanner } from "./objects/ctaBanner";
import { ctaLink } from "./objects/ctaLink";
import { EVENT_BLOCK_TYPES } from "./objects/eventBlocks";
import { imageAsset } from "./objects/imageAsset";
import { pageBanner } from "./objects/pageBanner";
import { promoBanner } from "./objects/promoBanner";
import { recruitmentConfig } from "./objects/recruitmentConfig";
import { socialChannel } from "./objects/socialChannel";
import { aboutPage } from "./singletons/aboutPage";
import { activitiesPage } from "./singletons/activitiesPage";
import { committeesPage } from "./singletons/committeesPage";
import { contactPage } from "./singletons/contactPage";
import { eventsPage } from "./singletons/eventsPage";
import { homePage } from "./singletons/homePage";
import { siteSettings } from "./singletons/siteSettings";

export const SINGLETON_TYPES = new Set([
  "siteSettings",
  "homePage",
  "aboutPage",
  "committeesPage",
  "eventsPage",
  "activitiesPage",
  "contactPage",
]);

export const schemaTypes = [
  // Singletons
  siteSettings,
  homePage,
  aboutPage,
  committeesPage,
  eventsPage,
  activitiesPage,
  contactPage,

  // Collections
  eventDocument,
  committeeTrack,
  committee,
  activity,
  boardMember,
  partner,

  // Shared objects & Event Page Builder blocks
  imageAsset,
  ctaLink,
  ctaBanner,
  pageBanner,
  promoBanner,
  recruitmentConfig,
  socialChannel,
  ...EVENT_BLOCK_TYPES,
];
