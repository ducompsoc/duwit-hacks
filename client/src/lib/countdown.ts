import { eventCountdownIso } from "@/lib/site"

export type CountdownParts = {
  days: number
  hours: number
  minutes: number
  seconds: number
  complete: boolean
}

export function getEventCountdownTargetMs(): number {
  return Date.parse(eventCountdownIso)
}

export function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs)
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, complete: nowMs >= targetMs }
  }

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds, complete: false }
}

export function padCountdownUnit(value: number, width = 2): string {
  return String(value).padStart(width, "0")
}
