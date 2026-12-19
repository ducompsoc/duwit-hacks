"use client"

import { type CountdownParts, getCountdownParts, getEventCountdownTargetMs, padCountdownUnit } from "@/lib/countdown"
import { eventCountdownIso, eventWhenLabel } from "@/lib/site"
import { useEffect, useState } from "react"

const UNITS = [
  { key: "days", label: "Days", pad: false as const },
  { key: "hours", label: "Hours", pad: 2 as const },
  { key: "minutes", label: "Minutes", pad: 2 as const },
  { key: "seconds", label: "Seconds", pad: 2 as const },
] as const satisfies ReadonlyArray<{
  key: keyof Omit<CountdownParts, "complete">
  label: string
  pad: false | number
}>

export function EventCountdown() {
  const targetMs = getEventCountdownTargetMs()
  const [parts, setParts] = useState(() => getCountdownParts(targetMs, Date.now()))
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const intervalMs = reduced ? 60_000 : 1000

    const tick = () => setParts(getCountdownParts(targetMs, Date.now()))
    tick()
    const id = window.setInterval(tick, intervalMs)
    return () => window.clearInterval(id)
  }, [targetMs])

  const readable = parts.complete
    ? "DUWiT Hacks has begun"
    : `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, and ${parts.seconds} seconds until the hackathon`

  return (
    <div className="event-countdown" aria-label="Countdown to DUWiT Hacks">
      <div className="event-countdown-units" role="group" aria-label="Time remaining">
        {UNITS.map((unit) => {
          const raw = parts[unit.key]
          const display = !mounted
            ? unit.pad === false
              ? "–"
              : "0".repeat(unit.pad)
            : unit.pad === false
              ? String(raw)
              : padCountdownUnit(raw, unit.pad)

          return (
            <div key={unit.key} className="event-countdown-unit">
              <span className="event-countdown-value log-year-filled" aria-hidden={!mounted}>
                {display}
              </span>
              <span className="event-countdown-label">{unit.label}</span>
            </div>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {mounted ? readable : `${eventWhenLabel} · 9:00 UK time`}
      </p>
      <time className="sr-only" dateTime={eventCountdownIso}>
        {eventWhenLabel}, 9:00 UK time
      </time>
    </div>
  )
}
