export interface ChapterMoment {
  img: string;
  title: string;
  tag: string;
  alt: string;
  route: string;
}

export const MOMENTS: readonly ChapterMoment[] = [
  {
    img: "/images/polaroid-events.jpg",
    title: "CUBES Summit",
    tag: "S26",
    alt: "CUBES Summit",
    route: "/events/cubes",
  },
  {
    img: "/images/polaroid-activities.jpg",
    title: "Robotics Lab",
    tag: "S25",
    alt: "Robotics Workshop",
    route: "/activities/robotics-workshop",
  },
  {
    img: "/images/polaroid-committees.jpg",
    title: "AI & Signals",
    tag: "S26",
    alt: "AI & Signals Study Circle",
    route: "/committees",
  },
  {
    img: "/images/embs-s-society.webp",
    title: "Chapter Family",
    tag: "S26",
    alt: "EMBS Chapter Family",
    route: "/about",
  },
  {
    img: "/images/embs-e-engineering.jpg",
    title: "Prosthetics Lab",
    tag: "S25",
    alt: "Biomedical Prosthetics Lab",
    route: "/activities",
  },
  {
    img: "/images/embs-b-biology.jpg",
    title: "Bio Microscopy",
    tag: "S24",
    alt: "Fluorescence Bio Lab",
    route: "/committees",
  },
  {
    img: "/images/embs-m-medicine.jpg",
    title: "Med Imaging",
    tag: "S24",
    alt: "Clinical Diagnostics",
    route: "/activities",
  },
];
