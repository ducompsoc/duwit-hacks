"use client"

import { ArchiveExplorer } from "@/components/archive-explorer"
import { CountdownSection } from "@/components/countdown-section"
import { LaunchSequence } from "@/components/launch-sequence"
import { MailingListSection } from "@/components/mailing-list-section"
import { MissionLog } from "@/components/mission-log"
import { SiteFooter } from "@/components/site-footer"
import { SponsorsSection } from "@/components/sponsors-section"
import { StorySections } from "@/components/story-sections"
import { archives } from "@/lib/archives"
import { clearHomeScroll, endProgrammaticScroll, peekHomeScroll, scrollToId } from "@/lib/scroll"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export function HomePage({ initialArchiveYear = null }: { initialArchiveYear?: number | null }) {
  const [archiveYear, setArchiveYear] = useState<number | null>(initialArchiveYear)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const id = peekHomeScroll()
    if (!id) return
    let cancelled = false
    let attempts = 0
    let timer = 0
    const go = () => {
      if (cancelled) return
      if (scrollToId(id)) {
        clearHomeScroll()
        return
      }
      if (attempts++ > 24) {
        clearHomeScroll()
        endProgrammaticScroll()
        return
      }
      timer = window.setTimeout(go, 50)
    }
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(go)
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [])

  function closeArchive() {
    setArchiveYear(null)
    if (pathname.startsWith("/archive/")) router.push("/")
  }

  return (
    <>
      <main className="page">
        <LaunchSequence />
        <CountdownSection />
        <StorySections />
        <SponsorsSection />
        <MailingListSection />
        <MissionLog entries={archives} onOpen={setArchiveYear} />
        <SiteFooter />
      </main>

      {archiveYear !== null && (
        <ArchiveExplorer year={archiveYear} onClose={closeArchive} onSelectYear={setArchiveYear} />
      )}
    </>
  )
}
