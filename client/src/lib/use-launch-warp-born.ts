"use client"

import { clamp } from "@/lib/motion"
import { useEffect, useState } from "react"

function launchWarpProgress(): number {
  const launch = document.querySelector<HTMLElement>(".launch")
  if (!launch || launch.dataset.static === "true") return 1

  const rect = launch.getBoundingClientRect()
  const distance = rect.height - window.innerHeight
  return distance > 0 ? clamp(-rect.top / distance, 0, 1) : 1
}

export function useLaunchWarpBorn(warpStart: number, warpEnd: number): number {
  const span = Math.max(warpEnd - warpStart, 0.001)
  const [born, setBorn] = useState(0)

  useEffect(() => {
    const launch = document.querySelector<HTMLElement>(".launch")
    if (!launch || launch.dataset.static === "true") {
      setBorn(1)
      return
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBorn(1)
      return
    }

    let frame = 0
    const tick = () => {
      const warp = launchWarpProgress()
      setBorn(clamp((warp - warpStart) / span, 0, 1))
    }

    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(tick)
    }

    tick()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
    }
  }, [warpStart, span])

  return born
}
