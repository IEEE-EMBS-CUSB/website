"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Pillar {
  letter: "E" | "M" | "B" | "S";
  rest: string;
  description: string;
  img: string;
  alt: string;
}

const PILLARS: readonly Pillar[] = [
  {
    letter: "E",
    rest: "ngineering",
    description:
      "Turning biomedical theory into hardware, embedded prosthetics, medical AI models, and full-stack software built by Cairo University engineers.",
    img: "/images/embs-e-engineering.jpg",
    alt: "Biomedical prosthetic robotic arm on engineering workbench",
  },
  {
    letter: "M",
    rest: "edicine",
    description:
      "Grounding every technical project in real clinical workflows, diagnostic imaging systems, hospital equipment planning, and patient impact.",
    img: "/images/embs-m-medicine.jpg",
    alt: "Clinical MRI and diagnostic imaging suite",
  },
  {
    letter: "B",
    rest: "iology",
    description:
      "Studying neural signals, cellular mechanics, and human physiology through research reading circles and graduation-level prototypes.",
    img: "/images/embs-b-biology.jpg",
    alt: "Optical fluorescence microscope in biomedical lab",
  },
  {
    letter: "S",
    rest: "ociety",
    description:
      "A student-led community connecting Cairo University talent with global IEEE networks, industry mentors, and lifelong teammates.",
    img: "/images/embs-s-society.webp",
    alt: "IEEE EMBS Cairo University student chapter group photo by the Nile",
  },
];

export function EmbsAccordion() {
  const [activeLetter, setActiveLetter] = useState<Pillar["letter"]>("S");

  return (
    <div className="embs-accordion" id="embs-accordion">
      {PILLARS.map((pillar) => {
        const isActive = activeLetter === pillar.letter;
        return (
          <article
            key={pillar.letter}
            data-letter={pillar.letter}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            onMouseEnter={() => setActiveLetter(pillar.letter)}
            onClick={() => setActiveLetter(pillar.letter)}
            onFocus={() => setActiveLetter(pillar.letter)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActiveLetter(pillar.letter);
              }
            }}
            className={cn("embs-card", isActive && "is-active")}
          >
            <Image
              src={pillar.img}
              alt={pillar.alt}
              width={1200}
              height={800}
              className="embs-card-bg"
            />
            <div className="embs-card-gradient" aria-hidden="true" />
            <h3 className="flex items-baseline whitespace-nowrap font-heading font-extrabold text-white">
              <span className="text-[clamp(4.2rem,6.2vw,6.4rem)] leading-[0.94] font-extrabold tracking-[-0.04em]">
                {pillar.letter}
              </span>
              <span className="embs-rest-word">{pillar.rest}</span>
            </h3>
            <div className="embs-card-body">
              <div className="overflow-hidden">
                <p className="mt-[18px] max-w-[46ch] text-[1.05rem] leading-[1.66] text-white/94">
                  {pillar.description}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function WhatIsEmbsSection() {
  return (
    <section
      id="what-is-embs"
      aria-label="What is EMBS"
      className="relative z-[2] bg-[rgba(0,40,85,0.76)] text-white"
    >
      <div className="mx-auto max-w-[1320px] px-7 pt-[68px] pb-[34px]">
        <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-white">
          What is EMBS
        </h2>
      </div>
      <EmbsAccordion />
    </section>
  );
}
