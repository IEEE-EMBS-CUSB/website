export interface PolaroidItem {
  caption: string;
  route: string;
  img: string;
  alt: string;
}

export const POLAROIDS: readonly PolaroidItem[] = [
  {
    caption: "Events",
    route: "/events",
    img: "/images/polaroid-events.jpg",
    alt: "Packed university engineering summit auditorium",
  },
  {
    caption: "Activities",
    route: "/activities",
    img: "/images/polaroid-activities.jpg",
    alt: "Hands-on student robotics and electronics workshop",
  },
  {
    caption: "Committees",
    route: "/committees",
    img: "/images/polaroid-committees.jpg",
    alt: "Biomedical engineering committee collaborating on signals and code",
  },
  {
    caption: "Our Family",
    route: "/about",
    img: "/images/embs-s-society.webp",
    alt: "IEEE EMBS Cairo University chapter members gathered by the Nile",
  },
  {
    caption: "Top Leaders",
    route: "/leaderboards",
    img: "/images/embs-e-engineering.jpg",
    alt: "Biomedical prosthetic arm prototype on lab bench",
  },
];
