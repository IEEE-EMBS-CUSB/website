import {
  Building2,
  CalendarDays,
  FileText,
  Home,
  Info,
  Layers,
  Mail,
  Settings,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import type { StructureResolver } from "sanity/structure";
import { SINGLETON_TYPES } from "./schemaTypes";

const singletonItem = (
  S: Parameters<StructureResolver>[0],
  typeName: string,
  title: string,
  icon: React.ComponentType
) =>
  S.listItem()
    .title(title)
    .id(typeName)
    .icon(icon)
    .child(S.document().schemaType(typeName).documentId(typeName));

export const structure: StructureResolver = (S) =>
  S.list()
    .title("IEEE EMBS CUSB Content")
    .items([
      singletonItem(S, "siteSettings", "Site Settings & Recruitment", Settings),
      S.divider(),
      singletonItem(S, "homePage", "Home Page", Home),
      singletonItem(S, "aboutPage", "About Page", Info),
      singletonItem(S, "committeesPage", "Committees Page", Layers),
      singletonItem(S, "eventsPage", "Events Page", CalendarDays),
      singletonItem(S, "activitiesPage", "Activities Page", Sparkles),
      singletonItem(S, "contactPage", "Contact Page", Mail),
      S.divider(),
      S.documentTypeListItem("event").title("Events").icon(CalendarDays),
      S.documentTypeListItem("committeeTrack")
        .title("Committee Tracks")
        .icon(Layers),
      S.documentTypeListItem("committee").title("Committees").icon(Wrench),
      S.documentTypeListItem("activity").title("Activities").icon(FileText),
      S.documentTypeListItem("boardMember").title("Board Members").icon(Users),
      S.documentTypeListItem("partner")
        .title("Partners & Sponsors")
        .icon(Building2),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          !SINGLETON_TYPES.has(listItem.getId() ?? "") &&
          ![
            "event",
            "committeeTrack",
            "committee",
            "activity",
            "boardMember",
            "partner",
          ].includes(listItem.getId() ?? "")
      ),
    ]);
