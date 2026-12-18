import { describe, expect, it } from "vitest"
import { getCountdownParts, padCountdownUnit } from "./countdown"

describe("getCountdownParts", () => {
  const target = Date.parse("2027-02-20T09:00:00+00:00")

  it("splits remaining time into days, hours, minutes, and seconds", () => {
    const now = target - (2 * 86_400 + 3 * 3600 + 4 * 60 + 5) * 1000
    expect(getCountdownParts(target, now)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      complete: false,
    })
  })

  it("returns zeros when the target has passed", () => {
    expect(getCountdownParts(target, target + 1000)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      complete: true,
    })
  })
})

describe("padCountdownUnit", () => {
  it("pads to two digits by default", () => {
    expect(padCountdownUnit(7)).toBe("07")
  })
})
