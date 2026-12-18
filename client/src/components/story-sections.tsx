"use client"

import { Reveal } from "@/components/reveal"
import { storyChapters } from "@/lib/about"
import { useLaunchWarpBorn } from "@/lib/use-launch-warp-born"
import type { CSSProperties } from "react"

export function StorySections() {
  const born = useLaunchWarpBorn(0.9, 1)

  return (
    <section className="page-band page-band--about" id="about" aria-labelledby="about-heading">
      <div
        className="page-band-inner page-band-inner--wide about-birth"
        style={{ "--about-born": born } as CSSProperties}
      >
        <header className="page-band-head">
          <h2 id="about-heading" className="page-band-title">
            About DUWiT Hacks
          </h2>
        </header>

        <div className="story-panels">
          {storyChapters.map((chapter, index) => (
            <article key={chapter.id} className="story-panel" aria-labelledby={`${chapter.id}-heading`}>
              <Reveal behavior="panel" delay={index * 50}>
                <h3 id={`${chapter.id}-heading`} className="story-panel-title">
                  {chapter.title}
                </h3>
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="story-paragraph">
                    {paragraph}
                  </p>
                ))}
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
