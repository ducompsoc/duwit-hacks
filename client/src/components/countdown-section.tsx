"use client"

import { EventCountdown } from "@/components/event-countdown"
import { HashLink } from "@/components/hash-link"
import { Reveal } from "@/components/reveal"
import { eventWhenLabel } from "@/lib/site"
import { useLaunchWarpBorn } from "@/lib/use-launch-warp-born"
import type { CSSProperties } from "react"

/** visible while leaving the hero. */
const COUNTDOWN_WARP_START = 0.72
const COUNTDOWN_WARP_END = 0.9

export function CountdownSection() {
  const born = useLaunchWarpBorn(COUNTDOWN_WARP_START, COUNTDOWN_WARP_END)

  return (
    <section className="page-band page-band--countdown" id="countdown" aria-labelledby="countdown-heading">
      <div
        className="page-band-inner page-band-inner--wide countdown-band-inner countdown-birth"
        style={{ "--countdown-born": born } as CSSProperties}
      >
        <Reveal behavior="bandEdge">
          <header className="countdown-band-head">
            <h2 id="countdown-heading" className="page-band-title countdown-band-title">
              Countdown to launch
            </h2>
            <p className="page-band-lead countdown-band-lead">
              {eventWhenLabel}.{" "}
              <HashLink href="/#mailinglist" className="countdown-band-inline-link">
                Join the mailing list
              </HashLink>
            </p>
          </header>
        </Reveal>

        <Reveal behavior="bandEdge" delay={80}>
          <EventCountdown />
        </Reveal>
      </div>
    </section>
  )
}
