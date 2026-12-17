import type { ChapterMoment } from "@/lib/cms/types";

export type { ChapterMoment };

export const MOMENTS: readonly ChapterMoment[] = [
  {
    img: "/images/polaroid-events.jpg",
    title: "CUBES Summit",
    tag: "Events",
    alt: "Students seated in a Cairo University summit auditorium",
    route: "/events/cubes-2026",
  },
  {
    img: "/images/polaroid-activities.jpg",
    title: "Robotics Lab",
    tag: "Activities",
    alt: "Engineering students wiring a robotics prototype together",
    route: "/activities",
  },
  {
    img: "/images/polaroid-committees.jpg",
    title: "AI & Signals",
    tag: "Committees",
    alt: "Students reviewing ECG waveforms and code notebooks",
    route: "/committees",
  },
  {
    img: "/images/embs-s-society.webp",
    title: "Chapter Family",
    tag: "About",
    alt: "IEEE EMBS Cairo University members gathered by the Nile",
    route: "/about",
  },
  {
    img: "/images/embs-e-engineering.jpg",
    title: "Prosthetics Lab",
    tag: "Projects",
    alt: "Biomedical prosthetic hand prototype on a lab bench",
    route: "/activities",
  },
  {
    img: "/images/embs-b-biology.jpg",
    title: "Bio Microscopy",
    tag: "R&D",
    alt: "Fluorescence microscope illuminated in a biomedical lab",
    route: "/committees",
  },
  {
    img: "/images/embs-m-medicine.jpg",
    title: "Med Imaging",
    tag: "Clinical",
    alt: "Clinical MRI scanner room and diagnostic display",
    route: "/activities",
  },
];
