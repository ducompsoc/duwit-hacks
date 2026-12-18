"use client"

import { prefersReducedMotion } from "@/lib/scroll"
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react"

const REVEAL_THRESHOLDS = [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.16, 0.22, 0.28, 0.35, 0.44, 0.5, 0.55, 0.65, 0.8, 1]
const CLEAR_LOCK_RATIO = 0.035
const RATIO_DELTA_EPS = 0.004

/** scroll-away presets so pick per section; tall blocks need looser exit than short band copy */
export const revealBehaviors = {
  /** short band copy (e.g. countdown heading) will linger while half-ish on screen then hide. */
  bandEdge: {
    showRatio: 0.06,
    hideRatio: 0.5,
    hideBelowRatio: 0.44,
    hideConfirmMs: 480,
    minVisibleMs: 400,
  },
  /** section-sized blocks: hide only once most of the block has left the viewport. */
  section: {
    showRatio: 0.06,
    hideRatio: 0.22,
    hideBelowRatio: 0.12,
    hideConfirmMs: 680,
    minVisibleMs: 450,
  },
  /** tall panels / form columns: enter on a sliver; exit only when almost fully off screen. */
  panel: {
    showRatio: 0.05,
    hideRatio: 0.08,
    hideBelowRatio: 0.04,
    hideConfirmMs: 780,
    minVisibleMs: 500,
  },
} as const

export type RevealBehavior = keyof typeof revealBehaviors

type RevealMotion = {
  showRatio: number
  hideRatio: number
  hideBelowRatio: number
  hideConfirmMs: number
  minVisibleMs: number
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  rootMargin = "0px",
  behavior = "section",
  showRatio,
  hideRatio,
  hideBelowRatio,
  /** how long visibility must stay below hideBelow before hiding (cancels if user scrolls back) */
  hideConfirmMs,
  minVisibleMs,
}: {
  children: ReactNode
  className?: string
  delay?: number
  rootMargin?: string
  behavior?: RevealBehavior
  showRatio?: number
  hideRatio?: number
  hideBelowRatio?: number
  hideConfirmMs?: number
  minVisibleMs?: number
}) {
  const preset = revealBehaviors[behavior]
  const motion: RevealMotion = {
    showRatio: showRatio ?? preset.showRatio,
    hideRatio: hideRatio ?? preset.hideRatio,
    hideBelowRatio: hideBelowRatio ?? preset.hideBelowRatio,
    hideConfirmMs: hideConfirmMs ?? preset.hideConfirmMs,
    minVisibleMs: minVisibleMs ?? preset.minVisibleMs,
  }

  const ref = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const visibleRef = useRef(false)
  const shownAtRef = useRef(0)
  const prevRatioRef = useRef(0)
  const lockedPartialRef = useRef(false)
  const motionRef = useRef(motion)
  const [visible, setVisible] = useState(false)

  motionRef.current = motion

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (prefersReducedMotion()) {
      visibleRef.current = true
      setVisible(true)
      return
    }

    const setShown = (next: boolean) => {
      if (visibleRef.current === next) return
      visibleRef.current = next
      if (next) shownAtRef.current = Date.now()
      setVisible(next)
    }

    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
    }

    const scheduleHide = () => {
      if (hideTimerRef.current) return
      const { hideBelowRatio: hideBelow, hideConfirmMs: confirmMs } = motionRef.current
      hideTimerRef.current = setTimeout(() => {
        hideTimerRef.current = null
        const ratio = prevRatioRef.current
        if (ratio >= hideBelow) return
        if (ratio < hideBelow && ratio > CLEAR_LOCK_RATIO) {
          lockedPartialRef.current = true
        }
        setShown(false)
      }, confirmMs)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        const {
          showRatio: showAt,
          hideRatio: stayUntil,
          hideBelowRatio: hideBelow,
          minVisibleMs: minVisible,
        } = motionRef.current
        const ratio = entry.intersectionRatio
        const increasing = ratio > prevRatioRef.current + RATIO_DELTA_EPS
        prevRatioRef.current = ratio

        if (ratio <= CLEAR_LOCK_RATIO) {
          lockedPartialRef.current = false
        }

        if (ratio >= stayUntil) {
          lockedPartialRef.current = false
          clearHideTimer()
          setShown(true)
          return
        }

        if (lockedPartialRef.current) {
          if (increasing && ratio >= showAt) {
            lockedPartialRef.current = false
            clearHideTimer()
            setShown(true)
          }
          return
        }

        if (visibleRef.current) {
          if (ratio < hideBelow) {
            if (Date.now() - shownAtRef.current < minVisible) {
              clearHideTimer()
              return
            }
            scheduleHide()
          } else {
            clearHideTimer()
          }
          return
        }

        if (ratio >= showAt) {
          clearHideTimer()
          setShown(true)
        }
      },
      { rootMargin, threshold: REVEAL_THRESHOLDS },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      clearHideTimer()
    }
  }, [rootMargin, motion.showRatio, motion.hideRatio, motion.hideBelowRatio, motion.hideConfirmMs, motion.minVisibleMs])

  return (
    <div
      ref={ref}
      className={`reveal${visible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}
